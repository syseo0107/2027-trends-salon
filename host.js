import { SLIDES, META, KEYWORDS } from './slides.js';
import { ROOM, BACKEND, publish, audienceUrl } from './sync.js';
import { qrSvg, shortUrl } from './qr.js';

const LAST = SLIDES.length - 1;
const KEY = `tk27:host:${ROOM}`;
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const br = (s = '') => s.replace(/\n/g, '<br>');

const URL_AUD = audienceUrl();
const QR = qrSvg(URL_AUD);

// 주소의 ?p=번호(1부터)가 있으면 그 슬라이드로, 없으면 마지막으로 보던 슬라이드로 시작
const pageParam = parseInt(new URLSearchParams(location.search).get('p'), 10);
const startIndex = pageParam >= 1 ? pageParam - 1 : parseInt(localStorage.getItem(KEY), 10) || 0;
let index = Math.min(LAST, Math.max(0, startIndex));
let syncOk = null;

// Firebase 모드일 때만 발표자 비밀번호(PIN)를 묻습니다
let pin = sessionStorage.getItem(`${KEY}:pin`) || '';
if (BACKEND === 'firebase' && !pin) {
  pin = (prompt('발표자 비밀번호(Firebase 규칙에 넣은 값)를 입력하세요') || '').trim();
  sessionStorage.setItem(`${KEY}:pin`, pin);
}

/* ───────── 슬라이드 템플릿 ───────── */
const corner = () => `
  <div class="corner-qr" role="button" tabindex="0" aria-label="QR 크게 보기" title="QR 크게 보기 (Q)">
    ${QR}
    <span>참석자 화면</span>
  </div>`;

