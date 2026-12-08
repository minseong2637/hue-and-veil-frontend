export const questions=[
 {title:'What feels like you?',prompt:'어떤 영역에 컬러를 더하고 싶나요?',options:[['LIPS','LIPS'],['CHEEKS','CHEEKS'],['EYES','EYES'],['FACE','FACE'],['any','아직 모르겠어요']]},
 {title:'Which mood speaks to you?',prompt:'어떤 컬러 무드를 좋아하나요?',options:[['rose','로즈'],['coral','코랄'],['nude','뉴드'],['any','아직 몰라요']]},
 {title:'How do you like your finish?',prompt:'어떤 마무리감을 선호하나요?',options:[['soft','은은함'],['gloss','글로시'],['bold','선명함'],['natural','자연스러움']]}
];
export function recommend([area,mood,finish]){
 const id=({CHEEKS:'blush',EYES:'palette',FACE:'highlight'})[area]||(finish==='gloss'?'lip-oil':area==='any'&&finish==='natural'?'blush':'lip-tint');
 return {id,shade:mood==='any'?(finish==='natural'?'nude':finish==='bold'?'coral':'rose'):mood||'rose'};
}
export const categoryEdits=[
 ['LIPS','Lips','립','look-rose.webp','The lip edit','매일의 무드를 바꿔주는 립 컬러'],
 ['CHEEKS','Cheeks','치크','category-cheeks.webp','The cheek edit','자연스러운 생기를 더하는 치크 컬러'],
 ['EYES','Eyes','아이','look-eyes.webp','The eye edit','눈가에 더하는 섬세한 컬러'],
 ['FACE','Face','페이스','look-gloss.webp','The face edit','나만의 빛을 더하는 페이스 컬러'],
 ['SETS','Sets','세트','seasonal-gift.webp','The set edit','취향에 맞게 구성하는 컬러 키트']
];
export const ritualSteps=[['Glow','highlight','은은한 빛을 더하는 첫 번째 단계'],['Flush','blush','볼에 자연스러운 생기를 더하기'],['Define','palette','눈가에 원하는 깊이와 컬러 더하기'],['Finish','lip-tint','립 컬러로 오늘의 무드 완성하기']];
export const reviews=[['매일 손이 가는 컬러','가볍게 색을 더할 수 있는 로즈 컬러.','lip-tint','rose'],['자연스러운 색감','부드러운 컬러 포인트를 연출하는 치크.','blush','nude'],['가볍고 투명한 광택','부담 없이 레이어링하기 좋은 립 오일.','lip-oil','coral']];
export const looks=[['look-rose.webp','lip-tint','rose','Rose mood'],['look-coral.webp','blush','coral','Coral mood'],['look-gloss.webp','lip-oil','nude','Gloss mood'],['look-eyes.webp','palette','rose','Soft eye mood']];
export const journal=[
 ['journal-lips.webp','나에게 맞는 립 컬러 찾기','컬러 선택을 위한 간단한 기준.','먼저 평소 즐기는 컬러와 원하는 마무리감을 생각해 보세요. 로즈, 코랄, 뉴드 중에서 시작해 립 틴트와 오일의 차이를 비교해 보세요.','lip-tint'],
 ['journal-cheeks.webp','치크 컬러를 더하는 방법','일상 메이크업에 생기를 더하는 방법.','소량의 컬러부터 원하는 영역에 더하고, 경계를 부드럽게 정리하며 취향에 맞는 색감으로 조절해 보세요.','blush'],
 ['journal-routine.webp','가벼운 데일리 메이크업','빠르고 편안한 데일리 루틴.','빛, 치크, 아이, 립의 네 단계 중 원하는 단계만 골라 나만의 루틴을 구성해 보세요.','highlight']
];
