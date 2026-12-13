// 사전 안내 페이지 — 슬라이드와 같은 데이터(slides.js, salon.js)로 만듭니다.
import { KEYWORDS, SOURCES } from './slides.js';
import { OPENING, SUGO, CLOSING } from './salon.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ul = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const find = (arr, kicker) => arr.find((s) => (s.kicker || '').includes(kicker));

/* 이 페이지에서 적은 답은 같은 사이트의 실시간 참석자 화면에서도 그대로 보입니다 */
const ANS = 'tk27:ans:';
const fields = (list) => `<div class="fields">${list
  .map((f) => `<label class="fld"><span>${f.label}</span><textarea data-ans="${f.id}" rows="2" placeholder="${esc(f.ph || '')}">${esc(localStorage.getItem(ANS + f.id) || '')}</textarea></label>`)
  .join('')}<p class="fld-note">적은 답은 이 기기의 브라우저에만 저장되고, 살롱 당일 같은 기기로 QR에 접속하면 그대로 이어서 볼 수 있어요.</p></div>`;

const agenda = OPENING[0];
const retro = find(OPENING, '회고');
const sugoTimeline = find(SUGO, '시대예보 4년');
const sugoParadox = SUGO.find((s) => s.type === 'compare' && (s.kicker || '').includes('수고의 역설'));
const original = find(SUGO, '원본인간');
const economy = find(SUGO, '수고경제');
const process = SUGO.find((s) => (s.kicker || '').includes('수고인류') && s.items?.length === 5);
const complete = find(SUGO, '일의 주체성');
const rules = find(SUGO, '세 가지 원칙');
const grain = find(SUGO, '인간의 결');
const five = find(SUGO, '정리');
const bridge = CLOSING.find((s) => s.type === 'bridge');
const interview = find(CLOSING, '면접');
const roadmap = find(CLOSING, '로드맵');

