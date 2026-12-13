import { SLIDES, KEYWORDS, SOURCES } from './slides.js';
import { subscribe } from './sync.js';

const LAST = SLIDES.length - 1;
const $ = (id) => document.getElementById(id);

let hostIndex = null; // 발표자가 보고 있는 슬라이드
let view = 0;         // 지금 이 화면에 보이는 슬라이드
let follow = true;

const titleOf = (s) => (s.ko || s.title || s.quote || '').replace(/\n/g, ' ');

/* ───────── 답변 저장 (이 기기에만) ───────── */
const ANS = 'tk27:ans:';
const ALL_FIELDS = SLIDES.flatMap((s) => s.audience?.fields || []);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const getAns = (id) => localStorage.getItem(ANS + id) || '';

function fieldsHtml(fields) {
  return `<section class="blk fields"><h3>내 답 적기 <small>이 휴대폰에만 저장돼요</small></h3>${fields
    .map((f) => `<label class="fld"><span>${f.label}</span><textarea data-ans="${f.id}" rows="2" placeholder="${esc(f.ph || '')}">${esc(getAns(f.id))}</textarea></label>`)
    .join('')}</section>`;
}

function allAnswersText() {
  const lines = ['[2027 트렌드 인사이트 & 회고 살롱] 나의 답변', ''];
  ALL_FIELDS.forEach((f) => { const v = getAns(f.id).trim(); if (v) lines.push(`■ ${f.label}`, v, ''); });
  return lines.length > 2 ? lines.join('\n') : '';
}

const copyHtml = () => `<button type="button" class="copy-all" data-copy>내 답변 모아 복사</button>`;

/* ───────── 본문 템플릿 ───────── */
function section(h, body) {
  return body ? `<section class="blk"><h3>${h}</h3>${body}</section>` : '';
}
const list = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${x}</li>`).join('')}</ul>` : '');

