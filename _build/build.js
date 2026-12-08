// BROKIT META landing — static page generator (node build.js → ../lip, ../hairline, ../brow, ../index.html)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const br = s => esc(s).replace(/\n/g, '<br>');
const IMGDIR=path.join(ROOT,'img');const files=fs.readdirSync(IMGDIR);
const img = (h) => { const f = files.find(x => x.startsWith(h)); if(!f) throw new Error('missing img '+h); return '../img/'+f; };

const COMMON = {
  journeyTitle: '방문 전부터,\n함께 준비하는 뷰티 일정.',
  journeySub: '여행 전 LINE 상담부터 방문, 시술 후 관리까지 안내해 드려요.',
  artist: {
    name: '유진영 대표원장',
    creds: [['AB Clinic Tokyo', '반영구 교육 총괄 디렉터'], ['WOLUP JAPAN 2025', '반영구 화장 부문 심사위원'], ['ISO 17024', '국제 뷰티 경진대회 대회장']],
    career: [
      ['CAREER', '한국과 일본에서 반영구 화장 시술과 교육을 이끌어 왔습니다. 일본 클리닉의 시술팀을 가르치고, 국제 대회에서 작품을 심사합니다.'],
      ['OVERSEAS', 'AB Clinic Tokyo 교육 총괄 디렉터 · JK Beauty Clinic 최고 기술 고문 · Cellplanning 교육 과정 강사'],
      ['JUDGING', 'WOLUP JAPAN 2025 반영구 화장 부문 심사위원 · 제1회 국제 뷰티 경진대회(ISO 17024) 대회장 · K-BEAUTY · IBEA 등 국내 뷰티 대회 심사위원'],
      ['EDUCATION', 'BROKIT Academy 대표원장 · 반영구 화장 교육·창업 컨설팅'],
      ['LICENSE', '국가기술자격 미용사(피부·네일) · 1급 퍼스널컬러 전문가 · 대한반영구화장협회 정회원 · 디자인학 학사']
    ]
  },
  faqCommon: [
    ['해외에서 방문해도 가격이 같은가요?', '네, 해외에서 오셔도 가격표와 같습니다. 대표원장을 지정하시면 20%가 더해지고, 2인 이상 함께 예약하시면 1인당 10% 할인됩니다(인중 그림자, 속눈썹 펌은 할인 제외).'],
    ['시술 후 관리와 리터치는 어떻게 진행되나요?', '시술 후 2개월 안에 1회 무료로 받으실 수 있어요(대표원장 지정 시 3개월). 여러 시술을 함께 예약하시면 무료 리터치 기간이 1개월 늘어나며(속눈썹 펌 제외), 리터치 혜택과 할인은 함께 적용되지 않고 가장 큰 혜택 하나만 적용됩니다.'],
    ['한국 방문 전에 어떻게 예약할 수 있나요?', '사진 한 장으로 상담을 시작하고, 예약금을 받으면 날짜가 확정됩니다. 예약금은 당일 결제 금액에서 빠집니다.'],
    ['중국어 번체로 상담과 예약이 가능한가요?', '한국어, 繁體中文, English, 日本語로 상담하실 수 있어요.']
  ],
  interior: ['Lounge', 'Consultation', 'Treatment Bed', 'Lounge Corner', 'Treatment Room'],
  interiorImgs: ['7b954c0c', '7f1496d0', '999e2c8f', 'b4d6545b', '01d2aa23'],
  location: {
    title: '오시는 길', sub: '서울 강남역 4번 출구에서 도보 6분', name: '브로킷 강남본점 (BROKIT)', area: 'GANGNAM · YEOKSAM',
    addr: '서울 강남구 역삼로 122, 하나빌딩 6층 601호', hours: '11:00–21:00 (마지막 예약 19:00) · 일요일 휴무', langs: '한국어 · 繁體中文 · English · 日本語'
  }
};

