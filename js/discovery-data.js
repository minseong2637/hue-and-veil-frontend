import {products,shades} from './data.js';
import {categories,available} from './catalog-data.js';

// The search panel and full page share one index and URL contract.
const aliases={
 'lip-tint':'립 틴트 립틴트 입술 매트 velvet 벨벳 lipstick tint',
 'lip-oil':'립 오일 립오일 입술 광택 촉촉 gloss glossy 글로스',
 blush:'치크 블러쉬 블러셔 볼 크림 cream cheek flush',
 highlight:'하이라이터 하이라이트 밤 페이스 광채 펄 pearl glow',
 palette:'아이 섀도우 아이섀도우 눈 팔레트 파렛트 eyeshadow'
};
const shadeAliases={rose:'로즈 장미 핑크',coral:'코랄 산호',nude:'누드 베이지'};
export const popularQueries=['Lip','Cream','Rose Veil','코랄'];
export const searchSorts=[['relevance','관련도순'],['price-asc','낮은 가격순'],['price-desc','높은 가격순'],['name','상품명순']];
export function normalizeQuery(value){return String(value??'').normalize('NFKC').trim().replace(/\s+/gu,' ').slice(0,100);}
const normalize=s=>normalizeQuery(s).toLocaleLowerCase('ko');
export function searchOptions(params){
 const category=params.get('category'),sort=params.get('sort');
 return {query:normalizeQuery(params.get('q')),category:categories.includes(category)?category:'all',sort:searchSorts.some(([id])=>id===sort)?sort:'relevance'};
}
export function searchURL(query='',category='all',sort='relevance'){
 const p=new URLSearchParams(),q=normalizeQuery(query);
 if(q)p.set('q',q);
 if(categories.includes(category))p.set('category',category);
 if(searchSorts.some(([id])=>id===sort)&&sort!=='relevance')p.set('sort',sort);
 return 'search.html'+(p.size?'?'+p:'');
}
export function matchedShade(query,id){
 const words=normalize(query).split(' ').filter(Boolean);
 return shades.find(s=>available(id,s.id)&&words.some(w=>[s.id,...normalize(s.name+' '+shadeAliases[s.id]).split(' ')].some(x=>x===w)))?.id||'rose';
}
export function searchProducts(query='',category='all',sort='relevance'){
 const words=normalize(query).split(' ').filter(Boolean);
 const matches=products.map(p=>{
  const name=normalize(p.name),specific=normalize(p.category+' '+p.finish+' '+aliases[p.id]);
  const colors=normalize(shades.filter(s=>available(p.id,s.id)).map(s=>s.name+' '+shadeAliases[s.id]).join(' '));
  // Every term must match; product names outrank category/finish and shade matches.
  let score=0;
  for(const w of words){
   if(name.includes(w))score+=5;
   else if(specific.includes(w))score+=3;
   else if(colors.includes(w))score+=1;
   else return null;
  }
  return {p,score};
 }).filter(x=>x&&(category==='all'||x.p.category===category));
 if(sort==='price-asc')matches.sort((a,b)=>a.p.price-b.p.price);
 else if(sort==='price-desc')matches.sort((a,b)=>b.p.price-a.p.price);
 else if(sort==='name')matches.sort((a,b)=>a.p.name.localeCompare(b.p.name));
 else matches.sort((a,b)=>b.score-a.score);
 return matches.map(x=>x.p);
}
