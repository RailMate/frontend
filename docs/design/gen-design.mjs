// Generates the RailMate design mockups (the ten .dc.html files in this folder).
// Usage: node gen-design.mjs [output dir]   (defaults to the folder this script is in)
// Edit the shared CSS or a screen's markup here, then run it again. Do not edit the .dc.html files by hand.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] ?? dirname(fileURLToPath(import.meta.url));

const CSS = `
:root{--navy:#12305B;--navy-2:#2B4A78;--ink:#17212E;--sub:#56657A;--off:#A9B4C2;--line:#DCE3EC;--ctl:#8C99AA;--bg:#F3F6FA;--card:#FFFFFF;--tint:#D5DEEA;--amber:#F2A413;--amber-bg:#FFF4DB;--green:#1B7A4B;--green-bg:#DDF1E5;--red:#B3261E;--red-bg:#F6DEDC;--ease:cubic-bezier(0.22,1,0.36,1)}
*{box-sizing:border-box}
body{margin:0}
h1,h2,h3,p,ol{margin:0}
h1,h2{font-weight:700;line-height:1.35;text-wrap:balance}
a{color:var(--navy);text-decoration:none}
button,input{font-family:inherit}
button{cursor:pointer}
a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--amber);outline-offset:2px}

/* 틀 */
.screen{position:relative;min-height:100vh;display:flex;flex-direction:column;background:var(--card);color:var(--ink);font-family:'IBM Plex Sans KR',system-ui,sans-serif;font-size:16px;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere}
.screen-tint{background:var(--bg)}
.bar{height:60px;flex:none;padding:0 20px;background:var(--card);border-bottom:1px solid var(--line)}
.bar-in{height:100%;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:8px;min-height:44px;font-size:18px;font-weight:700;color:var(--navy)}
.page{flex-grow:1;display:flex;flex-direction:column;gap:32px;padding:32px 24px 24px}

/* 배치 */
.col{display:flex;flex-direction:column}
.row{display:flex;align-items:center}
.between{justify-content:space-between}
.g4{gap:4px}.g8{gap:8px}.g12{gap:12px}.g16{gap:16px}.g20{gap:20px}.g24{gap:24px}.g32{gap:32px}
.grow{flex-grow:1}

/* 글자: 12 / 14 / 16 / 18 / 24 / 32 / 40 / 48, 굵기 400 / 500 / 700 */
.t12{font-size:12px;line-height:1.5}
.t14{font-size:14px;line-height:1.5}
.t18{font-size:18px;line-height:1.4}
.t24{font-size:24px}
.t-hero{font-size:32px;line-height:1.3;letter-spacing:-0.02em}
.m{font-weight:500}.b{font-weight:700}
.sub{color:var(--sub)}
.num{font-variant-numeric:tabular-nums}
.label{font-size:16px;font-weight:700}
.total{font-size:24px;font-weight:700;line-height:1.2}

/* 버튼 */
.btn{display:flex;align-items:center;justify-content:center;height:48px;padding:0 20px;border-radius:8px;border:1px solid transparent;font-size:16px;font-weight:500;transition:background-color 140ms var(--ease),border-color 140ms var(--ease),transform 140ms var(--ease)}
.btn:active{transform:scale(0.98)}
.btn-primary{background:var(--navy);color:#FFFFFF}
.btn-primary:hover{background:var(--ink);color:#FFFFFF}
.btn-secondary{background:var(--card);border-color:var(--ctl);color:var(--navy)}
.btn-secondary:hover{background:var(--bg)}
.btn-sm{height:40px;padding:0 12px;font-size:14px}
.btn-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.link-quiet{align-self:center;min-height:44px;display:flex;align-items:center;font-size:14px;color:var(--sub);text-decoration:underline}

/* 표시 */
.tag{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:4px;font-size:12px;font-weight:500;white-space:nowrap}
.tag-navy{background:var(--navy);color:#FFFFFF}
.tag-amber{background:var(--amber);color:var(--ink)}
.tag-plain{background:var(--bg);color:var(--ink)}
.tag-wait{background:var(--amber-bg);color:var(--ink)}
.tag-ok{background:var(--green-bg);color:var(--green)}
.tag-no{background:var(--red-bg);color:var(--red)}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px}
.panel{background:var(--bg);border-radius:12px;padding:16px}
.notice{background:var(--amber-bg);border-radius:8px;padding:12px 16px;font-size:14px;line-height:1.5}
.pic{background:var(--tint);color:var(--sub);display:flex;align-items:center;justify-content:center;font-size:12px}
.kv{display:flex;justify-content:space-between;gap:16px}
.kv>:first-child{color:var(--sub)}
.kv>:last-child{text-align:right;font-weight:500}
.rule{border-top:1px solid var(--line);padding-top:16px}

/* 입력 */
.field{display:flex;flex-direction:column;gap:8px}
.field label{font-size:14px;font-weight:500}
.input{height:48px;padding:0 12px;border:1px solid var(--ctl);border-radius:8px;background:var(--card);font-size:16px;color:var(--ink)}
.check{display:flex;align-items:center;gap:8px;min-height:44px}
.check input{width:20px;height:20px;accent-color:var(--navy)}
.chip{min-height:44px;padding:0 16px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:16px;font-weight:500;transition:background-color 140ms var(--ease),border-color 140ms var(--ease)}
.chip:hover{border-color:var(--ctl)}
.chip[aria-pressed="true"]{background:var(--navy);border-color:var(--navy);color:#FFFFFF}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips-fill>.chip{flex:1 1 0}
.stepper{display:flex;align-items:center;gap:12px}
.stepper button{width:44px;height:44px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:20px;line-height:1}
.stepper button:hover{border-color:var(--ctl)}
.stepper .val{min-width:40px;text-align:center;font-size:18px;font-weight:700}
.opt{display:flex;align-items:center;min-height:56px;padding:0 20px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:500;transition:background-color 140ms var(--ease),border-color 140ms var(--ease)}
.opt:hover{border-color:var(--navy);color:var(--ink)}
.opt-quiet{background:var(--bg);color:var(--sub);font-weight:400}
.sess{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:0 16px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
.sess-on{border-color:var(--navy);box-shadow:inset 0 0 0 1px var(--navy)}
.sess-off{background:var(--bg);color:var(--off)}
.cal{border:1px solid var(--line);border-radius:12px;padding:12px}
.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.cal-dow{text-align:center;font-size:12px;color:var(--sub);height:24px}
.cal-nav{width:44px;height:44px;border:0;border-radius:8px;background:var(--card);color:var(--ink);font-size:20px}
.cal-nav[disabled],.day[disabled]{color:var(--off);cursor:default}
.day{height:44px;border:0;border-radius:8px;background:var(--card);color:var(--ink);font-size:16px;font-variant-numeric:tabular-nums}
.day:not([disabled]):hover{background:var(--bg)}
.day[aria-pressed="true"]{background:var(--navy);color:#FFFFFF;font-weight:700}

/* 노선 게이지: 질문 10개가 정차역 10개 */
.route{display:flex}
.st{flex:1 1 0;position:relative;height:16px}
.st::before{content:"";position:absolute;left:0;right:0;top:7px;height:2px;background:var(--line)}
.st:first-child::before{left:50%}
.st:last-child::before{right:50%}
.st::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--card);border:2px solid var(--line);box-sizing:border-box}
.st-done::before{background:var(--navy)}
.st-done::after{background:var(--navy);border-color:var(--navy)}
.st-now::before{background:linear-gradient(to right,var(--navy) 50%,var(--line) 50%)}
.st-now::after{width:16px;height:16px;margin:-8px 0 0 -8px;border:4px solid var(--navy)}

/* 추천 진행도 카드 */
.progress{background:var(--navy);border-radius:12px;padding:20px;color:#FFFFFF;display:flex;flex-direction:column;gap:12px}
.progress .t14{color:var(--tint)}
.progress .fig{font-size:40px;line-height:1;font-weight:700;letter-spacing:-0.02em}
.progress .fig span{font-size:20px;margin-left:4px;letter-spacing:0}
.meter{height:8px;border-radius:4px;background:var(--navy-2)}
.meter>div{height:8px;border-radius:4px;background:var(--amber);transition:width 400ms var(--ease)}

/* 시작 화면 */
.hero-text{display:contents}
.hero-head{order:1}.hero-cta{order:2}.board{order:3}.steps{order:4}.foot{order:5}
.steps{list-style:none;padding:0;display:flex;flex-direction:column}
.steps li{display:flex;gap:16px;position:relative;padding-bottom:20px}
.steps li:last-child{padding-bottom:0}
.steps li:not(:last-child)::before{content:"";position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--navy)}
.step-n{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid var(--navy);background:var(--card);color:var(--navy);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}
.board{background:var(--navy);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px}
.board-cap{font-size:12px;color:var(--tint)}
.ticket{display:flex;background:var(--card);border-radius:12px;color:var(--ink)}
.ticket:last-child{display:none}
.ticket-main{flex:1 1 0;min-width:0;padding:16px;display:flex;flex-direction:column;gap:8px}
.ticket-route{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:700;line-height:1.4}
.ticket-route i{flex:1 1 0;min-width:24px;height:2px;background:var(--navy);position:relative}
.ticket-route i::before,.ticket-route i::after{content:"";position:absolute;top:-3px;width:8px;height:8px;border-radius:50%;background:var(--navy)}
.ticket-route i::before{left:0}.ticket-route i::after{right:0}
.ticket-stub{flex:none;width:112px;padding:16px 12px;border-left:2px dashed var(--line);display:flex;flex-direction:column;justify-content:center;gap:4px;text-align:right;position:relative}
.ticket-stub::before,.ticket-stub::after{content:"";position:absolute;left:-9px;width:16px;height:16px;border-radius:50%;background:var(--navy)}
.ticket-stub::before{top:-8px}.ticket-stub::after{bottom:-8px}

/* 추천 결과 */
.cards{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.rcard{display:flex;flex-direction:column;overflow:hidden}
.rcard .pic{aspect-ratio:16/9}
.rbody{flex-grow:1;display:flex;flex-direction:column;gap:12px;padding:16px}
.rbody .btn-pair,.rbody>.btn{margin-top:auto}

/* 상품 상세와 예약: 모바일은 한 열, PC는 본문과 오른쪽 패널 */
.split{gap:32px}
.split-main,.split-aside{display:contents}
.o1{order:1}.o2{order:2}.o3{order:3}.o4{order:4}.o5{order:5}.o6{order:6}.o7{order:7}
.pic-hero{aspect-ratio:4/3;margin:-32px -24px 0}
.summary{display:flex;gap:12px;align-items:center}
.summary .pic{width:80px;aspect-ratio:1/1;flex:none;border-radius:8px}

/* 모달 */
.scrim{position:absolute;inset:0;background:rgba(23,33,46,0.56);display:flex;align-items:center;justify-content:center;padding:24px}
.modal{width:100%;max-width:360px;background:var(--card);border-radius:16px;padding:32px 24px 24px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}

@media (min-width:960px){
  .bar{padding:0 32px}
  .bar-in,.page{width:100%;max-width:1120px;margin:0 auto}
  .page{padding:48px 32px 64px}
  .t-hero{font-size:48px;line-height:1.25}
  .screen-card{background:var(--bg)}
  .page-card{flex-grow:0;max-width:560px;margin:48px auto;padding:40px;background:var(--card);border:1px solid var(--line);border-radius:16px}
  .page-card.wide{max-width:960px}
  .hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:64px;row-gap:32px;align-items:center;align-content:center}
  .hero-text{display:flex;flex-direction:column;gap:32px}
  .hero-cta{align-self:flex-start;min-width:200px}
  .board{padding:32px;gap:16px}
  .ticket:last-child{display:flex}
  .ticket-stub{width:136px}
  .foot{grid-column:1 / -1}
  .cond{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:48px;align-items:start}
  .cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
  .again{align-self:center;min-width:200px}
  .split{display:grid;grid-template-columns:minmax(0,1fr) 400px;column-gap:48px;align-items:start}
  .split-main{display:flex;flex-direction:column;gap:32px}
  .split-aside{display:flex;flex-direction:column;gap:24px;position:sticky;top:24px;padding:24px;background:var(--card);border:1px solid var(--line);border-radius:12px}
  .pic-hero{margin:0;border-radius:12px;aspect-ratio:16/9}
}

/* 관리자 (PC 전용, 1280px 기준) */
.admin{display:flex;min-width:1120px;min-height:100vh;background:var(--bg);color:var(--ink);font-family:'IBM Plex Sans KR',system-ui,sans-serif;font-size:14px;line-height:1.5;word-break:keep-all}
.side{flex:none;width:240px;background:var(--navy);color:#FFFFFF;padding:20px 12px;display:flex;flex-direction:column;gap:4px}
.side-brand{display:flex;align-items:center;gap:8px;padding:0 12px 20px;font-size:16px;font-weight:700}
.nav{display:flex;align-items:center;height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#FFFFFF;font-size:14px;font-weight:500;text-align:left;transition:background-color 140ms var(--ease)}
.nav:hover{background:var(--navy-2);color:#FFFFFF}
.nav[aria-current="page"]{background:var(--navy-2)}
.nav-quiet{color:var(--tint);font-weight:400}
.amain{flex:1 1 0;min-width:0;max-width:1440px;padding:32px;display:flex;flex-direction:column;gap:24px}
.acard{background:var(--card);border-radius:12px;padding:20px}
.ah2{font-size:16px}
.admin .input,.admin .btn{height:36px;font-size:14px}
.admin .btn{padding:0 16px}
.admin .field label{font-size:12px;color:var(--sub)}
.admin .check{min-height:36px}
.admin .check input{width:16px;height:16px}
.agrid{display:grid;gap:16px}
.fig{font-size:32px;font-weight:700;line-height:1.2;letter-spacing:-0.02em}
.funnel{display:grid;grid-template-columns:88px minmax(0,1fr) 56px 120px;align-items:center;column-gap:16px;row-gap:12px}
.funnel .track{height:36px;border-radius:4px;background:var(--bg)}
.funnel .fill{height:36px;border-radius:4px;background:var(--navy)}
.funnel .fill-key{background:var(--amber)}
.funnel .n{text-align:right;font-size:18px;font-weight:700}
.blist{display:grid;grid-template-columns:88px minmax(0,1fr) 88px;align-items:center;column-gap:12px;row-gap:8px}
.blist .track{height:8px;border-radius:4px;background:var(--bg)}
.blist .fill{height:8px;border-radius:4px;background:var(--navy)}
.blist .n{text-align:right;font-weight:500}
.tbl{width:100%;border-collapse:collapse}
.tbl th{padding:12px 16px;text-align:left;font-size:12px;font-weight:500;color:var(--sub);border-bottom:1px solid var(--line);white-space:nowrap}
.tbl td{padding:12px 16px;border-bottom:1px solid var(--line);white-space:nowrap}
.tbl tr:last-child td{border-bottom:0}
.tbl tbody tr:hover{background:var(--bg)}
.tbl .r{text-align:right}
`;