const PAGES = {
  lip: {
    dir: 'lip', title: 'BROKIT 입술 반영구 · 서울 강남', desc: '컬러부터 윤곽까지, 서울에서 만나는 나만의 맞춤 립 디자인.',
    eyebrow: 'K-BEAUTY 입술 반영구 · SEOUL', h1: ['립스틱을 지워도,', '자연스럽게 빛나는', '입술.'], accentLast: true,
    heroSub: '컬러부터 윤곽까지, 서울에서 만나는 나만의 맞춤 립 디자인.', heroCta: 'LINE으로 립 디자인 상담하기', heroFoot: '100% 예약제 · 강남역 도보 6분 · 한국어 · 繁體中文 상담',
    heroImg: '387f861d.png', brandEn: 'Lip Design',
    prices: [
      { tag: '윤곽 · 볼륨', name: '오버립 + 틴트', desc: '윤곽을 또렷하게, 컬러는 생기 있게', was: '990,000', now: '660,000' },
      { tag: '톤 · 생기', name: '톤업 + 틴트', desc: '칙칙한 톤은 밝게, 컬러는 자연스럽게', was: '990,000', now: '660,000' },
      { tag: '윤곽 · 볼륨', name: '오버립 단독', desc: '컬러 없이 윤곽과 볼륨만 디자인', was: '440,000', now: '330,000' }
    ],
    reasons: { eyebrow: 'SIGNATURE DETAILS', title: '같은 입술은 없으니까\n색과 선에 따라 디자인도 다르게.', sub: '입술 모양과 피부 톤, 평소 취향까지 고려해\n어울리는 립 디자인을 제안해드립니다.', items: [
      ['자연스러운 생기', '립스틱 없이도 자연스럽게, 생기있는 립 컬러로 디자인해요.'],
      ['섬세한 입술 윤곽', '입술 모양과 얼굴 비율에 맞춰\n윤곽과 볼륨을 디자인해요.'],
      ['나만의 립 컬러', '피부 톤과 평소 취향을 보고\n컬러를 함께 골라요.']] },
    bandLabel: 'Option',
    bands: [
      { label: '오버립 + 틴트', title: '윤곽은 볼륨감 있게,\n컬러는 생기 있게.', text: '입술 윤곽을 섬세하게 디자인하고,\n취향에 어울리는 틴트 컬러를 더해요.', chips: ['윤곽 디자인', '볼륨', '틴트 컬러'], who: '입술 라인이 흐릿하고 볼륨이 아쉬운 분', img: 'aa47019b.jpg' },
      { label: '톤업 + 틴트', title: '칙칙한 톤은 밝게,\n색은 자연스럽게.', text: '입술 본래 톤을 맑게 정리하고, 피부 톤과 어울리는 틴트 컬러를 더해요.', chips: ['톤 정리', '틴트 컬러', '자연스러움'], who: '입술 색이 칙칙해 립 제품을 매일 바르는 분', img: '5e766d0a.jpg' },
      { label: '오버립 단독', title: '본연의 립 컬러를 살린,\n섬세한 윤곽 디자인.', text: '본래 입술색과 조화를 이루는 윤곽과 볼륨감을 디자인해요.', chips: ['윤곽', '볼륨', '입술 모양'], who: '입술 볼륨감이 아쉬워 윤곽 개선을 원하시는 분', img: 'c713d110.png' }
    ],
    summary: null,
    ba: { sub: '컬러와 윤곽에 따른 다양한 립 디자인', cases: [
      ['CASE 01 · 오버립 + 틴트', '97ead43f.jpg', 'de53276d.jpg'], ['CASE 02 · 톤업 + 틴트', '667dd48b.jpg', '342a5d2d.jpg'],
      ['CASE 03 · 오버립 + 틴트', '31a54bef.png', 'ce7c6626.png'], ['CASE 04 · 톤업 + 틴트', '4122ea57.png', '958f6a9e.png']], cta: '나에게 어울리는 립 디자인 상담하기' },
    journey: ['원하는 분위기와 일정을 편하게 문의', '얼굴 비율과 희망 디자인 확인', '선을 먼저 확인하고 진행', '시술 후 관리 방법과 리터치 일정 안내'],
    faq: [['오버립과 톤업은 무엇이 다른가요?', '오버립은 입술 라인을 교정해 도톰하게 넓히는 시술이고, 톤업은 어둡고 칙칙한 입술색을 맑고 자연스러운 톤으로 표현하는 시술입니다. 둘 다 생기 있는 컬러(틴트)를 함께 넣을 수 있습니다.']],
    specialty: '입술 반영구 (색교정 · 립라인 디자인 · 그라데이션 립)',
    cta: { eyebrow: 'FIND YOUR LIP', title: '나만의 립 디자인,\n방문 전 상담부터 시작해요.', img: 'dc3dbea3.jpg' }, footLine: '나만을 위한 립 디자인,\n서울 강남 브로킷.'
  },
  hairline: {
    dir: 'hairline', title: 'BROKIT 헤어라인 반영구 · 서울 강남', desc: '섬세한 결부터 부드러운 음영까지, 서울에서 만나는 맞춤 헤어라인 디자인.',
    eyebrow: 'K-BEAUTY 헤어라인 반영구 · SEOUL', h1: ['머리를 묶는 날에도,', '자연스럽게 이어지는', '헤어라인.'], accentLast: true,
    heroSub: '섬세한 결부터 부드러운 음영까지, 서울에서 만나는 맞춤 헤어라인 디자인.', heroCta: 'LINE으로 헤어라인 상담하기', heroFoot: '100% 예약제 · 강남역 도보 6분 · 한국어 · 繁體中文 상담',
    heroImg: 'dc14570b.png', brandEn: 'Hairline',
    prices: [{ tag: '콤보', name: '콤보 헤어라인 (엠보 + 음영)', desc: '섬세한 엠보 기법과 부드러운 음영을 결합한 콤보 디자인 (M자 부위 한정)', was: '770,000', now: '550,000' }],
    reasons: { eyebrow: 'SIGNATURE DETAILS', title: '자연스러운 헤어라인을 위한\n두 가지 디테일.', sub: '이마 비율과 머리카락이 자라는 방향을 고려해\n결·음영을 함께 디자인해요.', items: [
      ['헤어스타일과 어울리는 라인', '머리를 묶거나 넘기는 스타일을 고려해\n이마 라인을 디자인해요.'],
      ['한 올씩 섬세한 결', '머리카락이 자라는 방향대로\n한 올씩 결을 넣어요.'],
      ['부드러운 음영', '결 사이에 부드러운 음영을 더해\n본래 헤어라인과의 조화를 고려해요.']] },
    bandLabel: 'Point',
    bands: [
      { label: '콤보의 결 · 엠보', title: '자라는 방향을 따라,\n한 올씩.', text: '본래 머리카락의 방향을 고려해 섬세한 결을 한 올씩 표현해요.', img: 'd2966be8.png' },
      { label: '콤보의 음영 · 섀도우', title: '결 사이사이,\n부드럽게 이어지는 음영.', text: '섬세한 결 사이에 음영을 더해 자연스러운 헤어라인을 디자인해요.', img: 'f448f3d7.png' },
      { label: '결 + 음영 = 콤보', title: '섬세한 결, 부드러운 음영.\n두 가지 기법의 조화.', text: '엠보와 섀도우를 결합해\n본래 헤어라인과 어우러지는 콤보 디자인을 제안해요.', img: 'cdd7b73d.jpg' }
    ],
    summary: { keywords: ['콤보', '결', '음영', 'M자 부위', '이마 라인'], who: ['이마 라인이 비어 보여 신경 쓰이는 분', '결만으로는 비어 보이는 곳이 신경 쓰이는 분', '머리를 묶어도 자연스러운 이마 라인을 원하는 분'], bg: 'd9667d06.jpg' },
    ba: { sub: '이마 비율을 고려한 헤어라인 디자인', cases: [['CASE 01 · 헤어라인 디자인', '2eb07048.jpg', '9da14b57.jpg'], ['CASE 02 · 헤어라인 디자인', '2bf91923.jpg', 'c0734e56.jpg']], cta: '내 얼굴형에 맞는 헤어라인 상담하기' },
    journey: ['원하는 디자인과 한국 방문 일정 상담', '헤어라인 선을 먼저 그려 보고 확인', '자라는 방향대로 한 올씩 결 넣기', '시술 후 관리 방법과 리터치 일정 안내'],
    faq: [['콤보 헤어라인은 어떤 시술인가요?', '콤보 헤어라인은 비어 있는 삼각존을 결과 음영으로 채우는 시술입니다. 결은 마이크로블레이딩 기법으로 선을 그리고, 선 사이에는 미세한 점으로 음영을 넣어 자연스럽게 채워지도록 합니다. 헤어라인 전체를 원하신다면 리얼 헤어라인을 추천드립니다. 넓은 범위는 마이크로블레이딩만으로 자연스럽게 표현하는 데 한계가 있어, 잔털과 모질 굵기까지 조절할 수 있는 리얼 헤어라인이 더 잘 어울립니다.']],
    cta: { eyebrow: 'FIND YOUR HAIRLINE', title: '나만의 헤어라인 디자인,\n방문 전 상담부터 시작해요.', img: 'f448f3d7.png' }, footLine: '나만을 위한 헤어라인 디자인,\n서울 강남 브로킷.'
  },
  brow: {
    dir: 'brow', title: 'BROKIT 눈썹 반영구 · 서울 강남', desc: '얼굴의 비율부터 한 올의 결까지, 서울에서 디자인하는 나만의 눈썹.',
    eyebrow: 'K-BEAUTY 눈썹 반영구 · SEOUL', h1: ['매일 그리는 눈썹,', '내 눈썹처럼', '자연스럽게.'], accentLast: true,
    heroSub: '얼굴의 비율부터 한 올의 결까지, 서울에서 디자인하는 나만의 눈썹.', heroCta: 'LINE으로 눈썹 디자인 상담하기', heroFoot: '100% 예약제 · 강남역 도보 6분 · 한국어 · 繁體中文 상담',
    heroImg: '4298ca16.png', brandEn: 'Brow Design',
    prices: [{ tag: '엠보', name: '자연 눈썹 (엠보)', desc: '본래 눈썹과 어우러지도록 한 올씩 표현하는 자연 눈썹', was: '350,000', now: '280,000' }],
    reasons: { eyebrow: 'SIGNATURE DETAILS', title: '자연스러운 눈썹은\n얼굴을 이해하는 것부터.', sub: '결을 한 올씩 세워 그려\n화장하지 않은 날에도 눈썹이 정돈돼 보이게.', items: [
      ['간편한 아침 메이크업', '매일 그리던 눈썹 메이크업을\n조금 더 간편하게.'],
      ['일상 속 편리함', '일상 속 눈썹 메이크업 부담을\n덜고 싶은 분께 제안해요.'],
      ['얼굴에 어울리는 눈썹', '얼굴의 비율과 평소 취향을 고려해\n맞춤 눈썹 디자인해요.']] },
    bandLabel: 'Point',
    bands: [
      { label: '얼굴 맞춤 디자인', title: '눈썹의 시작부터 끝까지,\n얼굴에 맞춰.', text: '앞머리·눈썹산·눈썹꼬리를 얼굴에 맞춰 설계해요.', img: 'ab3d43e5.jpg' },
      { label: '시술 전 디자인 확인', title: '시술하기 전,\n어울리는 디자인부터.', text: '얼굴 비율에 맞춰 눈썹 선을 먼저 그려 확인한 뒤 진행해요.', img: '4ba72f83.jpg' },
      { label: '자연스러운 결 표현', title: '본래 눈썹과 어우러지는\n한 올의 디테일.', text: '눈썹이 자라는 방향을 고려해 손으로 한 올씩 섬세하게 표현해요.', img: 'a011c3b3.jpg' }
    ],
    summary: { keywords: ['엠보', '한 올씩', '자연스러운 결', '눈썹산', '선 그리기'], who: ['내 얼굴에 어울리는 눈썹 디자인을 원하는 분', '미리 모양을 확인하고 시작하고 싶은 분', '화장 없이도 눈썹이 정돈돼 보이길 원하는 분'], bg: 'd9667d06.jpg' },
    ba: { sub: '얼굴마다 다른 맞춤 눈썹 디자인', cases: [['CASE 01 · 자연 눈썹 (엠보)', 'f710a52a.jpg', '01ecbc7d.jpg'], ['CASE 02 · 자연 눈썹 (엠보)', 'c31ad1aa.jpg', '2fdb79e1.jpg']], cta: '나에게 맞는 눈썹 디자인 상담하기' },
    journey: ['민낯 정면 사진 상담', '눈썹 선을 먼저 그려 보고 확인', '엠보는 손으로 한 올씩 결 넣기', '시술 후 관리 방법과 리터치 일정 안내'],
    faq: [['자연 눈썹(엠보)은 어떤 시술인가요?', '본래 눈썹이 나 있는 방향과 비슷하게, 비어 있는 곳을 손으로 한 올 한 올 결을 그려 자연스럽게 채웁니다. 반영구 눈썹을 처음 받아 보시는 분도 부담 없이 시작하기 좋은 시술입니다.']],
    cta: { eyebrow: 'FIND YOUR BROW', title: '나만의 눈썹 디자인,\n방문 전 상담부터 시작해요.', img: 'ab3d43e5.jpg' }, footLine: '나만을 위한 눈썹 디자인,\n서울 강남 브로킷.'
  }
};

