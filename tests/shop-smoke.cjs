const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:950},reducedMotion:'reduce'}),p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const base=(process.env.TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
  const nav=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
  async function layout(path,selector){
   await nav(path);await p.locator(selector).first().waitFor();
   for(const width of [320,390,600,768,1024,1440]){
    await p.setViewportSize({width,height:950});
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode().catch(()=>{});}));});
    const actual=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src)}));
    assert.equal(actual.scroll,actual.width,path+' overflow '+width);assert.deepEqual(actual.broken,[]);
   }
  }
  await layout('collection.html','[data-shop-product]');await p.setViewportSize({width:768,height:950});assert.equal(await p.locator('#catalog-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),3);await p.locator('[data-cols="2"]').click();assert.equal(await p.locator('#catalog-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),2);await layout('product.html?id=lip-tint','[data-pdp-photo]');
  await nav('collection.html');await p.locator('[data-shop-product]').first().waitFor();
  assert.equal(await p.locator('#catalog-grid .product-card').count(),5);
  await p.locator('#catalog-sidebar [data-filter="categories"][value="LIPS"]').check();
  await p.locator('#catalog-sidebar [data-filter="categories"][value="CHEEKS"]').check();assert.equal(await p.locator('#catalog-grid .product-card').count(),3);
  await p.locator('#catalog-sidebar [data-filter="shades"][value="coral"]').check();await p.locator('#catalog-sidebar [data-filter="stock"]').check();
  await p.locator('#catalog-sort').selectOption('price-asc');assert.equal(await p.locator('#catalog-grid [data-shop-product]').first().getAttribute('data-shop-product'),'lip-oil');
  await p.reload();assert.equal(await p.locator('#catalog-grid .product-card').count(),3);
  assert.equal(await p.locator('#catalog-sidebar [data-filter="stock"]').isChecked(),true);
  await p.locator('#catalog-sidebar [data-price="max"]').fill('21000');assert.equal(await p.locator('#catalog-grid .product-card').count(),0);assert.match(await p.locator('#catalog-grid').innerText(),/No colors found/);
  await p.locator('#catalog-grid [data-filter-reset]').click();assert.equal(await p.locator('#catalog-grid .product-card').count(),5);
  await p.locator('[data-cols="4"]').click();assert.equal(await p.locator('#catalog-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),4);
  await p.locator('[data-shop-product="lip-tint"] [data-shop-shade="coral"]').click();assert.match(await p.locator('[data-shop-product="lip-tint"] img').first().getAttribute('src'),/lip-tint-coral.svg/);
  await p.locator('[data-shop-product="lip-tint"] [data-quick]').click();assert.match(await p.locator('#quick-shade-name').innerText(),/Coral Bloom/);
  await p.locator('#quick-detail').click();await p.locator('#pdp-name').waitFor();assert.match(p.url(),/shade=coral/);assert.equal(await p.locator('#pdp-shade').innerText(),'Coral Bloom');
  await p.locator('#pdp-swatches [data-shop-shade="nude"]').click();assert.match(await p.locator('#pdp-image').getAttribute('src'),/lip-tint-nude.svg/);
  await p.locator('[data-pdp-photo="1"]').click();assert.match(await p.locator('#pdp-image').getAttribute('src'),/studio-nude.svg/);await p.locator('[data-lightbox]').click();
  await p.locator('[data-gallery-step="1"]').click();assert.equal(await p.locator('#lightbox-count').innerText(),'03 / 03');await p.keyboard.press('ArrowLeft');assert.equal(await p.locator('#lightbox-count').innerText(),'02 / 03');await p.keyboard.press('Escape');
  await p.locator('[data-pdp-qty="1"]').click();await p.locator('#pdp-wish').click();assert.equal(await p.locator('[data-wish-count]').innerText(),'1');
  await p.locator('#pdp-add').click();assert.match(await p.locator('#panel-content').innerText(),/Bare Nude/);assert.match(await p.locator('#panel-content').innerText(),/48,000원/);await p.keyboard.press('Escape');
  await p.locator('[data-buy-now]').click();assert.match(await p.locator('#panel-content').innerText(),/48,000원/);await p.keyboard.press('Escape');
  await p.locator('[data-review-form]').click();await p.locator('[data-review-rating="4"]').click();await p.locator('#pdp-review-form [name="title"]').fill('테스트 리뷰');await p.locator('#pdp-review-form textarea').fill('컬러가 마음에 들어요.');await p.locator('#pdp-review-form button[type="submit"]').click();assert.match(await p.locator('#pdp-review-list').innerText(),/테스트 리뷰/);
  await p.reload();assert.match(await p.locator('#pdp-review-list').innerText(),/테스트 리뷰/);assert.equal(await p.locator('#pdp-shade').innerText(),'Bare Nude');assert.equal(await p.locator('[data-bag-count]').innerText(),'2');
  await p.locator('#pdp-reviews').scrollIntoViewIfNeeded();await p.locator('#sticky-purchase:not([hidden])').waitFor();
  await p.setViewportSize({width:390,height:844});await nav('collection.html');
  await p.locator('[data-filter-open]').click();await p.locator('#panel [data-filter="categories"][value="EYES"]').check();await p.locator('#panel .filter-panel [data-close]').click();assert.equal(await p.locator('#catalog-grid .product-card').count(),1);
  await p.locator('[data-shop-product="palette"] a').first().click();assert.equal(await p.locator('#pdp-name').innerText(),'Daily Tone Palette');
  await nav('product.html?id=unknown');assert.match(await p.locator('#main').innerText(),/Product not found/);
  assert.deepEqual(errors,[]);console.log('PASS: PLP/PDP responsive layouts, filtering, URL restoration, sort, grid, gallery, zoom, variant handoff, quantity, cart, wishlist, direct purchase preview, review, sticky bar, mobile filter, invalid product state.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
