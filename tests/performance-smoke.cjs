const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765/';
const baseline=process.env.BASELINE_URL;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 async function measure(url,width,dpr,path='',optimized=true){
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:dpr,reducedMotion:'reduce'});
  // Local assets only; external font latency is deliberately excluded from this comparison.
  await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+path,{waitUntil:'networkidle'});
  await page.locator(path?'#pdp-name':'.product-card').first().waitFor();
  const bytes=()=>page.evaluate(()=>{const entries=performance.getEntriesByType('resource').filter(e=>e.initiatorType==='img'&&e.name.includes('/assets/images/'));return {bytes:entries.reduce((sum,e)=>sum+e.encodedBodySize,0),requests:entries.length,files:entries.map(e=>e.name.split('/').pop())};});
  const initial=await bytes();
  if(!path){
   const hero=await page.locator('.campaign-photo').evaluate(async i=>{await i.decode();return i.currentSrc.split('/').pop()});
   if(optimized)assert.equal(hero,width===390&&dpr===1?'hero-640.webp':'hero-960.webp');
  }else if(optimized)assert.match(await page.locator('#pdp-image').getAttribute('src'),/blush-coral\.svg$/);
  // All DOM images rendered on this route, including hidden UI, for reproducible total.
  const broken=await page.evaluate(async()=>{const imgs=[...document.images];return (await Promise.all(imgs.map(async i=>{i.loading='eager';try{await i.decode();return null}catch{return i.currentSrc||i.src}}))).filter(Boolean)});
  assert.deepEqual(broken,[]);await page.waitForTimeout(150);
  const full=await bytes();assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  await context.close();
  return {initial,full};
 }
 for(const [width,dpr,path] of [[390,1,''],[390,2,''],[1440,1,''],[390,1,'product.html?id=blush&shade=coral']]){
  const after=await measure(base,width,dpr,path);
  if(baseline){const before=await measure(baseline,width,dpr,path,false);
   assert.ok(after.initial.bytes<before.initial.bytes);
   assert.ok(after.full.bytes<before.full.bytes);
   console.log(JSON.stringify({width,dpr,path:path||'home',before:{initial:before.initial.bytes,full:before.full.bytes,requests:before.initial.requests},after:{initial:after.initial.bytes,full:after.full.bytes,requests:after.initial.requests}}));
  }else console.log('PASS image loading',width,dpr,path||'home',after.initial.bytes,after.full.bytes);
 }
 // Check the intermediate desktop breakpoint and all campaign product previews.
 const context=await browser.newContext({viewport:{width:1200,height:900},reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const page=await context.newPage();await page.goto(base,{waitUntil:'networkidle'});
 for(const width of [1024,1100,1199,1200,1280,1440,1920]){
  await page.setViewportSize({width,height:900});
  for(const id of ['lip-tint','blush','highlight']){
   await page.locator('.hotspot-tabs [data-spot="'+id+'"]').click();
   const fits=await page.evaluate(()=>{const c=document.querySelector('.campaign').getBoundingClientRect(),p=document.querySelector('#hotspot-preview').getBoundingClientRect();return p.top>=c.top&&p.bottom<=c.bottom&&p.left>=c.left&&p.right<=c.right;});
   assert.ok(fits,'campaign preview clipped at '+width+'px: '+id);
  }
 }
 console.log('PASS 21 campaign preview positions (7 desktop widths × 3 products)');
 await context.close();await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