const CROPS={d2966be8:[.8384501934,.9485496282,.0495447814,-.0027524863],cdd7b73d:[.5631399154,.4778156876,.2444655150,0],'4298ca16':[.9995390772,.7272108197,.0004609589,-.0020949884],a011c3b3:[1,.6402994990,0,.0210383384],'2fdb79e1':[.6510590911,.2318840620,.3489409089,.4002425373]};
const cimg=(file,alt,extra='')=>{const h=file.split('.')[0];const c=CROPS[h];const st=c?` style="position:absolute;max-width:none;width:${(100/c[0]).toFixed(3)}%;height:${(100/c[1]).toFixed(3)}%;left:${(-c[2]/c[0]*100).toFixed(3)}%;top:${(-c[3]/c[1]*100).toFixed(3)}%"`:'';return `<img ${extra}src="${img(h)}" alt="${esc(alt)}"${st}>`};
const LINE_SVG = '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.6 1.6 4.9 4 6.4-.1.7-.4 2.2-.5 2.6 0 0-.1.3.1.4.2.1.4 0 .4 0 .6-.1 3-1.9 3.8-2.5.7.1 1.4.2 2.2.2 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>';
const lineBtn = (txt, cls = '') => `<a class="btn-line ${cls}" data-line href="#line">${LINE_SVG}<span>${esc(txt)}</span><i aria-hidden="true">→</i></a>`;
const logo = cls => `<span class="logo ${cls || ''}" role="img" aria-label="BROKIT"></span>`;

