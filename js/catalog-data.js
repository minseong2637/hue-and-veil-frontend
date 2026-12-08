import {products,shades,productById,shadeById} from './data.js';
export const categories=['LIPS','CHEEKS','EYES','FACE'];
export const sorts=[['recommended','추천순'],['price-asc','낮은 가격순'],['price-desc','높은 가격순'],['name','상품명순'],['new','신상품순']];
export const groupIds=['all','best','new','sets'];
export const MAX_PRICE=50000;
export const available=(id,shade)=>Boolean(productById(id)&&shadeById(shade)?.stock);
export function variantImage(id,shade='rose'){
 const p=productById(id);if(!p)return '';
 if(!shadeById(shade)||shade==='rose')return p.image;
 if(id==='blush'&&shade==='nude')return 'blush-nude.webp';
 return id+'-'+shade+'.svg';
}
export function detailURL(id,shade='rose'){return 'product.html?'+new URLSearchParams({id,shade});}
export function collectionURL(category='all',group='all'){
 const params=new URLSearchParams();if(categories.includes(category))params.set('category',category);if(groupIds.includes(group)&&group!=='all')params.set('group',group);return 'collection.html'+(params.size?'?'+params:'');
}
export function filtersFromURL(params){
 const valid=(key,options)=>[...new Set(params.getAll(key).filter(v=>options.includes(v)))];
 const amount=(key,fallback)=>{const v=params.get(key);return v!==null&&v.trim()!==''&&Number.isFinite(Number(v))?Math.max(0,Math.min(MAX_PRICE,Math.round(Number(v)/1000)*1000)):fallback;};
 const low=amount('min',0),high=amount('max',MAX_PRICE);
 return {categories:valid('category',categories),shades:valid('shade',shades.map(s=>s.id)),min:Math.min(low,high),max:Math.max(low,high),stock:params.get('stock')==='1',sort:sorts.some(x=>x[0]===params.get('sort'))?params.get('sort'):'recommended',group:groupIds.includes(params.get('group'))?params.get('group'):'all'};
}
export function filtersToURL(f){
 const p=new URLSearchParams();f.categories.forEach(x=>p.append('category',x));f.shades.forEach(x=>p.append('shade',x));if(f.min!==0)p.set('min',f.min);if(f.max!==MAX_PRICE)p.set('max',f.max);if(f.stock)p.set('stock','1');if(f.sort!=='recommended')p.set('sort',f.sort);if(f.group!=='all')p.set('group',f.group);return p;
}
export function filterProducts(f,list=products){
 const result=list.filter(p=>(!f.categories.length||f.categories.includes(p.category))&&(!f.shades.length||f.shades.some(s=>available(p.id,s)))&&p.price>=f.min&&p.price<=f.max&&(!f.stock||shades.some(s=>available(p.id,s.id)))&&(f.group==='all'||p.groups.includes(f.group)));
 if(f.sort==='price-asc')result.sort((a,b)=>a.price-b.price);
 if(f.sort==='price-desc')result.sort((a,b)=>b.price-a.price);
 if(f.sort==='name')result.sort((a,b)=>a.name.localeCompare(b.name));
 if(f.sort==='new')result.sort((a,b)=>Number(b.groups.includes('new'))-Number(a.groups.includes('new')));
 return result;
}
export const details={
 'lip-tint':{desc:'가벼운 컬러로 일상의 무드를 더하는 HUE & VEIL의 립 틴트. 3가지 컬러로 나에게 어울리는 색을 찾아보세요.',volume:'4.5 mL',use:'입술에 소량을 얹고 원하는 컬러만큼 가볍게 레이어링하세요.',texture:'texture-velvet.webp',look:'look-rose.webp'},
 blush:{desc:'부드럽게 얹히는 크림 타입의 치크 컬러로 오늘의 무드를 더해 보세요.',volume:'가상 크림 블러시',use:'볼에 원하는 만큼 가볍게 덧발라 컬러를 표현하세요.',texture:'texture-cream.webp',look:'category-cheeks.webp'},
 'lip-oil':{desc:'투명한 글로시 컬러를 더하는 립 오일. 원하는 색을 선택해 보세요.',volume:'5.0 mL',use:'입술에 원하는 광택을 가볍게 덧발라 보세요.',texture:'texture-gloss.webp',look:'look-gloss.webp'},
 highlight:{desc:'나만의 빛을 더하는 하이라이트 밤으로 은은한 컬러를 완성해 보세요.',volume:'가상 하이라이트 밤',use:'빛을 표현하고 싶은 영역에 가볍게 얹어 보세요.',texture:'texture-pearl.webp',look:'routine.webp'},
 palette:{desc:'여러 컬러와 마무리감을 조합해 나만의 눈가 표현을 만들어 보세요.',volume:'4가지 팬 구성 예시',use:'원하는 컬러를 골라 눈가에 가볍게 조합해 보세요.',texture:'texture-cream.webp',look:'look-eyes.webp'}
};
export function gallery(id,shade){
 const p=productById(id),d=details[id];if(!p||!d)return [];
 const studio=shade==='rose'?'shade-rose.webp':shade==='coral'?'studio-coral.svg':'studio-nude.svg';
 return [variantImage(id,shade),id==='lip-tint'?studio:d.texture,d.look];
}
