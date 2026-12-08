// Progressive enhancement: no content starts hidden. Observe once and animate only visible entry.
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const desktop=matchMedia('(min-width:1024px)');
const icon=(path)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const chevron=icon('<path d="m6 9 6 6 6-6"/>');
const arrowUp=icon('<path d="M12 19V5m-6 6 6-6 6 6"/>');
const pause=icon('<path d="M9 5v14M15 5v14"/>');
const play=icon('<path d="m9 5 11 7-11 7z"/>');

function initHeader(){
 const header=$('.site-header'), main=$('#main'), nav=$('.desktop-nav'), shop=$('a[href="collection.html"]',nav);
 if(!header||!main||!shop)return;
 const wrap=document.createElement('span');wrap.className='shop-nav-group';shop.before(wrap);wrap.append(shop);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='shop-menu-toggle';toggle.setAttribute('aria-label','상품 확장 메뉴');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','mega-menu');toggle.innerHTML=chevron;wrap.append(toggle);
 const menu=document.createElement('nav');menu.id='mega-menu';menu.className='mega-menu';menu.hidden=true;menu.setAttribute('aria-label','상품 확장 메뉴');
 menu.innerHTML=`<div class="container mega-inner">
 <div class="mega-group"><h2>SHOP BY CATEGORY</h2><a href="collection.html">전체 상품</a><a href="collection.html?category=LIPS">Lips · 립</a><a href="collection.html?category=CHEEKS">Cheeks · 치크</a><a href="collection.html?category=EYES">Eyes · 아이</a><a href="collection.html?category=FACE">Face · 페이스</a></div>
 <div class="mega-group"><h2>DISCOVER</h2><a href="collection.html?group=best">베스트셀러</a><a href="collection.html?group=new">신상품</a><a href="collection.html?group=sets">세트 상품</a><a href="index.html#finder">나만의 컬러 찾기</a></div>
 <div class="mega-group"><h2>HUE &amp; VEIL</h2><a href="about.html">브랜드 소개</a><a href="journal.html">컬러 저널</a><a href="support.html">고객센터</a></div>
 <a class="mega-feature" href="journal.html"><img src="assets/images/look-rose.webp" alt="" width="480" height="600" loading="lazy" decoding="async"><div><span class="eyebrow">COLOR JOURNAL</span><strong>Find your own hue.</strong><span>컬러 이야기 보기 →</span></div></a></div>`;
 // Append at the trigger position in DOM order, but span the sticky header visually.
 wrap.append(menu);
 const close=(restore=false)=>{if(menu.hidden)return;menu.hidden=true;toggle.setAttribute('aria-expanded','false');if(restore&&desktop.matches)toggle.focus({preventScroll:true});};
 const open=()=>{if(!desktop.matches)return;menu.hidden=false;toggle.setAttribute('aria-expanded','true');};
 toggle.addEventListener('click',()=>menu.hidden?open():close());
 toggle.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open();$('a',menu).focus();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();close(true);}});
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close();});
 document.addEventListener('focusin',e=>{if(!wrap.contains(e.target))close();});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 desktop.addEventListener('change',()=>close());
 // Handle keyboard/focus navigation into an open dialog as well.
 const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<span></span>';header.append(progress);
 const top=document.createElement('button');top.type='button';top.className='back-to-top';top.hidden=true;top.setAttribute('aria-label','페이지 맨 위로');top.innerHTML=arrowUp;document.body.append(top);
 if(!main.hasAttribute('tabindex'))main.tabIndex=-1;
 $('.skip')?.addEventListener('click',()=>{main.focus({preventScroll:true});});
 top.addEventListener('click',()=>{main.focus({preventScroll:true});window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});});
 let queued=false,lastHeight=-1,lift=0;
 function avoidControls(){
  if(desktop.matches||top.hidden){if(lift){lift=0;top.style.removeProperty('--top-lift');}return;}
  // Try the base position, then two higher positions. Do not cover a purchase button or link.
  const r=top.getBoundingClientRect(),control='a,button,input,select,textarea,summary,label,[role="button"]';
  const safe=offset=>{
   const y=r.top+lift-offset;
   if(y<header.offsetHeight+8)return false;
   return [y+4,y+r.height/2,y+r.height-4].every(py=>[r.left+4,r.right-4].every(px=>
    !document.elementsFromPoint(px,py).some(el=>!top.contains(el)&&el.closest(control))));
  };
  const next=[0,58,116,174].find(safe)??174;
  if(next!==lift){lift=next;top.style.setProperty('--top-lift',lift+'px');}
 }
 function update(){
  queued=false;const y=Math.max(0,window.scrollY), max=document.documentElement.scrollHeight-window.innerHeight;
  header.classList.toggle('is-scrolled',y>16);progress.firstElementChild.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;
  top.hidden=y<Math.max(480,window.innerHeight*.75);
  const h=header.offsetHeight;if(h!==lastHeight){lastHeight=h;document.documentElement.style.setProperty('--header-height',h+'px');}avoidControls();
 }
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);new ResizeObserver(schedule).observe(main);new ResizeObserver(schedule).observe(header);
 update();
}

function initMarquee(){
 const marquee=$('.marquee');if(!marquee)return;
 const button=document.createElement('button');button.type='button';button.className='marquee-toggle';button.setAttribute('aria-label','브랜드 메시지 자동 이동 일시정지');button.title='자동 이동 일시정지';button.innerHTML=pause;marquee.append(button);
 let paused=false;
 function render(){marquee.dataset.paused=String(paused);button.setAttribute('aria-label',paused?'브랜드 메시지 자동 이동 재생':'브랜드 메시지 자동 이동 일시정지');button.title=paused?'자동 이동 재생':'자동 이동 일시정지';button.innerHTML=paused?play:pause;button.hidden=reduced.matches;}
 button.addEventListener('click',()=>{paused=!paused;render();});reduced.addEventListener('change',render);render();
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{marquee.dataset.offscreen=String(!entry.isIntersecting);}).observe(marquee);
}

function initReveal(){
 // Only editorial copy/headers and photos on the homepage; focused descendants cancel entry motion.
 if(!$('#textures')||!('IntersectionObserver'in window)||!Element.prototype.animate)return;
 const targets=$$('main .section-heading, main .hero-copy, main .story-photo, main .editorial-copy, main .shade-copy').filter(el=>!el.closest('#textures')&&!el.closest('#finder')&&!el.closest('.look-card'));
 const running=new Map();const visited=new WeakSet();
 function cancel(el){running.get(el)?.cancel();running.delete(el);}
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){if(!entry.isIntersecting)continue;
   const el=entry.target;observer.unobserve(el);visited.add(el);if(reduced.matches||el.contains(document.activeElement))continue;
   // Start near visible state to avoid transient unreadable text. No fill after animation.
   const anim=el.animate([{opacity:.72,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:520,easing:'cubic-bezier(.22,.72,.28,1)'});
   running.set(el,anim);anim.onfinish=()=>running.delete(el);
  }
 },{threshold:.12,rootMargin:'0px 0px -12px 0px'});
 const configure=()=>{if(reduced.matches){observer.disconnect();for(const el of running.keys())cancel(el);}else for(const el of targets)if(!visited.has(el))observer.observe(el);};
 document.addEventListener('focusin',e=>{for(const el of running.keys())if(el.contains(e.target))cancel(el);});
 reduced.addEventListener('change',configure);configure();
}
export function initMotion(){initHeader();initMarquee();initReveal();}