function renderSlide(s, i) {
  const a = s.audience || {};
  const isKw = s.type === 'keyword';
  const head = isKw
    ? `<div class="hero kw">
         <span class="letter">${s.letter}</span>
         <p class="kicker">키워드 ${String(s.n).padStart(2, '0')} · <b class="init">${s.en[0]}</b>${s.en.slice(1)}</p>
         <h1>${s.ko}</h1>
         <p class="line">${s.line}</p>
       </div>`
    : s.type === 'quote'
    ? `<div class="hero"><p class="kicker">${s.kicker || ''}</p><blockquote>${s.quote.replace(/\n/g, '<br>')}</blockquote></div>`
    : s.type === 'section'
    ? `<div class="hero sec"><p class="kicker">PART ${s.part}</p><h1>${s.title}</h1></div>`
    : `<div class="hero">
         <p class="kicker">${s.kicker || ''}</p>
         <h1>${titleOf(s)}</h1>
       </div>`;

  let extra = '';
  if (s.type === 'summary') {
    extra = `<ol class="kwlist">${KEYWORDS.map(
      (k) => `<li><button type="button" data-go="${k.index}"><b>${k.letter}</b><span><strong>${k.ko}</strong><em><u>${k.en[0]}</u>${k.en.slice(1)}</em><small>${k.short}</small></span></button></li>`
    ).join('')}</ol>`;
  }
  if (s.items) {
    extra = `<div class="cards">${s.items.map((c) => `<div class="card"><em>${c.tag}</em><strong>${c.h}</strong><p>${c.d}</p></div>`).join('')}</div>`;
  }
  if (s.left) {
    extra = `<div class="cmp"><div class="card dim"><strong>${s.left.h}</strong>${list(s.left.items)}</div><div class="cmp-arrow">↓</div><div class="card hot"><strong>${s.right.h}</strong>${list(s.right.items)}</div></div>`;
  }
  if (s.rows) {
    extra = `<ol class="brg">${s.rows.map((r) => `<li><b>${r.l}</b><div><strong>${r.k} ↔ ${r.s}</strong><p>${r.d}</p></div></li>`).join('')}</ol>`;
  }
  if (s.type === 'section') {
    extra = `<p class="sec-sub">${s.sub}</p>`;
  }
  if (s.type === 'quote') {
    extra = `${s.body ? `<p class="qt-body">${s.body}</p>` : ''}`;
  }
  if (s.type === 'statement' && s.points) {
    extra = `<div class="cards">${s.points.map((p) => `<div class="card"><strong>${p.h}</strong><p>${p.d}</p></div>`).join('')}</div>`;
  }

  const links = [...(s.links || []), ...(s.type === 'end' ? SOURCES : [])];

  return `
    ${head}
    ${s.type === 'section' ? extra : ''}
    ${a.summary ? `<p class="summary">${a.summary}</p>` : ''}
    ${s.type === 'section' ? '' : extra}
    ${s.foot ? `<p class="footline">${s.foot}</p>` : ''}
    ${isKw ? section('핵심 포인트', list(s.points)) : ''}
    ${section(isKw ? '사례' : '', list(a.examples))}
    ${a.bullets?.length ? `<section class="blk">${list(a.bullets)}</section>` : ''}
    ${section('시사점', list(a.implications))}
    ${a.question ? `<section class="ask"><span>생각해 볼 질문</span><p>${a.question}</p></section>` : ''}
    ${a.fields ? fieldsHtml(a.fields) : ''}
    ${a.copyAll ? copyHtml() : ''}
    ${links.length ? section('더 알아보기', `<div class="links">${links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}<i>↗</i></a>`).join('')}</div>`) : ''}
    ${isKw ? `<p class="src">요약은 공개된 기사·서평을 바탕으로 정리했습니다.</p>` : ''}
  `;
}

/* ───────── 화면 갱신 ───────── */
function show(i, { scroll = true } = {}) {
  const changed = i !== view || !$('page').innerHTML;
  view = Math.min(LAST, Math.max(0, i));
  if (changed) {
    $('page').innerHTML = renderSlide(SLIDES[view], view);
    $('page').classList.remove('enter');
    void $('page').offsetWidth;
    $('page').classList.add('enter');
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  $('counter').textContent = `${view + 1} / ${SLIDES.length}`;
  $('prev').disabled = view === 0;
  $('next').disabled = view === LAST;
  document.title = `${titleOf(SLIDES[view])} · 트렌드 코리아 2027`;
  updateBanner();
}

function updateBanner(holding = false) {
  const off = (holding || !follow) && hostIndex !== null && hostIndex !== view;
  $('banner').hidden = !off;
  if (off) $('bannerText').textContent = holding
    ? `답을 적는 중이라 잠시 머물러 있어요. 입력을 마치면 ${hostIndex + 1}번으로 넘어갑니다`
    : `발표자는 지금 ${hostIndex + 1}번 「${titleOf(SLIDES[hostIndex])}」을(를) 보고 있어요`;
  $('followLabel').textContent = follow ? '따라가기' : '혼자 보기';
}

function setFollow(on) {
  follow = on;
  $('follow').checked = on;
  if (on && hostIndex !== null) show(hostIndex);
  else updateBanner();
}

function browse(i) {
  setFollow(false);
  show(i);
}

/* ───────── 이벤트 ───────── */
$('prev').onclick = () => browse(view - 1);
$('next').onclick = () => browse(view + 1);
$('follow').onchange = (e) => setFollow(e.target.checked);
$('catchUp').onclick = () => setFollow(true);

$('page').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-go]');
  if (b) browse(Number(b.dataset.go));
  const c = e.target.closest('[data-copy]');
  if (c) {
    const text = allAnswersText();
    if (!text) { c.textContent = '아직 적은 답이 없어요'; return; }
    try { await navigator.clipboard.writeText(text); c.textContent = '복사했어요! 메모 앱에 붙여 넣으세요'; }
    catch { prompt('아래 내용을 복사하세요', text); }
    setTimeout(() => (c.textContent = '내 답변 모아 복사'), 2500);
  }
});
$('page').addEventListener('input', (e) => {
  const t = e.target.closest('[data-ans]');
  if (t) localStorage.setItem(ANS + t.dataset.ans, t.value);
});
// 답을 적는 중에는 발표 화면이 넘어가도 바로 이동하지 않고, 입력을 마치면 따라갑니다
let pending = false;
const typing = () => document.activeElement?.matches?.('textarea[data-ans]');
$('page').addEventListener('focusout', () => setTimeout(() => {
  if (pending && !typing() && follow && hostIndex !== null) { pending = false; show(hostIndex); }
}, 150));

const sheet = $('sheet');
$('tocList').innerHTML = SLIDES.map(
  (s, i) => `<li><button type="button" data-go="${i}"><em>${i + 1}</em>${s.type === 'keyword' ? `<b>${s.letter}</b>` : ''}${titleOf(s)}</button></li>`
).join('');
$('toc').onclick = () => {
  sheet.querySelectorAll('button[data-go]').forEach((b) => b.classList.toggle('cur', Number(b.dataset.go) === view));
  sheet.showModal();
};
$('sheetClose').onclick = () => sheet.close();
sheet.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) { sheet.close(); browse(Number(b.dataset.go)); }
  else if (e.target === sheet) sheet.close();
});

/* ───────── 동기화 ───────── */
let statusTimer;
function setStatus(text, cls) {
  const el = $('status');
  el.textContent = text;
  el.className = `status ${cls || ''}`;
  clearTimeout(statusTimer);
  if (cls === 'ok') statusTimer = setTimeout(() => el.classList.add('hide'), 2500);
}

subscribe(
  (i) => {
    const first = hostIndex === null;
    hostIndex = Math.min(LAST, i);
    if (follow && typing() && hostIndex !== view) { pending = true; updateBanner(true); }
    else if (follow) show(hostIndex);
    else updateBanner();
    if (first) setStatus('발표자 화면과 연결되었어요', 'ok');
  },
  (connected) => {
    if (connected) setStatus(hostIndex === null ? '연결됨 · 발표 시작을 기다리는 중' : '다시 연결되었어요', hostIndex === null ? 'wait' : 'ok');
    else setStatus('연결이 끊겼어요 · 다시 연결하는 중…', 'bad');
  }
);

show(0);
