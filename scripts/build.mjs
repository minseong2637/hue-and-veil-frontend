import {readdir,readFile,writeFile,cp,rm,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {products} from '../js/data.js';
import {articles} from '../js/content-data.js';
const root=fileURLToPath(new URL('../',import.meta.url)),dist=join(root,'dist');
const raw=process.env.PUBLIC_SITE_URL?.trim();
let base;
if(raw){
 const url=new URL(raw);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('PUBLIC_SITE_URL은 HTTPS 사이트 루트 주소여야 합니다.');
 base=url.origin+'/';
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const publicPages=['','collection.html','about.html','journal.html','support.html'];
const shareImage='assets/images/hero.jpg';
await rm(dist,{recursive:true,force:true});await mkdir(dist);
for(const dir of ['assets','css','js'])await cp(join(root,dir),join(dist,dir),{recursive:true});
for(const file of (await readdir(root)).filter(f=>f.endsWith('.html'))){
 let html=await readFile(join(root,file),'utf8');
 if(base){
  const path=file==='index.html'?'':file;
  let tags='<meta name="hue-site-base" content="'+escape(base)+'">';
  if(publicPages.includes(path)){
   const canonical=escape(new URL(path,base).href);
   tags+='\n  <link rel="canonical" href="'+canonical+'">\n  <meta property="og:url" content="'+canonical+'">';
  }
  if(!html.includes('noindex,follow'))tags+='\n  <meta property="og:image" content="'+escape(new URL(shareImage,base).href)+'">';
  html=html.replace('</head>','  '+tags+'\n</head>');
 }
 await writeFile(join(dist,file),html);
}
let robots=await readFile(join(root,'robots.txt'),'utf8');
if(base){
 const entries=[...publicPages,...products.map(p=>'product.html?id='+encodeURIComponent(p.id)),...articles.map(a=>'article.html?id='+encodeURIComponent(a.id))];
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.map(path=>'\n  <url><loc>'+escape(new URL(path,base).href)+'</loc></url>').join('')+'\n</urlset>\n';
 await writeFile(join(dist,'sitemap.xml'),sitemap);
 robots+='Sitemap: '+new URL('sitemap.xml',base).href+'\n';
}
await writeFile(join(dist,'robots.txt'),robots);
console.log('Build complete: dist/'+(base?' · canonical + sitemap configured':' · no placeholder domain; set PUBLIC_SITE_URL after deployment URL is known.'));
