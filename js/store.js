import {productById,shadeById} from './data.js';
const key='hue-veil-demo-v1';
const validItem=x=>!!(productById(x?.id)&&shadeById(x?.shade));
import {kitPricing,validKit,cartEntries,purchaseEntries,totals,normalizeCoupon,COUPON,METHODS,DELIVERY} from './purchase-data.js';
export {kitPricing};
const clone=x=>JSON.parse(JSON.stringify(x));
// Retain only internally consistent historical demo orders, including nested line items.
const validOrder=o=>{
 if(typeof o?.id!=='string'||!o.id||typeof o.createdAt!=='string'||!Number.isFinite(Date.parse(o.createdAt))||!['cart','direct'].includes(o.mode)||!Array.isArray(o.items)||!o.items.length||!Object.hasOwn(METHODS,o.method)||!DELIVERY.includes(o.delivery)||!['',COUPON].includes(o.coupon))return false;
 const reconstructed=[];
 for(const row of o.items){
  if(!row||!['product','kit'].includes(row.kind))return false;
  const valid= row.kind==='product'?cartEntries([row],[])[0]:cartEntries([],[row])[0];
  if(!valid||Object.keys(valid).some(k=>k==='items'?JSON.stringify(valid.items)!==JSON.stringify(row.items):valid[k]!==row[k]))return false;
  reconstructed.push(valid);
 }
 if(new Set(reconstructed.map(r=>r.key)).size!==reconstructed.length||(o.mode==='direct'&&(reconstructed.length!==1||reconstructed[0].kind!=='product')))return false;
 const expected=totals(reconstructed,o.coupon,false);
 return !!o.totals&&Object.keys(expected).every(k=>o.totals[k]===expected[k]);
};
const clean=s=>({
 bag:Array.isArray(s?.bag)?s.bag.filter(x=>validItem(x)&&Number.isInteger(x?.qty)&&x.qty>0&&x.qty<=99):[],
 wishlist:Array.isArray(s?.wishlist)?[...new Set(s.wishlist.filter(productById))]:[],
 kits:Array.isArray(s?.kits)?s.kits.filter(x=>typeof x?.id==='string'&&validKit(x.items)).map(x=>({id:x.id,items:x.items.map(({id,shade})=>({id,shade}))})):[],
 orders:Array.isArray(s?.orders)?s.orders.filter(validOrder).map(clone):[]});
let state,persistent=true;
const changed=()=>window.dispatchEvent(new Event('hue:change'));
function readStored(){
 let raw;try{raw=localStorage.getItem(key);}catch{persistent=false;return null;}
 try{return clean(JSON.parse(raw));}catch{return clean(null);}
}
state=readStored()||clean(null);
function commit(){
 try{localStorage.setItem(key,JSON.stringify(state));persistent=true;}catch{persistent=false;}
 changed();
}
// Storage events are emitted only in other tabs; synchronize without echo-writing.
window.addEventListener?.('storage',e=>{
 if(e.key!==key&&e.key!==null)return;
 const next=readStored();
 if(next){state=next;persistent=true;}
 changed();window.dispatchEvent(new Event('hue:external-change'));
});
export const store={
 get persistent(){return persistent;},
 get bag(){return state.bag.map(x=>({...x}));},
 get kits(){return state.kits.map(x=>({id:x.id,items:x.items.map(i=>({...i})),...kitPricing(x.items)}));},
 get orders(){return state.orders.map(clone);},
 get couponUsed(){return state.orders.some(o=>o.coupon===COUPON);},
 get wishlist(){return [...state.wishlist];},
 get count(){return state.bag.reduce((n,x)=>n+x.qty,0)+state.kits.reduce((n,x)=>n+x.items.length,0);},
 get total(){return state.bag.reduce((n,x)=>n+productById(x.id).price*x.qty,0)+state.kits.reduce((n,x)=>n+kitPricing(x.items).total,0);},
 add(id,shade,qty=1){if(!validItem({id,shade})||!Number.isInteger(qty)||qty<1)return;const row=state.bag.find(x=>x.id===id&&x.shade===shade);if(row)row.qty=Math.min(99,row.qty+qty);else state.bag.push({id,shade,qty:Math.min(99,qty)});commit();},
 change(id,shade,delta){const row=state.bag.find(x=>x.id===id&&x.shade===shade);if(!row||!Number.isInteger(delta))return;row.qty=Math.min(99,row.qty+delta);if(row.qty<=0)this.remove(id,shade);else commit();},
 remove(id,shade){state.bag=state.bag.filter(x=>x.id!==id||x.shade!==shade);commit();},
 addKit(items){if(!validKit(items))return false;const id=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);state.kits.push({id,items:items.map(({id,shade})=>({id,shade}))});commit();return true;},
 removeKit(id){state.kits=state.kits.filter(x=>x.id!==id);commit();},
 placeOrder({mode,keys,direct,coupon='',method,delivery,confirmed,expected}){
  if(!confirmed||!Object.hasOwn(METHODS,method)||!DELIVERY.includes(delivery))return {ok:false,message:'가상 결제 수단과 주문 확인을 선택해 주세요.'};
  // Read latest storage before committing to avoid purchasing a stale selection from another tab.
  if(!persistent)return {ok:false,message:'브라우저 저장소에 저장할 수 없어 주문을 완료할 수 없습니다.'};
  const latest=readStored();if(!latest){changed();return {ok:false,message:'저장소를 읽을 수 없습니다.'};}
  const entries=purchaseEntries(cartEntries(latest.bag,latest.kits),mode,keys,direct);
  if(!entries.length)return {ok:false,message:'주문할 상품이 변경되었습니다. 장바구니를 다시 확인해 주세요.'};
  if(expected&&JSON.stringify(entries)!==JSON.stringify(expected))return {ok:false,message:'상품 수량 또는 구성이 변경되었습니다. 장바구니를 다시 확인해 주세요.'};
  const code=normalizeCoupon(coupon),t=totals(entries,code,latest.orders.some(o=>o.coupon===COUPON));
  if(code&&!t.couponValid)return {ok:false,message:'쿠폰을 사용할 수 없습니다. 장바구니에서 확인해 주세요.'};
  const id='HV-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)).toUpperCase();
  const order={id,createdAt:new Date().toISOString(),mode,items:entries,totals:t,coupon:code,method,delivery};
  const next={...latest,orders:[order,...latest.orders]};
  if(mode==='cart'){next.bag=latest.bag.filter(x=>!keys.includes('p:'+x.id+':'+x.shade));next.kits=latest.kits.filter(x=>!keys.includes('k:'+x.id));}
  try{localStorage.setItem(key,JSON.stringify(next));persistent=true;}catch{persistent=false;changed();return {ok:false,message:'주문을 저장할 수 없습니다. 브라우저 저장소를 확인해 주세요.'};}
  state=next;window.dispatchEvent(new Event('hue:change'));return {ok:true,order:clone(order)};
 },
 toggleWish(id){if(!productById(id))return;if(state.wishlist.includes(id))state.wishlist=state.wishlist.filter(x=>x!==id);else state.wishlist.push(id);commit();}
};
