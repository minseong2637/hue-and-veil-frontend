import {setPageSEO} from './seo.js';
import {products,shades,productById,shadeById,money,asset} from './data.js';
import {store} from './store.js';
import {directCheckoutURL} from './purchase-data.js';
import {openPanel,closePanel,notify,cart} from './main.js';
import {categories,sorts,MAX_PRICE,available,variantImage,detailURL,collectionURL,filtersFromURL,filtersToURL,filterProducts,details,gallery} from './catalog-data.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const num=i=>String(i+1).padStart(2,'0');
const cardShades=new Map();
const shadeButtons=(scope,current,pid='')=>shades.map(s=>`<button class="swatch" data-shop-shade="${s.id}" data-shop-scope="${scope}" ${pid?`data-shop-id="${pid}"`:''} aria-label="${s.name}" aria-pressed="${s.id===current}" type="button"><img src="${asset(s.id==='rose'&&s.id!==current?'rose-default.svg':s.icon)}" alt="" width="44" height="44"></button>`).join('');
function card(p,defaultShade='rose'){
 const shade=cardShades.get(p.id)||defaultShade,href=detailURL(p.id,shade);
 return `<article class="product-card" data-shop-product="${p.id}"><a class="product-card-media" href="${href}"><img src="${asset(variantImage(p.id,shade))}" alt="${p.name} · ${shadeById(shade).name}" width="480" height="600" loading="lazy" decoding="async"><span class="badge">NEW</span></a><h3><a href="${href}">${p.name}</a></h3><p class="price">${money(p.price)}</p><div class="swatches" aria-label="${p.name} 색상" role="group">${shadeButtons('card',shade,p.id)}</div><button class="button secondary" data-quick="${p.id}" data-quick-shade="${shade}">빠른 보기</button></article>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-shop-scope="card"]');if(!b)return;const id=b.dataset.shopId,shade=b.dataset.shopShade,p=productById(id),el=b.closest('[data-shop-product]');cardShades.set(id,shade);$$('[data-shop-shade]',el).forEach(x=>{x.setAttribute('aria-pressed',String(x===b));if(x.dataset.shopShade==='rose')$('img',x).src=asset(x===b?'rose-selected.svg':'rose-default.svg');});const img=$('img', $('.product-card-media',el));img.src=asset(variantImage(id,shade));img.alt=p.name+' · '+shadeById(shade).name;$$('a',el).forEach(a=>a.href=detailURL(id,shade));$('[data-quick]',el).dataset.quickShade=shade;});
function initCollection(){
 let f=filtersFromURL(new URLSearchParams(location.search)),desktopCols=3,tabletCols=3,mobileCols=2;
 const sidebar=$('#catalog-sidebar'),grid=$('#catalog-grid'),sort=$('#catalog-sort'),mobile=matchMedia('(max-width:767px)'),tablet=matchMedia('(min-width:768px) and (max-width:1023px)');
 const panelHTML=scope=>`<div class="filter-panel" data-filter-panel="${scope}"><div class="filter-head"><h2>필터</h2><button class="text-button" data-filter-reset>초기화</button></div><details class="filter-group" open><summary>카테고리</summary><div class="filter-options">${categories.map(c=>`<label class="filter-option"><input type="checkbox" data-filter="categories" value="${c}"> ${c[0]+c.slice(1).toLowerCase()} <small>${products.filter(p=>p.category===c).length}</small></label>`).join('')}</div></details><details class="filter-group" open><summary>컬러</summary><div class="filter-options">${shades.map(s=>`<label class="filter-option"><input type="checkbox" data-filter="shades" value="${s.id}"> ${s.name} <small>${products.filter(p=>available(p.id,s.id)).length}</small></label>`).join('')}</div></details><details class="filter-group" open><summary>가격</summary><div class="dual-range"><div class="range-fill"></div><input type="range" data-price="min" aria-label="최소 가격" min="0" max="${MAX_PRICE}" step="1000"><input type="range" data-price="max" aria-label="최대 가격" min="0" max="${MAX_PRICE}" step="1000"></div><div class="range-labels"><output data-range-label="min"></output><output data-range-label="max"></output></div></details><details class="filter-group" open><summary>재고</summary><div class="filter-options"><label class="filter-option"><input type="checkbox" data-filter="stock"> 구매 가능 <small>${products.filter(p=>shades.some(s=>available(p.id,s.id))).length}</small></label></div></details>${scope==='mobile'?'<button class="button" data-close>결과 보기</button>':''}</div>`;
 sidebar.innerHTML=panelHTML('desktop');
 sort.innerHTML=sorts.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
 $('#category-tabs').innerHTML=[['all','전체 상품'],...categories.map(x=>[x,x])].map(([id,label])=>`<button class="pill" data-catalog-category="${id}" aria-pressed="false">${label}</button>`).join('');
 const groupLabel={best:'BEST SELLERS',new:'NEW ARRIVALS',sets:'MINI & SETS'};
 function chips(){return [...f.categories.map(x=>['categories',x,x]),...f.shades.map(x=>['shades',x,shadeById(x).name]),...(f.min!==0||f.max!==MAX_PRICE?[['price','',money(f.min)+' – '+money(f.max)]]:[]),...(f.stock?[['stock','','구매 가능']]:[]),...(f.group!=='all'?[['group',f.group,groupLabel[f.group]]]:[])];}
 function syncPanels(){
  $$('[data-filter-panel]').forEach(el=>{
   $$('[data-filter]',el).forEach(i=>i.checked=i.dataset.filter==='stock'?f.stock:f[i.dataset.filter].includes(i.value));
   $$('[data-price]',el).forEach(i=>{i.value=f[i.dataset.price];i.setAttribute('aria-valuetext',money(Number(i.value)));});
   const range=$('.dual-range',el);range.style.setProperty('--range-min',f.min/MAX_PRICE*100+'%');range.style.setProperty('--range-max',f.max/MAX_PRICE*100+'%');
   $$('[data-range-label]',el).forEach(o=>o.textContent=money(f[o.dataset.rangeLabel]));
  });
 }
 function syncGrid(){const options=mobile.matches?[2,1]:tablet.matches?[3,2]:[3,4],current=mobile.matches?mobileCols:tablet.matches?tabletCols:desktopCols;grid.style.setProperty('--columns',current);$('.grid-switch').innerHTML='보기: '+options.map(n=>`<button data-cols="${n}" aria-label="${n}열 보기" aria-pressed="${n===current}">${n}열</button>`).join(' / ');}
 function render(writeURL=true){
  syncPanels();sort.value=f.sort;syncGrid();
  const filtered=filterProducts(f);const ct=chips();
  $('#catalog-count').textContent='전체 '+filtered.length+'개 상품';$('#catalog-displayed').textContent=`${filtered.length}개 상품 중 ${filtered.length}개 표시`;
  $('#mobile-filter').textContent='필터 ('+ct.length+')';
  $('#collection-crumb').setAttribute('aria-current','page');$('#collection-crumb').textContent=f.categories.length===1?f.categories[0]:f.group!=='all'?groupLabel[f.group]:'All products';
  $$('[data-catalog-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.catalogCategory==='all'?f.categories.length===0:f.categories.includes(b.dataset.catalogCategory))));
  $('#active-filters').innerHTML=ct.map(([type,value,label])=>`<button class="filter-chip" data-filter-remove="${type}" data-filter-value="${value}" aria-label="${safe(label)} 제거">${safe(label)} ×</button>`).join('');
  if(f.shades.length)filtered.forEach(p=>{const chosen=cardShades.get(p.id);if(!f.shades.includes(chosen))cardShades.set(p.id,f.shades[0]);});
  grid.innerHTML=filtered.length?filtered.map(p=>card(p)).join(''):'<div class="empty-catalog"><h2>No colors found.</h2><p>선택한 조건에 맞는 상품이 없습니다. 필터를 변경해 보세요.</p><button class="button secondary" data-filter-reset>필터 초기화</button></div>';
  $('.page-number').hidden=!filtered.length;
  if(writeURL){const p=filtersToURL(f);history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);}
 }
 function reset(){f=filtersFromURL(new URLSearchParams());cardShades.clear();render();}
 document.addEventListener('change',e=>{
  const el=e.target,d=el.dataset;if(d.filter){const k=d.filter;if(k==='stock')f.stock=el.checked;else f[k]=el.checked?[...new Set([...f[k],el.value])]:f[k].filter(x=>x!==el.value);render();}
  if(el===sort){f.sort=sort.value;render();}
 });
 document.addEventListener('input',e=>{
  const el=e.target,d=el.dataset;if(d.price){const v=Number(el.value);if(d.price==='min')f.min=Math.min(v,f.max);else f.max=Math.max(v,f.min);render();}
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.filterOpen!==undefined){openPanel('상품 필터',panelHTML('mobile'),'filter');syncPanels();}
  if(d.filterReset!==undefined)reset();
  if(d.catalogCategory){f.categories=d.catalogCategory==='all'?[]:[d.catalogCategory];f.group='all';render();}
  if(d.filterRemove){const k=d.filterRemove;if(k==='price'){f.min=0;f.max=MAX_PRICE;}else if(k==='stock')f.stock=false;else if(k==='group')f.group='all';else f[k]=f[k].filter(x=>x!==d.filterValue);render();($('[data-filter-remove]')||$('[data-catalog-category][aria-pressed=true]'))?.focus({preventScroll:true});}
  if(d.cols){const n=Number(d.cols);if(mobile.matches)mobileCols=n;else if(tablet.matches)tabletCols=n;else desktopCols=n;syncGrid();$('[data-cols="'+n+'"]').focus({preventScroll:true});}
 });
 mobile.addEventListener('change',syncGrid);tablet.addEventListener('change',syncGrid);window.addEventListener('popstate',()=>{f=filtersFromURL(new URLSearchParams(location.search));render(false);});render(false);
}
const sampleReviews=[
 {title:'매일 손이 가는 컬러',body:'가볍게 색을 더할 수 있는 로즈 컬러.',shade:'rose',rating:5},
 {title:'자연스러운 색감',body:'부드러운 컬러를 일상에 더하는 느낌.',shade:'nude',rating:5},
 {title:'다양한 무드',body:'다른 룩에 컬러를 조합해 보는 재미.',shade:'coral',rating:5}
];
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function readReviews(id){
 try{const all=JSON.parse(localStorage.getItem('hue-veil-demo-reviews-v1'))||{},rows=all[id];return Array.isArray(rows)?rows.filter(x=>typeof x?.title==='string'&&typeof x.body==='string'&&x.title.length<=60&&x.body.length<=500&&Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5&&shadeById(x.shade)).slice(-20):[];}catch{return [];}
}
function saveReview(id,row){let all={};try{all=JSON.parse(localStorage.getItem('hue-veil-demo-reviews-v1'))||{};}catch{};try{all[id]=[...readReviews(id),row].slice(-20);localStorage.setItem('hue-veil-demo-reviews-v1',JSON.stringify(all));return true;}catch{return false;}}
function initProduct(){
 const params=new URLSearchParams(location.search),p=productById(params.get('id')||'lip-tint');
 if(!p){setPageSEO({title:'Product not found — HUE & VEIL',description:'존재하지 않는 가상 상품입니다.',noindex:true});$('#main').innerHTML='<section class="section"><div class="container section-stack"><h1>Product not found.</h1><p>존재하지 않는 상품입니다.</p><a class="button self-start" href="collection.html">전체 상품 보기</a></div></section>';return;}
 const d=details[p.id],lightbox=$('#lightbox'),primary=$('#pdp-primary')||$('.pdp-primary'),sticky=$('#sticky-purchase');
 let shade=shadeById(params.get('shade'))?.id||'rose',qty=1,photo=0,rating=0,localReviews=readReviews(p.id);
 setPageSEO({title:p.name+' — HUE & VEIL',description:d.desc+' 가상 상품 체험 페이지.',path:'product.html?id='+encodeURIComponent(p.id),image:'assets/images/'+p.image});
 $('#pdp-breadcrumbs').innerHTML=`<a href="index.html">홈</a><span>/</span><a href="collection.html">Shop</a><span>/</span><a href="${collectionURL(p.category)}">${p.category[0]+p.category.slice(1).toLowerCase()}</a><span>/</span><span aria-current="page">${p.name}</span>`;
 $('#pdp-name').textContent=p.name;$('#pdp-price').textContent=money(p.price);$('#pdp-description').textContent=d.desc;
 $('#pdp-accordions').innerHTML=[['상품 정보',d.volume+' · 가상 상품의 디자인 및 구성 예시입니다.'],['사용 방법',d.use+' 체험용 제품 안내입니다.'],['배송 및 교환','50,000원 이상 무료배송 기준의 체험용 정책입니다. 실제 구매, 배송, 교환은 진행되지 않습니다.']].map(([title,body],i)=>`<details class="pdp-accordion" ${i===0?'open':''}><summary>${title}</summary><p>${body}</p></details>`).join('');
 $('#pdp-related').innerHTML=products.filter(x=>x.id!==p.id).map(x=>card(x)).join('');
 function currentGallery(){return gallery(p.id,shade);}
 function updateWish(){const saved=store.wishlist.includes(p.id);$('#pdp-wish').textContent=saved?'위시리스트 해제':'위시리스트 추가';$('#pdp-wish').setAttribute('aria-pressed',String(saved));}
 function renderImage(){
  const list=currentGallery(),src=list[photo],label=['패키지','컬러 디테일','룩 이미지'][photo],count=num(photo)+' / '+String(list.length).padStart(2,'0');
  const img=$('#pdp-image');img.src=asset(src);img.alt=p.name+' '+shadeById(shade).name+' '+label;$('#pdp-image-count').textContent=count;
  $$('[data-pdp-photo]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pdpPhoto)===photo)));
  $('#lightbox-title').textContent=p.name+' · '+count;$('#lightbox-count').textContent=count;$('#lightbox-image').src=asset(src);$('#lightbox-image').alt=img.alt;
 }
 function renderQty(){$('#pdp-quantity').textContent=qty;$$('[data-pdp-qty]').forEach(b=>b.disabled=Number(b.dataset.pdpQty)<0?qty===1:qty===99);$('#sticky-description').textContent=shadeById(shade).name+' · '+qty+'개 · '+money(p.price*qty);}
 function renderShade(writeURL=true){
  const s=shadeById(shade),list=currentGallery(),stock=available(p.id,shade);
  $('#pdp-shade').textContent=s.name;
  for(const id of ['#pdp-swatches','#story-swatches']){const el=$(id);if(!el.children.length)el.innerHTML=shadeButtons('pdp',shade);else $$('[data-shop-shade]',el).forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.shopShade===shade));if(b.dataset.shopShade==='rose')$('img',b).src=asset(shade==='rose'?'rose-selected.svg':'rose-default.svg');});}
  $('#pdp-thumbs').innerHTML=list.map((src,i)=>`<button class="pdp-thumb" data-pdp-photo="${i}" aria-label="상품 이미지 ${i+1}" aria-pressed="${photo===i}"><img src="${asset(src)}" alt="" width="108" height="108"></button>`).join('');
  $('#pdp-story-image').src=asset(p.id==='lip-tint'?list[1]:list[0]);$('#pdp-story-image').alt=p.name+' 컬러 디테일';$('#sticky-image').src=asset(list[0]);$('#sticky-name').textContent=p.name;
  $('#pdp-stock').textContent=stock?'구매 가능 · 체험용 재고':'품절 · 체험용 재고';
  $$('[data-pdp-add],[data-buy-now]').forEach(b=>b.disabled=!stock);
  renderImage();renderQty();updateWish();
  if(writeURL){const u=new URL(location.href);u.searchParams.set('id',p.id);u.searchParams.set('shade',shade);history.replaceState(null,'',u.pathname+u.search+u.hash);}
 }
 function renderReviews(){
  const rows=[...sampleReviews,...localReviews],average=rows.reduce((n,x)=>n+x.rating,0)/rows.length,label=stars(Math.round(average))+' · 예시 리뷰 '+rows.length+'개';
  $('#pdp-rating-label').textContent=label;$('#pdp-review-count').textContent=label;
  $('#pdp-review-list').innerHTML=rows.map(x=>`<article class="pdp-review-item"><p class="review-stars" role="img" aria-label="${x.rating}점 / 5점">${stars(x.rating)}</p><h3>${safe(x.title)}</h3><p class="muted">${shadeById(x.shade).name} · 예시 리뷰</p><p>${safe(x.body)}</p></article>`).join('');
 }
 function addSelected(){if(!available(p.id,shade))return;store.add(p.id,shade,qty);notify('장바구니에 담았습니다.');cart();}
 function reviewForm(){
  rating=0;openPanel('리뷰 작성',`<form id="pdp-review-form" class="review-form"><article class="panel-row"><img src="${asset(variantImage(p.id,shade))}" alt="${p.name}"><div><h3>${p.name}</h3><p>${shadeById(shade).name} · ${money(p.price)}</p><p class="eyebrow">체험용 리뷰</p></div></article><p>별점 선택</p><div class="rating-picker" aria-label="별점 선택" role="group">${[1,2,3,4,5].map(n=>`<button type="button" data-review-rating="${n}" aria-label="${n}점" aria-pressed="false">☆</button>`).join('')}</div><label>제목<input name="title" maxlength="60" required placeholder="컬러가 마음에 들어요"></label><label>리뷰 내용<textarea name="body" maxlength="500" required placeholder="색상과 패키지 디자인이 마음에 들어요."></textarea></label><p class="muted">실제 구매 후기와 무관하며 이 브라우저에만 저장됩니다. 개인정보는 입력하지 마세요.</p><button class="button" type="submit">예시 리뷰 저장</button><p id="review-form-message" aria-live="polite"></p></form>`,'review');
 }
 function movePhoto(delta){photo=(photo+delta+currentGallery().length)%currentGallery().length;renderImage();}
 function openLightbox(){renderImage();lightbox.showModal();document.body.style.overflow='hidden';}
 lightbox.addEventListener('close',()=>{if(!$('#panel').open)document.body.style.overflow='';});
 lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
 lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1);}if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1);}});
 let touch;
 for(const el of [primary,$('.lightbox-image-wrap')]){el.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true});el.addEventListener('touchend',e=>{if(touch===undefined)return;const dx=e.changedTouches[0].clientX-touch;touch=undefined;if(Math.abs(dx)>50)movePhoto(dx>0?-1:1);},{passive:true});}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const x=b.dataset;
  if(x.shopScope==='pdp'){shade=x.shopShade;photo=0;renderShade();}
  if(x.pdpPhoto!==undefined){photo=Number(x.pdpPhoto);renderImage();}
  if(x.pdpQty){qty=Math.max(1,Math.min(99,qty+Number(x.pdpQty)));renderQty();}
  if(x.pdpAdd!==undefined||x.directToBag!==undefined)addSelected();
  if(x.pdpWish!==undefined){store.toggleWish(p.id);updateWish();notify(store.wishlist.includes(p.id)?'위시리스트에 저장했습니다.':'위시리스트에서 삭제했습니다.');}
  if(x.lightbox!==undefined)openLightbox();
  if(x.lightboxClose!==undefined)lightbox.close();
  if(x.galleryStep)movePhoto(Number(x.galleryStep));
  if(x.buyNow!==undefined&&available(p.id,shade))openPanel('바로 구매 · 체험',`<div class="panel-stack"><article class="panel-row"><img src="${asset(variantImage(p.id,shade))}" alt="${p.name}"><div><h3>${p.name}</h3><p>${shadeById(shade).name} · ${qty}개</p><p class="price">${money(p.price*qty)}</p></div></article><p>선택한 상품만 주문합니다. 기존 장바구니는 유지됩니다.</p><a class="button" href="${directCheckoutURL(p.id,shade,qty)}">바로 구매 · 주문 진행</a><button class="button secondary" data-direct-to-bag>장바구니에 담아 계속하기</button><button data-close class="button secondary">계속 쇼핑하기</button></div>`,'buy');
  if(x.reviewForm!==undefined)reviewForm();
  if(x.reviewRating){rating=Number(x.reviewRating);$$('[data-review-rating]').forEach(el=>{const n=Number(el.dataset.reviewRating);el.textContent=n<=rating?'★':'☆';el.setAttribute('aria-pressed',String(n===rating));});}
 });
 document.addEventListener('submit',e=>{if(e.target.id!=='pdp-review-form')return;e.preventDefault();const fd=new FormData(e.target),title=String(fd.get('title')||'').trim(),body=String(fd.get('body')||'').trim();if(!rating||!title||!body){$('#review-form-message').textContent='별점, 제목, 내용을 모두 입력해 주세요.';return;}const row={title:title.slice(0,60),body:body.slice(0,500),shade,rating};const saved=saveReview(p.id,row);localReviews=[...localReviews,row].slice(-20);renderReviews();closePanel();notify(saved?'예시 리뷰를 저장했습니다.':'예시 리뷰를 추가했습니다. 새로고침하면 사라질 수 있습니다.');});
 window.addEventListener('hue:change',updateWish);
 const updateSticky=()=>{const rect=$('#pdp-add').getBoundingClientRect(),footer=$('.footer').getBoundingClientRect();const show=rect.bottom<$('.site-header').getBoundingClientRect().bottom&&footer.top>0;sticky.hidden=!show;document.body.classList.toggle('has-sticky',show);};
 window.addEventListener('scroll',updateSticky,{passive:true});window.addEventListener('resize',updateSticky);
 renderShade(false);renderReviews();updateSticky();
}
const page=$('#main').dataset.page;if(page==='collection')initCollection();if(page==='product')initProduct();
