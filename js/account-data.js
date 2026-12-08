// All account data is fictional; no real credentials or remote authentication.
export const DEMO_PROFILE=Object.freeze({name:'테스트 고객',email:'demo@example.invalid',type:'HUE MEMBER'});
export const ORDER_STAGES=Object.freeze(['체험 주문 완료','체험 배송 준비','체험 배송 중','체험 배송 완료']);
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(id);
export const orderDetailURL=id=>'order-detail.html?'+new URLSearchParams({order:id});
export const accountURL=(view='dashboard')=>view==='dashboard'?'account.html':'account.html?'+new URLSearchParams({view});
export function safeReturn(value){
 if(typeof value!=='string'||value.length>200)return accountURL();
 // Allow only local account paths, not arbitrary URL redirects.
 const [path,query='',...rest]=value.split('?');
 if(rest.length)return accountURL();
 const params=new URLSearchParams(query);
 if(path==='account.html')return accountURL(accountView(params.get('view')));
 if(path==='order-detail.html'&&validId(params.get('order')))return orderDetailURL(params.get('order'));
 return accountURL();
}
export const loginURL=(next=accountURL())=>'login.html?'+new URLSearchParams({next:safeReturn(next)});
export const accountView=view=>['dashboard','orders','profile'].includes(view)?view:'dashboard';
export const normalizeStage=value=>Number.isInteger(value)&&value>=0&&value<ORDER_STAGES.length?value:0;
export const orderStage=(order,stages)=>normalizeStage(stages?.[order.id]);
export function cleanAccount(value){
 const statuses=Object.fromEntries(Object.entries(value?.statuses&&typeof value.statuses==='object'?value.statuses:{}).filter(([key,stage])=>validId(key)&&normalizeStage(stage)===stage&&stage>0));
 return {signedIn:value?.signedIn===true,statuses};
}
export function orderProducts(order){
 return order.items.flatMap(row=>row.kind==='kit'?row.items.map(x=>({...x,qty:1,kit:true})): [{id:row.id,shade:row.shade,qty:row.qty,kit:false}]);
}
export function filterOrders(orders,stages,{status='all',query=''}={},productName){
 const needle=String(query).trim().toLowerCase().slice(0,100);
 const stage=/^[0-3]$/.test(String(status))?Number(status):null;
 return [...orders].filter(o=>(stage===null||orderStage(o,stages)===stage)&&(!needle||o.id.toLowerCase().includes(needle)||orderProducts(o).some(x=>String(productName(x.id)||'').toLowerCase().includes(needle)))).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
}
export const displayDate=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?'날짜 확인 불가':date.toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});};
