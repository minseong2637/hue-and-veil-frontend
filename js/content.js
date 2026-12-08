import {setPageSEO} from './seo.js';
import {products,shades,productById,shadeById,money,asset} from './data.js';
import {detailURL,variantImage} from './catalog-data.js';
import {articles,articleById,articleURL,journalCategories,journalCategory,journalURL,filterArticles,relatedArticles,supportCategories,supportCategory,supportURL,normalizeFAQQuery,filterFAQ,contactExamples} from './content-data.js';
import {notify} from './main.js';

const root=document.querySelector('#content-root');
const page=document.querySelector('#main').dataset.page;
const $=(s,r=root)=>r.querySelector(s);
const $$=(s,r=root)=>[...r.querySelectorAll(s)];
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(src,alt,cls='',lazy=true)=>`<img class="${cls}" src="${asset(src)}" alt="${safe(alt)}" ${lazy?'loading="lazy" decoding="async"':''}>`;
const params=()=>new URLSearchParams(location.search);
const breadcrumb=(label,link='')=>`<nav class="breadcrumbs" aria-label="현재 위치"><a href="index.html">홈</a><span>/</span>${link}<span aria-current="page">${label}</span></nav>`;
const intro=(title,label,desc)=>`<section class="content-intro"><div class="container">${breadcrumb(label)}<p class="eyebrow">HUE &amp; VEIL / EDITORIAL</p><h1>${title}</h1><p>${desc}</p></div></section>`;
const empty=(title,desc,link,label)=>`<div class="content-empty"><h2>${title}</h2><p>${desc}</p><a class="button secondary" href="${link}">${label}</a></div>`;