const LOGO = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="14" rx="3"></rect><path d="M5 11h14"></path><path d="M9 21l1.5-4"></path><path d="M15 21l-1.5-4"></path><circle cx="9" cy="14" r="0.6"></circle><circle cx="15" cy="14" r="0.6"></circle></svg>`;

const BAR = `<div class="bar"><div class="bar-in">
<a class="brand" href="Main.dc.html">${LOGO}<span>레일메이트</span></a>
<a class="btn btn-secondary btn-sm" href="Lookup.dc.html">예약 조회</a>
</div></div>`;

const FOOT = `<p class="t12 sub foot">본 서비스는 시제품이며 실제 예약·결제가 이루어지지 않습니다.</p>`;

const NO_LOGIC = `class Component extends DCLogic {
renderVals() {
return {};
}
}`;

function doc(title, w, h, body, logic = NO_LOGIC) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap">
<style>${CSS}</style>
</helmet>
${body.trim()}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
${logic}
</script>
</body>
</html>
`;
}

const files = {};

/* ---------- 시작 ---------- */
const ticket = (rank, extraTag, from, to, title, stub) => `<div class="ticket">
<div class="ticket-main"><div class="row g8"><span class="tag tag-navy">추천 ${rank}</span>${extraTag}</div><div class="ticket-route"><span>${from}</span><i></i><span>${to}</span></div><div class="t14 sub">${title}</div></div>
<div class="ticket-stub">${stub}</div>
</div>`;

