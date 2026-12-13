// 답변 저장 — 디스코드 닉네임으로 이어 쓰기 (비밀번호 없음)
// 이 기기(localStorage)에 항상 저장하고, 닉네임을 입력하면 서버에도 저장합니다.
// 서버는 config.js의 answers 설정으로 고릅니다:
//   firebaseURL  → Firebase Realtime Database REST (answers/<닉네임>)
//   jsonblobIndex → jsonblob.com 공개 저장소 (닉네임 → 개별 blob 색인)
import { CONFIG } from './config.js';

const LS = 'tk27:ans:';
const NICK = 'tk27:nick';
const A = CONFIG.answers || {};
export const BACKEND = A.firebaseURL ? 'firebase' : A.jsonblobIndex ? 'jsonblob' : null;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const norm = (n) => n.trim().replace(/\s+/g, ' ').toLowerCase();

export const getAns = (id) => localStorage.getItem(LS + id) || '';
export const getNick = () => localStorage.getItem(NICK) || '';

function localAll() {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(LS)) o[k.slice(LS.length)] = localStorage.getItem(k);
  }
  return o;
}
function clearLocal() {
  Object.keys(localAll()).forEach((id) => localStorage.removeItem(LS + id));
}

/* ───────── 서버 ───────── */
const json = async (res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.status === 204 ? null : res.json(); };
const H = { 'Content-Type': 'application/json', Accept: 'application/json' };

const firebase = {
  url(nick) {
    const key = encodeURIComponent(norm(nick)).replace(/\./g, '%2E');
    return `${A.firebaseURL.replace(/\/$/, '')}/answers/${encodeURIComponent(key)}.json`;
  },
  async load(nick) { return (await json(await fetch(this.url(nick))))?.answers || {}; },
  async save(nick, answers) {
    await json(await fetch(this.url(nick), { method: 'PUT', headers: H, body: JSON.stringify({ nick: nick.trim(), answers, updated: Date.now() }) }));
  },
};

