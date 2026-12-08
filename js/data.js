export const products = [
 {id:'lip-tint',name:'Soft Veil Lip Tint',price:24000,category:'LIPS',image:'lip-tint.webp',finish:'소프트 매트',groups:['best','new']},
 {id:'blush',name:'Petal Cream Blush',price:29000,category:'CHEEKS',image:'blush.webp',finish:'크림',groups:['best','new']},
 {id:'lip-oil',name:'Satin Lip Oil',price:22000,category:'LIPS',image:'lip-oil.webp',finish:'글로시',groups:['best']},
 {id:'highlight',name:'Dew Highlight Balm',price:27000,category:'FACE',image:'highlight.webp',finish:'듀얼 광택',groups:['best','new']},
 {id:'palette',name:'Daily Tone Palette',price:38000,category:'EYES',image:'palette.webp',finish:'멀티 피니시',groups:['best','sets']}
];
export const shades = [
 {id:'rose',name:'Rose Veil',icon:'rose-selected.svg',stock:true},
 {id:'coral',name:'Coral Bloom',icon:'coral.svg',stock:true,dark:'#9f4654',mid:'#c76a70',light:'#f4c3bc',token:'token-coral.svg'},
 {id:'nude',name:'Bare Nude',icon:'nude.svg',stock:true,dark:'#a16c62',mid:'#c58f83',light:'#f0d2c7',token:'token-nude.svg'}
];
export const money = n => new Intl.NumberFormat('ko-KR').format(n)+'원';
export const productById = id => products.find(p=>p.id===id);
export const shadeById = id => shades.find(s=>s.id===id);
export const asset = filename => 'assets/images/'+filename;