files['Main.dc.html'] = doc('시작 화면', 390, 844, `
<div class="screen">
${BAR}
<div class="page hero">
<div class="hero-text">
<div class="hero-head col g12"><h1 class="t-hero">몇 가지만 답하면<br>나에게 맞는 기차여행을 찾아드려요</h1><p class="sub">추천받은 여행은 그 자리에서 예약까지 할 수 있어요.</p></div>
<a class="btn btn-primary hero-cta" href="Conditions.dc.html">추천 시작하기</a>
<ol class="steps">
<li><span class="step-n num">1</span><div><div class="b">여행 조건 입력</div><div class="t14 sub">날짜, 인원, 출발 지역을 알려주세요.</div></div></li>
<li><span class="step-n num">2</span><div><div class="b">취향 질문</div><div class="t14 sub">최대 10개. 답에 따라 다음 질문이 달라져요.</div></div></li>
<li><span class="step-n num">3</span><div><div class="b">추천과 예약</div><div class="t14 sub">딱 맞는 여행을 최대 3개 골라 드려요.</div></div></li>
</ol>
</div>
<div class="board" aria-hidden="true">
<div class="board-cap">추천 결과 예시</div>
${ticket(1, '', '청량리', '가평', '잣향기 따라 힐링여행, 잣향기 푸른숲', '<div class="t12 sub">12월 19일 (토)</div><div class="b num">59,000원</div><div class="t12 num">18석 남음</div>')}
${ticket(2, '<span class="tag tag-amber">출발 확정</span>', '서울', '도라산', '도라산역, 평화를 다시 잇다', '<div class="t12 sub">12월 19일 (토)</div><div class="b num">49,000원</div><div class="t12 num">45석 남음</div>')}
${ticket(3, '', '분천', '철암', '백두대간협곡열차', '<div class="t12 sub">코레일 사이트에서 예매</div>')}
</div>
${FOOT}
</div>
</div>`);