function page(p) {
  const c = COMMON;
  const wi = p.dir === 'lip';
  const h1 = p.h1.map((l, i) => (i === p.h1.length - 1 && p.accentLast) ? `<em>${esc(l)}</em>` : esc(l)).join('<br>');
  const priceRows = p.prices.map(r => `
    <div class="price-row">
      <div class="price-info"><span class="tag">${esc(r.tag)}</span><h3>${esc(r.name)}</h3><p>${esc(r.desc)}</p></div>
      <div class="price-val"><s>정상가 ${r.was}원</s><div><span class="lbl">이벤트가</span><strong>${r.now}</strong><span class="won">원</span></div></div>
    </div>`).join('');
  const reasons = p.reasons.items.map((r, i) => `<article class="rcard"><span class="pill">REASON 0${i + 1}</span><h3>${esc(r[0])}</h3><p>${br(r[1])}</p></article>`).join('');
  const bands = p.bands.map((b, i) => `
    <section class="band ${i % 2 ? 'rev' : ''}">
      <div class="wrap band-in">
        <div class="band-txt">
          <div class="band-head"><span class="num">0${i + 1}</span><span class="bl"><i>${p.bandLabel}</i><b>${esc(b.label)}</b></span></div>
          <h2>${br(b.title)}</h2><p>${br(b.text)}</p>
          ${b.chips ? `<ul class="chips-s">${b.chips.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="who"><span>이런 분께</span>${esc(b.who)}</div>` : ''}
        </div>
        <div class="band-img"><div class="bi">${cimg(b.img, p.brandEn + " " + b.label, 'loading="lazy" ')}</div></div>
      </div>
    </section>`).join('');
  const summary = p.summary ? `
    <section class="summary" style="--bg:url('${img(p.summary.bg.split('.')[0])}')">
      <div class="wrap">
        <h2 class="serif">시술 키워드</h2>
        <ul class="kw">${p.summary.keywords.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
        <h2 class="serif rose">이런 분께</h2>
        <ul class="who-cards">${p.summary.who.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
      </div>
    </section>` : '';
  const cases = p.ba.cases.map(k => `
    <figure class="case"><div class="ba"><div>${cimg(k[1], "Before", 'loading="lazy" ')}<span>Before</span></div><div>${cimg(k[2], "After", 'loading="lazy" ')}<span>After</span></div></div><figcaption>${esc(k[0])}</figcaption></figure>`).join('');
  const steps = p.journey.map((t, i) => `<li><span class="sn">0${i + 1}</span><h3>${esc(['방문 전 LINE 상담', '방문 및 맞춤 디자인', '디자인 확인 후 시술', '시술 후 관리 및 리터치'][i])}</h3><p>${esc(t)}</p></li>`).join('');
  const faqs = p.faq.concat(c.faqCommon).map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f[0])}</summary><div><p>${esc(f[1])}</p></div></details>`).join('');
  const career = c.artist.career.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('');
  const inter = c.interior.map((n, i) => `<li><img loading="lazy" src="../img/${c.interiorImgs[i]}.jpg" alt="${n}"><b>0${i + 1}</b><span>${n}</span></li>`).join('');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:image" content="${img(p.heroImg.split(".")[0])}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&family=Noto+Serif+KR:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/style.css">
</head>
<body class="t-${p.dir}">
<header class="top"><div class="wrap top-in">${logo()}${lineBtn('LINE 상담하기', 'sm')}</div></header>
<main>
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eyebrow"><i></i>${esc(p.eyebrow)}</p>
      <h1>${h1}</h1>
      <p class="lead">${esc(p.heroSub)}</p>
      ${lineBtn(p.heroCta)}
      <p class="foot">${esc(p.heroFoot)}</p>
    </div>
    <div class="hero-img${CROPS[p.heroImg.split(".")[0]]?" hc":""}">${cimg(p.heroImg,p.brandEn,'fetchpriority="high" ')}</div>
  </div>
</section>

<section class="price">
  <div class="wrap">${priceRows}
    <p class="note">예약금은 최종 결제 금액에서 차감됩니다 · 대표원장 지정 시 이벤트가에 20%가 추가됩니다 · 2인 이상 동행 예약 시 1인당 10% 할인</p>
  </div>
</section>

<section class="reasons">
  <div class="wrap">
    <p class="eyebrow-c">${p.reasons.eyebrow}</p><h2 class="serif">${br(p.reasons.title)}</h2><p class="sub">${br(p.reasons.sub)}</p>
    <div class="rgrid">${reasons}</div>
  </div>
</section>

${bands}
${summary}

<section class="ba-sec">
  <div class="wrap">
    <p class="eyebrow-c">PORTFOLIO</p><h2 class="pf">Before &amp; After</h2><p class="sub">${esc(p.ba.sub)}</p>
    <div class="cases n${p.ba.cases.length}">${cases}</div>
    <p class="disc">※ 시술 결과는 개인에 따라 다를 수 있습니다.</p>
    <div class="center">${lineBtn(p.ba.cta)}</div>
  </div>
</section>

<section class="journey">
  <div class="wrap">
    <p class="eyebrow-c dark">YOUR BEAUTY JOURNEY</p><h2 class="serif dark">${br(c.journeyTitle)}</h2><p class="sub dark">${esc(c.journeySub)}</p>
    <ol class="steps">${steps}</ol>
  </div>
</section>

<section class="artist">
  <div class="wrap artist-in">
    <div class="artist-img"><img loading="lazy" src="../img/9aaad360.jpg" alt="${esc(c.artist.name)}"></div>
    <div class="artist-txt">
      <p class="eyebrow-l">BROKIT ARTIST</p>
      <h2 class="serif">한국과 일본에서 이어온<br>반영구 디자인 전문성</h2>
      <p class="aname">${esc(c.artist.name)}</p>
      <ul class="creds">${c.artist.creds.map(x => `<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul>
      <details class="more"><summary>자세한 이력 보기</summary><dl>${wi ? `<dt>SPECIALTY</dt><dd>${esc(p.specialty)}</dd>` : ''}${career}</dl></details>
    </div>
  </div>