const values=[
 ['Color for your mood','내가 원하는 컬러를 자유롭게 선택합니다.','look-rose.webp','collection.html','컬러 둘러보기'],
 ['Beauty in the details','제품과 컬러를 세심하게 탐색합니다.','ingredient.webp','product.html?id=lip-tint','상품 정보 보기'],
 ['Make it yours','일상에 맞는 메이크업 루틴을 만듭니다.','routine.webp','index.html#finder','나만의 컬러 찾기']
];
const shadeImages={rose:'shade-rose.webp',coral:'studio-coral.svg',nude:'studio-nude.svg'};
let activeShade='rose';
function renderAbout(){
 root.innerHTML=`<section class="content-about-hero"><div class="container">${breadcrumb('브랜드 소개')}
 <div class="about-hero-grid"><div class="content-copy"><p class="eyebrow">OUR POINT OF VIEW</p><h1>Less noise,<br>more you.</h1><h2>나에게 가장 자연스러운 색.</h2><p>컬러는 정해진 답이 아니라 나를 표현하는 작은 선택. HUE &amp; VEIL은 일상의 무드를 더하는 가상 뷰티 브랜드입니다.</p><a class="button" href="collection.html">컬렉션 둘러보기</a></div>${image('finder-portrait.webp','HUE & VEIL 브랜드 컬러 무드','about-portrait',false)}</div></div></section>
 <section class="section"><div class="container content-stack"><p class="eyebrow">OUR VALUES</p><h2>Made for your everyday.</h2><div class="brand-values">${values.map(([title,desc,photo,href,label],i)=>`<article class="brand-value">${image(photo,title)}<p class="eyebrow">0${i+1}</p><h3>${title}</h3><p>${desc}</p><a class="text-button" href="${href}">${label} ↗</a></article>`).join('')}</div></div></section>
 <section class="section tone-ivory"><div class="container brand-palette"><div class="content-copy"><p class="eyebrow">OUR SIGNATURE SHADES</p><h2>Three little moods.</h2><p>Rose Veil / Coral Bloom / Bare Nude</p><div class="about-swatches" aria-label="브랜드 컬러 선택" role="group">${shades.map(s=>`<button class="swatch" type="button" data-about-shade="${s.id}" aria-label="${s.name}" aria-pressed="${s.id==='rose'}">${image(s.icon,'','',false)}</button>`).join('')}</div><p id="about-shade-name" class="brand-shade-name" aria-live="polite">Rose Veil</p><p>직접 디자인한 패키지와 세 가지 컬러로 브랜드의 개성을 표현했어요.</p><a id="about-shade-product" class="button secondary" href="${detailURL('lip-tint','rose')}">선택한 컬러 보기</a><a class="text-button" href="journal.html">컬러 저널 읽기 ↗</a></div>${image('shade-rose.webp','Soft Veil Lip Tint Rose Veil 패키지','brand-shade-art',false)}</div></section>`;
}
function selectAboutShade(id){
 const shade=shadeById(id);if(!shade)return;
 activeShade=id;
 const visual=$('.brand-shade-art');visual.src=asset(shadeImages[id]);visual.alt='Soft Veil Lip Tint '+shade.name+' 패키지';
 $('#about-shade-name').textContent=shade.name;$('#about-shade-product').href=detailURL('lip-tint',id);
 $$('[data-about-shade]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.aboutShade===id));if(b.dataset.aboutShade==='rose')$('img',b).src=asset(id==='rose'?'rose-selected.svg':'rose-default.svg');});
}
function journalCard(a){
 return `<article class="content-journal-card" data-content-article="${a.id}"><a class="content-journal-image" href="${articleURL(a.id)}">${image(a.image,a.title)}</a><p class="eyebrow">${a.tag}</p><h3><a href="${articleURL(a.id)}">${a.title}</a></h3><p>${a.description}</p><a class="text-button" href="${articleURL(a.id)}">자세히 보기 ↗</a></article>`;
}
let selectedJournal='all';
function renderJournal(){
 selectedJournal=journalCategory(params().get('category'));
 const list=filterArticles(selectedJournal),featured=list[0];
 root.innerHTML=intro('Notes on color.','저널','컬러부터 데일리 메이크업까지, HUE & VEIL의 컬러 다이어리.')+`<section class="section"><div class="container featured-article">${image(featured.image,featured.title,'featured-photo',false)}<div class="content-copy"><p class="eyebrow">FEATURED · ${featured.tag}</p><h2>${featured.heading}</h2><h3>${featured.title}</h3><p>${featured.description} ${featured.lead}</p><a class="button" href="${articleURL(featured.id)}">글 읽기</a></div></div></section>
 <section class="section content-journal-list"><div class="container content-stack"><div class="content-toolbar"><div class="content-filters" aria-label="저널 카테고리" role="group">${journalCategories.map(([id,label])=>`<button class="pill" type="button" data-journal-filter="${id}" aria-pressed="${selectedJournal===id}">${label}</button>`).join('')}</div><p id="journal-count" role="status">${list.length}개 글 · 최신순</p></div><div class="content-journal-grid">${list.map(journalCard).join('')}</div></div></section>`;
}
function changeJournal(category){
 const next=journalCategory(category);if(next===selectedJournal)return;
 history.pushState({},'',journalURL(next));renderJournal();
 $$('[data-journal-filter]').find(b=>b.dataset.journalFilter===next)?.focus({preventScroll:true});
}
function renderArticle(){
 const id=params().get('id'),a=articleById(id);
 if(!a){setPageSEO({title:'Article not found — HUE & VEIL',description:'요청한 저널 글을 찾을 수 없습니다.',noindex:true});root.innerHTML=intro('Notes on color.','저널 상세','글을 확인해 주세요.')+`<section class="section"><div class="container">${empty('Article not found.','요청한 저널 글을 찾을 수 없습니다.','journal.html','저널 목록 보기')}</div></section>`;return;}
 setPageSEO({title:a.title+' — HUE & VEIL',description:a.description+' '+a.lead,type:'article',path:'article.html?id='+encodeURIComponent(a.id),image:'assets/images/'+a.image});
 const i=articles.indexOf(a),previous=articles[i-1],next=articles[i+1],p=productById(a.product);
 root.innerHTML=`<section class="article-header"><div class="container">${breadcrumb('저널 상세','<a href="journal.html">저널</a><span>/</span>')}<div class="article-title"><p class="eyebrow">${a.tag}</p><h1>${a.title}</h1><p>${a.description} ${a.lead}</p><p class="eyebrow">HUE &amp; VEIL EDITORIAL / ${a.date}</p></div>${image(a.image,a.title,'article-hero-img',false)}</div></section>
 <section class="section tone-ivory"><div class="container article-body">${a.sections.map(([h,body],i)=>`<section class="article-part"><h2>0${i+1} · ${h}</h2>${i===1?image(a.study,h,'article-study'):''}<p>${body}</p></section>`).join('')}
 <article class="article-product">${image(p.image,p.name)}<div><p class="eyebrow">IN THIS STORY</p><h3>${p.name}</h3><p>${money(p.price)}</p><a class="button secondary" href="${detailURL(p.id)}">관련 상품 보기</a></div><button class="button" data-quick="${p.id}">빠른 보기</button></article>
 <div class="article-navigation"><a class="button secondary" href="journal.html">저널 목록</a><div class="article-prev-next">${previous?`<a class="text-button" href="${articleURL(previous.id)}">← 이전 글</a>`:''}${next?`<a class="text-button" href="${articleURL(next.id)}">다음 글 →</a>`:''}</div></div></div></section>
 <section class="section"><div class="container content-stack"><p class="eyebrow">KEEP READING</p><h2>More notes on color.</h2><div class="content-related-grid">${relatedArticles(a.id).map(journalCard).join('')}</div></div></section>`;
}

let selectedSupport='all',faqQuery='';
const supportItem=(f,i)=>`<details class="faq-item" data-faq-id="${f.id}" ${i===0?'open':''}><summary>${f.question}</summary><div class="faq-answer"><p>${f.answer}</p>${f.link?`<a class="text-button" href="${f.link[1]}">${f.link[0]} ↗</a>`:''}</div></details>`;
function faqResults(){
 const rows=filterFAQ(selectedSupport,faqQuery);
 $('#faq-count').textContent='총 '+rows.length+'개 질문';
 $('#faq-list').innerHTML=rows.length?rows.map(supportItem).join(''):`<div class="content-empty"><h3>No questions found.</h3><p>조건에 맞는 질문을 찾지 못했어요. 검색어나 카테고리를 바꾸어 보세요.</p><button class="button secondary" type="button" data-faq-reset>전체 질문 보기</button></div>`;
}
function renderSupport(){
 const p=params();selectedSupport=supportCategory(p.get('category'));faqQuery=normalizeFAQQuery(p.get('q'));
 root.innerHTML=intro('How can we help?','고객센터','주문·배송·상품에 대한 자주 묻는 질문을 확인하세요.')+`<section class="section"><div class="container support-layout">
 <nav class="support-nav" aria-label="FAQ 카테고리"><p class="eyebrow">CUSTOMER CARE</p>${supportCategories.map(([id,label])=>`<button type="button" data-support-category="${id}" aria-pressed="${id===selectedSupport}">${label}<span aria-hidden="true">${id===selectedSupport?'✓':'↗'}</span></button>`).join('')}</nav>
 <div class="content-stack support-main"><form id="faq-search" class="faq-search" role="search"><label class="sr-only" for="faq-query">FAQ 검색</label><input id="faq-query" type="search" maxlength="100" placeholder="궁금한 내용을 검색하세요" value="${safe(faqQuery)}"><button class="button" type="submit">검색</button></form>
 <div class="content-toolbar"><h2>자주 묻는 질문</h2><div class="faq-meta"><p id="faq-count" role="status"></p><button class="text-button" type="button" data-faq-reset>초기화</button></div></div><div id="faq-list"></div>
 <section id="contact-demo" class="contact-demo"><p class="eyebrow">CUSTOMER CARE / DEMO</p><h2 tabindex="-1">도움이 더 필요하신가요?</h2><p>FAQ 외에도 가상 문의 흐름을 체험할 수 있어요. 실제 고객 상담, 메시지 전송 또는 저장은 제공하지 않습니다.</p>
 <form id="contact-form" class="contact-form"><label for="contact-topic">문의 유형</label><select id="contact-topic"><option value="">유형을 선택해 주세요</option>${contactExamples.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select><label for="contact-example">문의 내용 예시 (읽기 전용)</label><textarea id="contact-example" rows="3" readonly placeholder="문의 유형을 선택하면 예시가 표시됩니다."></textarea><p class="content-note">실제 개인정보는 입력하지 마세요. 문의 유형과 가상 예시만 사용합니다.</p><button type="submit" class="button">문의 체험하기</button><p id="contact-message" role="status" class="contact-message"></p></form></section>
 </div></div></section>`;
 faqResults();
 if(p.get('contact')==='1')requestAnimationFrame(()=>{const el=$('#contact-demo');el.scrollIntoView({block:'start',behavior:'instant'});$('h2',el).focus({preventScroll:true});});
}
function updateSupport(category,query,focus){
 const nextCategory=supportCategory(category),nextQuery=normalizeFAQQuery(query),path=supportURL(nextCategory,nextQuery);
 if(location.pathname.split('/').pop()+location.search!==path)history.pushState({},'',path);
 selectedSupport=nextCategory;faqQuery=nextQuery;
 $('#faq-query').value=faqQuery;
 $$('[data-support-category]').forEach(b=>{const active=b.dataset.supportCategory===selectedSupport;b.setAttribute('aria-pressed',String(active));$('span',b).textContent=active?'✓':'↗';});
 faqResults();
 if(focus==='search')$('#faq-query').focus({preventScroll:true});
 if(focus==='category')$$('[data-support-category]').find(b=>b.dataset.supportCategory===selectedSupport)?.focus({preventScroll:true});
}
if(page==='about'){
 renderAbout();
 root.addEventListener('click',e=>{const b=e.target.closest('[data-about-shade]');if(b)selectAboutShade(b.dataset.aboutShade);});
}else if(page==='journal'){
 renderJournal();root.addEventListener('click',e=>{const b=e.target.closest('[data-journal-filter]');if(b)changeJournal(b.dataset.journalFilter);});
 window.addEventListener('popstate',renderJournal);
}else if(page==='article'){
 renderArticle();
}else if(page==='support'){
 renderSupport();
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.supportCategory)updateSupport(b.dataset.supportCategory,$('#faq-query').value,'category');if(b.hasAttribute('data-faq-reset'))updateSupport('all','','search');});
 root.addEventListener('change',e=>{if(e.target.id==='contact-topic'){$('#contact-example').value=contactExamples.find(x=>x[0]===e.target.value)?.[2]||'';$('#contact-message').textContent='';}});
 root.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='faq-search')updateSupport(selectedSupport,$('#faq-query').value,'search');if(e.target.id==='contact-form'){
  const topic=contactExamples.find(x=>x[0]===$('#contact-topic').value);
  if(!topic){$('#contact-message').textContent='문의 유형을 먼저 선택해 주세요.';$('#contact-topic').focus();return;}
  $('#contact-message').textContent=topic[1]+' 문의 체험이 완료되었습니다. 실제 전송 또는 저장은 이루어지지 않았습니다.';e.target.reset();
 }});
 window.addEventListener('popstate',renderSupport);
}