/* ---------- 조건 입력 ---------- */
const dow = ['일', '월', '화', '수', '목', '금', '토'].map(d => `<div class="cal-dow">${d}</div>`).join('');
let days = '<div></div><div></div>';
for (let d = 1; d <= 31; d++) {
  if (d <= 10) days += `<button type="button" class="day" disabled>${d}</button>`;
  else if (d === 19) days += `<button type="button" class="day" aria-pressed="true">${d}</button>`;
  else days += `<button type="button" class="day">${d}</button>`;
}
const chips = (items, on) => items.map(t => `<button type="button" class="chip" aria-pressed="${t === on}">${t}</button>`).join('');

files['Conditions.dc.html'] = doc('조건 입력', 390, 1320, `
<div class="screen screen-card">
${BAR}
<div class="page page-card wide">
<h1 class="t24">여행 조건을 알려주세요</h1>
<div class="cond col g32">
<div class="col g12">
<div class="label">여행 날짜</div>
<div class="cal">
<div class="row between" style="padding-bottom: 8px"><button type="button" class="cal-nav" aria-label="이전 달" disabled>‹</button><div class="b num">2026년 12월</div><button type="button" class="cal-nav" aria-label="다음 달">›</button></div>
<div class="cal-grid">${dow}${days}</div>
</div>
<p class="t14 sub">예약할 수 있는 출발일은 12월 11일부터 1월 22일까지예요.</p>
<label class="check"><input type="checkbox">아직 정하지 않았어요</label>
</div>
<div class="col g32">
<div class="row between">
<div class="label">인원</div>
<div class="stepper"><button type="button" aria-label="인원 줄이기">−</button><div class="val num">2명</div><button type="button" aria-label="인원 늘리기">+</button></div>
</div>
<div class="col g12">
<div class="label">출발 지역</div>
<div class="chips chips-fill">${chips(['수도권', '부산·경상', '그 외'], '수도권')}</div>
</div>
<div class="col g12">
<div class="row g8" style="align-items: baseline"><div class="label">나이</div><span class="t14 sub">입력하시는 분 기준</span></div>
<div class="chips">${chips(['10대 이하', '20대', '30대', '40대', '50대', '60대', '70대 이상'], '30대')}</div>
</div>
<div class="col g12">
<div class="label">성별</div>
<div class="chips chips-fill">${chips(['남', '여', '선택 안 함'], '선택 안 함')}</div>
<p class="t14 sub">나이와 성별은 서비스 개선을 위한 통계에만 사용됩니다.</p>
</div>
<a class="btn btn-primary" href="Question.dc.html">다음</a>
</div>
</div>
</div>
</div>`);

/* ---------- 취향 질문 ---------- */
const stations = (done, total = 10) => Array.from({ length: total }, (_, i) =>
  `<span class="st${i < done ? ' st-done' : i === done ? ' st-now' : ''}"></span>`).join('');