</section>

<section class="faq">
  <div class="wrap faq-in">
    <div class="faq-h"><span class="pf">FAQ</span><h2 class="serif">매장 방문 전,<br><em>궁금한 점</em></h2><p>반영구 시술을 준비하는 고객을 위한 안내입니다.</p></div>
    <div class="faq-l">${faqs}</div>
  </div>
</section>

<section class="interior">
  <div class="wrap">
    <p class="eyebrow-c">INTERIOR</p><h2 class="serif">깨끗하게 정돈된 공간</h2><p class="sub">시술 전 준비된 공간과 시술 카트를<br>사진으로 확인하실 수 있습니다.</p>
    <ul class="rooms">${inter}</ul>
    <div class="cart">
      <div class="cart-main"><img loading="lazy" src="../img/8a2a4045.jpg" alt="Clean treatment cart"></div>
      <div class="cart-txt"><p class="eyebrow-l">CLEAN TREATMENT ROOM</p><h3 class="serif">깨끗하게 정돈된<br>시술 환경</h3><p>시술 전 준비된 공간과<br>시술 카트를 사진으로<br>확인하실 수 있습니다.</p>
        <div class="cart-sub"><img loading="lazy" src="../img/99094633.jpg" alt=""><img loading="lazy" src="../img/c5e1114c.jpg" alt=""></div></div>
    </div>
  </div>
