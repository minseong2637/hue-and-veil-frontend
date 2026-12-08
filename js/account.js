import {productById,shadeById,money,asset} from './data.js';
import {variantImage,detailURL} from './catalog-data.js';
import {store} from './store.js';
import {account} from './account-store.js';
import {DEMO_PROFILE,ORDER_STAGES,orderDetailURL,accountURL,accountView,safeReturn,loginURL,orderStage,orderProducts,filterOrders,displayDate} from './account-data.js';
import {METHODS} from './purchase-data.js';
import {notify} from './main.js';

const root=document.querySelector('#account-root');
const page=document.querySelector('#main').dataset.page;
const params=new URLSearchParams(location.search);
const view=accountView(params.get('view'));
const next=safeReturn(params.get('next'));
const detailId=params.get('order')||'';
const currentRoute=page==='detail'?orderDetailURL(detailId):accountURL(view);
const $=(s,r=root)=>r.querySelector(s);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=n=>String(n).padStart(2,'0');
const statuses=()=>account.statuses;
const stageBadge=order=>`<span class="account-status" data-stage="${orderStage(order,statuses())}">${ORDER_STAGES[orderStage(order,statuses())]}</span>`;
const intro=(title,label,description)=>`<section class="account-intro"><div class="container">
 <nav class="breadcrumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span>${page==='detail'?'<a href="account.html">마이페이지</a><span>/</span>':''}<span aria-current="page">${label}</span></nav>
 <p class="eyebrow">YOUR HUE ACCOUNT</p><h1>${title}</h1><p>${description}</p></div></section>`;
const loginNotice=`<p class="account-note">서버 인증 없이 이 브라우저의 체험 상태만 저장합니다. 실제 이메일, 비밀번호 또는 개인정보를 입력하지 않습니다.</p>`;

