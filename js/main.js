import {initMotion} from './motion.js';
import {products,shades,productById,shadeById,money,asset} from './data.js';
import {store} from './store.js';
import {account} from './account-store.js';
import {initEditorial} from './editorial.js';
import {initTextureFan} from './texture-fan.js';
import {searchProducts,searchURL,matchedShade} from './discovery-data.js';
import {variantImage,detailURL,collectionURL} from './catalog-data.js';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const panel=$('#panel'), panelContent=$('#panel-content'), rail=$('#product-rail');
let collection='best',category='all',studioShade='rose',selectedSpot='lip-tint',spotOpen=true,activePanel='',previewId='',previewShade='rose',previewQty=1,toastTimer;
const cardShades=new Map();
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function notify(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2200);}
const storageNotice=document.createElement('div');
storageNotice.className='container storage-notice';storageNotice.setAttribute('role','status');storageNotice.hidden=true;
$('#main').before(storageNotice);
function updateCounts(){
 storageNotice.hidden=store.persistent;
 storageNotice.textContent=store.persistent?'':'브라우저 저장소를 사용할 수 없어 현재 화면의 변경사항은 새로고침 후 사라질 수 있습니다. 가상 주문을 완료하려면 브라우저 저장 설정을 확인해 주세요.';
 $$('[data-bag-count]').forEach(el=>el.textContent=store.count);$$('[data-wish-count]').forEach(el=>el.textContent=store.wishlist.length);}
