import {productById,shadeById} from './data.js';
import {available} from './catalog-data.js';

export const FREE_SHIPPING=50000, SHIPPING=3000, COUPON='WELCOME10';
export const METHODS={card:'가상 카드 결제',bank:'가상 무통장 결제',wallet:'가상 간편 결제'};
export const DELIVERY=['문 앞에 놓아주세요','경비실에 맡겨주세요','요청사항 없음'];
export const bagKey=({id,shade})=>'p:'+id+':'+shade;
export const kitKey=({id})=>'k:'+id;
export const validProduct=x=>available(x?.id,x?.shade)&&Number.isInteger(x?.qty)&&x.qty>=1&&x.qty<=99;
export const validKit=items=>Array.isArray(items)&&items.length>=2&&items.length<=4&&items.every(x=>available(x?.id,x?.shade))&&new Set(items.map(x=>x.id)).size===items.length;
export function kitPricing(items){
 const subtotal=items.reduce((n,x)=>n+productById(x.id).price,0),rate=({2:10,3:15,4:20})[items.length]||0;
 const discount=Math.round(subtotal*rate/100);
 return {subtotal,rate,discount,total:subtotal-discount};
}
export function cartEntries(bag,kits){
 return [...bag.filter(validProduct).map(x=>{const subtotal=productById(x.id).price*x.qty;return {key:bagKey(x),kind:'product',id:x.id,shade:x.shade,qty:x.qty,count:x.qty,subtotal,discount:0,total:subtotal};}),
 ...kits.filter(x=>typeof x.id==='string'&&validKit(x.items)).map(x=>({key:kitKey(x),kind:'kit',id:x.id,items:x.items.map(({id,shade})=>({id,shade})),qty:1,count:x.items.length,...kitPricing(x.items)}))];
}
export const normalizeCoupon=value=>String(value??'').trim().toUpperCase();
export function totals(entries,coupon='',used=false){
 const subtotal=entries.reduce((n,e)=>n+e.subtotal,0),kitDiscount=entries.reduce((n,e)=>n+e.discount,0);
 const code=normalizeCoupon(coupon),couponValid=code===COUPON&&!used&&subtotal>0;
 const merchandise=subtotal-kitDiscount, couponDiscount=couponValid?Math.round(merchandise*.1):0;
 const net=merchandise-couponDiscount, shipping=net>0&&net<FREE_SHIPPING?SHIPPING:0;
 return {subtotal,kitDiscount,couponDiscount,net,shipping,total:net+shipping,count:entries.reduce((n,e)=>n+e.count,0),couponValid};
}
export function reconcileSelection(entries,previous){
 const keys=entries.map(e=>e.key);
 if(!previous||!Array.isArray(previous.seen)||!Array.isArray(previous.selected))return {seen:keys,selected:keys};
 return {seen:keys,selected:keys.filter(k=>previous.selected.includes(k)||!previous.seen.includes(k))};
}
export const directCheckoutURL=(id,shade,qty)=>'checkout.html?'+new URLSearchParams({mode:'direct',id,shade,qty:String(qty)});
export function directEntry(params){
 const raw=params.get('qty')??'',data={id:params.get('id'),shade:params.get('shade'),qty:Number(raw)};
 return /^\d{1,2}$/.test(raw)&&validProduct(data)?cartEntries([data],[])[0]:null;
}
export function purchaseEntries(entries,mode,keys,direct){
 if(mode==='direct')return validProduct(direct)?cartEntries([direct],[]):[];
 if(mode!=='cart'||!Array.isArray(keys)||!keys.length)return [];
 const selected=entries.filter(e=>keys.includes(e.key));
 return selected.length===new Set(keys).size?selected:[];
}