</section>

<section class="loc">
  <div class="wrap loc-in">
    <div class="loc-map"><img loading="lazy" src="../img/1082599c.jpg" alt="브로킷 강남본점 지도"></div>
    <div class="loc-txt">
      <h2 class="serif">${c.location.title}</h2><p class="sub2">${c.location.sub}</p>
      <h3>${c.location.name}</h3><p class="area">${c.location.area}</p><p>${c.location.addr}</p>
      <p class="maps"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('서울 강남구 역삼로 122 하나빌딩')}" target="_blank" rel="noopener">GOOGLE MAPS →</a><a href="https://map.naver.com/p/search/${encodeURIComponent('서울 강남구 역삼로 122')}" target="_blank" rel="noopener">NAVER MAP →</a></p>
      <h4>시간 · 언어</h4><p class="badge">100% 예약제</p><p>${c.location.hours}</p><p>${c.location.langs}</p>
    </div>
  </div>
</section>

<section class="final" style="--bg:url('${img(p.cta.img.split('.')[0], p.cta.img.split('.')[1])}')">
  <div class="wrap"><p class="eyebrow-c">${p.cta.eyebrow}</p><h2 class="serif">${br(p.cta.title)}</h2><p class="sub">원하는 시술과 한국 방문 일정부터,<br>편하게 이야기해 주세요.</p>${lineBtn('LINE으로 시술 및 예약 문의하기')}</div>
