const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
 const nav=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
 const result=id=>p.locator('#search-grid [data-discovery-product="'+id+'"]');
 const wish=id=>p.locator('#wish-grid [data-discovery-product="'+id+'"]');
 await nav('');await p.locator('[data-panel="search"]').first().click();await p.locator('#search-input').fill('립 코랄');
 assert.match(await p.locator('#search-results').innerText(),/2개 상품/);
 await p.locator('#search-input').press('Enter');await p.locator('#search-grid [data-discovery-product]').first().waitFor();
 assert.equal(new URL(p.url()).searchParams.get('q'),'립 코랄');
 assert.equal(await p.locator('#search-grid [data-discovery-product]').count(),2);
 assert.match(await result('lip-tint').locator('img').first().getAttribute('src'),/lip-tint-coral.svg/);
 await p.locator('#search-sort').selectOption('price-asc');assert.equal(await p.locator('#search-grid [data-discovery-product]').first().getAttribute('data-discovery-product'),'lip-oil');
 await p.locator('[data-search-category="CHEEKS"]').click();assert.match(await p.locator('#search-grid').innerText(),/No colors found/);
 await p.goBack();assert.equal(await p.locator('#search-grid [data-discovery-product]').count(),2);
 await p.reload();assert.equal(await p.locator('#search-sort').inputValue(),'price-asc');
 await result('lip-tint').locator('[data-discovery-shade="nude"]').click();
 assert.match(await result('lip-tint').locator('img').first().getAttribute('src'),/lip-tint-nude.svg/);
 await result('lip-tint').locator('[data-quick]').click();assert.equal(await p.locator('#quick-shade-name').innerText(),'Bare Nude');
 await p.locator('#panel [data-wish="lip-tint"]').click();await p.keyboard.press('Escape');
 assert.equal(await result('lip-tint').locator('.discovery-heart').getAttribute('aria-pressed'),'true');
 await result('lip-oil').locator('.discovery-heart').click();
 assert.equal(await p.locator('[data-wish-count]').innerText(),'2');
 await p.locator('main a[href="wishlist.html"]').click();await wish('lip-tint').waitFor();
 assert.equal(await p.locator('#wish-total').innerText(),'02');
 await p.reload();assert.equal(await p.locator('#wish-grid [data-discovery-product]').count(),2);
 await wish('lip-oil').locator('[data-discovery-shade="coral"]').click();
 await wish('lip-oil').locator('[data-discovery-add]').click();assert.match(await p.locator('#panel-content').innerText(),/Satin Lip Oil/);assert.match(await p.locator('#panel-content').innerText(),/Coral Bloom/);
 assert.equal(await p.locator('[data-bag-count]').innerText(),'1');await p.keyboard.press('Escape');
 await wish('lip-tint').locator('.discovery-remove').click();assert.equal(await p.locator('#wish-grid [data-discovery-product]').count(),1);
 await wish('lip-oil').locator('.discovery-remove').click();assert.match(await p.locator('#wish-grid').innerText(),/Save a little color/);
 await p.locator('#wish-suggestions [data-discovery-product="blush"] .discovery-heart').click();assert.equal(await p.locator('#wish-total').innerText(),'01');
 await wish('blush').locator('h3 a').click();await p.locator('#pdp-name').waitFor();
 assert.equal(await p.locator('#pdp-name').innerText(),'Petal Cream Blush');assert.equal(await p.locator('#pdp-wish').getAttribute('aria-pressed'),'true');
 await p.locator('#pdp-wish').click();await p.locator('[data-panel="wishlist"]').first().click();await p.locator('#panel a[href="wishlist.html"]').click();await p.locator('#wish-grid .discovery-empty').waitFor();
 await nav('search.html?q=%3Cscript%3E');assert.equal(await p.locator('#search-heading').textContent(),'“<script>” 검색 결과');assert.match(await p.locator('#search-grid').innerText(),/No colors found/);
 await p.locator('[data-search-reset]').click();assert.equal(await p.locator('#search-grid [data-discovery-product]').count(),5);
 await p.locator('[data-search-popular="Cream"]').click();assert.equal(await p.locator('#search-grid [data-discovery-product]').count(),1);
 await p.locator('#full-search-input').fill('Lip');await p.locator('#full-search-form button').click();assert.equal(await p.locator('#search-grid [data-discovery-product]').count(),2);
 // Verify mobile menu and both independent pages at six widths, including all cards and images.
 await p.setViewportSize({width:390,height:844});await p.locator('[data-panel="menu"]').click();await p.locator('#panel a[href="wishlist.html"]').click();await p.locator('#wish-grid').waitFor();
 for(const [page,selector] of [['search.html','#search-grid'],['wishlist.html','#wish-grid']]){
  await nav(page);await p.locator(selector).waitFor();
  if(page==='wishlist.html')await p.locator('#wish-suggestions .discovery-heart').first().click();
  for(const width of [320,390,600,768,1024,1440]){
   await p.setViewportSize({width,height:950});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));});
   const size=await p.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}));
   assert.equal(size.scroll,size.viewport,page+' overflow '+width);assert.deepEqual(size.broken,[]);
   if(width===390||width===1440){await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(100);await p.screenshot({path:'/tmp/hue-'+page.replace('.html','')+'-'+width+'.png',fullPage:true});}
   console.log('PASS',page,width);
  }
 }
 assert.deepEqual(errors,[]);
 console.log('PASS search panel navigation, bilingual query, URL and back navigation, filter/sort, variants, quick view, persistent wishlist, add exact shade to bag, remove/empty states, recommendations, PDP linkage, mobile menu, no runtime errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