const T = {
  cover: (s) => `
    <div class="cover">
      <div class="cover-text">
        <p class="kicker">${s.kicker}</p>
        <h1 class="mega salon">${br(s.title)}</h1>
        <p class="cover-sub">${s.sub}</p>
        <p class="cover-books">${s.books.map((b) => `<span>${b}</span>`).join('')}</p>
      </div>
      <div class="cover-qr">
        <div class="qr-box" role="button" tabindex="0" aria-label="QR 크게 보기" title="QR 크게 보기 (Q)">${QR}</div>
        <p class="qr-cta">QR을 찍고 휴대폰으로 따라오세요</p>
        <p class="qr-link">${shortUrl(URL_AUD)}</p>
      </div>
    </div>`,

  section: (s) => `
    <div class="sec">
      <p class="sec-part">PART <b>${s.part}</b></p>
      <h1 class="sec-title">${s.title}</h1>
      <p class="sec-sub">${s.sub}</p>
    </div>
    ${corner()}`,

  cards: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title ${s.title.length > 24 ? 'long' : ''}">${br(s.title)}</h2>
    <div class="cardgrid c${s.cols}${s.big ? ' big' : ''}">
      ${s.items.map((c) => `<div class="cd"><em>${c.tag}</em><h3>${c.h}</h3><p>${c.d}</p></div>`).join('')}
    </div>
    ${s.foot ? `<p class="foot-line">${s.foot}</p>` : ''}
    ${corner()}`,

  compare: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title">${s.title}</h2>
    <div class="cmp">
      <div class="cmp-l"><h3>${s.left.h}</h3><ul>${s.left.items.map((x) => `<li>${x}</li>`).join('')}</ul></div>
      <div class="cmp-arrow">→</div>
      <div class="cmp-r"><h3>${s.right.h}</h3><ul>${s.right.items.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    </div>
    ${s.foot ? `<p class="foot-line">${s.foot}</p>` : ''}
    ${corner()}`,

  quote: (s) => `
    <div class="qt">
      <p class="kicker">${s.kicker}</p>
      <blockquote>${br(s.quote)}</blockquote>
      ${s.body ? `<p class="qt-body">${s.body}</p>` : ''}
    </div>
    ${corner()}`,

  bridge: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title">${s.title}</h2>
    <p class="lead small">${s.lead}</p>
    <ol class="brg">
      ${s.rows.map((r) => `<li><b>${r.l}</b><strong>${r.k}</strong><i>↔</i><span class="brg-s">${r.s}</span><span class="brg-d">${r.d}</span></li>`).join('')}
    </ol>
    ${corner()}`,

  slogan: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title">${s.title}</h2>
    <p class="lead">${s.lead}</p>
    <ol class="acro">
      ${KEYWORDS.map((k) => `<li><b>${k.letter}</b><span>${k.ko}</span></li>`).join('')}
    </ol>
    ${corner()}`,

  statement: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title big">${br(s.title)}</h2>
    <div class="cols">
      ${s.points.map((p, i) => `<div class="col"><em>0${i + 1}</em><h3>${p.h}</h3><p>${p.d}</p></div>`).join('')}
    </div>
    ${corner()}`,

  keyword: (s) => `
    <div class="kw">
      <div class="kw-letter" aria-hidden="true">
        <span class="letter">${s.letter}</span>
        <span class="kw-num">${String(s.n).padStart(2, '0')}<small> / 10</small></span>
      </div>
      <div class="kw-body">
        <p class="kicker en"><b>${s.en[0]}</b>${s.en.slice(1)}</p>
        <h2 class="kw-title">${s.ko}</h2>
        <p class="kw-line">${s.line}</p>
        <p class="kw-desc">${s.desc}</p>
        <ul class="kw-points">${s.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        <div class="chips">${s.chips.map((c) => `<span>${c}</span>`).join('')}</div>
      </div>
    </div>
    ${corner()}`,

  summary: (s) => `
    <p class="kicker">${s.kicker}</p>
    <h2 class="title">${s.title}</h2>
    <ol class="grid10">
      ${KEYWORDS.map((k) => `<li><b>${k.letter}</b><div><strong>${k.ko}<em><u>${k.en[0]}</u>${k.en.slice(1)}</em></strong><span>${k.short}</span></div></li>`).join('')}
    </ol>
    ${corner()}`,

  end: (s) => `
    <div class="cover end">
      <div class="cover-text">
        <p class="kicker">${s.kicker}</p>
        <h1 class="mega">${s.title}</h1>
        <p class="cover-sub">${s.lead}</p>
        <p class="cover-book">${META.title} · ${META.slogan}</p>
      </div>
      <div class="cover-qr">
        <div class="qr-box" role="button" tabindex="0" aria-label="QR 크게 보기" title="QR 크게 보기 (Q)">${QR}</div>
        <p class="qr-cta">요약·사례·링크는 휴대폰에서 다시 보기</p>
        <p class="qr-link">${shortUrl(URL_AUD)}</p>
      </div>
    </div>`,
};

function chrome() {
  const pct = ((index + 1) / SLIDES.length) * 100;
  const label = syncOk === null ? '연결 중' : syncOk ? '참석자 동기화 중' : '전송 실패 · 다시 시도';
  return `
    <footer class="foot">
      <span class="sync ${syncOk === false ? 'bad' : syncOk ? 'ok' : ''}">● ${label}</span>
      <span class="count">${index + 1} / ${SLIDES.length}</span>
    </footer>
    <div class="progress"><i style="width:${pct}%"></i></div>`;
}

/* ───────── 렌더 & 이동 ───────── */
function syncPageParam() {
  const u = new URL(location.href);
  u.searchParams.set('p', index + 1);
  history.replaceState(null, '', u);
}

function render() {
  const s = SLIDES[index];
  syncPageParam();
  $('prevBtn').disabled = index === 0;
  $('nextBtn').disabled = index === LAST;
  stage.className = `stage t-${s.type}`;
  stage.innerHTML = T[s.type](s) + chrome();
  $('noteText').textContent = s.note || '노트 없음';
  const next = SLIDES[index + 1];
  $('noteNext').textContent = next ? `다음 → ${(next.ko || next.title || next.quote).replace(/\n/g, ' ')}` : '마지막 슬라이드';
  document.title = `${index + 1}/${SLIDES.length} · ${(s.ko || s.title || s.quote).replace(/\n/g, ' ')} · 발표자`;
}

function refreshChrome() {
  stage.querySelector('.foot')?.remove();
  stage.querySelector('.progress')?.remove();
  stage.insertAdjacentHTML('beforeend', chrome());
}

function go(i) {
  const n = Math.min(LAST, Math.max(0, i));
  if (n === index && stage.innerHTML) return;
  index = n;
  localStorage.setItem(KEY, String(index));
  render();
  send();
}

function send() {
  publish(index, {
    pin,
    onResult: (ok) => {
      syncOk = ok;
      refreshChrome();
    },
  });
}

/* ───────── 입력 ───────── */
const QR_SEL = '.corner-qr, .qr-box';
const toggle = (el, force) => (el.hidden = force ?? !el.hidden);

document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  // 버튼·QR에 포커스가 있을 때 Enter/Space는 그 요소를 누른 것으로 처리
  if (k === 'Enter' || k === ' ') {
    if (e.target.closest('button')) return;
    if (e.target.closest(QR_SEL)) { e.preventDefault(); return toggle($('qrOverlay'), false); }
  }
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(index + 1); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(index - 1); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(LAST);
  else if (k === 'q' || k === 'Q') toggle($('qrOverlay'));
  else if (k === 'n' || k === 'N') toggle($('notes'));
  else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  else if (k === '?') $('help').classList.toggle('show');
  else if (k === 'Escape') { toggle($('qrOverlay'), true); toggle($('notes'), true); }
});

// 화면 클릭: 오른쪽 2/3는 다음, 왼쪽 1/3은 이전 (클리커가 없을 때)
stage.addEventListener('click', (e) => {
  if (e.target.closest(QR_SEL)) return toggle($('qrOverlay'), false);
  const r = stage.getBoundingClientRect();
  go(index + (e.clientX - r.left < r.width / 3 ? -1 : 1));
});
for (const [id, step] of [['prevBtn', -1], ['nextBtn', 1]]) {
  $(id).addEventListener('click', (e) => {
    go(index + step);
    if (e.detail) e.currentTarget.blur(); // 마우스·터치로 누른 뒤에는 Space가 다시 '다음'으로 동작
  });
}
$('qrOverlay').addEventListener('click', () => toggle($('qrOverlay'), true));

/* ───────── 화면 맞춤 ───────── */
function fit() {
  stage.style.setProperty('--fit', Math.min(window.innerWidth / 1280, window.innerHeight / 720));
}
window.addEventListener('resize', fit);

/* ───────── 시작 ───────── */
fit();
if (matchMedia('(hover: none) and (pointer: coarse)').matches) {
  $('help').textContent = 'QR을 누르면 커져요 · 가로로 돌리면 크게 보여요';
  $('qrHint').textContent = '화면을 누르면 닫혀요';
}
$('qrBig').innerHTML = QR;
$('qrUrl').textContent = shortUrl(URL_AUD);
render();
send();
setTimeout(() => $('help').classList.remove('show'), 6000);
$('help').classList.add('show');