const JB = 'https://jsonblob.com/api/jsonBlob';
const jsonblob = {
  ids: {},
  async id(nick, create) {
    const k = norm(nick);
    if (this.ids[k]) return this.ids[k];
    for (let tries = 0; tries < 3; tries++) {
      const idx = (await json(await fetch(`${JB}/${A.jsonblobIndex}`, { headers: H }))) || {};
      idx.nicks ||= {};
      if (idx.nicks[k]) return (this.ids[k] = idx.nicks[k]);
      if (!create) return null;
      const res = await fetch(JB, { method: 'POST', headers: H, body: JSON.stringify({ nick: nick.trim(), answers: {} }) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const newId = (res.headers.get('Location') || '').split('/').pop() || res.headers.get('X-jsonblob-id');
      idx.nicks[k] = newId;
      await json(await fetch(`${JB}/${A.jsonblobIndex}`, { method: 'PUT', headers: H, body: JSON.stringify(idx) }));
      const check = (await json(await fetch(`${JB}/${A.jsonblobIndex}`, { headers: H }))) || {};
      if (check.nicks?.[k]) return (this.ids[k] = check.nicks[k]); // 동시 등록으로 덮였으면 다시 시도
    }
    throw new Error('닉네임 등록 실패');
  },
  async load(nick) {
    const id = await this.id(nick, false);
    return id ? (await json(await fetch(`${JB}/${id}`, { headers: H })))?.answers || {} : {};
  },
  async save(nick, answers) {
    const id = await this.id(nick, true);
    await json(await fetch(`${JB}/${id}`, { method: 'PUT', headers: H, body: JSON.stringify({ nick: nick.trim(), answers, updated: Date.now() }) }));
  },
};

const server = BACKEND === 'firebase' ? firebase : BACKEND === 'jsonblob' ? jsonblob : null;

/* ───────── 상태 표시 ───────── */
let lastStatus = { state: 'idle', text: '' };
function setStatus(state, text) {
  lastStatus = { state, text };
  document.querySelectorAll('[data-nick-status]').forEach((el) => { el.textContent = text; el.dataset.state = state; });
}

/* ───────── 저장 · 불러오기 ───────── */
let timer = null;
async function push() {
  const nick = getNick();
  if (!server || !nick) return;
  setStatus('saving', '저장 중…');
  try {
    await server.save(nick, localAll());
    setStatus('ok', `‘${nick}’(으)로 저장됨 ✓`);
  } catch (e) {
    console.warn('[answers]', e);
    setStatus('bad', '서버 저장 실패 · 이 기기에는 남아 있어요');
  }
}

export function setAns(id, value) {
  localStorage.setItem(LS + id, value);
  if (!server || !getNick()) return;
  setStatus('saving', '입력 중…');
  clearTimeout(timer);
  timer = setTimeout(push, 1200);
}

async function useNick(raw) {
  const nick = raw.trim().slice(0, 40);
  if (!nick) return;
  const prev = getNick();
  if (prev && norm(prev) !== norm(nick)) clearLocal(); // 다른 사람 답이 섞이지 않게
  localStorage.setItem(NICK, nick);
  if (!server) { setStatus('ok', '이 기기에만 저장돼요'); return; }
  setStatus('saving', '불러오는 중…');
  try {
    const remote = await server.load(nick);
    const local = localAll();
    Object.entries(remote).forEach(([id, v]) => { if (v) localStorage.setItem(LS + id, v); });
    const hasNewLocal = Object.entries(local).some(([id, v]) => v && !remote[id]);
    if (hasNewLocal) await push();
    else setStatus('ok', Object.keys(remote).length ? `‘${nick}’의 답을 불러왔어요 ✓` : `‘${nick}’(으)로 저장을 시작해요`);
  } catch (e) {
    console.warn('[answers]', e);
    setStatus('bad', '불러오기 실패 · 잠시 후 다시 시도해 주세요');
  }
}

function leaveNick() {
  clearTimeout(timer);
  localStorage.removeItem(NICK);
  clearLocal();
  setStatus('idle', '');
}

/* ───────── UI ───────── */
export function nickBox() {
  const nick = getNick();
  const label = '디스코드 닉네임';
  return nick
    ? `<div class="nickbox on" data-nickbox>
         <span class="nick-who">${label} <b>${esc(nick)}</b></span>
         <button type="button" data-nick-leave>바꾸기</button>
         <small data-nick-status data-state="${lastStatus.state}">${esc(lastStatus.text || (server ? '답을 적으면 자동 저장돼요' : '이 기기에만 저장돼요'))}</small>
       </div>`
    : `<div class="nickbox" data-nickbox>
         <label><span>${label}을 입력하면 답이 저장되고, 살롱 당일 QR 화면에서 같은 닉네임으로 이어 쓸 수 있어요.</span>
           <span class="nick-row"><input type="text" data-nick maxlength="40" placeholder="예: alex" autocomplete="nickname" enterkeyhint="done" />
           <button type="button" data-nick-save>시작</button></span></label>
         <small>비밀번호는 없어요. 같은 닉네임을 쓰면 누구나 이어 쓸 수 있으니 본인 닉네임을 정확히 입력해 주세요.</small>
       </div>`;
}

// rerender: 닉네임이 바뀐 뒤 입력칸 값을 다시 채우는 함수
export function bindAnswers(root, rerender) {
  const refresh = () => {
    root.querySelectorAll('[data-nickbox]').forEach((el) => (el.outerHTML = nickBox()));
    root.querySelectorAll('textarea[data-ans]').forEach((t) => (t.value = getAns(t.dataset.ans)));
    rerender?.();
  };
  root.addEventListener('input', (e) => {
    const t = e.target.closest('textarea[data-ans]');
    if (t) setAns(t.dataset.ans, t.value);
  });
  const start = async (box) => {
    const input = box.querySelector('[data-nick]');
    if (!input?.value.trim()) return input?.focus();
    await useNick(input.value);
    refresh();
  };
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-nick-save]')) start(e.target.closest('[data-nickbox]'));
    if (e.target.closest('[data-nick-leave]')) {
      if (confirm('닉네임을 바꾸면 이 기기에 표시된 답이 지워져요. (서버에 저장된 답은 남아 있어요)')) { leaveNick(); refresh(); }
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-nick]')) { e.preventDefault(); start(e.target.closest('[data-nickbox]')); }
  });
  // 다른 기기에서 먼저 적었을 수 있으니, 닉네임이 있으면 시작할 때 한 번 불러오기
  if (getNick() && server) useNick(getNick()).then(refresh);
}
