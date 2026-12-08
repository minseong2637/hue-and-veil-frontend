const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base,{waitUntil:'domcontentloaded'});const canvas=p.locator('#compare-canvas'),range=p.locator('#compare-range'),val=p.locator('#compare-output');
 await canvas.scrollIntoViewIfNeeded();
 const assets=await canvas.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(x=>({w:x.naturalWidth,h:x.naturalHeight,src:x.getAttribute('src'),alt:x.alt}));});
 assert.equal(assets.length,2);assert.deepEqual(assets.map(x=>[x.w,x.h]),[[1182,665],[1182,665]]);assert.ok(assets.every(x=>x.alt&&x.src.includes('makeup-')));
 async function verify(value){
  assert.equal(await range.inputValue(),String(value));assert.equal(await val.innerText(),value+'%');
  assert.equal(await canvas.evaluate(e=>getComputedStyle(e).getPropertyValue('--position').trim()),value+'%');
  assert.equal(await range.getAttribute('aria-valuetext'),`Before ${value}%, After ${100-value}%`);
 }
 await verify(50);await range.focus();await p.keyboard.press('End');await verify(100);
 await canvas.screenshot({path:'/tmp/hue-before-only.png'});
 await p.keyboard.press('Home');await verify(0);
 await canvas.screenshot({path:'/tmp/hue-after-only.png'});
 let b=await range.boundingBox();
 await p.mouse.move(b.x+b.width*.05,b.y+b.height*.5);await p.mouse.down();await p.mouse.move(b.x+b.width*.55,b.y+b.height*.5,{steps:12});await p.mouse.up();
 assert.ok(Math.abs(Number(await range.inputValue())-55)<=3);
 for(let width of [320,390,600,768,1024,1440]){
  await p.setViewportSize({width,height:900});await canvas.scrollIntoViewIfNeeded();
  const info=await canvas.evaluate(c=>{const imgs=[...c.querySelectorAll('img')].map(i=>i.getBoundingClientRect());return {overflow:document.documentElement.scrollWidth>innerWidth,aligned:Math.abs(imgs[0].width-imgs[1].width)<1&&Math.abs(imgs[0].height-imgs[1].height)<1&&Math.abs(imgs[0].left-imgs[1].left)<1&&Math.abs(imgs[0].top-imgs[1].top)<1,ratio:c.clientWidth/c.clientHeight};});
  assert.equal(info.overflow,false);assert.equal(info.aligned,true);assert.ok(Math.abs(info.ratio-1182/665)<.04);
  await range.focus();await p.keyboard.press('Home');for(let i=0;i<50;i++)await p.keyboard.press('ArrowRight');await verify(50);
  if([390,1440].includes(width))await p.locator('#before-after').screenshot({path:`/tmp/hue-before-after-${width}.png`});
  console.log('PASS comparison',width);
 }
 const touch=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const t=await touch.newPage();t.on('pageerror',e=>errors.push(e.message));await t.goto(base,{waitUntil:'domcontentloaded'});
 await t.locator('#compare-range').scrollIntoViewIfNeeded();b=await t.locator('#compare-range').boundingBox();await t.touchscreen.tap(b.x+b.width*.8,b.y+b.height*.5);
 assert.ok(Math.abs(Number(await t.locator('#compare-range').inputValue())-80)<=5);
 assert.deepEqual(errors,[]);console.log('PASS two real images, exact alignment, mouse drag, touch tap, keyboard, output/ARIA, 6 widths, no JS errors.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