function swatches(scope,selected){return shades.map(s=>`<button type="button" class="swatch" data-shade="${s.id}" data-scope="${scope}" aria-label="${s.name}" aria-pressed="${s.id===selected}"><img src="${asset(s.id==='rose'&&s.id!==selected?'rose-default.svg':s.icon)}" alt="" width="44" height="44"></button>`).join('');}
function setSwatchSelection(root,id){$$('.swatch',root).forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.shade===id));if(b.dataset.shade==='rose')$('img',b).src=asset(id==='rose'?'rose-selected.svg':'rose-default.svg');});}
function productCard(p){const shade=cardShades.get(p.id)||'rose';return `<article class="product-card" data-product="${p.id}"><a class="product-card-media" href="${detailURL(p.id,shade)}"><img src="${asset(variantImage(p.id,shade))}" width="480" height="600" loading="lazy" decoding="async" alt="${p.name} 패키지"><span class="badge">NEW</span></a><h3><a href="${detailURL(p.id,shade)}">${p.name}</a></h3><p class="price">${money(p.price)}</p><div class="swatches" aria-label="${p.name} 색상 선택" role="group">${swatches('card',shade)}</div><button class="button secondary" data-quick="${p.id}">빠른 보기</button></article>`;}
function renderRail(){const list=products.filter(p=>(category==='all'||p.category===category)&&(collection==='all'||p.groups.includes(collection)));rail.innerHTML=list.length?list.map(productCard).join(''):'<p>표시할 상품이 없습니다.</p>';rail.scrollLeft=0;$('#collection-status').textContent=`${list.length}개 상품`;$$('[data-collection]', $('.collection-tabs')).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===collection)));updateRail();}
function updateRail(){const cards=$$('.product-card',rail);const first=cards.findIndex(c=>c.offsetLeft+c.offsetWidth>rail.offsetLeft+rail.scrollLeft+5);const shown=Math.max(1,Math.min(cards.length,Math.round(rail.clientWidth/((cards[0]?.offsetWidth||rail.clientWidth)+16))));const start=Math.max(0,first);$('#rail-position').textContent=cards.length?`${String(start+1).padStart(2,'0')} — ${String(Math.min(cards.length,start+shown)).padStart(2,'0')}`:'00 — 00';$('[data-scroll="-1"]').disabled=rail.scrollLeft<2;$('[data-scroll="1"]').disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2;}
function chooseSpot(id){selectedSpot=id;spotOpen=true;$$('[data-spot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.spot===id)));renderSpot();}
function renderSpot(){const p=productById(selectedSpot), el=$('#hotspot-preview');el.innerHTML=spotOpen?`<div class="hotspot-product"><img src="${asset(p.image)}" alt="${p.name}" width="76" height="92"><div><p class="pname">${p.name}</p><p>${money(p.price)}</p><p class="muted">3가지 컬러</p></div></div><a class="button secondary" href="${detailURL(p.id)}">상품 자세히 보기</a><button class="button" data-add="${p.id}" data-add-shade="rose">장바구니 담기</button>`:'';}
function artText(text,x,y,width,size,style=''){return `<span class="art-text ${style}" style="left:${x}px;top:${y}px;width:${width}px;font-size:${size}px">${text}</span>`;}
function artwork(s){return `<div class="artwork" role="img" aria-label="Soft Veil Lip Tint ${s.name} 컬러와 패키지" style="--shade-dark:${s.dark};--shade-mid:${s.mid};--shade-light:${s.light}">
<img class="art-light" src="${asset('soft-light.svg')}" alt=""><img class="art-platform" src="${asset('studio-platform.svg')}" alt="">
<div class="carton-side"></div><div class="carton-front"></div><div class="art-strip"></div>
${artText('HUE &amp; VEIL',423.5,119,95,15,'serif center')}${artText('SOFT VEIL',423.5,184,97,11,'center')}${artText('LIP TINT',423.5,200,97,9,'center')}${artText(s.id.toUpperCase(),423.5,408,97,9,'center inverse')}
<img class="art-shadow" src="${asset('ambient-shadow.svg')}" alt=""><div class="bottle"></div><div class="shine"></div><div class="cap"></div><div class="seam"></div>
${artText('HUE &amp; VEIL',567,283,124,15,'serif center inverse')}${artText('SOFT VEIL',567,319,124,13,'center inverse')}${artText('LIP TINT',567,337,124,11,'center inverse')}${artText(s.name,567,359,124,12,'center inverse')}${artText('4.5 mL',567,379,124,10,'center inverse')}
${artText('SOFT VEIL LIP TINT',42,72,280,14,'berry')}${artText(s.name,42,111,300,37,'serif')}<div class="art-sample"></div><img class="art-token" src="${asset(s.token)}" alt="">${artText(s.id.toUpperCase(),82,322,200,17,'berry')}${artText('PACKAGE MOCKUP / COLOR STUDY',42,429,300,11,'berry')}
</div>`;}
function updateArtScale(){const e=$('#shade-media');e.style.setProperty('--art-scale',e.clientWidth/720);}
function renderShade(){const s=shadeById(studioShade);$('#shade-name').textContent='선택한 컬러: '+s.name;setSwatchSelection($('#studio-swatches'),s.id);$('#shade-media').innerHTML=s.id==='rose'?'<img id="shade-rose" loading="lazy" decoding="async" src="assets/images/shade-rose.webp" width="720" height="520" alt="Soft Veil Lip Tint Rose Veil 컬러와 패키지">':artwork(s);$('#shade-add').disabled=!s.stock;$('#shade-add').textContent=s.stock?'선택한 컬러 담기':'품절';updateArtScale();}
function openPanel(title,body,kind){
 const wasOpen=panel.open,previousKind=activePanel,previous=document.activeElement;
 const restore=wasOpen&&panelContent.contains(previous);
 // Preserve keyboard focus across the cart/quick-view rerender; don't steal it from other content.
 const keys=restore?Object.entries(previous.dataset):[];
 activePanel=kind;$('#panel-title').textContent=title;panelContent.innerHTML=body;
 if(!wasOpen){panel.showModal();document.body.style.overflow='hidden';}
 else if(restore){
  const match=previousKind===kind&&keys.length?$$('button,a,input,select,textarea',panelContent).find(el=>el.tagName===previous.tagName&&keys.every(([key,value])=>el.dataset[key]===value)):null;
  (match&&!match.disabled?match:$('#panel-title')).focus({preventScroll:true});
 }
 if(!wasOpen||previousKind!==kind)panel.scrollTop=0;
}
function closePanel(){if(panel.open)panel.close();}
$('#panel-title').tabIndex=-1;
$$('header [data-panel]:not([data-panel=account])').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','panel');});
panel.addEventListener('close',()=>{activePanel='';document.body.style.overflow='';});
panel.addEventListener('click',e=>{if(e.target===panel)closePanel();});
function quick(id,shade='rose'){previewId=id;previewShade=shade;previewQty=1;renderQuick();}
function renderQuick(){const p=productById(previewId),s=shadeById(previewShade);openPanel('상품 빠른 보기',`<div class="panel-stack"><img class="panel-product-image" id="quick-image" src="${asset(variantImage(p.id,s.id))}" width="480" height="600" alt="${p.name} 대표 이미지"><p class="eyebrow">SOFT COLOR EDIT</p><h2>${p.name}</h2><p class="price">${money(p.price)}</p><p>${p.finish} · 색상: <span id="quick-shade-name">${s.name}</span></p><div class="swatches" aria-label="상품 색상" role="group">${swatches('quick',s.id)}</div><div class="quantity"><button data-quick-qty="-1" aria-label="수량 감소">−</button><span id="quick-qty">${previewQty}</span><button data-quick-qty="1" aria-label="수량 증가">+</button></div><button class="button" data-quick-add>장바구니 담기</button><button class="button secondary" data-wish="${p.id}">${store.wishlist.includes(p.id)?'찜 해제':'위시리스트 추가'}</button><a class="button secondary" id="quick-detail" href="${detailURL(p.id,s.id)}">상품 상세 페이지 보기</a><p class="shade-note">체험용 가상 상품입니다.</p></div>`,'quick');}
function cart(){const rows=store.bag,kits=store.kits;openPanel('Your bag.',`<div class="panel-stack"><p>${store.total>=50000?'무료배송 기준 달성':'50,000원 이상 무료배송'}</p>${rows.length?rows.map(x=>{const p=productById(x.id),s=shadeById(x.shade);return `<article class="panel-row"><img src="${asset(variantImage(p.id,s.id))}" alt="${p.name}"><div><h3><a href="${detailURL(p.id,s.id)}">${p.name}</a></h3><p>${s.name} · ${money(p.price)}</p><div class="quantity"><button data-bag-delta="-1" data-id="${p.id}" data-variant="${s.id}" aria-label="수량 감소">−</button><span>${x.qty}</span><button data-bag-delta="1" data-id="${p.id}" data-variant="${s.id}" aria-label="수량 증가">+</button></div><p>${money(p.price*x.qty)}</p><button class="text-button" data-remove="${p.id}" data-variant="${s.id}">삭제</button></div></article>`;}).join(''):kits.length?'':'<p>장바구니가 비어 있습니다.</p>'}${kits.map(k=>`<article class="panel-stack kit-cart"><h3>YOUR KIT · ${k.rate}% 할인</h3>${k.items.map(x=>`<p>${productById(x.id).name} · ${shadeById(x.shade).name}</p>`).join('')}<p>상품 합계 ${money(k.subtotal)} · 할인 −${money(k.discount)}</p><p class="price">${money(k.total)}</p><button class="button secondary" data-remove-kit="${safe(k.id)}">키트 삭제</button></article>`).join('')}<div class="panel-total"><span>상품 합계</span><span>${money(store.total)}</span></div><button class="button secondary" data-close>쇼핑 계속하기</button><a class="button" href="cart.html">장바구니 전체 보기 · 주문하기</a><p class="shade-note">가상 주문 체험 · 실제 결제 없음</p></div>`,'bag');}
function wishlist(){openPanel('Saved for you.',`<div class="panel-stack">${store.wishlist.length?store.wishlist.map(id=>{const p=productById(id);return `<article class="panel-row"><img src="${asset(p.image)}" alt="${p.name}"><div><h3><a href="${detailURL(p.id)}">${p.name}</a></h3><p>${money(p.price)}</p><button class="button secondary" data-quick="${id}">빠른 보기</button><button class="text-button" data-wish="${id}">찜 해제</button></div></article>`;}).join(''):'<p>저장한 상품이 없습니다.</p>'}<a class="button" href="wishlist.html">위시리스트 전체 보기</a><button class="button secondary" data-close>쇼핑 계속하기</button></div>`,'wishlist');}
function renderSearch(query=''){const result=searchProducts(query);const link=$('#search-all');link.href=searchURL(query);$('#search-results').innerHTML=`<p>${result.length}개 상품</p>`+(result.length?result.map(p=>{const shade=matchedShade(query,p.id);return `<article class="panel-row"><img src="${asset(variantImage(p.id,shade))}" alt="${p.name}"><div><h3><a href="${detailURL(p.id,shade)}">${p.name}</a></h3><p>${money(p.price)}</p><button class="button secondary" data-quick="${p.id}" data-quick-shade="${shade}">빠른 보기</button></div></article>`;}).join(''):'<p>일치하는 상품이 없습니다. 다른 상품명이나 컬러를 검색해 보세요.</p>');}
function search(){openPanel('Search.', '<div class="panel-stack"><form class="panel-stack" action="search.html" method="get" role="search"><label for="search-input">상품명 또는 컬러</label><input id="search-input" name="q" type="search" maxlength="100" placeholder="예: Lip" autocomplete="off"><button class="button" type="submit">검색 결과 보기</button></form><a class="button secondary" id="search-all" href="search.html">전체 검색 결과 보기</a><div id="search-results" class="panel-stack" aria-live="polite"></div></div>','search');renderSearch();$('#search-input').focus();}
function menu(){openPanel('Menu.', '<nav class="menu-list" aria-label="모바일 메뉴"><a href="collection.html">SHOP</a><a href="collection.html?category=LIPS">LIPS</a><a href="collection.html?category=CHEEKS">CHEEKS</a><a href="collection.html?category=EYES">EYES</a><a href="collection.html?category=FACE">FACE</a><a href="index.html#finder" data-close>FIND YOUR HUE</a><button data-panel="search">검색</button><button data-panel="wishlist">위시리스트</button><a href="search.html">검색 페이지</a><a href="wishlist.html">위시리스트 전체 보기</a><a href="about.html">브랜드 소개</a><a href="journal.html">저널</a><a href="support.html">고객센터</a><button data-panel="account">계정</button></nav>','menu');}
const handlers={menu,search,bag:cart,wishlist,account:()=>{location.href=account.signedIn?'account.html':'login.html';}};
function add(id,shade,qty=1){store.add(id,shade,qty);notify('장바구니에 담았습니다.');}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 const d=b.dataset;
 if(d.close!==undefined){closePanel();return;}
 if(d.panel){handlers[d.panel]?.();return;}
 if(d.copy){try{await navigator.clipboard.writeText(d.copy);notify('WELCOME10 쿠폰을 복사했습니다.');}catch{notify('쿠폰 코드: WELCOME10');}return;}
 if(d.category&&!rail){location.href=collectionURL(d.category);return;}
 if(d.category){category=d.category;collection='all';renderRail();if(panel.open)closePanel();if(b.tagName==='BUTTON')$('#collections').scrollIntoView();return;}
 if(d.collection){category='all';collection=d.collection;renderRail();return;}
 if(d.spot){chooseSpot(d.spot);if(matchMedia('(max-width:1023px)').matches)quick(d.spot);return;}
 if(d.scroll){const c=$('.product-card',rail);rail.scrollBy({left:Number(d.scroll)*((c?.offsetWidth||rail.clientWidth)+16),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return;}
 if(d.shade){if(d.scope==='studio'){studioShade=d.shade;renderShade();}else if(d.scope==='quick'){previewShade=d.shade;setSwatchSelection(b.closest('.swatches'),d.shade);$('#quick-shade-name').textContent=shadeById(d.shade).name;$('#quick-image').src=asset(variantImage(previewId,d.shade));$('#quick-image').alt=productById(previewId).name+' · '+shadeById(d.shade).name;$('#quick-detail').href=detailURL(previewId,d.shade);}else if(d.scope==='card'){const id=b.closest('[data-product]').dataset.product;cardShades.set(id,d.shade);const card=b.closest('[data-product]');const image=$('.product-card-media img',card);image.src=asset(variantImage(id,d.shade));image.alt=productById(id).name+' · '+shadeById(d.shade).name;$$('a',card).forEach(a=>a.href=detailURL(id,d.shade));setSwatchSelection(b.closest('.swatches'),d.shade);}return;}
 if(d.quick){quick(d.quick,d.quickShade||cardShades.get(d.quick)||'rose');return;}
 if(d.add){add(d.add,d.addShade||'rose');return;}
 if(d.quickQty){previewQty=Math.max(1,Math.min(99,previewQty+Number(d.quickQty)));$('#quick-qty').textContent=previewQty;return;}
 if(d.quickAdd!==undefined){add(previewId,previewShade,previewQty);cart();return;}
 if(d.wish){store.toggleWish(d.wish);if(activePanel==='wishlist')wishlist();else b.textContent=store.wishlist.includes(d.wish)?'찜 해제':'위시리스트 추가';return;}
 if(d.bagDelta){store.change(d.id,d.variant,Number(d.bagDelta));cart();return;}
 if(d.removeKit){store.removeKit(d.removeKit);cart();return;}
 if(d.remove){store.remove(d.remove,d.variant);cart();return;}
 if(b.id==='shade-add'){add('lip-tint',studioShade);return;}
 if(b.id==='shade-detail'){location.href=detailURL('lip-tint',studioShade);}
});
document.addEventListener('input',e=>{if(e.target.id==='search-input')renderSearch(e.target.value);});
$('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();$('#newsletter-status').textContent='구독 체험이 완료되었습니다. 실제 이메일은 저장하거나 전송하지 않습니다.';e.currentTarget.reset();});
function syncAccountLabel(){$$('header [data-panel="account"]').forEach(b=>{b.setAttribute('aria-label',account.signedIn?'마이페이지 열기':'체험 계정 로그인');b.title=account.signedIn?'마이페이지':'체험 계정 로그인';});}
window.addEventListener('hue:account-change',syncAccountLabel);
syncAccountLabel();
window.addEventListener('hue:change',updateCounts);
window.addEventListener('hue:external-change',()=>{if(activePanel==='bag')cart();else if(activePanel==='wishlist')wishlist();});
updateCounts();
if(rail){rail.addEventListener('scroll',updateRail,{passive:true});window.addEventListener('resize',updateRail);new ResizeObserver(updateArtScale).observe($('#shade-media'));$('#studio-swatches').innerHTML=swatches('studio',studioShade);renderRail();renderSpot();renderShade();initEditorial({openPanel,notify,cart});initTextureFan();}
initMotion();
export {openPanel,notify,cart,quick,closePanel};
