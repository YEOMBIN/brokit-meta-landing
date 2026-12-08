// Rebuilds the visible FAQ lists from the brokit-site homepage FAQ (verbatim) + the existing reservation/price/language items.
const fs=require('fs');
const PRICE=['해외에서 방문해도 가격이 같은가요?','네, 해외에서 오셔도 가격표와 같습니다. 대표원장을 지정하시면 20%가 더해지고, 2인 이상 함께 예약하시면 1인당 10% 할인됩니다(인중 그림자, 속눈썹 펌은 할인 제외).'];
const RET=['리터치는 언제, 얼마인가요?','리터치가 필요하다면 보통 첫 시술 후 1~2개월 안에, 피부가 회복되고 색이 자리 잡은 뒤 받으시는 것이 좋습니다. 2개월 안에 오시면 1회 무료, 1년 이내에는 정상가의 30%이며, 1년이 지나면 새로운 시술로 보아 정상가가 적용됩니다.'];
const BOOK=['한국 방문 전에 어떻게 예약할 수 있나요?','사진 한 장으로 상담을 시작하고, 예약금을 받으면 날짜가 확정됩니다. 예약금은 당일 결제 금액에서 빠집니다.'];
const LANG=['중국어 번체로 상담과 예약이 가능한가요?','한국어, 繁體中文, English, 日本語로 상담하실 수 있어요.'];
const SETS={
 L:[['오버립과 톤업은 무엇이 다른가요?','오버립은 본래 입술선에서 자연스러운 범위 안에서 라인을 넓혀 도톰해 보이게 하는 시술이고, 톤업은 어둡거나 칙칙한 입술색을 맑고 자연스러운 톤으로 표현하는 시술입니다. 두 시술 모두 생기 있는 컬러(틴트)를 함께 넣을 수 있습니다.'],
  ['어두운 입술도 밝아지나요?','입술이 어두운 정도에 따라 효과는 다르지만, 1회 시술만으로도 이전보다 한층 밝아진 입술색을 느끼실 수 있습니다. 다만 한 번의 시술에 입술에 넣을 수 있는 색소 양이 정해져 있어, 입술색이 많이 어두우신 분은 여러 회차에 걸쳐 단계적으로 밝혀 가는 것이 좋습니다. 자연광에서 찍은 입술 사진을 보내 주시면 몇 회 정도가 적당한지 먼저 안내해 드립니다.'],
  PRICE,RET,
  ['여행 중에 받아도 되나요? 피해야 할 일정이 있나요?','입술 필러나 성형 직후, 또는 입술에 포진이 있을 때는 시술이 어렵습니다. 일정이 빠듯하시다면 입술 반영구를 먼저 받으신 뒤 필러나 성형을 계획하시길 추천드립니다. 시술 후 며칠은 입술이 건조하고 각질이 생길 수 있어 사우나·수영·장시간 햇빛 노출은 피하시는 것이 좋고, 여행 중에 받으신다면 물놀이나 야외 일정은 시술 전에 잡아 두시길 권합니다. 여행 일정과 귀국일을 상담 때 알려 주시면 시술 날짜를 함께 조율합니다.'],
  BOOK,LANG],
 H:[['음영, 콤보, 리얼은 어떻게 다른가요?','음영은 미세한 점을 찍어 쉐딩하듯 자연스러운 음영을 더하는 기법입니다. 콤보는 결과 음영을 함께 표현하며, 결은 마이크로블레이딩으로 손으로 그립니다. 리얼도 결과 음영을 함께 표현하지만 머신(나노브로우)으로 작업해 굵기 조절이 가능하고, 입체감과 잔털까지 살릴 수 있어 가장 자연스러운 헤어라인을 표현하는 기법입니다.'],PRICE,RET,BOOK,LANG],
 B:[['엠보와 헤어스트록은 무엇이 다른가요?','둘 다 결을 한 올씩 그린다는 점은 같지만, 표현하는 방식에 차이가 있습니다. 자연 눈썹(엠보)은 마이크로블레이딩 기법으로 손으로 결을 그립니다. 헤어스트록(나노브로우)은 머신으로 작업해 털의 곡선과 굵기까지 표현할 수 있어, 현존하는 가장 자연스러운 눈썹 기법 중 하나입니다. 어떤 방식이 맞는지는 피부 타입과 원하는 분위기를 보고 상담 때 추천해 드립니다.'],PRICE,RET,BOOK,LANG]};
const FILES={PCL:'L',ML:'L',PCH:'H',MH:'H',PCB:'B',MB:'B'};
function find(n,fn){if(fn(n))return n;for(const c of n.ch||[]){const r=find(c,fn);if(r)return r}}
function setText(n,s){n.n=s;if(n.segs){n.segs[0].s=s;n.segs.length=1}}
for(const [f,k] of Object.entries(FILES)){
 const p='_src/trees/'+f+'.json';const t=JSON.parse(fs.readFileSync(p,'utf8'));
 const sec=find(t,n=>n.n==='FAQ'&&n.t==='FRAME');
 const list=find(sec,n=>(n.n==='FAQ list'||n.n==='Items')&&(n.ch||[]).some(c=>c.n==='FAQ item'));
 const tpl=JSON.parse(JSON.stringify(list.ch[list.ch.length-1]));  // closed-state item (+ glyph)
 const first=JSON.stringify(list.ch[0]);
 const items=SETS[k].map(([q,a],i)=>{
  const it=JSON.parse(i===0?first:JSON.stringify(tpl));
  (function ren(n){n.id=n.id+'q'+i;(n.ch||[]).forEach(ren)})(it);
  const Q=it.ch.find(c=>c.n==='Q'),A=it.ch.find(c=>c.n==='Answer');
  setText(Q.ch[0],q);setText(A.ch[0],a);Q.ch[0].hh=1;A.ch[0].hh=1;return it});
 list.ch=items;
 // restack y so the tree stays consistent (heights are HUG, generator lays out by auto-layout)
 fs.writeFileSync(p,JSON.stringify(t));console.log(f,list.n,items.length,'items');
}