const sections = [
  {
    id: 'intro', nav: '살롱 안내',
    html: `
      <header class="hero">
        <p class="eyebrow">신년특집 · 사전 안내</p>
        <h1>2027 트렌드 인사이트<br>& 회고 살롱</h1>
        <p class="hook">“2026년, 바쁘게 살긴 했는데 남는 게 없다면?”</p>
        <p class="hook sub">면접·자소서에 쓸 2027년 핵심 트렌드, 혼자 읽지 말고 같이 정리해요.</p>
        <div class="books">
          <div class="book"><b>《트렌드 코리아 2027》</b><span>2027년 대한민국 소비와 비즈니스 흐름 읽기</span></div>
          <div class="book"><b>《시대예보: 수고인류의 시간》</b><span>AI 시대, 개인의 노동과 생존 전략 고민하기</span></div>
        </div>
        <p class="note">책을 다 못 읽으셨어도 괜찮아요. 이 페이지의 요약만 훑어보고 오셔도 충분합니다. <b>10분 읽기</b> + <b>5분 생각하기</b>면 준비 끝.</p>
      </header>`,
  },
  {
    id: 'flow', nav: '진행 순서',
    html: `
      <h2><small>01</small>이렇게 진행해요</h2>
      <ol class="flow">${agenda.items.map((c) => `<li><em>${c.tag}</em><strong>${c.h}</strong><span>${c.d}</span></li>`).join('')}</ol>
      <div class="tip">
        <strong>당일 준비물은 휴대폰 하나</strong>
        <p>화면의 QR을 찍으면 발표 화면이 휴대폰에서 함께 넘어가고, 키워드별 요약·사례·질문을 바로 볼 수 있어요. 회고와 로드맵도 휴대폰에 적고, 끝나면 한 번에 복사해 갈 수 있습니다.</p>
      </div>`,
  },
  {
    id: 'tk', nav: '트렌드 코리아 2027',
    html: `
      <h2><small>02</small>《트렌드 코리아 2027》 핵심 요약</h2>
      <p class="lede">김난도 교수팀이 매년 내는 소비 트렌드 전망서. 2027년 정미년, 양의 해의 슬로건은 <b>ALPHA SHEEP</b>입니다. 무리와 알고리즘을 따르기보다 스스로 판단해 먼저 움직이는 ‘첫 번째 양’이 되자는 뜻이에요. 10개 키워드의 영문 첫 글자를 이으면 A·L·P·H·A·S·H·E·E·P이 됩니다.</p>
      <p class="lede">올해는 키워드 이름에서 ‘AI’라는 단어가 빠졌습니다. AI가 스마트폰처럼 당연한 기술이 되어, 대부분의 키워드가 AI가 스며든 일상을 전제로 하기 때문이에요.</p>
      <div class="kws">${KEYWORDS.map((k) => `
        <details class="kw">
          <summary>
            <b class="ltr">${k.letter}</b>
            <span><strong>${k.ko}</strong><em><u>${k.en[0]}</u>${k.en.slice(1)}</em><small>${k.short}</small></span>
          </summary>
          <div class="kw-body">
            <p>${k.desc}</p>
            <h4>사례</h4>${ul(k.audience.examples)}
            <h4>생각해 볼 질문</h4><p class="q">${k.audience.question}</p>
          </div>
        </details>`).join('')}
      </div>
      <p class="hint">키워드를 누르면 설명과 사례가 펼쳐져요.</p>`,
  },
  {
    id: 'sg', nav: '수고인류의 시간',
    html: `
      <h2><small>03</small>《시대예보: 수고인류의 시간》 핵심 요약</h2>
      <p class="lede">송길영 작가의 ‘시대예보’ 시리즈 네 번째 책. <b>AI가 수고를 덜어 주는 시대에, 인간은 왜 다시 수고해야 하는가</b>를 묻습니다.</p>

      <h3>시대예보 4년의 흐름</h3>
      <ol class="timeline">${sugoTimeline.items.map((c) => `<li><em>${c.tag}</em><strong>${c.h}</strong><span>${c.d}</span></li>`).join('')}</ol>
      <p class="pull">${sugoTimeline.foot}</p>

      <h3>수고의 역설</h3>
      <p>수고를 없애는 기술이 수고의 가치를 다시 드러냅니다. 모든 수고가 가치 있는 건 아니에요. AI에게 넘길 수고는 덜어내고, 그렇게 생긴 시간을 내가 선택한 수고에 씁니다.</p>
      <div class="two">
        <div class="col dim"><strong>${sugoParadox.left.h}</strong>${ul(sugoParadox.left.items)}</div>
        <div class="col hot"><strong>${sugoParadox.right.h}</strong>${ul(sugoParadox.right.items)}</div>
      </div>

      <h3>사본인간에서 원본인간으로</h3>
      <p>${original.audience.summary}</p>
      <div class="two">
        <div class="col dim"><strong>${original.left.h}</strong>${ul(original.left.items)}</div>
        <div class="col hot"><strong>${original.right.h}</strong>${ul(original.right.items)}</div>
      </div>

      <h3>수고경제</h3>
      <p>${economy.audience.summary}</p>
      <ul class="cases">${economy.items.map((c) => `<li><strong>${c.h}</strong> ${c.d}</li>`).join('')}</ul>

      <h3>수고인류가 되어 가는 과정</h3>
      <blockquote>“그는 잘하는 사람인 동시에, 잘 알아보는 사람입니다.”</blockquote>
      <ol class="steps">${process.items.map((c) => `<li><strong>${c.h}</strong><span>${c.d}</span></li>`).join('')}</ol>

      <h3>분업의 시대에서 완결의 시대로</h3>
      <p>${complete.audience.summary}</p>

      <h3>세 가지 원칙</h3>
      <div class="rules">${rules.items.map((c) => `<div><em>${c.tag}</em><strong>${c.h}</strong><span>${c.d}</span></div>`).join('')}</div>
      <p class="pull">${rules.foot}</p>

      <h3>인간의 결</h3>
      <p>${grain.audience.summary}</p>

      <h3>다섯 단어로 기억하기</h3>
      <dl class="five">${five.items.map((c) => `<div><dt>${c.h}</dt><dd>${c.d}</dd></div>`).join('')}</dl>`,
  },
  {
    id: 'bridge', nav: '두 책의 연결',
    html: `
      <h2><small>04</small>두 책이 만나는 곳</h2>
      <p class="lede">${bridge.lead}</p>
      <ul class="bridge">${bridge.rows.map((r) => `<li><b>${r.l}</b><div><strong>${r.k} ↔ ${r.s}</strong><span>${r.d}</span></div></li>`).join('')}</ul>`,
  },
  {
    id: 'qs', nav: '발제문',
    html: `
      <h2><small>05</small>발제문 · 함께 이야기할 질문</h2>
      <ol class="qs">
        <li>2026년, 내가 <b>덜어냈어야 할 수고</b>와 <b>기꺼이 선택했던 수고</b>는 각각 무엇이었나요?</li>
        <li>지금 내 일에서 나를 다른 사람으로 바꾸면 무엇이 달라질까요? 나는 사본인간에 가까운가요, 원본인간에 가까운가요?</li>
        <li>요즘 나에게 찾아온 ‘○태기’(권태사회)는 무엇이고, 그건 부족함 때문일까요 넘침 때문일까요?</li>
        <li>내가 ROI를 따지지 않고도 계속하는 일이 있나요? (라이프 ROI)</li>
        <li>AI가 80%를 만들어 주는 시대, 나만의 20%(휴먼엣지 · 안목자본 · 결)는 무엇인가요?</li>
        <li>‘직접 합니다 · 발행합니다 · 이름을 겁니다’ 중 나에게 가장 어려운 것은?</li>
        <li>트렌드 키워드 하나로 나의 경험을 설명한다면, 어떤 키워드를 고르겠어요?</li>
        <li>2027년, 나는 무엇에 기꺼이 수고하고 싶나요?</li>
      </ol>`,
  },
  {
    id: 'think', nav: '미리 생각해 오기',
    html: `
      <h2><small>06</small>미리 생각해 오기 <span class="opt">선택</span></h2>
      <p class="lede">당일에도 적는 시간이 있으니 부담 갖지 마세요. 미리 떠올려 두면 이야기가 훨씬 풍성해집니다.</p>
      <h3>2026 회고</h3>
      ${fields(retro.audience.fields)}
      <h3>면접 · 자소서용 키워드 고르기</h3>
      <p>${interview.items.map((c) => `<b>${c.h}</b> ${c.d}`).join(' → ')}</p>
      ${ul(interview.audience.bullets)}
      ${fields(interview.audience.fields.slice(0, 2))}
      <h3>2027 로드맵 미리 보기</h3>
      <ol class="flow mini">${roadmap.items.map((c) => `<li><em>${c.tag}</em><strong>${c.h}</strong><span>${c.d}</span></li>`).join('')}</ol>`,
  },
  {
    id: 'more', nav: '더 읽을거리',
    html: `
      <h2><small>07</small>더 읽을거리</h2>
      <div class="links">${SOURCES.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}<i>↗</i></a>`).join('')}</div>
      <p class="src">트렌드 코리아 요약은 공개된 기사·서평을, 수고인류 요약은 발제자의 독서 리뷰를 바탕으로 정리했습니다. 정확한 내용은 각 책을 확인해 주세요.</p>
      <footer class="end">
        <p>그럼, 살롱에서 만나요.</p>
        <a class="live" href="./">당일 실시간 참석자 화면 열기 →</a>
      </footer>`,
  },
];

$('doc').innerHTML = sections.map((s) => `<section id="${s.id}" class="sec">${s.html}</section>`).join('');
$('toc').innerHTML = `<strong>2027 살롱 사전 안내</strong>${sections.map((s) => `<a href="#${s.id}">${s.nav}</a>`).join('')}`;

document.addEventListener('input', (e) => {
  const t = e.target.closest('[data-ans]');
  if (t) localStorage.setItem(ANS + t.dataset.ans, t.value);
});

// 현재 읽는 섹션을 목차에 표시
const links = [...$('toc').querySelectorAll('a')];
const io = new IntersectionObserver((ents) => ents.forEach((en) => {
  if (en.isIntersecting) links.forEach((a) => a.classList.toggle('cur', a.hash === `#${en.target.id}`));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('.sec').forEach((el) => io.observe(el));

// 주소에 #섹션이 있으면 그려진 뒤 그 위치로 이동
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
