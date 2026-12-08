const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
 const nav=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
 const total=()=>p.locator('.purchase-grand strong').innerText();
 await nav('index.html');await p.locator('[data-panel=bag]').click();await p.locator('#panel a[href="cart.html"]').click();await p.waitForURL('**/cart.html');assert.match(await p.locator('main').innerText(),/Your bag is empty/);
 await p.evaluate(async()=>{const {store}=await import('./js/store.js');store.add('lip-tint','rose');store.add('blush','nude');store.addKit([{id:'lip-tint',shade:'rose'},{id:'blush',shade:'nude'}]);});
 assert.equal(await total(),'100,700원');
 await p.locator('[data-select-key="p:blush:nude"]').uncheck();assert.equal(await total(),'71,700원');
 await p.locator('[data-purchase-delta="1"][data-key="p:lip-tint:rose"]').click();assert.equal(await total(),'95,700원');
 await p.locator('#coupon-code').fill('bad');await p.locator('#coupon-form button[type=submit]').click();assert.match(await p.locator('#coupon-message').innerText(),/유효하지/);
 await p.locator('#coupon-code').fill('welcome10');await p.locator('#coupon-form button[type=submit]').click();assert.equal(await total(),'86,130원');
 await p.reload();assert.equal(await p.locator('[data-select-key="p:blush:nude"]').isChecked(),false);assert.equal(await total(),'86,130원');
 await p.locator('#checkout-action').click();await p.locator('#place-order').waitFor();assert.equal(await total(),'86,130원');
 await p.locator('#place-order').click();assert.match(await p.locator('#checkout-error').innerText(),/자동 입력/);
 await p.locator('#fill-demo').click();await p.locator('#place-order').click();assert.match(await p.locator('#checkout-error').innerText(),/동의/);
 await p.locator('input[value="wallet"]').check();await p.locator('#agreement').check();await p.locator('#place-order').click();await p.waitForURL('**/order.html?order=*');
 await p.locator('.order-id').waitFor();assert.equal(await total(),'86,130원');assert.match(await p.locator('.order-delivery').innerText(),/가상 간편/);
 const orderURL=p.url();await p.reload();assert.equal(await total(),'86,130원');
 await nav('cart.html');assert.equal(await p.locator('[data-entry]').count(),1);assert.equal(await p.locator('[data-bag-count]').innerText(),'1');
 await p.locator('#select-all').check();
 await p.locator('#coupon-code').fill('WELCOME10');await p.locator('#coupon-form button[type=submit]').click();assert.match(await p.locator('#coupon-message').innerText(),/이미 사용/);
 await nav('product.html?id=lip-oil&shade=coral');await p.locator('[data-buy-now]').click();await p.locator('#panel a[href^="checkout.html"]').click();await p.locator('#place-order').waitFor();assert.equal(await total(),'25,000원');
 await p.locator('#fill-demo').click();await p.locator('#agreement').check();await p.locator('#place-order').click();await p.waitForURL('**/order.html?order=*');
 assert.equal(await p.locator('[data-bag-count]').innerText(),'1');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('hue-veil-demo-v1')).orders.length),2);
 await nav('checkout.html?mode=direct&id=lip-oil&shade=coral&qty=0');assert.match(await p.locator('main').innerText(),/Nothing to check out/);
 await nav('order.html?order=missing');assert.match(await p.locator('main').innerText(),/Order not found/);
 for(const width of [320,390,600,768,1024,1440]){
  await p.setViewportSize({width,height:950});
  for(const url of ['cart.html','checkout.html?mode=cart',orderURL.slice(base.length)]){
   await nav(url);await p.locator('.purchase-intro').waitFor();
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,width+' '+url);
   assert.equal(await p.evaluate(()=>[...document.querySelectorAll('main img')].filter(x=>x.complete&&!x.naturalWidth).length),0);
   if([390,1440].includes(width))await p.screenshot({path:'/tmp/hue-v05-'+url.split('.')[0]+'-'+width+'.png',fullPage:true});
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS: cart drawer routes, selection, kit, quantity, coupon, refresh, form validation, partial order, direct checkout, no duplicate, invalid routes, 18 responsive cases, JS errors 0.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
