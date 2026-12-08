// Metadata for the query-based detail templates. A production base is supplied only by the build.
const set=(selector,value)=>{const el=document.querySelector(selector);if(el)el.setAttribute('content',value);};
export function setPageSEO({title,description,type='website',path,image,noindex=false}){
 document.title=title;
 set('meta[name="description"]',description);
 set('meta[name="robots"]',noindex?'noindex,follow':'index,follow');
 set('meta[property="og:title"]',title);set('meta[property="og:description"]',description);set('meta[property="og:type"]',type);
 const base=document.querySelector('meta[name="hue-site-base"]')?.content;
 if(!base||!path||noindex)return;
 const canonical=document.querySelector('link[rel="canonical"]')||Object.assign(document.createElement('link'),{rel:'canonical'});
 canonical.href=new URL(path,base).href;if(!canonical.isConnected)document.head.append(canonical);
 for(const [property,value] of [['og:url',canonical.href],['og:image',new URL(image||'assets/images/hero.jpg',base).href]]){
  let el=document.querySelector('meta[property="'+property+'"]');
  if(!el){el=document.createElement('meta');el.setAttribute('property',property);document.head.append(el);}el.content=value;
 }
}