files['Question.dc.html'] = doc('취향 질문', 390, 844, `
<div class="screen screen-card">
${BAR}
<div class="page page-card g24" style="gap: 24px">
<div class="col g8">
<div class="row between"><span class="t14 sub">질문</span><span class="t14 b num">3 / 10</span></div>
<div class="route" role="img" aria-label="질문 10개 중 3개 답함">${stations(3)}</div>
</div>
<div class="progress">
<div class="row between" style="align-items: flex-end"><span class="t14">추천 진행도</span><span class="fig num">45<span>%</span></span></div>
<div class="meter" role="img" aria-label="추천 진행도 45퍼센트"><div style="width: 45%"></div></div>
<div class="t14">답할수록 나에게 맞는 여행에 가까워져요.</div>
</div>
<h1 class="t24">어떤 풍경이 보고 싶으세요?</h1>
<div class="col g8">
<a class="opt" href="Result.dc.html">바다와 섬</a>
<a class="opt" href="Result.dc.html">산과 숲</a>
<a class="opt" href="Result.dc.html">마을과 도시</a>
<a class="opt opt-quiet" href="Result.dc.html">상관없어요</a>
</div>
<div class="grow"></div>
<a class="link-quiet" href="Conditions.dc.html">처음부터 다시</a>
</div>
</div>`);

/* ---------- 추천 결과 ---------- */
const rcard = (rank, extraTag, title, comment, price, near) => `<article class="card rcard">
<div class="pic" data-picture-slot>상품 사진</div>
<div class="rbody">
<div class="row g8"><span class="tag tag-navy">추천 ${rank}</span>${extraTag}</div>
<h2 class="t18">${title}</h2>
<p>${comment}</p>
<div class="col g4 t14"><div class="kv"><span>여행 기간</span><span>당일</span></div><div class="kv"><span>가격</span><span class="num b" style="font-weight: 700">${price}원부터</span></div><div class="kv"><span>가까운 출발일</span><span class="num">${near}</span></div></div>
<div class="btn-pair"><a class="btn btn-secondary" href="Product.dc.html">자세히 보기</a><a class="btn btn-primary" href="Reserve.dc.html">예약하기</a></div>
</div>
</article>`;

files['Result.dc.html'] = doc('추천 결과', 390, 1760, `
<div class="screen screen-tint">
${BAR}
<div class="page g24" style="gap: 24px">
<div class="col g8"><h1 class="t24">이런 여행은 어떠세요?</h1><p class="t14 sub num">2명, 12월 19일 전후 출발 기준으로 골랐어요.</p></div>
<div class="cards">
${rcard(1, '', '잣향기 따라 힐링여행, 잣향기 푸른숲', '가평 잣나무 숲을 걷고 떡 만들기 체험까지 하는 당일 여행이에요.', '59,000', '12월 19일 (토), 18석 남음')}
${rcard(2, '<span class="tag tag-amber">출발 확정</span>', '도라산역, 평화를 다시 잇다', '도라산역과 캠프그리브스를 하루에 둘러보는 관광열차 여행이에요.', '49,000', '12월 19일 (토), 45석 남음')}
<article class="card rcard">
<div class="pic" data-picture-slot>상품 사진</div>
<div class="rbody">
<div class="row g8"><span class="tag tag-navy">추천 3</span></div>
<h2 class="t18">백두대간협곡열차</h2>
<p>큰 창으로 백두대간 협곡을 천천히 감상하는 열차예요.</p>
<p class="t14 sub">코레일 사이트에서 예매하는 열차입니다. 가격과 출발일은 코레일 사이트에서 확인해 주세요.</p>
<a class="btn btn-primary" href="https://www.korail.com/tour/main">코레일에서 예매하기</a>
</div>
</article>
</div>
<a class="btn btn-secondary again" href="Conditions.dc.html">다시 추천받기</a>
</div>
</div>`);

/* ---------- 상품 상세 ---------- */
const sess = (date, right, cls = '', tag = '') =>
  `<div class="sess${cls}"><span class="row g8 m num">${date}${tag}</span>${right}</div>`;
const CONFIRMED = '<span class="tag tag-amber">출발 확정</span>';

files['Product.dc.html'] = doc('상품 상세', 390, 1420, `
<div class="screen">
${BAR}
<div class="page split">
<div class="split-main">
<div class="pic pic-hero o1" data-picture-slot>상품 사진</div>
<div class="col g8 o2">
<h1 class="t24">잣향기 따라 힐링여행, 잣향기 푸른숲</h1>
<div class="t14 sub">#가평 #잣향기푸른숲 #떡체험</div>
<div class="row g8"><span class="tag tag-plain">당일</span><span class="tag tag-plain">일반열차</span></div>
</div>
<div class="col g12 o5"><h2 class="t18">일정</h2><div class="panel">[일정표: 사이트에서 수집한 일정이 시간순으로 들어갑니다]</div></div>
<div class="col g12 o6"><h2 class="t18">포함 사항</h2><div>[포함 사항: 수집한 내용이 들어갑니다]</div></div>
</div>
<div class="split-aside">
<div class="col g12 o3"><h2 class="t18">가격</h2><div class="col g8"><div class="kv"><span>만 12세 이상</span><span class="num">59,000원</span></div><div class="kv"><span>만 12세 미만</span><span class="num">54,000원</span></div><div class="kv"><span>만 65세 이상</span><span class="num">56,000원</span></div></div></div>
<div class="col g12 o4"><h2 class="t18">출발일</h2><div class="col g8">
${sess('12월 12일 (토)', '<span class="t14 num">6석 남음</span>', '', CONFIRMED)}
${sess('12월 19일 (토)', '<span class="t14 num">18석 남음</span>')}
${sess('12월 26일 (토)', '<span class="t14" style="color: var(--red)">마감</span>', ' sess-off')}
</div></div>
<a class="btn btn-primary o7" href="Reserve.dc.html">예약하기</a>
</div>
</div>
</div>`);

