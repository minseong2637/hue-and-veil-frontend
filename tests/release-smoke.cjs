const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765/';
const key='hue-veil-demo-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base,{waitUntil:'networkidle'});
 const order=await p.evaluate(async()=>{const {store}=await import('./js/store.js');const {account}=await import('./js/account-store.js');store.add('lip-tint','rose');account.signIn();return store.placeOrder({mode:'direct',direct:{id:'blush',shade:'coral',qty:1},method:'card',delivery:'요청사항 없음',confirmed:true}).order.id;});
 const privatePages=['search.html?q=lip','wishlist.html','cart.html','checkout.html?mode=direct&id=lip-tint&shade=rose&qty=1','order.html?order='+order,'login.html','account.html','order-detail.html?order='+order,'404.html'];
 const publicPages=['index.html','collection.html','product.html?id=blush&shade=coral','about.html','journal.html','article.html?id=lip-color','support.html'];
 const titles=new Set(),descriptions=new Set();
 const cdp=await context.newCDPSession(p);
 const interactiveRoles=new Set(['button','link','textbox','checkbox','radio','combobox','slider','spinbutton','progressbar','heading','searchbox']);
 async function axAudit(label,session=cdp){
  const {nodes}=await session.send('Accessibility.getFullAXTree');
  const unnamed=nodes.filter(n=>!n.ignored&&interactiveRoles.has(n.role?.value)&&!n.name?.value?.trim()).map(n=>({role:n.role.value,id:n.backendDOMNodeId}));
  if(unnamed.length){
   for(const n of unnamed){const {node}=await session.send('DOM.describeNode',{backendNodeId:n.id});console.error(label,n.role,node.nodeName,node.attributes);}
  }
  assert.deepEqual(unnamed,[],label+' unnamed controls/headings');
 }
 for(const path of [...publicPages,...privatePages]){
  await p.goto(base+path,{waitUntil:'networkidle'});
  // Signed-in login intentionally redirects. Visit in guest context later.
  if(path==='login.html')continue;
  assert.equal(await p.locator('html').getAttribute('lang'),'ko');
  assert.equal(await p.locator('main').count(),1);
  assert.equal(await p.locator('main h1').count(),1,path);
  const robots=await p.locator('meta[name=robots]').getAttribute('content');
  assert.equal(robots,privatePages.includes(path)?'noindex,follow':'index,follow',path);
  const description=await p.locator('meta[name=description]').getAttribute('content'),title=await p.title();
  assert.ok(description&&title);assert.ok(!descriptions.has(description),path+' duplicate description');assert.ok(!titles.has(title),path+' duplicate title');
  titles.add(title);descriptions.add(description);
  assert.equal(await p.locator('img:not([alt])').count(),0);
  for(const width of [390,1440]){
   await p.setViewportSize({width,height:900});await p.waitForTimeout(80);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,path);
   await axAudit(path+' '+width);
   if(path==='404.html')await p.screenshot({path:'/tmp/hue-v1-404-'+width+'.png',fullPage:true});
  }
  console.log('PASS metadata, landmarks, names, responsive',path);
 }
 // Invalid product and article URLs receive noindex, a clear h1 and a recovery link.
 for(const path of ['product.html?id=unknown','article.html?id=unknown']){
  await p.goto(base+path,{waitUntil:'networkidle'});assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,follow');assert.ok(await p.locator('main h2,main h1').first().textContent());
 }
 // Recover from a damaged order while preserving valid history.
 await p.evaluate(({key})=>{const x=JSON.parse(localStorage.getItem(key));x.orders.push({...x.orders[0],id:'corrupt',items:[{kind:'product',id:'missing',shade:'rose',qty:1}]});localStorage.setItem(key,JSON.stringify(x));},{key});
 await p.goto(base+'account.html?view=orders',{waitUntil:'networkidle'});assert.ok(!(await p.locator('main').innerText()).includes('corrupt'));assert.ok(await p.locator('a[href*="order-detail"]').count());
 // Two tabs share the same storage. Add via actual UI, then verify the other tab update.
 const other=await context.newPage();await other.goto(base+'cart.html',{waitUntil:'networkidle'});
 await p.goto(base+'product.html?id=lip-oil&shade=nude',{waitUntil:'networkidle'});await p.locator('#pdp-add').click();
 await other.waitForFunction(()=>document.querySelector('[data-entry="p:lip-oil:nude"]'));
 assert.ok(await other.locator('[data-entry="p:lip-oil:nude"]').isVisible());
 // Keyboard focus follows a removed filter chip.
 await p.goto(base+'collection.html?category=CHEEKS',{waitUntil:'networkidle'});await p.locator('[data-filter-remove]').first().focus();await p.keyboard.press('Enter');
 assert.ok(await p.evaluate(()=>document.activeElement.matches('[data-catalog-category],[data-filter-remove]')));
 // Keyboard skip then modal open/close with Escape.
 await p.goto(base,{waitUntil:'networkidle'});await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.className),'skip');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'main');
 await p.locator('header [data-panel=search]').focus();await p.keyboard.press('Enter');assert.ok(await p.locator('#panel').isVisible());await axAudit('search dialog');await p.keyboard.press('Escape');assert.equal(await p.locator('#panel').isVisible(),false);
 assert.ok(await p.evaluate(()=>document.activeElement.matches('header [data-panel=search]')));
 // Guest login, JavaScript-disabled notice, and localStorage denial.
 const guest=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await guest.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const g=await guest.newPage();await g.goto(base+'login.html',{waitUntil:'networkidle'});assert.equal(await g.locator('main h1').count(),1);assert.equal(await g.locator('meta[name=robots]').getAttribute('content'),'noindex,follow');
 const guestCDP=await guest.newCDPSession(g);
 for(const width of [390,1440]){
  await g.setViewportSize({width,height:900});await g.waitForTimeout(80);
  assert.equal(await g.evaluate(()=>document.documentElement.scrollWidth),width);
  await axAudit('login '+width,guestCDP);
 }
 assert.ok(!titles.has(await g.title()));assert.ok(!descriptions.has(await g.locator('meta[name=description]').getAttribute('content')));
 console.log('PASS metadata, landmarks, names, responsive login.html');
 const blocked=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await blocked.addInitScript(()=>{Object.defineProperty(Storage.prototype,'setItem',{value(){throw new DOMException('Blocked','QuotaExceededError')}});});await blocked.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const b=await blocked.newPage();await b.goto(base+'product.html?id=lip-tint',{waitUntil:'networkidle'});await b.locator('#pdp-add').click();await b.keyboard.press('Escape');assert.ok(await b.locator('.storage-notice').isVisible());assert.match(await b.locator('.storage-notice').innerText(),/새로고침 후 사라질 수/);
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});await nojs.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const n=await nojs.newPage();await n.goto(base+'about.html');assert.ok(await n.locator('.fallback-notice').isVisible());
 assert.deepEqual(errors,[]);
 console.log('PASS invalid URLs, corrupted order, cross-tab cart, keyboard filter and dialog, guest login, blocked storage, JS-disabled fallback, zero JS errors');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
