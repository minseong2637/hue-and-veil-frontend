import {productById,money} from './data.js';

// A rotating fan, not a static picture: this state drives positions, labels and the shop CTA.
export const textureItems=[
 {id:'lip-tint',name:'Velvet',description:'차분하고 부드러운 소프트 매트 컬러.'},
 {id:'lip-oil',name:'Gloss',description:'가볍게 겹쳐지는 투명하고 촉촉한 광택.'},
 {id:'blush',name:'Cream',description:'부드럽게 퍼지는 크림 타입의 생기.'},
 {id:'highlight',name:'Pearl',description:'은은한 빛을 더하는 펄과 듀이 피니시.'}
];
export const wrapFanIndex=(n,total=textureItems.length)=>((n%total)+total)%total;
export function fanSlots(active,total=textureItems.length){
 return Array.from({length:total},(_,i)=>{
  const place=wrapFanIndex(i-active+1,total),slot=place-(total-1)/2;
  return {index:i,slot,curve:Math.abs(slot)*Math.abs(slot)*10,depth:i===active?total+2:total-Math.abs(place-1),lift:i===active?-21:0,scale:i===active?1.075:1};
 });
}
export function gestureDirection(dx,dy,threshold=42){
 if(Math.abs(dx)<threshold||Math.abs(dx)<=Math.abs(dy)*1.25)return 0;
 return dx<0?1:-1;
}
export function initTextureFan(root=document.querySelector('[data-texture-fan]')){
 if(!root)return;
 const stage=root.querySelector('#texture-fan-stage'),cards=[...root.querySelectorAll('[data-fan-card]')],dots=[...root.querySelectorAll('[data-fan-dot]')],quick=root.querySelector('#fan-quick');
 if(cards.length!==textureItems.length)return;
 let active=0,drag=null,suppressClickUntil=0,opened=false,observer;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function openFan(){if(opened)return;opened=true;root.classList.add('fan-open');observer?.disconnect();}
 function render({focus=false}={}){
  const item=textureItems[active],product=productById(item.id);
  for(const pose of fanSlots(active)){
   const card=cards[pose.index],selected=pose.index===active;
   card.style.setProperty('--slot',pose.slot);
   card.style.setProperty('--curve',pose.curve);
   card.style.setProperty('--card-depth',pose.depth);
   card.style.setProperty('--lift',pose.lift+'px');
   card.style.setProperty('--card-scale',pose.scale);
   card.setAttribute('aria-pressed',String(selected));
   card.tabIndex=selected?0:-1;
   card.setAttribute('aria-label',item===textureItems[pose.index]?textureItems[pose.index].name+' 제형, 선택됨':textureItems[pose.index].name+' 제형 선택');
  }
  dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
  root.querySelector('#fan-kicker').textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0')+' · '+item.name.toUpperCase();
  root.querySelector('#fan-name').textContent=product.name;
  root.querySelector('#fan-description').textContent=item.description;
  root.querySelector('#fan-price').textContent=money(product.price);
  quick.dataset.quick=product.id;
  root.dataset.fanActive=String(active);
  if(focus)cards[active].focus({preventScroll:true});
 }
 function select(index,options={}){openFan();active=wrapFanIndex(index,cards.length);render(options);}
 root.classList.add('fan-enhanced');
 render();
 if(reduced.matches||!('IntersectionObserver'in window))openFan();
 else{
  observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))openFan();},{threshold:.28});
  observer.observe(stage);
 }
 root.addEventListener('focusin',openFan);
 root.addEventListener('click',e=>{
  const card=e.target.closest('[data-fan-card]'),dot=e.target.closest('[data-fan-dot]'),step=e.target.closest('[data-fan-step]');
  if(card){select(Number(card.dataset.fanCard));}
  else if(dot){select(Number(dot.dataset.fanDot));}
  else if(step){select(active+Number(step.dataset.fanStep));}
 });
 stage.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();select(e.key==='Home'?0:e.key==='End'?cards.length-1:active+(e.key==='ArrowRight'?1:-1),{focus:true});
 });
 // Only horizontal gestures are captured. Native vertical scrolling is preserved on touch screens.
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  openFan();drag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
 });
 stage.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.horizontal&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25){drag.horizontal=true;stage.classList.add('is-dragging');if(e.pointerType!=='touch'){try{stage.setPointerCapture(e.pointerId);}catch{}}}
  if(drag.horizontal){e.preventDefault();if(!reduced.matches)stage.style.setProperty('--drag-x',Math.max(-45,Math.min(45,dx*.27))+'px');}
 });
 function finishDrag(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return;
  const wasHorizontal=drag.horizontal,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag=null;stage.classList.remove('is-dragging');stage.style.removeProperty('--drag-x');
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  if(wasHorizontal){suppressClickUntil=performance.now()+350;if(!cancel){const direction=gestureDirection(dx,dy);if(direction)select(active+direction);}}
 }
 window.addEventListener('pointerup',e=>finishDrag(e));
 stage.addEventListener('pointercancel',e=>finishDrag(e,true));
 stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)finishDrag(e,true);});
 stage.addEventListener('click',e=>{if(performance.now()<suppressClickUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
 reduced.addEventListener?.('change',e=>{if(e.matches)openFan();});
}