/* ---------- 예약하기 ---------- */
const qty = (label, price, n) => `<div class="row between g12"><div><div class="m">${label}</div><div class="t14 sub num">${price}원</div></div><div class="stepper"><button type="button" aria-label="${label} 줄이기">−</button><div class="val num" style="min-width: 24px">${n}</div><button type="button" aria-label="${label} 늘리기">+</button></div></div>`;

files['Reserve.dc.html'] = doc('예약하기', 390, 1380, `
<div class="screen">
${BAR}
<div class="page split">
<div class="split-main">
<h1 class="t24 o1">예약하기</h1>
<div class="col g12 o3"><h2 class="t18">출발일</h2><div class="col g8">
${sess('12월 12일 (토)', '<span class="t14 num">6석 남음</span>', '', CONFIRMED)}
${sess('12월 19일 (토)', '<span class="t14 num">18석 남음</span>', ' sess-on')}
</div></div>
<div class="col g12 o4"><h2 class="t18">인원</h2><div class="col g16">
${qty('만 12세 이상', '59,000', 2)}
${qty('만 12세 미만', '54,000', 1)}
${qty('만 65세 이상', '56,000', 0)}
</div></div>
<div class="col g12 o5"><h2 class="t18">예약자 정보</h2>
<div class="notice">시제품입니다. 실제 개인정보를 입력하지 마세요.</div>
<div class="field"><label for="bn">이름</label><input class="input" id="bn" type="text" placeholder="예: 홍길동" value=""></div>
<div class="field"><label for="bp">연락처</label><input class="input" id="bp" type="text" placeholder="예: 010-0000-0000" value=""></div>
</div>
</div>
<div class="split-aside">
<div class="panel summary o2"><div class="pic" data-picture-slot>사진</div><div><div class="b">잣향기 따라 힐링여행, 잣향기 푸른숲</div><div class="t14 sub">당일</div></div></div>
<div class="col g8 rule o6">
<div class="kv"><span>만 12세 이상 2명</span><span class="num">118,000원</span></div>
<div class="kv"><span>만 12세 미만 1명</span><span class="num">54,000원</span></div>
<div class="row between" style="align-items: baseline; margin-top: 8px"><span class="b">합계</span><span class="total num">172,000원</span></div>
</div>
<a class="btn btn-primary o7" href="Complete.dc.html">예약하기</a>
</div>
</div>
</div>`);

/* ---------- 예약 완료 ---------- */
files['Complete.dc.html'] = doc('예약 완료', 390, 980, `
<div class="screen screen-card">
${BAR}
<div class="page page-card g24" style="gap: 24px">
<sc-if value="{{ isReserved }}" hint-placeholder-val="{{ true }}">
<div class="col g12" style="align-items: flex-start"><span class="tag tag-wait">결제 대기</span><h1 class="t24">예약이 완료되었습니다</h1></div>
</sc-if>
<sc-if value="{{ isPaid }}" hint-placeholder-val="{{ false }}">
<div class="col g12" style="align-items: flex-start"><span class="tag tag-ok">결제 완료</span><h1 class="t24">결제가 완료되었습니다</h1></div>
</sc-if>
<div class="panel col g8" style="padding: 20px">
<div class="t14 sub">주문번호</div>
<div class="row between g12"><div class="total num" style="color: var(--navy); letter-spacing: 0.02em">KN261209-A3F9K2</div><button type="button" class="btn btn-secondary btn-sm" style="min-width: 64px" onClick="{{ copy }}">{{copyLabel}}</button></div>
<p class="t14 sub">예약 조회에 필요하니 주문번호를 꼭 적어 두세요. 문자로 발송되지 않습니다.</p>
</div>
<div class="col g8">
<div class="kv"><span>상품</span><span>잣향기 따라 힐링여행, 잣향기 푸른숲</span></div>
<div class="kv"><span>출발일</span><span class="num">2026년 12월 19일 (토)</span></div>
<div class="kv"><span>예약자</span><span>홍길동</span></div>
<div class="kv"><span>만 12세 이상 2명</span><span class="num">118,000원</span></div>
<div class="kv"><span>만 12세 미만 1명</span><span class="num">54,000원</span></div>
<div class="row between rule" style="align-items: baseline; margin-top: 8px"><span class="b">합계</span><span class="total num">172,000원</span></div>
</div>
<sc-if value="{{ isReserved }}" hint-placeholder-val="{{ true }}">
<button type="button" class="btn btn-primary" onClick="{{ pay }}">결제하기</button>
</sc-if>
<sc-if value="{{ isPaid }}" hint-placeholder-val="{{ false }}">
<a class="btn btn-secondary" href="Main.dc.html">처음으로</a>
</sc-if>
${FOOT}
</div>
<sc-if value="{{ showModal }}" hint-placeholder-val="{{ false }}">
<div class="scrim">
<div class="modal" role="dialog" aria-label="결제 완료">
<svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#1B7A4B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M7.5 12.5l3 3 6-6.5"></path></svg>
<div class="t18 b">결제되었습니다</div>
<div class="sub num">172,000원 결제가 완료되었습니다.</div>
<button type="button" class="btn btn-primary" style="width: 100%; margin-top: 12px" onClick="{{ closeModal }}">확인</button>
</div>
</div>
</sc-if>
</div>`, `class Component extends DCLogic {
constructor(props) {
super(props);
this.state = { paid: false, modal: false, copied: false };
}
renderVals() {
return {
isReserved: !this.state.paid,
isPaid: this.state.paid,
showModal: this.state.modal,
copyLabel: this.state.copied ? '복사됨' : '복사',
pay: () => this.setState({ modal: true }),
closeModal: () => this.setState({ modal: false, paid: true }),
copy: () => this.setState({ copied: true })
};
}
}`);

