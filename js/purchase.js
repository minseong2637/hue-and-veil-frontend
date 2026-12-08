import {products,productById,shadeById,money,asset} from './data.js';
import {variantImage,detailURL} from './catalog-data.js';
import {store} from './store.js';
import {orderDetailURL} from './account-data.js';
import {notify} from './main.js';
import {cartEntries,reconcileSelection,totals,normalizeCoupon,directEntry,purchaseEntries,FREE_SHIPPING,COUPON,METHODS,DELIVERY} from './purchase-data.js';

const root=document.querySelector('#purchase-root'),page=document.querySelector('#main').dataset.page;
const q=(selector,el=root)=>el.querySelector(selector);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sessionKey='hue-veil-purchase-v1';
const readSession=()=>{try{return JSON.parse(sessionStorage.getItem(sessionKey))||{};}catch{return {};}};
let session=readSession(),coupon=normalizeCoupon(session.coupon),selection=session.selection;
const save=()=>{try{sessionStorage.setItem(sessionKey,JSON.stringify({selection,coupon}));}catch{}};
const entries=()=>cartEntries(store.bag,store.kits);
const selected=()=>{const rows=entries();selection=reconcileSelection(rows,selection);save();return rows.filter(e=>selection.selected.includes(e.key));};
const moneyLine=(label,value,cls='')=>'<div class="purchase-line '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
const intro=(title,label,description,step=0)=>`<section class="purchase-intro"><div class="container"><nav class="breadcrumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span>${page==='checkout'?'<a href="cart.html">장바구니</a><span>/</span>':''}<span aria-current="page">${label}</span></nav><p class="eyebrow">HUE &amp; VEIL / DEMO STORE</p><h1>${title}</h1><p>${description}</p>${step?`<ol class="purchase-steps" aria-label="주문 진행 단계">${['장바구니','주문 및 결제','주문 완료'].map((s,i)=>`<li ${i+1===step?'aria-current="step"':''}>${String(i+1).padStart(2,'0')} &nbsp;${s}</li>`).join('')}</ol>`:''}</div></section>`;
const empty=(title,description)=>`<div class="purchase-empty"><p class="eyebrow">YOUR COLOR EDIT</p><h2>${title}</h2><p>${description}</p><div class="purchase-actions"><a class="button" href="collection.html">쇼핑 계속하기</a><a class="button secondary" href="cart.html">장바구니 보기</a></div></div>`;
function itemMedia(id,shade){const p=productById(id);return `<a href="${detailURL(id,shade)}"><img class="purchase-thumb" src="${asset(variantImage(id,shade))}" alt="${p.name} · ${shadeById(shade).name}" width="104" height="120"></a>`;}
function rowBody(e,editable=false){
 if(e.kind==='kit')return `<div class="kit-thumbs">${e.items.map(x=>itemMedia(x.id,x.shade)).join('')}</div><div class="purchase-copy"><p class="eyebrow">BUILD YOUR KIT · ${e.rate}% OFF</p><h3>Your custom kit</h3>${e.items.map(x=>`<p>${productById(x.id).name} · ${shadeById(x.shade).name}</p>`).join('')}${editable?`<button class="text-button" data-purchase-remove="${safe(e.key)}">키트 삭제</button>`:''}</div><div class="purchase-price"><del>${money(e.subtotal)}</del><strong>${money(e.total)}</strong></div>`;
 const p=productById(e.id),shade=shadeById(e.shade);
 return `${itemMedia(e.id,e.shade)}<div class="purchase-copy"><p class="eyebrow">${p.category}</p><h3><a href="${detailURL(e.id,e.shade)}">${p.name}</a></h3><p>${shade.name} · ${money(p.price)}${editable?'':' · '+e.qty+'개'}</p>${editable?`<div class="purchase-row-controls"><div class="quantity"><button data-purchase-delta="-1" data-key="${e.key}" aria-label="${p.name} 수량 감소" ${e.qty===1?'disabled':''}>−</button><span>${e.qty}</span><button data-purchase-delta="1" data-key="${e.key}" aria-label="${p.name} 수량 증가" ${e.qty===99?'disabled':''}>+</button></div><button class="text-button" data-purchase-remove="${e.key}">삭제</button></div>`:''}</div><div class="purchase-price"><strong>${money(e.total)}</strong></div>`;
}
function summary(t,action='',showCoupon=false){
 return `<aside class="purchase-summary" aria-label="결제 금액"><p class="eyebrow">ORDER SUMMARY</p><h2>Order summary.</h2>${showCoupon?`<form id="coupon-form"><label for="coupon-code">할인 코드</label><div class="coupon-field"><input id="coupon-code" maxlength="30" placeholder="${COUPON}" value="${safe(coupon)}" autocomplete="off"><button class="button secondary" type="submit">적용</button></div><p class="purchase-note" id="coupon-message" role="status">${store.couponUsed?'신규 회원 쿠폰 사용 완료':t.couponValid?'WELCOME10 · 10% 적용 완료':'WELCOME10 · 첫 체험 주문 10% 할인'}</p>${coupon?'<button class="text-button" type="button" data-clear-coupon>쿠폰 해제</button>':''}</form>`:''}<div class="purchase-breakdown">${moneyLine('상품 금액',money(t.subtotal))}${moneyLine('키트 할인','− '+money(t.kitDiscount))}${moneyLine('쿠폰 할인','− '+money(t.couponDiscount))}${moneyLine('배송비',t.shipping?money(t.shipping):t.count?'무료':'0원')}${moneyLine('최종 결제 금액',money(t.total),'purchase-grand')}</div><p class="purchase-note">할인 후 상품 금액 50,000원 이상 무료배송</p>${action}<p class="purchase-note">포트폴리오용 가상 주문입니다. 실제 결제·배송은 진행되지 않습니다.</p></aside>`;
}
function renderCart(message=''){
 const rows=entries(),chosen=selected(),t=totals(chosen,coupon,store.couponUsed);
 const gap=Math.max(0,FREE_SHIPPING-t.net);
 root.innerHTML=intro('Your bag.','장바구니','마음에 담아둔 컬러를 한 번 더 확인해 보세요.',1)+`<section class="section"><div class="container purchase-grid"><div class="purchase-list"><div class="shipping-progress"><p>${!rows.length?'50,000원 이상 무료배송':gap?money(gap)+' 더 담으면 무료배송':'무료배송 기준을 달성했어요!'}</p><progress max="${FREE_SHIPPING}" value="${Math.min(t.net,FREE_SHIPPING)}" aria-label="무료배송 달성률"></progress></div>${rows.length?`<div class="selection-toolbar"><label class="purchase-check"><input id="select-all" type="checkbox" ${chosen.length===rows.length?'checked':''}> 전체 선택 (${chosen.length}/${rows.length})</label><button class="text-button" data-remove-selected ${!chosen.length?'disabled':''}>선택 삭제</button></div>${rows.map(e=>`<article class="purchase-row editable" data-entry="${safe(e.key)}"><label class="purchase-check"><input type="checkbox" data-select-key="${safe(e.key)}" aria-label="${e.kind==='kit'?'키트':productById(e.id).name} 선택" ${selection.selected.includes(e.key)?'checked':''}></label>${rowBody(e,true)}</article>`).join('')}`:'<div class="purchase-empty"><h2>Your bag is empty.</h2><p>아직 장바구니에 담긴 컬러가 없습니다.</p><a class="button" href="collection.html">컬러 둘러보기</a></div>'}<a class="text-button" href="collection.html">← 쇼핑 계속하기</a></div>${summary(t,`<button class="button" id="checkout-action" ${!chosen.length?'disabled':''}>선택 상품 주문하기 (${t.count})</button>`,true)}</div></section><section class="section purchase-recommend"><div class="container"><p class="eyebrow">THE COLOR EDIT</p><h2>Pairs beautifully.</h2><div class="purchase-recommend-grid">${products.filter(p=>!rows.some(e=>e.kind==='product'&&e.id===p.id)).slice(0,3).map(p=>`<article class="product-card"><a href="${detailURL(p.id)}"><img src="${asset(p.image)}" alt="${p.name}" loading="lazy" decoding="async"></a><h3>${p.name}</h3><p class="price">${money(p.price)}</p><button class="button secondary" data-quick="${p.id}">빠른 보기</button></article>`).join('')||'<a class="button secondary" href="collection.html">모든 상품 보기</a>'}</div></div></section>`;
 if(q('#select-all'))q('#select-all').indeterminate=chosen.length>0&&chosen.length<rows.length;
 if(message)q('#coupon-message').textContent=message;
}
const params=new URLSearchParams(location.search),mode=params.get('mode')||'cart',direct=directEntry(params);
let checkoutRows=[],checkoutCoupon='',submitting=false;
function renderCheckout(){
 const rows=mode==='direct'?(direct?[direct]:[]):mode==='cart'?selected():[];
 checkoutRows=rows;checkoutCoupon=mode==='cart'&&totals(rows,coupon,store.couponUsed).couponValid?coupon:'';
 if(!rows.length){root.innerHTML=intro('Checkout.','주문 및 결제','주문할 상품을 확인해 주세요.',2)+`<section class="section"><div class="container">${empty('Nothing to check out.','선택한 상품이 없거나 주문 정보가 올바르지 않습니다.')}</div></section>`;return;}
 const t=totals(rows,checkoutCoupon,store.couponUsed);
 root.innerHTML=intro('Checkout.','주문 및 결제','배송 정보와 결제 방법을 확인하고 가상 주문을 완료하세요.',2)+`<section class="section"><div class="container purchase-grid checkout-grid"><form id="checkout-form" class="checkout-form"><div class="demo-notice"><strong>DEMO CHECKOUT</strong><p>실제 개인정보나 카드 정보를 입력하지 마세요. 아래 버튼으로 가상 배송 정보를 채울 수 있습니다.</p></div><section class="checkout-block"><div class="checkout-heading"><h2>01. 배송 정보</h2><button type="button" id="fill-demo" class="button secondary">체험 정보 자동 입력</button></div><div class="checkout-fields"><label>받는 분<input id="demo-name" readonly placeholder="가상 수령인"></label><label>연락처<input id="demo-phone" readonly placeholder="가상 연락처"></label><label class="full-field">이메일<input id="demo-email" readonly placeholder="가상 이메일"></label><label class="full-field">배송 주소<input id="demo-address" readonly placeholder="가상 주소"></label><label class="full-field">배송 요청사항<select id="delivery">${DELIVERY.map(x=>`<option>${x}</option>`).join('')}</select></label></div></section><section class="checkout-block"><h2>02. 결제 방법</h2><fieldset><legend class="sr-only">가상 결제 수단</legend>${Object.entries(METHODS).map(([key,label],i)=>`<label class="purchase-check method-choice"><input type="radio" name="method" value="${key}" ${i===0?'checked':''}> ${label}</label>`).join('')}</fieldset><p class="purchase-note">결제 정보를 수집하거나 외부 결제 서비스에 연결하지 않습니다.</p></section><section class="checkout-block"><h2>03. 주문 확인</h2><label class="purchase-check agreement"><input type="checkbox" id="agreement"> 주문 상품과 금액을 확인했으며 가상 주문에 동의합니다.</label><p id="checkout-error" role="alert" class="purchase-error"></p></section></form><div class="checkout-aside"><section class="checkout-products"><h2>Selected items.</h2>${rows.map(e=>`<article class="purchase-row compact">${rowBody(e)}</article>`).join('')}</section>${summary(t,'<button class="button" type="submit" form="checkout-form" id="place-order">'+money(t.total)+' 가상 결제하기</button>')}${mode==='direct'?'<p class="purchase-note">바로 구매 · 기존 장바구니는 변경되지 않습니다.</p>':'<a class="text-button" href="cart.html">← 장바구니 수정</a>'}</div></div></section>`;
}
function renderOrder(){
 const order=store.orders.find(x=>x.id===params.get('order'));
 if(!order){root.innerHTML=intro('Order details.','주문 완료','저장된 가상 주문을 확인합니다.')+`<section class="section"><div class="container">${empty('Order not found.','이 브라우저에 해당 주문 기록이 없습니다.')}</div></section>`;return;}
 const date=new Date(order.createdAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
 root.innerHTML=intro('Thank you.','주문 완료','당신만의 컬러를 선택해 주셔서 감사합니다.',3)+`<section class="section"><div class="container order-layout"><div class="order-hero"><span class="order-check" aria-hidden="true">✓</span><p class="eyebrow">ORDER CONFIRMED</p><h2>Your hues are yours.</h2><p>가상 주문이 정상적으로 완료되었습니다.</p><p class="order-id">주문번호 <strong>${safe(order.id)}</strong></p><p class="purchase-note">${safe(date)} · 실제 결제 및 배송 없음</p></div><div class="purchase-grid"><section class="checkout-products"><h2>Order details.</h2>${order.items.map(e=>`<article class="purchase-row compact">${rowBody(e)}</article>`).join('')}<div class="order-delivery"><h3>가상 배송 및 결제</h3><p>가상 배송지 · ${safe(order.delivery)}</p><p>${METHODS[order.method]}</p></div></section>${summary(order.totals,'<a class="button" href="'+orderDetailURL(order.id)+'">주문 상세 보기</a><a class="button secondary" href="collection.html">쇼핑 계속하기</a><a class="button secondary" href="cart.html">장바구니 보기</a>')}</div></div></section>`;
}
function refocus(attr,value){[...root.querySelectorAll('['+attr+']')].find(x=>x.getAttribute(attr)===value)?.focus({preventScroll:true});}
if(page==='cart'){
 root.addEventListener('change',e=>{const b=e.target;if(b.id==='select-all'){selection.selected=b.checked?selection.seen.slice():[];save();renderCart();q('#select-all')?.focus();}else if(b.dataset.selectKey){const k=b.dataset.selectKey;selection.selected=b.checked?[...new Set([...selection.selected,k])]:selection.selected.filter(x=>x!==k);save();renderCart();refocus('data-select-key',k);}});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.purchaseDelta){const row=entries().find(x=>x.key===d.key);if(row?.kind==='product'){store.change(row.id,row.shade,Number(d.purchaseDelta));[...root.querySelectorAll('[data-purchase-delta]')].find(x=>x.dataset.key===d.key&&x.dataset.purchaseDelta===d.purchaseDelta&&!x.disabled)?.focus();}}
  if(d.purchaseRemove){const row=entries().find(x=>x.key===d.purchaseRemove);if(row){row.kind==='kit'?store.removeKit(row.id):store.remove(row.id,row.shade);notify('상품을 삭제했습니다.');q('#select-all')?.focus();}}
  if(d.removeSelected!==undefined){const rows=selected();if(rows.length&&confirm('선택한 상품을 장바구니에서 삭제할까요?')){rows.forEach(x=>x.kind==='kit'?store.removeKit(x.id):store.remove(x.id,x.shade));notify('선택 상품을 삭제했습니다.');}}
  if(d.clearCoupon!==undefined){coupon='';save();renderCart('쿠폰을 해제했습니다.');q('#coupon-code').focus();}
  if(b.id==='checkout-action'&&selected().length)location.href='checkout.html?mode=cart';
 });
 root.addEventListener('submit',e=>{if(e.target.id!=='coupon-form')return;e.preventDefault();const code=normalizeCoupon(q('#coupon-code').value);if(code!==COUPON||store.couponUsed||!selected().length){renderCart(!selected().length?'상품을 선택해 주세요.':store.couponUsed?'이미 사용한 쿠폰입니다.':'유효하지 않은 할인 코드입니다.');q('#coupon-code').focus();return;}coupon=code;save();renderCart('WELCOME10 · 10% 할인 적용 완료');q('#coupon-code').focus();});
 window.addEventListener('hue:change',()=>renderCart());renderCart();
}else if(page==='checkout'){
 renderCheckout();
 root.addEventListener('click',e=>{if(e.target.closest('#fill-demo')){q('#demo-name').value='체험 수령인';q('#demo-phone').value='000-0000-0000';q('#demo-email').value='demo@example.invalid';q('#demo-address').value='가상시 컬러로 100 (배송되지 않음)';q('#checkout-error').textContent='';}});
 root.addEventListener('submit',e=>{if(e.target.id!=='checkout-form')return;e.preventDefault();if(submitting)return;const error=q('#checkout-error');
 if(!q('#demo-name').value){error.textContent='체험 정보 자동 입력 버튼을 눌러 주세요.';q('#fill-demo').focus();return;}
 if(!q('#agreement').checked){error.textContent='가상 주문 동의가 필요합니다.';q('#agreement').focus();return;}
 submitting=true;q('#place-order').disabled=true;
 const result=store.placeOrder({mode,keys:checkoutRows.map(x=>x.key),direct,coupon:checkoutCoupon,method:new FormData(e.target).get('method'),delivery:q('#delivery').value,confirmed:true,expected:checkoutRows});
 if(!result.ok){submitting=false;q('#place-order').disabled=false;error.textContent=result.message;return;}
 if(mode==='cart'){coupon='';selection=reconcileSelection(entries(),selection);save();}
 location.replace('order.html?order='+encodeURIComponent(result.order.id));
 });
}else renderOrder();
window.addEventListener('pageshow',e=>{if(e.persisted&&page==='checkout')location.reload();});
