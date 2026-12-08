const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
 const nav=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
 const cardCount=()=>p.locator('.content-journal-grid [data-content-article]').count();
 await nav('index.html');await p.locator('#story a[href="about.html"]').click();await p.waitForURL('**/about.html');
 await p.locator('[data-about-shade="coral"]').click();assert.equal(await p.locator('#about-shade-name').innerText(),'Coral Bloom');
 assert.match(await p.locator('.brand-shade-art').getAttribute('src'),/studio-coral.svg/);
 await p.locator('[data-about-shade="nude"]').click();assert.equal(await p.locator('[data-about-shade="nude"]').getAttribute('aria-pressed'),'true');
 assert.match(await p.locator('#about-shade-product').getAttribute('href'),/shade=nude/);
 await p.locator('#about-shade-product').click();await p.waitForURL('**/product.html?*');assert.equal(new URL(p.url()).searchParams.get('shade'),'nude');
 await nav('index.html');await p.locator('#journal a[href="journal.html"]').click();await p.waitForURL('**/journal.html');
 assert.equal(await cardCount(),4);
 for(const [cat,n] of [['color',2],['routine',1],['brand',1]]){
  await p.locator('[data-journal-filter="'+cat+'"]').click();assert.equal(await cardCount(),n);assert.equal(new URL(p.url()).searchParams.get('category'),cat);
 }
 await p.goBack();assert.equal(await cardCount(),1);assert.equal(new URL(p.url()).searchParams.get('category'),'routine');
 await p.reload();assert.equal(await p.locator('[data-journal-filter="routine"]').getAttribute('aria-pressed'),'true');
 await p.locator('.featured-article a[href^="article"]').click();await p.waitForURL('**/article.html?id=daily-routine');
 assert.match(await p.locator('h1').innerText(),/데일리 메이크업/);
 assert.equal(await p.locator('.article-part').count(),3);
 await p.locator('.article-product [data-quick]').click();assert.match(await p.locator('#panel-content').innerText(),/Dew Highlight Balm/);await p.keyboard.press('Escape');
 assert.equal(await p.locator('.content-related-grid [data-content-article]').count(),3);
 await p.locator('.article-prev-next a[href*="brand-note"]').click();await p.waitForURL('**/article.html?id=brand-note');
 assert.match(await p.locator('h1').innerText(),/색을 만드는/);
 for(const id of ['lip-color','cheek-color','daily-routine','brand-note']){
  await nav('article.html?id='+id);assert.equal(await p.locator('.article-part').count(),3);assert.equal(await p.locator('.content-related-grid [data-content-article]').count(),3);
 }
 await nav('article.html?id=invalid');assert.match(await p.locator('main').innerText(),/Article not found/);
 await nav('journal.html?category=invalid');assert.equal(await cardCount(),4);
 // Footer and homepage benefits link to actual support routes.
 await p.locator('footer a[href="support.html?category=delivery"]').click();await p.waitForURL('**/support.html?category=delivery');
 assert.equal(await p.locator('.faq-item').count(),2);
 await p.locator('.faq-item[data-faq-id="tracking"] summary').click();assert.equal(await p.locator('[data-faq-id="tracking"]').evaluate(x=>x.open),true);
 await p.locator('.faq-item[data-faq-id="tracking"] summary').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('[data-faq-id="tracking"]').evaluate(x=>x.open),false);
 await p.locator('[data-support-category="returns"]').click();assert.equal(await p.locator('.faq-item').count(),1);
 await p.locator('[data-faq-reset]').first().click();assert.equal(await p.locator('.faq-item').count(),10);
 await p.locator('#faq-query').fill('WELCOME10');await p.locator('#faq-search button').click();assert.equal(await p.locator('.faq-item').count(),1);
 assert.match(await p.locator('.faq-item').innerText(),/WELCOME10/);await p.reload();assert.equal(await p.locator('#faq-query').inputValue(),'WELCOME10');
 await p.locator('#faq-query').fill('검색결과없음');await p.locator('#faq-search button').click();assert.match(await p.locator('#faq-list').innerText(),/No questions found/);
 await p.locator('#faq-list [data-faq-reset]').click();assert.equal(await p.locator('.faq-item').count(),10);
 await nav('support.html?contact=1');await p.locator('#contact-form').waitFor();
 const before=await p.evaluate(()=>JSON.stringify(localStorage));
 await p.locator('#contact-form button').click();assert.match(await p.locator('#contact-message').innerText(),/먼저 선택/);
 await p.locator('#contact-topic').selectOption('delivery');assert.match(await p.locator('#contact-example').inputValue(),/배송 단계/);
 await p.locator('#contact-form button').click();assert.match(await p.locator('#contact-message').innerText(),/실제 전송 또는 저장은 이루어지지 않았습니다/);
 assert.equal(await p.locator('#contact-topic').inputValue(),'');
 assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before);
 // Responsive checks on the four route types and all article variants.
 for(const width of [320,390,600,768,1024,1440]){
  await p.setViewportSize({width,height:950});
  for(const path of ['about.html','journal.html','article.html?id=lip-color','support.html','article.html?id=cheek-color','article.html?id=daily-routine','article.html?id=brand-note']){
   await nav(path);await p.locator('#content-root > section').first().waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+path);
   // Force lazy sources to load for a complete image audit.
   await p.evaluate(async()=>{const imgs=[...document.querySelectorAll('main img')];imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));});
   assert.equal(await p.evaluate(()=>[...document.querySelectorAll('main img')].filter(x=>!x.naturalWidth).length),0,width+' '+path);
   if([390,1440].includes(width)&&['about.html','journal.html','article.html?id=lip-color','support.html'].includes(path))await p.screenshot({path:'/tmp/hue-v07-'+path.split('.')[0]+'-'+width+'.png',fullPage:true});
  }
 }
 await p.setViewportSize({width:390,height:844});await nav('index.html');await p.locator('.menu-button').click();await p.locator('#panel a[href="support.html"]').click();await p.waitForURL('**/support.html');
 assert.deepEqual(errors,[]);
 console.log('PASS content: home/footer/mobile routes, swatches, filters/history, all four article bodies, product handoff and quick view, invalid route, FAQ accordion/search/empty state, preset contact without persistence, 42 responsive cases and zero JS errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