/* ---------- 예약 조회 ---------- */
files['Lookup.dc.html'] = doc('예약 조회', 390, 844, `
<div class="screen screen-card">
${BAR}
<div class="page page-card g24" style="gap: 24px">
<div class="col g8"><h1 class="t24">예약 조회</h1><p class="sub">예약할 때 받은 주문번호와 예약자 이름을 입력해 주세요.</p></div>
<div class="field"><label for="on">주문번호</label><input class="input" id="on" type="text" placeholder="예: KN261209-A3F9K2" value=""></div>
<div class="field"><label for="nm">예약자 이름</label><input class="input" id="nm" type="text" placeholder="예: 홍길동" value=""></div>
<a class="btn btn-primary" href="Complete.dc.html">조회하기</a>
<p class="t14 sub">주문번호는 예약 완료 화면에서 확인할 수 있습니다. 찾을 수 없다면 주문번호와 이름을 다시 확인해 주세요.</p>
</div>
</div>`);

/* ---------- 관리자 공통 ---------- */
const side = (current) => `<div class="side">
<div class="side-brand">${LOGO}<span>레일메이트 관리자</span></div>
<a class="nav" href="AdminReservations.dc.html"${current === 'r' ? ' aria-current="page"' : ''}>예약 관리</a>
<a class="nav" href="AdminStats.dc.html"${current === 's' ? ' aria-current="page"' : ''}>통계</a>
<div class="grow" style="min-height: 24px"></div>
<button type="button" class="nav nav-quiet">로그아웃</button>
</div>`;

/* ---------- 관리자 예약 관리 ---------- */
const STATUS = { wait: '<span class="tag tag-wait">결제 대기</span>', ok: '<span class="tag tag-ok">결제 완료</span>', no: '<span class="tag tag-no">취소</span>' };
const rows = [
  ['KN261209-A3F9K2', '홍길동', '010-1234-5678', '잣향기 따라 힐링여행, 잣향기 푸른숲', '12.19', 3, '172,000원', 'wait', '12.09 15:30'],
  ['KN261209-P7M2QX', '김영희', '010-2345-6789', '도라산역, 평화를 다시 잇다', '12.19', 2, '98,000원', 'ok', '12.09 14:12'],
  ['KN261209-T4W8HB', '이철수', '010-3456-7890', '겨울 숲 힐링 여행, 국립산림치유원', '12.26', 4, '236,000원', 'ok', '12.09 11:47'],
  ['KN261208-C9R3LD', '박민수', '010-4567-8901', '잣향기 따라 힐링여행, 잣향기 푸른숲', '12.12', 2, '118,000원', 'no', '12.08 20:05'],
  ['KN261208-Y2N6VE', '최지은', '010-5678-9012', '도라산역, 평화를 다시 잇다', '01.08', 1, '49,000원', 'wait', '12.08 18:31'],
].map(r => `<tr><td class="num"><a class="m" href="#">${r[0]}</a></td><td>${r[1]}</td><td class="num">${r[2]}</td><td>${r[3]}</td><td class="num">${r[4]}</td><td class="r num">${r[5]}</td><td class="r num m">${r[6]}</td><td>${STATUS[r[7]]}</td><td class="num">${r[8]}</td></tr>`).join('\n');

files['AdminReservations.dc.html'] = doc('관리자 예약 관리', 1280, 760, `
<div class="admin">
${side('r')}
<div class="amain">
<h1 class="t24">예약 관리</h1>
<div class="acard row g16" style="flex-wrap: wrap; align-items: flex-end">
<div class="field" style="flex: 1 1 240px"><label for="q">검색어</label><input class="input" id="q" type="text" placeholder="주문번호, 이름, 상품명"></div>
<div class="field" style="flex: 1 1 120px"><label for="s">상태</label><input class="input" id="s" type="text" placeholder="전체"></div>
<div class="field" style="flex: 1 1 140px"><label for="f">예약일 시작</label><input class="input num" id="f" type="text" placeholder="2026-12-01"></div>
<div class="field" style="flex: 1 1 140px"><label for="t">예약일 끝</label><input class="input num" id="t" type="text" placeholder="2026-12-09"></div>
<label class="check"><input type="checkbox">더미 포함</label>
<div class="row g8"><button type="button" class="btn btn-primary">검색</button><button type="button" class="btn btn-secondary">초기화</button></div>
</div>
<div class="acard" style="padding: 0; overflow-x: auto">
<table class="tbl">
<thead><tr><th>주문번호</th><th>예약자</th><th>연락처</th><th>상품명</th><th>출발일</th><th class="r">인원</th><th class="r">금액</th><th>상태</th><th>예약일시</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
</div>
<p class="t12 sub">표의 값은 화면 구성을 보여주기 위한 예시입니다.</p>
</div>
</div>`);

