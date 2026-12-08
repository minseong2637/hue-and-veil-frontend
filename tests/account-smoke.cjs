const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:950},reducedMotion:'reduce'});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.TEST_URL||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
 const nav=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
 await nav('account.html?view=orders');await p.waitForURL('**/login.html?next=*');
 assert.equal(new URL(p.url()).searchParams.get('next'),'account.html?view=orders');
 await p.locator('#demo-login').click();await p.waitForURL('**/account.html?view=orders');
 await p.locator('#order-count').waitFor();assert.match(await p.locator('#order-count').innerText(),/0건/);
 await p.locator('.account-nav [data-account-logout]').click();await p.waitForURL('**/login.html');
 // A guest order uses the actual checkout screen and the new order-detail route.
 await nav('product.html?id=lip-oil&shade=coral');
 await p.locator('[data-buy-now]').click();await p.locator('#panel a[href^="checkout.html"]').click();
 await p.locator('#fill-demo').click();await p.locator('#agreement').check();await p.locator('#place-order').click();await p.waitForURL('**/order.html?order=*');
 const guestOrder=new URL(p.url()).searchParams.get('order');
 await p.locator('main a[href^="order-detail"]').click();await p.waitForURL('**/login.html?next=*');
 assert.equal(new URL(p.url()).searchParams.get('next'),'order-detail.html?order='+guestOrder);
 assert.equal(await p.locator('#demo-email').getAttribute('readonly'),'');
 await p.locator('#demo-login').click();await p.waitForURL('**/order-detail.html?order=*');
 assert.equal(new URL(p.url()).searchParams.get('order'),guestOrder);assert.match(await p.locator('.account-detail-item').innerText(),/Satin Lip Oil/);
 assert.match(await p.locator('.purchase-grand').innerText(),/25,000원/);
 assert.match(await p.locator('.tracking-steps [aria-current]').innerText(),/01\s+주문 완료/);
 await p.locator('[data-stage-advance]').click();assert.match(await p.locator('.account-status').innerText(),/배송 준비/);
 await p.reload();assert.match(await p.locator('.account-status').innerText(),/배송 준비/);
 await p.locator('[data-stage-advance]').click();await p.locator('[data-stage-advance]').click();
 assert.equal(await p.locator('[data-stage-advance]').isDisabled(),true);assert.match(await p.locator('.account-status').innerText(),/배송 완료/);
 // An additional kit order, wish and redeemed coupon are reflected in the dashboard.
 await p.evaluate(async()=>{const {store}=await import('./js/store.js');store.toggleWish('lip-tint');store.toggleWish('blush');store.addKit([{id:'lip-tint',shade:'rose'},{id:'blush',shade:'nude'}]);const r=store.placeOrder({mode:'cart',keys:['k:'+store.kits[0].id],coupon:'WELCOME10',method:'card',delivery:'요청사항 없음',confirmed:true});if(!r.ok)throw Error(r.message);});
 await p.locator('a.button[href="account.html?view=orders"]').click();await p.locator('#order-count').waitFor();assert.equal(await p.locator('.account-order').count(),2);
 await p.locator('#order-status').selectOption('3');assert.equal(await p.locator('.account-order').count(),1);
 await p.locator('#order-query').fill('not found');await p.locator('#order-filter button[type=submit]').click();assert.equal(await p.locator('.account-order').count(),0);
 await p.locator('#reset-order-filter').click();assert.equal(await p.locator('.account-order').count(),2);
 await p.locator('#order-query').fill('Petal Cream');await p.locator('#order-filter button[type=submit]').click();assert.equal(await p.locator('.account-order').count(),1);
 await p.locator('.account-order .button').click();await p.locator('.account-kit').waitFor();assert.match(await p.locator('.purchase-grand').innerText(),/45,930원/);
 const kitDetail=p.url().slice(base.length);await nav('account.html');
 assert.deepEqual(await p.locator('.account-counter strong').allTextContents(),['02','02','00']);assert.equal(await p.locator('.account-saved').count(),2);
 await p.locator('.account-nav a[href="wishlist.html"]').click();await p.locator('#wish-grid [data-discovery-product]').first().waitFor();
 await p.locator('[data-panel="account"]').click();await p.waitForURL('**/account.html');
 await p.locator('.account-nav a[href="account.html?view=profile"]').click();assert.match(await p.locator('.account-profile').innerText(),/demo@example.invalid/);
 await nav('order-detail.html?order=missing');assert.match(await p.locator('main').innerText(),/Order not found/);
 await nav('order-detail.html?order='+guestOrder);await p.locator('[data-stage-reset]').click();assert.match(await p.locator('.account-status').innerText(),/주문 완료/);
 // Cross-tab logout automatically returns protected views to login.
 const tab=await context.newPage();await tab.goto(base+'account.html');
 await tab.locator('.account-nav [data-account-logout]').click();await tab.waitForURL('**/login.html');
 await p.waitForURL('**/login.html?next=*');
 await p.locator('#demo-login').click();await p.waitForURL('**/order-detail.html?order=*');
 assert.match(await p.locator('.account-status').innerText(),/주문 완료/);await tab.close();
 for(const width of [320,390,600,768,1024,1440]){
  await p.setViewportSize({width,height:950});
  for(const path of ['account.html','account.html?view=orders','account.html?view=profile',kitDetail]){
   await nav(path);await p.locator('.account-intro').waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+path);
   assert.equal(await p.evaluate(()=>[...document.querySelectorAll('main img')].filter(x=>x.complete&&!x.naturalWidth).length),0);
   if([390,1440].includes(width)&&!path.includes('view='))await p.screenshot({path:'/tmp/hue-v06-'+(path.startsWith('order-detail')?'detail':'account')+'-'+width+'.png',fullPage:true});
  }
 }
 // Responsive login page in a new, signed-out context.
 const guest=await browser.newPage({reducedMotion:'reduce'});guest.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,390,600,768,1024,1440]){
  await guest.setViewportSize({width,height:950});await guest.goto(base+'login.html');await guest.locator('#demo-login').waitFor();
  assert.ok(await guest.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' login');assert.ok(await guest.locator('.login-editorial').evaluate(img=>img.complete&&img.naturalWidth>0));
  if([390,1440].includes(width))await guest.screenshot({path:'/tmp/hue-v06-login-'+width+'.png',fullPage:true});
 }
 await guest.goto(base+'login.html?next='+encodeURIComponent('https://example.invalid/'));await guest.locator('#demo-login').click();await guest.waitForURL('**/account.html');
 // Mobile navigation opens correct signed-in page.
 await guest.setViewportSize({width:390,height:844});await guest.goto(base+'index.html');await guest.locator('.menu-button').click();await guest.locator('#panel [data-panel="account"]').click();await guest.waitForURL('**/account.html');
 assert.deepEqual(errors,[]);console.log('PASS account: login/guest redirects, guest purchase, order detail, delivery simulation/reset, kit and coupon, search/filter, wishlist/profile, invalid ID, cross-tab logout, safe redirects, 30 responsive cases and zero JS errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
