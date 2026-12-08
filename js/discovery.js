import {products,productById,shades,shadeById,money,asset} from './data.js';
import {store} from './store.js';
import {categories,detailURL,variantImage,available} from './catalog-data.js';
import {searchProducts,searchOptions,searchURL,searchSorts,popularQueries,matchedShade,normalizeQuery} from './discovery-data.js';
import {notify,cart} from './main.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const page=$('#main').dataset.page;
const chosen=new Map();
let searchState=searchOptions(new URLSearchParams(location.search));
const shadeFor=p=>chosen.get(p.id)||(page==='search'?matchedShade(searchState.query,p.id):'rose');
const heart=(p,saved)=>`<button type="button" class="discovery-heart" data-discovery-wish="${p.id}" aria-pressed="${saved}" aria-label="${p.name} 위시리스트">${saved?'♥':'♡'}</button>`;
function card(p,inWish=false){
 const shade=shadeFor(p),saved=store.wishlist.includes(p.id),href=detailURL(p.id,shade);
 return `<article class="product-card" data-discovery-product="${p.id}">
 <a class="product-card-media" href="${href}"><img src="${asset(variantImage(p.id,shade))}" width="480" height="600" loading="lazy" decoding="async" alt="${p.name} · ${shadeById(shade).name}"></a>
 ${heart(p,saved)}
 <div class="discovery-card-meta"><span>${p.category}</span><span>${p.finish}</span></div><h3><a href="${href}">${p.name}</a></h3><p class="price">${money(p.price)}</p>
 <div class="swatches" aria-label="${p.name} 컬러" role="group">${shades.map(s=>`<button type="button" class="swatch" data-discovery-shade="${s.id}" aria-pressed="${s.id===shade}" aria-label="${s.name}"><img src="${asset(s.id==='rose'&&shade!=='rose'?'rose-default.svg':s.icon)}" alt="" width="44" height="44"></button>`).join('')}</div>
 <div class="discovery-actions"><button type="button" class="button secondary" data-quick="${p.id}" data-quick-shade="${shade}">빠른 보기</button>${inWish?`<button type="button" class="button" data-discovery-add="${p.id}" ${available(p.id,shade)?'':'disabled'}>장바구니 담기</button><button type="button" class="text-button discovery-remove" data-discovery-wish="${p.id}" aria-label="${p.name} 찜 해제">찜 해제</button>`:''}</div></article>`;
}
function syncHearts(){
 $$('[data-discovery-wish].discovery-heart').forEach(b=>{const saved=store.wishlist.includes(b.dataset.discoveryWish);b.setAttribute('aria-pressed',String(saved));b.textContent=saved?'♥':'♡';});
}
function renderSearch(){
 const {query,category,sort}=searchState,all=searchProducts(query),results=searchProducts(query,category,sort);
 $('#full-search-input').value=query;
 $('#search-heading').textContent=query?'“'+query+'” 검색 결과':'All colors.';
 $('#search-count').textContent=results.length+'개 상품';
 $('#search-sort').value=sort;
 $('#search-categories').innerHTML=[['all','전체'],...categories.map(c=>[c,c])].map(([id,label])=>`<button type="button" class="discovery-pill" data-search-category="${id}" aria-pressed="${id===category}">${label} (${id==='all'?all.length:all.filter(p=>p.category===id).length})</button>`).join('');
 $('#search-grid').innerHTML=results.length?results.map(p=>card(p)).join(''):'<div class="discovery-empty"><span class="empty-symbol" aria-hidden="true">○</span><h3>No colors found.</h3><p>다른 상품명이나 컬러를 검색하거나 필터를 초기화해 보세요.</p><button type="button" class="button secondary" data-search-reset>검색 초기화</button><a href="collection.html">전체 상품 둘러보기 ↗</a></div>';
}
function setSearch(state,resetShade=false){
 if(resetShade)chosen.clear();
 searchState=state;
 const next=searchURL(state.query,state.category,state.sort);
 if(next!==location.pathname.split('/').pop()+location.search)history.pushState(null,'',next);
 renderSearch();
}
function renderWishlist(){
 const saved=store.wishlist.map(productById).filter(Boolean),suggestions=products.filter(p=>!store.wishlist.includes(p.id)).slice(0,4);
 $('#wish-total').textContent=String(saved.length).padStart(2,'0');
 $('#wish-status').textContent=saved.length+'개 상품이 저장되어 있습니다.';
 $('#wish-grid').innerHTML=saved.length?saved.map(p=>card(p,true)).join(''):'<div class="discovery-empty"><span class="empty-symbol" aria-hidden="true">♡</span><h3>Save a little color.</h3><p>아직 저장한 상품이 없어요. 마음에 드는 상품의 하트를 눌러 나만의 컬렉션을 만들어 보세요.</p><a class="button" href="collection.html">상품 둘러보기</a></div>';
 $('#wish-recommendations').hidden=!suggestions.length;
 $('#wish-suggestions').innerHTML=suggestions.map(p=>card(p)).join('');
}
function updateShade(el,b){
 const id=el.dataset.discoveryProduct,shade=b.dataset.discoveryShade,p=productById(id);
 chosen.set(id,shade);
 $$('[data-discovery-shade]',el).forEach(x=>{x.setAttribute('aria-pressed',String(x===b));if(x.dataset.discoveryShade==='rose')$('img',x).src=asset(x===b?'rose-selected.svg':'rose-default.svg');});
 const img=$('.product-card-media img',el);img.src=asset(variantImage(id,shade));img.alt=p.name+' · '+shadeById(shade).name;
 $$('a',el).forEach(a=>a.href=detailURL(id,shade));$('[data-quick]',el).dataset.quickShade=shade;
 const add=$('[data-discovery-add]',el);if(add)add.disabled=!available(id,shade);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.discoveryShade){updateShade(b.closest('[data-discovery-product]'),b);return;}
 if(d.discoveryWish){const id=d.discoveryWish;store.toggleWish(id);const saved=store.wishlist.includes(id);notify(saved?'위시리스트에 저장했습니다.':'위시리스트에서 삭제했습니다.');if(page==='wishlist'){const replacement=$$('[data-discovery-wish]').find(x=>x.dataset.discoveryWish===id);(replacement||$('#wish-grid a')||$('.discovery-result-heading a'))?.focus({preventScroll:true});}return;}
 if(d.discoveryAdd){const p=productById(d.discoveryAdd),shade=shadeFor(p);if(available(p.id,shade)){store.add(p.id,shade);notify('장바구니에 담았습니다.');cart();}return;}
 if(page==='search'){
  if(d.searchCategory){setSearch({...searchState,category:d.searchCategory});$$( '[data-search-category]').find(x=>x.dataset.searchCategory===d.searchCategory)?.focus({preventScroll:true});}
  if(d.searchPopular){setSearch({query:d.searchPopular,category:'all',sort:'relevance'},true);}
  if(d.searchReset!==undefined){setSearch({query:'',category:'all',sort:'relevance'},true);$('#full-search-input').focus();}
 }
});
if(page==='search'){
 $('#popular-searches').innerHTML=popularQueries.map(q=>`<button type="button" class="discovery-pill" data-search-popular="${q}">${q}</button>`).join('');
 $('#search-sort').innerHTML=searchSorts.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
 $('#full-search-form').addEventListener('submit',e=>{e.preventDefault();setSearch({query:normalizeQuery($('#full-search-input').value),category:'all',sort:'relevance'},true);});
 $('#search-sort').addEventListener('change',e=>setSearch({...searchState,sort:e.target.value}));
 window.addEventListener('popstate',()=>{searchState=searchOptions(new URLSearchParams(location.search));chosen.clear();renderSearch();});
 window.addEventListener('hue:change',syncHearts);renderSearch();
}else{
 let lastSaved=store.wishlist.join(',');
 window.addEventListener('hue:change',()=>{const next=store.wishlist.join(',');if(next!==lastSaved){lastSaved=next;renderWishlist();}else syncHearts();});
 renderWishlist();
}