</section>
</main>

<footer class="foot-sec">
  <div class="wrap foot-in">
    <div>${logo('lt')}<p class="fl serif">${br(p.footLine)}</p></div>
    <div><h4>VISIT</h4><p>${c.location.addr}</p><p>강남역 4번 출구 도보 6분</p><p>11:00–21:00 (마지막 예약 19:00)</p><p>일요일 휴무</p></div>
    <div><h4>LANGUAGE</h4><p>한국어</p><p>繁體中文</p><p>English</p><p>日本語</p></div>
    <div><h4>CONSULT</h4><p>100% 예약제 · LINE 사진 상담</p>${lineBtn('LINE 상담하기', 'sm')}</div>
  </div>
  <div class="wrap copy"><span>© BROKIT</span><span class="pf">No Two Faces. 각자의 선, 브로킷.</span></div>
</footer>
<div class="dock">${lineBtn('LINE으로 상담하기')}</div>
<script src="../assets/config.js"></script>
<script src="../assets/app.js"></script>
</body>
</html>`;
}

for (const k of Object.keys(PAGES)) {
  fs.mkdirSync(path.join(ROOT, PAGES[k].dir), { recursive: true });
  fs.writeFileSync(path.join(ROOT, PAGES[k].dir, 'index.html'), page(PAGES[k]));
}
const idx = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>BROKIT META 랜딩 시안</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=Noto+Serif+KR:wght@600&display=swap" rel="stylesheet">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fbeee9;font-family:'Noto Sans KR',sans-serif;color:#442629}main{padding:40px 24px;max-width:560px;width:100%}h1{font-family:'Noto Serif KR',serif;font-size:28px;margin:0 0 8px}p{margin:0 0 28px;opacity:.7;font-size:14px}a{display:block;padding:20px 24px;margin-bottom:12px;background:#fff;border-radius:14px;text-decoration:none;color:inherit;font-weight:700;box-shadow:0 2px 12px rgba(68,38,41,.08)}a span{display:block;font-weight:400;font-size:13px;opacity:.65;margin-top:4px}</style></head>
<body><main><h1>BROKIT META 랜딩 시안</h1><p>시술별 랜딩 3종 · 국문 검토용 (번역 전)</p>
<a href="lip/">입술 반영구<span>오버립 · 톤업 · 틴트</span></a><a href="hairline/">콤보 헤어라인<span>엠보 + 음영</span></a><a href="brow/">자연 눈썹<span>엠보</span></a></main></body></html>`;
fs.writeFileSync(path.join(ROOT, 'index.html'), idx);
console.log('built', Object.keys(PAGES).join(','));
