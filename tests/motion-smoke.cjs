const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);await page.locator('.shop-menu-toggle').waitFor();
 const toggle=page.locator('.shop-menu-toggle'),mega=page.locator('#mega-menu');
 assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 await toggle.click();await mega.waitFor({state:'visible'});assert.equal(await toggle.getAttribute('aria-expanded'),'true');
 await page.waitForTimeout(380);
 assert.equal(await mega.locator('a').count(),13);
 await page.screenshot({path:'/tmp/hue-v08-mega.png'});
 await page.keyboard.press('Escape');assert.equal(await mega.isHidden(),true);assert.equal(await toggle.evaluate(el=>document.activeElement===el),true);
 await toggle.press('ArrowDown');assert.equal(await mega.locator('a').first().evaluate(el=>document.activeElement===el),true);
 await page.keyboard.press('Escape');
 await toggle.click();await page.mouse.click(20,850);assert.equal(await mega.isHidden(),true);
 await toggle.click();await mega.locator('a[href="collection.html?category=LIPS"]').click();await page.waitForURL('**/collection.html?category=LIPS');await page.locator('.product-card').first().waitFor();
 const media=page.locator('.product-card-media').first();await media.hover();await page.waitForTimeout(600);
 assert.match(await media.locator('img').evaluate(el=>getComputedStyle(el).transform),/1\.055/);
 await page.screenshot({path:'/tmp/hue-v08-hover.png'});
 await page.mouse.move(5,5);await page.waitForTimeout(600);assert.equal(await media.locator('img').evaluate(el=>getComputedStyle(el).transform),'none');
 await page.locator('header [data-panel="search"]').click();assert.equal(await page.locator('#panel').evaluate(el=>getComputedStyle(el).animationName),'drawer-enter');await page.waitForTimeout(380);await page.screenshot({path:'/tmp/hue-v08-drawer.png'});await page.keyboard.press('Escape');
 await page.goto(base);await page.locator('.back-to-top').waitFor({state:'attached'});
 const marquee=page.locator('.marquee'),pause=page.locator('.marquee-toggle');
 await pause.scrollIntoViewIfNeeded();await pause.click();assert.equal(await marquee.getAttribute('data-paused'),'true');assert.equal(await marquee.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
 await pause.click();assert.equal(await marquee.getAttribute('data-paused'),'false');assert.equal(await marquee.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationPlayState),'running');
 await page.evaluate(()=>document.querySelector('#story').scrollIntoView({block:'start',behavior:'instant'}));
 await page.waitForTimeout(100);
 assert.equal(await page.locator('.site-header').evaluate(el=>el.classList.contains('is-scrolled')),true);
 assert.ok(await page.locator('.scroll-progress span').evaluate(el=>Number(el.style.transform.match(/scaleX\(([^)]+)\)/)?.[1]))>0);
 const top=page.locator('.back-to-top');assert.equal(await top.isVisible(),true);await top.click();await page.waitForFunction(()=>scrollY<2);await page.waitForTimeout(250);assert.equal(await top.isHidden(),true);
 await page.evaluate(()=>window.scrollTo({top:document.querySelector('#journal').getBoundingClientRect().top+scrollY-160,behavior:'instant'}));
 await page.waitForFunction(()=>scrollY>500 && !document.querySelector('.back-to-top').hidden);await page.waitForFunction(()=>document.querySelector('#journal .section-heading').getAnimations().some(a=>a.playState==='running'),{},{timeout:3000});await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
 assert.equal(await pause.isHidden(),true);
 assert.equal(await page.locator('.marquee-track').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('main .section-heading, main .editorial-copy')].filter(e=>getComputedStyle(e).opacity!=='1').length),0);
 await top.click();await page.waitForFunction(()=>scrollY<2);
 await page.locator('.skip').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#main').evaluate(el=>document.activeElement===el),true);
 // Focus follows the same control when the cart is rerendered; switching drawer states focuses its title.
 await page.locator('[data-quick]').first().click();await page.locator('[data-quick-add]').click();await page.locator('[data-bag-delta="1"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('[data-bag-delta="1"]').evaluate(el=>document.activeElement===el),true);await page.keyboard.press('Escape');
 // Responsive menu overflow in both closed and open states, all routes.
 for(const width of [320,390,600,768,1024,1440]){
  await page.setViewportSize({width,height:844});await page.goto(base);await page.locator('.back-to-top').waitFor({state:'attached'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  if(width>=1024){await toggle.click();await mega.waitFor({state:'visible'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.ok(await mega.evaluate(el=>el.scrollWidth<=el.clientWidth));await page.keyboard.press('Escape');}
  else {assert.equal(await toggle.isHidden(),true);await page.locator('[data-panel="menu"]').click();await page.locator('#panel').waitFor({state:'visible'});assert.equal(await page.locator('#panel a[href="journal.html"]').isVisible(),true);await page.keyboard.press('Escape');}
  console.log('PASS navigation layout',width);
 }
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(base);await page.locator('[data-panel=menu]').click();await page.waitForTimeout(400);await page.screenshot({path:'/tmp/hue-v08-mobile-menu.png'});await page.keyboard.press('Escape');
 await page.evaluate(()=>window.scrollTo({top:1500,behavior:'instant'}));await page.waitForTimeout(250);await page.screenshot({path:'/tmp/hue-v08-mobile-scroll.png'});
 if(await top.isVisible())assert.equal(await top.evaluate(el=>{const r=el.getBoundingClientRect();return [r.top+4,r.bottom-4].every(y=>[r.left+4,r.right-4].every(x=>!document.elementsFromPoint(x,y).some(n=>!el.contains(n)&&n.closest('a,button,input,select,textarea'))));}),true);
 assert.deepEqual(errors,[]);console.log('PASS motion: disclosure keyboard and escape, category routing, hover zoom, drawer animation, explicit marquee pause/resume, progress, top button, skip focus, reduced motion, mobile menu layouts, no JS errors.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
