// Editorial and customer care data for the fictional HUE & VEIL storefront.
export const journalCategories=[['all','전체'],['color','컬러'],['routine','루틴'],['brand','브랜드']];
export const articles=[
 {id:'lip-color',category:'color',tag:'COLOR JOURNAL',date:'2026.12.08',title:'나에게 맞는 립 컬러 찾기',heading:'Find your own color.',description:'컬러 선택을 위한 간단한 기준.',lead:'내 일상에 어울리는 색을 자유롭게 찾아보세요.',image:'journal-lips.webp',study:'shade-rose.webp',product:'lip-tint',sections:[
  ['나의 데일리 무드','매일 자주 사용하는 옷과 메이크업의 색을 떠올려 보세요. 어떤 컬러를 편안하게 느끼는지는 개인의 취향과 상황에 따라 달라집니다.'],
  ['세 가지 컬러를 비교해 보기','Rose Veil, Coral Bloom, Bare Nude를 비교하면서 자신이 선호하는 색상과 피니시를 찾아보세요. 컬러 스튜디오에서는 같은 제품의 색상 선택에 따라 패키지와 컬러 표현이 달라집니다.'],
  ['작은 변화부터 시작하기','익숙한 룩에 립 컬러 하나를 바꾸어 다양한 무드를 연출해 보세요. 자신만의 취향을 발견하는 과정이 중요한 순간입니다.']]},
 {id:'cheek-color',category:'color',tag:'COLOR JOURNAL',date:'2026.12.07',title:'치크 컬러를 더하는 방법',heading:'A little flush.',description:'일상 메이크업에 생기를 더하는 방법.',lead:'오늘의 분위기에 맞춰 은은한 컬러를 더해 보세요.',image:'journal-cheeks.webp',study:'blush.webp',product:'blush',sections:[
  ['원하는 분위기 정하기','차분한 로즈, 생기 있는 코랄, 은은한 뉴드의 색감을 비교하고 선호하는 분위기를 선택해 보세요.'],
  ['조금씩 컬러 더하기','작은 양부터 표현을 시작하고 원하는 색감이 될 때까지 조금씩 더하는 방법을 생각해 볼 수 있습니다. 화면의 컬러와 질감은 가상 제품의 디자인 예시입니다.'],
  ['립 컬러와 함께 조합하기','비슷한 컬러 계열을 조합하거나 조금 다른 색으로 포인트를 주어 오늘의 룩을 완성해 보세요.']]},
 {id:'daily-routine',category:'routine',tag:'ROUTINE',date:'2026.12.06',title:'가벼운 데일리 메이크업',heading:'The little ritual.',description:'빠르고 편안한 데일리 루틴.',lead:'복잡한 단계보다 나에게 필요한 컬러만 골라보세요.',image:'journal-routine.webp',study:'routine.webp',product:'highlight',sections:[
  ['나에게 필요한 단계','Glow, Flush, Define, Finish. 빛, 치크, 아이, 립 중 오늘 원하는 단계를 선택해 나만의 순서를 만들어 보세요.'],
  ['컬러의 조화','한 가지 색으로 통일하거나 부드러운 대비를 더하는 방식으로 다양한 조합을 살펴볼 수 있습니다.'],
  ['나만의 데일리 키트','자주 사용하는 가상의 상품을 키트에 담고 컬러 조합과 할인 금액을 체험해 보세요.']]},
 {id:'brand-note',category:'brand',tag:'BRAND NOTES',date:'2026.12.05',title:'색을 만드는 작은 기준',heading:'Less noise, more you.',description:'HUE & VEIL이 컬러를 바라보는 방식.',lead:'정해진 답보다 각자의 취향을 발견하는 경험을 생각합니다.',image:'look-rose.webp',study:'shade-rose.webp',product:'lip-tint',sections:[
  ['컬러의 의미','HUE & VEIL은 개인의 일상과 취향에 맞는 색을 탐색하는 경험을 중심으로 기획한 가상 뷰티 브랜드입니다.'],
  ['디자인의 기준','로즈, 코랄, 뉴드와 일관된 패키지 시스템을 통해 같은 브랜드 안에서 다양한 색의 개성을 표현했습니다.'],
  ['나에게 가장 자연스러운 색','제품 탐색, 컬러 비교, 나만의 키트 조합까지 쇼핑 과정 전체를 설계한 웹디자인 및 프런트엔드 포트폴리오입니다.']]}
];
export const articleById=id=>articles.find(a=>a.id===id);
export const articleURL=id=>'article.html?'+new URLSearchParams({id});
export const journalCategory=value=>journalCategories.some(([id])=>id===value)?value:'all';
export const journalURL=category=>journalCategory(category)==='all'?'journal.html':'journal.html?'+new URLSearchParams({category:journalCategory(category)});
export const filterArticles=category=>articles.filter(a=>journalCategory(category)==='all'||a.category===category);
export const relatedArticles=id=>articles.filter(a=>a.id!==id);
export const supportCategories=[['all','전체 질문'],['order','주문 및 결제'],['delivery','배송'],['returns','교환 및 반품'],['product','상품 및 컬러'],['privacy','개인정보 안내']];
export const supportCategory=value=>supportCategories.some(([id])=>id===value)?value:'all';
export const normalizeFAQQuery=value=>String(value??'').trim().replace(/\s+/g,' ').slice(0,100);
export const supportURL=(category='all',query='')=>{const p=new URLSearchParams();if(supportCategory(category)!=='all')p.set('category',supportCategory(category));if(normalizeFAQQuery(query))p.set('q',normalizeFAQQuery(query));return 'support.html'+(p.size?'?'+p:'');};
export const faq=[
 {id:'payment',category:'order',question:'실제로 결제가 진행되나요?',answer:'아니요. HUE & VEIL은 포트폴리오용 체험 쇼핑몰로 결제 요청, 실제 청구 또는 배송이 발생하지 않습니다.',link:['주문 흐름 체험','cart.html']},
 {id:'free-shipping',category:'delivery',question:'무료배송 기준은 어떻게 되나요?',answer:'체험 정책은 키트 할인 및 쿠폰 할인 후 상품 금액 50,000원 이상 무료배송, 미만 3,000원입니다. 실제 배송은 이루어지지 않습니다.',link:['장바구니 확인','cart.html']},
 {id:'persistence',category:'privacy',question:'장바구니와 위시리스트가 저장되나요?',answer:'장바구니, 위시리스트, 키트, 체험 주문 및 로그인·배송 시뮬레이션 상태는 브라우저에 저장됩니다. 장바구니 선택 및 쿠폰 입력 상태는 현재 탭에 유지됩니다. 브라우저 데이터 삭제 시 사라질 수 있습니다.',link:['마이페이지 확인','account.html']},
 {id:'real-products',category:'product',question:'상품은 실제로 구매할 수 있나요?',answer:'아니요. 모든 상품, 가격, 컬러, 재고, 패키지는 가상 쇼핑몰의 디자인 예시입니다. 실제 제품 효능 또는 성분 정보는 제공하지 않습니다.',link:['상품 둘러보기','collection.html']},
 {id:'private-info',category:'privacy',question:'개인정보를 입력해야 하나요?',answer:'아니요. 주문과 로그인은 제공된 가상의 정보로 체험합니다. 뉴스레터 및 리뷰 입력은 예시 기능이며 실제 개인정보를 입력하지 마세요. 뉴스레터 입력은 저장하거나 전송하지 않으며, 리뷰는 기기 내에 저장됩니다.'},
 {id:'coupon',category:'order',question:'WELCOME10 쿠폰은 어떻게 사용하나요?',answer:'독립 장바구니 할인가에 WELCOME10을 입력하면 첫 체험 주문에서 키트 할인 후 상품 금액의 10%가 추가 할인됩니다. 동일 브라우저의 주문 기록 기준으로 한 번만 적용됩니다.',link:['할인 코드 적용','cart.html']},
 {id:'tracking',category:'delivery',question:'주문과 배송 상태는 어디에서 확인하나요?',answer:'체험 로그인 후 마이페이지 주문 내역에서 주문 상세를 열 수 있습니다. 배송 단계는 사용자 조작으로만 변경되는 UI 시뮬레이션이며 실제 배송을 추적하지 않습니다.',link:['주문 내역 보기','account.html?view=orders']},
 {id:'return',category:'returns',question:'교환 또는 반품을 신청할 수 있나요?',answer:'실제로 판매하거나 발송하는 상품이 없으므로 교환, 반품, 환불이 발생하지 않습니다. 고객지원의 문의 체험은 화면 기능을 확인하기 위한 예시입니다.'},
 {id:'shade',category:'product',question:'컬러를 어떻게 비교할 수 있나요?',answer:'상품 상세의 스와치, 메인 컬러 스튜디오와 컬러 추천 기능으로 로즈, 코랄, 뉴드 옵션을 비교할 수 있습니다. 화면과 실제 피부 표현은 다를 수 있으며 이미지는 디자인 예시입니다.',link:['컬러 추천 체험','index.html#finder']},
 {id:'guest',category:'order',question:'로그인 없이 주문할 수 있나요?',answer:'가상 주문은 비회원도 가능합니다. 같은 브라우저에서 체험 계정으로 로그인하면 회원 및 비회원 주문 기록을 함께 확인할 수 있습니다.',link:['체험 로그인','login.html']}
];
export function filterFAQ(category,query){
 const c=supportCategory(category),terms=normalizeFAQQuery(query).toLowerCase().split(' ').filter(Boolean);
 return faq.filter(f=>(c==='all'||f.category===c)&&terms.every(t=>[f.question,f.answer,supportCategories.find(([id])=>id===f.category)?.[1]].join(' ').toLowerCase().includes(t)));
}
export const contactExamples=[
 ['order','주문 및 결제','체험 주문 내역을 확인하는 방법을 알고 싶어요.'],
 ['delivery','배송 및 교환','체험 배송 단계가 어떤 방식으로 바뀌는지 궁금해요.'],
 ['product','상품 및 컬러','컬러 옵션을 비교하는 방법을 알고 싶어요.'],
 ['privacy','개인정보 안내','체험 데이터가 어디에 저장되는지 궁금해요.']
];