/* ---------- 관리자 통계 ---------- */
const blist = (items, max, unit = '') => `<div class="blist">${items.map(([label, n, extra]) =>
  `<span>${label}</span><div class="track"><div class="fill" style="width: ${Math.round(n / max * 100)}%"></div></div><span class="n num">${n}${unit}${extra ? ` <span class="sub" style="font-weight: 400">· ${extra}</span>` : ''}</span>`).join('')}</div>`;
const funnelRow = (label, n, pct, note, key = false) =>
  `<span class="m">${label}</span><div class="track"><div class="fill${key ? ' fill-key' : ''}" style="width: ${pct}%"></div></div><span class="n num">${n}</span><span class="t12 sub num">${note}</span>`;
const qcard = (title, asked, opts) => `<div class="acard col g16">
<div class="row between g12" style="align-items: baseline"><h2 class="ah2">${title}</h2><span class="t12 sub num">이 질문을 받은 ${asked}명 기준</span></div>
${blist(opts.map(([l, n]) => [l, n, Math.round(n / asked * 100) + '%']), asked)}
</div>`;

files['AdminStats.dc.html'] = doc('관리자 통계', 1280, 1180, `
<div class="admin">
${side('s')}
<div class="amain">
<div class="row between g16" style="flex-wrap: wrap">
<h1 class="t24">통계</h1>
<div class="row g16"><span class="input row num" style="display: flex">2026-12-01 ~ 2026-12-09</span><label class="check"><input type="checkbox" checked>더미 포함</label></div>
</div>
<div class="agrid" style="grid-template-columns: minmax(0, 2fr) minmax(0, 1fr)">
<div class="acard col g20">
<div class="row between g12" style="align-items: baseline"><h2 class="ah2">단계별 현황</h2><span class="t12 sub">추천 시작부터 결제까지</span></div>
<div class="funnel">
${funnelRow('추천 시작', 320, 100, '')}
${funnelRow('추천 완료', 281, 88, '시작 대비 88%')}
${funnelRow('예약', 96, 30, '완료 대비 34%')}
${funnelRow('결제', 61, 19, '예약 대비 64%', true)}
</div>
</div>
<div class="col g16">
<div class="acard col g4"><div class="sub">코레일 사이트 이동</div><div class="fig num">22</div><div class="t12 sub">링크 연결 상품을 누른 횟수</div></div>
<div class="acard col g16 grow"><h2 class="ah2">희망 여행 월</h2>${blist([['2026년 12월', 190], ['2027년 1월', 70], ['미정', 60]], 320)}</div>
</div>
</div>
<div class="agrid" style="grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)">
<div class="acard col g16"><h2 class="ah2">연령대</h2>${blist([['10대 이하', 8], ['20대', 54], ['30대', 88], ['40대', 71], ['50대', 57], ['60대', 31], ['70대 이상', 11]], 88)}</div>
<div class="acard col g16"><h2 class="ah2">출발 지역</h2>${blist([['수도권', 240], ['부산·경상', 52], ['그 외', 28]], 320)}<h2 class="ah2 rule">성별</h2>${blist([['여', 150], ['남', 122], ['선택 안 함', 48]], 320)}</div>
<div class="acard col g16"><h2 class="ah2">인원</h2>${blist([['1명', 48], ['2명', 130], ['3명', 52], ['4명', 61], ['5명 이상', 29]], 130)}</div>
</div>
<div class="agrid" style="grid-template-columns: repeat(2, minmax(0, 1fr))">
${qcard('어떤 풍경이 보고 싶으세요?', 270, [['바다와 섬', 120], ['산과 숲', 90], ['마을과 도시', 30], ['상관없어요', 30]])}
${qcard('누구와 떠나시나요?', 248, [['아이와 함께', 52], ['부모님과', 71], ['연인이나 친구와', 88], ['혼자', 17], ['상관없어요', 20]])}
</div>
<div class="acard" style="padding: 0">
<div class="row between g16" style="padding: 16px 16px 8px"><h2 class="ah2">상품별</h2><div class="row g8"><span class="input row" style="display: flex; min-width: 120px">연령대 전체</span><span class="input row" style="display: flex; min-width: 120px">성별 전체</span></div></div>
<table class="tbl">
<thead><tr><th>상품명</th><th class="r">추천 횟수</th><th class="r">예약 수</th><th class="r">결제 수</th><th class="r">코레일 이동</th></tr></thead>
<tbody>
<tr><td>잣향기 따라 힐링여행, 잣향기 푸른숲</td><td class="r num m">74</td><td class="r num">21</td><td class="r num">13</td><td class="r num">0</td></tr>
<tr><td>도라산역, 평화를 다시 잇다</td><td class="r num m">61</td><td class="r num">18</td><td class="r num">12</td><td class="r num">0</td></tr>
<tr><td>백두대간협곡열차</td><td class="r num m">48</td><td class="r num">0</td><td class="r num">0</td><td class="r num">14</td></tr>
</tbody>
</table>
</div>
<p class="t12 sub">숫자는 화면 구성을 보여주기 위한 예시입니다. 질문별 응답은 질문마다 같은 모양의 카드가 이어집니다.</p>
</div>
</div>`);

for (const [name, html] of Object.entries(files)) {
  writeFileSync(join(out, name), html, 'utf8');
  console.log(name, html.length);
}
