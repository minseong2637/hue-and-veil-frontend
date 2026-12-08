const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const errors=[];
 try{
 const url=process.env.TEST_URL||'http://127.0.0.1:8765/';
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 const root=p.locator('[data-texture-fan]'),stage=p.locator('#texture-fan-stage'),card=i=>p.locator('[data-fan-card="'+i+'"]'),dot=i=>p.locator('[data-fan-dot="'+i+'"]');
 const active=async i=>{
  assert.equal(await root.getAttribute('data-fan-active'),String(i));
  assert.equal(await card(i).getAttribute('aria-pressed'),'true');
  assert.equal(await dot(i).getAttribute('aria-current'),'true');
  assert.equal(await root.locator('[data-fan-card][aria-pressed=true]').count(),1);
  assert.equal(await root.locator('[data-fan-dot][aria-current=true]').count(),1);
  assert.equal(await p.locator('#fan-quick').getAttribute('data-quick'),['lip-tint','lip-oil','blush','highlight'][i]);
 };
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await root.locator('.fan-enhanced').count();await root.waitFor({state:'attached'});
 await p.waitForFunction(()=>document.querySelector('[data-texture-fan]').classList.contains('fan-enhanced'));
 assert.equal(await root.evaluate(el=>el.classList.contains('fan-open')),false);
 const closed=await card(0).evaluate(el=>getComputedStyle(el).transform);
 await stage.scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('[data-texture-fan]').classList.contains('fan-open'));
 await p.waitForTimeout(700);
 assert.notEqual(await card(0).evaluate(el=>getComputedStyle(el).transform),closed);
 for(const width of [320,390,600,768,1024,1440]){
  await p.setViewportSize({width,height:900});await p.waitForTimeout(700);
  const b=await stage.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,cards:[...el.querySelectorAll('button')].map(c=>{const b=c.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,transform:getComputedStyle(c).transform};})};});
  assert.equal(b.width,b.scroll,'overflow at '+width);
  assert.equal(new Set(b.cards.map(c=>c.transform)).size,4);
  for(const c of b.cards){assert.ok(c.left>=b.left-2&&c.right<=b.right+2,'card clipped at '+width);}
  console.log('PASS fan layout',width);
 }
 await active(0);await p.locator('[data-fan-step="1"]').click();await active(1);
 await p.locator('[data-fan-step="-1"]').click();await active(0);
 await p.locator('[data-fan-step="-1"]').click();await active(3);
 await dot(2).click();await active(2);await stage.scrollIntoViewIfNeeded();
 await p.waitForTimeout(700);
 // Select a genuinely visible point on the card instead of forcing a click through an overlap.
 const point=await card(1).evaluate(el=>{const r=el.getBoundingClientRect();for(let y=r.top+8;y<r.bottom-8;y+=8)for(let x=r.left+8;x<r.right-8;x+=8)if(document.elementFromPoint(x,y)?.closest('[data-fan-card]')===el)return {x,y};return null;});
 assert.ok(point,'non-selected card can be clicked');await p.mouse.click(point.x,point.y);await active(1);
 await card(1).focus();await p.keyboard.press('ArrowRight');await active(2);assert.equal(await card(2).evaluate(el=>document.activeElement===el),true);
 await p.keyboard.press('End');await active(3);await p.keyboard.press('Home');await active(0);
 await p.keyboard.press('ArrowLeft');await active(3);
 await p.mouse.move(0,0);await stage.scrollIntoViewIfNeeded();await p.waitForTimeout(700);
 async function swipe(dx,dy=0){let b=await stage.boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.48;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:10});await p.mouse.up();await p.waitForTimeout(720);}
 await swipe(-100);await active(0);
 await swipe(100);await active(3);
 await swipe(24);await active(3);
 await dot(2).click();await active(2);await stage.scrollIntoViewIfNeeded();
 await p.locator('#fan-quick').click();assert.match(await p.locator('#panel-content').innerText(),/Petal Cream Blush/);
 await p.keyboard.press('Escape');
 console.log('PASS entrance animation, next/previous wrap, dots, visible card click, keyboard & focus, drag both directions, short-drag rejection, product quick view.');
 const mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const m=await mobile.newPage();m.on('pageerror',e=>errors.push(e.message));
 await m.goto(url,{waitUntil:'domcontentloaded'});const ms=m.locator('#texture-fan-stage');await ms.scrollIntoViewIfNeeded();await m.waitForTimeout(800);const cdp=await mobile.newCDPSession(m),b=await ms.boundingBox(),x=b.x+b.width*.55,y=b.y+b.height*.48;
 const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await touch('touchStart',x,y);for(let i=1;i<=8;i++){await touch('touchMove',x-i*12,y);await m.waitForTimeout(22);}await touch('touchEnd');await m.waitForTimeout(750);
 assert.equal(await m.locator('[data-texture-fan]').getAttribute('data-fan-active'),'1');
 await m.locator('[data-fan-dot="3"]').tap();assert.equal(await m.locator('[data-texture-fan]').getAttribute('data-fan-active'),'3');
 console.log('PASS mobile Chromium real touch swipe and tap.');
 const reduced=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),r=await reduced.newPage();r.on('pageerror',e=>errors.push(e.message));await r.goto(url,{waitUntil:'domcontentloaded'});await r.waitForFunction(()=>document.querySelector('[data-texture-fan]').classList.contains('fan-open'));
 assert.equal(await r.locator('[data-fan-card="0"]').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
 await r.locator('[data-fan-step="1"]').click();assert.equal(await r.locator('[data-texture-fan]').getAttribute('data-fan-active'),'1');
 assert.deepEqual(errors,[]);
 console.log('PASS reduced-motion compatibility and zero JavaScript runtime errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