function renderLogin(){
 root.innerHTML=`<section class="section account-login"><div class="container login-layout">
  <img class="login-editorial" src="${asset('finder-portrait.webp')}" alt="자연스러운 색조 메이크업을 한 HUE &amp; VEIL 모델" width="628" height="620">
  <div class="login-card"><p class="eyebrow">YOUR HUE ACCOUNT</p>
   <h1>Welcome back.</h1><h2>로그인</h2>
   <p>가입 없이 체험 계정으로 주문 내역과 위시리스트를 확인할 수 있어요.</p>
   <form id="login-form"><label for="demo-email">체험 이메일</label><input id="demo-email" type="email" value="${DEMO_PROFILE.email}" readonly autocomplete="off">
    <label for="demo-mode">로그인 방식</label><input id="demo-mode" value="DEMO ONLY · 비밀번호 불필요" readonly>
    <button class="button" type="submit" id="demo-login">체험 계정 로그인</button>
    <p id="login-error" role="alert" class="purchase-error" hidden></p>
   </form>
   <div class="account-divider"></div>${loginNotice}<a href="collection.html" class="button secondary">비회원으로 쇼핑하기</a>
  </div>
 </div></section>`;
}
const navItems=[['dashboard','마이페이지'],['orders','주문 내역'],['wishlist','위시리스트'],['profile','내 정보 (체험)']];
function menu(){
 const active=page==='detail'?'orders':view;
 return `<nav class="account-nav" aria-label="마이페이지 메뉴"><p class="eyebrow">MY ACCOUNT</p>
 ${navItems.map(([v,label])=>`<a href="${v==='wishlist'?'wishlist.html':accountURL(v)}" ${active===v?'aria-current="page"':''}>${label}<span aria-hidden="true">${active===v?'✓':'↗'}</span></a>`).join('')}
 <button type="button" data-account-logout>로그아웃 <span aria-hidden="true">↗</span></button></nav>`;
}
const layout=content=>`<section class="section"><div class="container account-layout">${menu()}<div class="account-content">${content}</div></div></section>`;
const blank=(title,message,link,label)=>`<div class="account-empty"><h3>${title}</h3><p>${message}</p><a class="button secondary" href="${link}">${label}</a></div>`;
function orderRow(order){
 const all=orderProducts(order),first=all[0],p=productById(first.id);
 const extra=all.length-1;
 return `<article class="account-order" data-order-id="${safe(order.id)}">
 <div class="account-order-id"><strong>${safe(order.id)}</strong><p class="account-note">${displayDate(order.createdAt)}</p>${stageBadge(order)}</div>
 <div class="account-order-product"><img src="${asset(variantImage(p.id,first.shade))}" alt="${p.name}" width="70" height="88">
 <div><h3>${p.name}${extra?' 외 '+extra+'개':''}</h3><p class="account-note">총 상품 ${order.totals.count}개</p></div></div>
 <strong class="account-order-total">${money(order.totals.total)}</strong>
 <a class="button secondary" href="${orderDetailURL(order.id)}">상세 보기</a></article>`;
}
function historyList(orders){
 return orders.length?`<div class="account-order-list"><div class="account-order-head" aria-hidden="true"><span>주문 번호 / 상태</span><span>상품</span><span>금액</span><span>상세 내역</span></div>${orders.map(orderRow).join('')}</div>`:blank('No orders yet.','조건에 맞는 주문 내역이 없습니다. 가상 주문을 체험해 보세요.','collection.html','쇼핑 계속하기');
}
function savedProducts(){
 return store.wishlist.length?`<div class="account-saved-grid">${store.wishlist.slice(0,4).map(id=>{const p=productById(id);return `<article class="account-saved"><a href="${detailURL(id)}"><img src="${asset(p.image)}" alt="${p.name}" width="96" height="120"></a><div><h3><a href="${detailURL(id)}">${p.name}</a></h3><p class="account-note">${money(p.price)}</p><a class="text-button" href="${detailURL(id)}">상품 보기 ↗</a></div></article>`;}).join('')}</div>`:blank('Saved for you.','아직 찜한 상품이 없습니다. 마음에 드는 컬러를 저장해 보세요.','collection.html','상품 보러 가기');
}
function dashboard(){
 const orders=filterOrders(store.orders,statuses(),{},id=>productById(id)?.name);
 const cards=[['주문 내역',count(orders.length),'주문 확인하기',accountURL('orders')],['위시리스트',count(store.wishlist.length),'저장한 상품 보기','wishlist.html'],['체험 쿠폰',store.couponUsed?'00':'01',store.couponUsed?'WELCOME10 · 사용 완료':'WELCOME10 · 10% 할인','cart.html']];
 return `<header class="account-greeting"><h2>안녕하세요, ${DEMO_PROFILE.name}님.</h2><p class="account-note">이 브라우저에서 주문한 회원·비회원 체험 기록을 함께 보여줍니다.</p></header>
 <div class="account-counters">${cards.map(([label,n,hint,href])=>`<a class="account-counter" href="${href}"><span>${label}</span><strong>${n}</strong><span>${hint} ↗</span></a>`).join('')}</div>
 <section class="account-section"><div class="account-section-head"><h2>최근 주문 내역</h2><a class="text-button" href="${accountURL('orders')}">전체 보기 ↗</a></div>${historyList(orders.slice(0,3))}</section>
 <section class="account-section"><div class="account-section-head"><h2>저장한 상품</h2><a class="text-button" href="wishlist.html">전체 보기 ↗</a></div>${savedProducts()}</section>`;
}
let selectedStatus='all',query='';
function orderHistory(){
 return `<header class="account-greeting"><p class="eyebrow">MY ORDERS</p><h2>주문 내역</h2><p class="account-note">체험 배송 상태와 상품명, 주문번호로 기록을 찾아보세요.</p></header>
 <form class="account-filter" id="order-filter"><label>배송 상태<select id="order-status"><option value="all">전체 상태</option>${ORDER_STAGES.map((s,i)=>`<option value="${i}" ${selectedStatus===String(i)?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>주문 검색<input type="search" id="order-query" maxlength="100" value="${safe(query)}" placeholder="상품명 또는 주문번호"></label><button class="button secondary" type="submit">검색</button><button class="text-button" type="button" id="reset-order-filter">초기화</button></form>
 <p id="order-count" class="account-note" role="status"></p><div id="history-results"></div>`;
}
function renderHistoryResults(){
 const list=filterOrders(store.orders,statuses(),{status:selectedStatus,query},id=>productById(id)?.name);
 $('#order-count').textContent='총 '+list.length+'건';
 $('#history-results').innerHTML=historyList(list);
}
function profile(){
 return `<header class="account-greeting"><p class="eyebrow">MY PROFILE</p><h2>내 정보 (체험)</h2><p class="account-note">아래 정보는 편집되지 않는 가상 프로필입니다.</p></header>
 <div class="account-profile"><dl><div><dt>이름</dt><dd>${DEMO_PROFILE.name}</dd></div><div><dt>이메일</dt><dd>${DEMO_PROFILE.email}</dd></div><div><dt>회원 유형</dt><dd>${DEMO_PROFILE.type} · 체험 계정</dd></div><div><dt>저장 범위</dt><dd>현재 브라우저의 가상 주문 및 찜 데이터</dd></div></dl>${loginNotice}<button class="button secondary" data-account-logout>로그아웃</button></div>`;
}
function renderAccount(){
 const label={dashboard:'마이페이지',orders:'주문 내역',profile:'내 정보 (체험)'}[view];
 root.innerHTML=intro('Your own hue.',label,'체험 계정의 쇼핑 기록을 확인하고 저장된 상품을 관리해 보세요.')+layout(view==='orders'?orderHistory():view==='profile'?profile():dashboard());
 if(view==='orders')renderHistoryResults();
}
function detailItem(row){
 if(row.kind==='kit')return `<article class="account-detail-item account-kit"><div class="account-kit-images">${row.items.map(x=>`<a href="${detailURL(x.id,x.shade)}"><img src="${asset(variantImage(x.id,x.shade))}" alt="${productById(x.id).name}" width="56" height="56"></a>`).join('')}</div><div><p class="eyebrow">BUILD YOUR KIT · ${row.rate}% OFF</p><h3>Your custom kit</h3>${row.items.map(x=>`<p class="account-note">${productById(x.id).name} · ${shadeById(x.shade).name}</p>`).join('')}</div><div class="account-item-total"><del>${money(row.subtotal)}</del><strong>${money(row.total)}</strong></div></article>`;
 const p=productById(row.id),s=shadeById(row.shade);
 return `<article class="account-detail-item"><a href="${detailURL(row.id,row.shade)}"><img src="${asset(variantImage(row.id,row.shade))}" alt="${p.name} · ${s.name}" width="96" height="120"></a><div><p class="eyebrow">${p.category}</p><h3><a href="${detailURL(row.id,row.shade)}">${p.name}</a></h3><p class="account-note">${s.name} · ${money(p.price)}</p><p class="account-note">수량 ${row.qty}개</p></div><strong class="account-item-total">${money(row.total)}</strong></article>`;
}
function tracking(order){
 const stage=orderStage(order,statuses());
 return `<section class="account-tracking"><div class="account-section-head"><h2>가상 배송 상태</h2>${stageBadge(order)}</div>
 <ol class="tracking-steps" aria-label="가상 배송 진행 단계">${ORDER_STAGES.map((s,i)=>`<li class="${i<=stage?'reached':''}" ${i===stage?'aria-current="step"':''}><span>${i<stage?'✓':String(i+1).padStart(2,'0')}</span><p>${s.replace('체험 ','')}</p></li>`).join('')}</ol>
 <p class="account-note">실제 배송이 아닌 UI 시뮬레이션입니다. 단계를 직접 변경해 상태에 따른 화면을 체험할 수 있어요.</p>
 <div class="tracking-actions"><button class="button" type="button" data-stage-advance ${stage===3?'disabled':''}>다음 배송 단계 체험</button><button class="button secondary" type="button" data-stage-reset ${stage===0?'disabled':''}>초기화</button></div><p id="tracking-error" class="purchase-error" role="alert" hidden></p></section>`;
}
const totalLine=(label,value,cls='')=>`<div class="purchase-line ${cls}"><span>${label}</span><strong>${value}</strong></div>`;
function detailSummary(order){
 const t=order.totals;
 return `<aside class="purchase-summary account-summary"><p class="eyebrow">ORDER SUMMARY</p><h2>Order summary.</h2>
 <p class="account-note">주문번호</p><p class="account-full-id">${safe(order.id)}</p><p class="account-note">${displayDate(order.createdAt)} · ${order.mode==='direct'?'바로 구매':'장바구니 주문'}</p>
 <div class="purchase-breakdown">${totalLine('상품 금액',money(t.subtotal))}${totalLine('키트 할인','− '+money(t.kitDiscount))}${totalLine('쿠폰 할인','− '+money(t.couponDiscount))}${totalLine('배송비',t.shipping?money(t.shipping):'무료')}${totalLine('최종 결제 금액',money(t.total),'purchase-grand')}</div>
 <p class="account-note">${METHODS[order.method]} · 실제 청구 없음</p><a class="button" href="${accountURL('orders')}">주문 내역으로 돌아가기</a><a class="button secondary" href="collection.html">쇼핑 계속하기</a></aside>`;
}
function renderDetail(){
 const order=store.orders.find(o=>o.id===detailId);
 if(!order){root.innerHTML=intro('Order details.','주문 상세','저장된 주문 정보를 확인합니다.')+`<section class="section"><div class="container">${blank('Order not found.','이 브라우저에서 해당 주문 기록을 찾을 수 없습니다.',accountURL('orders'),'주문 내역 보기')}</div></section>`;return;}
 root.innerHTML=intro('Order details.','주문 상세','가상 주문에 포함된 상품과 배송 상태를 확인하세요.')+`<section class="section"><div class="container account-detail-layout">
 <div class="account-content"><a class="text-button" href="${accountURL('orders')}">← 주문 내역</a>${tracking(order)}
 <section class="account-section"><h2>주문 상품 ${order.totals.count}개</h2><div class="account-detail-items">${order.items.map(detailItem).join('')}</div></section>
 <section class="account-profile"><h2>배송 정보 (체험)</h2><p>체험 수령인 · 가상 배송지</p><p>${safe(order.delivery)}</p><p class="account-note">실제 개인 정보는 저장하지 않으며 배송은 발생하지 않습니다.</p></section>
 </div>${detailSummary(order)}</div></section>`;
}
function logout(){
 if(!account.signOut()){notify('로그아웃 상태를 저장할 수 없습니다.');return;}
 location.replace('login.html');
}
function guard(){
 if(page!=='login'&&!account.signedIn){location.replace(loginURL(currentRoute));return false;}
 return true;
}
if(page==='login'){
 if(account.signedIn)location.replace(next);
 else renderLogin();
 root.addEventListener('submit',e=>{
  if(e.target.id!=='login-form')return;e.preventDefault();
  if(account.signIn())location.replace(next);
  else{const el=$('#login-error');el.hidden=false;el.textContent='체험 로그인 상태를 저장할 수 없습니다. 저장소 설정을 확인해 주세요.';}
 });
}else if(guard()){
 page==='account'?renderAccount():renderDetail();
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-account-logout'))logout();
  if(b.id==='reset-order-filter'){selectedStatus='all';query='';$('#order-status').value='all';$('#order-query').value='';renderHistoryResults();$('#order-query').focus();}
  if(b.hasAttribute('data-stage-advance')||b.hasAttribute('data-stage-reset')){
   const order=store.orders.find(o=>o.id===detailId);if(!order)return;
   const newStage=b.hasAttribute('data-stage-reset')?0:Math.min(3,orderStage(order,statuses())+1);
   if(!account.setStage(detailId,newStage)){const err=$('#tracking-error');err.hidden=false;err.textContent='가상 배송 상태를 저장하지 못했습니다.';return;}
   // Re-render with latest state and keep keyboard focus on an available simulation control.
   const target=$('[data-stage-advance]:not(:disabled)')||$('[data-stage-reset]:not(:disabled)');target?.focus({preventScroll:true});
  }
 });
 root.addEventListener('submit',e=>{if(e.target.id==='order-filter'){e.preventDefault();selectedStatus=$('#order-status').value;query=$('#order-query').value;renderHistoryResults();}});
 root.addEventListener('change',e=>{if(e.target.id==='order-status'){selectedStatus=e.target.value;query=$('#order-query').value;renderHistoryResults();}});
 window.addEventListener('hue:change',()=>{if(guard()&&page==='account'){if(view==='orders')renderHistoryResults();else if(view==='dashboard')renderAccount();}});
 window.addEventListener('hue:account-change',()=>{if(!guard())return;if(page==='detail')renderDetail();else if(view==='orders')renderHistoryResults();});
 window.addEventListener('pageshow',e=>{if(e.persisted&&guard())location.reload();});
}
