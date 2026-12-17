// 답변 저장 — 디스코드 로그인으로 이어 쓰기
// 이 기기(localStorage)에 항상 저장하고, 디스코드로 로그인하면 Firebase(answers/<디스코드 사용자 ID>)에도 저장합니다.
// 살롱 당일 QR 화면에서 같은 디스코드 계정으로 로그인하면 사전 안내 페이지에서 적은 답이 이어집니다.
import { CONFIG } from './config.js';
import { ENABLED, getUser, login, logout, ready } from './discord.js';

const LS = 'tk27:ans:';
const A = CONFIG.answers || {};
const DB = (A.firebaseURL || '').replace(/\/$/, '');
const server = ENABLED && DB;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const getAns = (id) => localStorage.getItem(LS + id) || '';

function localAll() {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(LS)) o[k.slice(LS.length)] = localStorage.getItem(k);
  }
  return o;
}
const clearLocal = () => Object.keys(localAll()).forEach((id) => localStorage.removeItem(LS + id));

/* ───────── Firebase REST ───────── */
const url = (u) => `${DB}/answers/${encodeURIComponent(u.id)}.json`;
async function load(u) {
  const res = await fetch(url(u));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json())?.answers || {};
}
async function save(u, answers) {
  const res = await fetch(url(u), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nick: u.name, answers, updated: Date.now() }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

/* ───────── 상태 표시 ───────── */
let last = { state: 'idle', text: '' };
function setStatus(state, text) {
  last = { state, text };
  document.querySelectorAll('[data-nick-status]').forEach((el) => { el.textContent = text; el.dataset.state = state; });
}

/* ───────── 저장 · 불러오기 ───────── */
let timer = null;
async function push() {
  const u = getUser();
  if (!server || !u) return;
  const answers = localAll();
  if (!Object.keys(answers).length) return;
  setStatus('saving', '저장 중…');
  try {
    await save(u, answers);
    setStatus('ok', '저장됨 ✓ 살롱 당일 QR 화면에서 이어 쓸 수 있어요');
  } catch (e) {
    console.warn('[answers]', e);
    setStatus('bad', '서버 저장 실패 · 이 기기에는 남아 있어요');
  }
}

export function setAns(id, value) {
  localStorage.setItem(LS + id, value);
  if (!server || !getUser()) return;
  setStatus('saving', '입력 중…');
  clearTimeout(timer);
  timer = setTimeout(push, 1200);
}

async function sync(u) {
  setStatus('saving', '불러오는 중…');
  try {
    const remote = await load(u);
    const local = localAll();
    Object.entries(remote).forEach(([id, v]) => { if (v) localStorage.setItem(LS + id, v); });
    if (Object.entries(local).some(([id, v]) => v && !remote[id])) await push();
    else setStatus('ok', Object.keys(remote).length ? '저장된 답을 불러왔어요 ✓' : '답을 적으면 자동으로 저장돼요');
  } catch (e) {
    console.warn('[answers]', e);
    setStatus('bad', '불러오기 실패 · 잠시 후 새로고침해 주세요');
  }
}

/* ───────── UI ───────── */
export function nickBox() {
  if (!server) return '';
  const u = getUser();
  return u
    ? `<div class="nickbox on" data-nickbox>
         <span class="nick-who"><i class="dc" aria-hidden="true"></i> <b>${esc(u.name)}</b> 님으로 저장 중</span>
         <button type="button" data-nick-leave>로그아웃</button>
         <small data-nick-status data-state="${last.state}">${esc(last.text || '답을 적으면 자동으로 저장돼요')}</small>
       </div>`
    : `<div class="nickbox" data-nickbox>
         <span class="nick-lead">살롱 디스코드에 로그인하면 서버에서 쓰는 닉네임으로 답이 저장되고, 살롱 당일 QR 화면에서 그대로 이어 쓸 수 있어요.</span>
         <button type="button" class="dc-login" data-nick-save><i class="dc" aria-hidden="true"></i> 디스코드로 로그인</button>
         <small data-nick-status data-state="${last.state}">${esc(last.text || '로그인하지 않으면 이 기기에만 저장돼요.')}</small>
       </div>`;
}

export function bindAnswers(root, rerender) {
  const refresh = () => {
    root.querySelectorAll('[data-nickbox]').forEach((el) => (el.outerHTML = nickBox()));
    root.querySelectorAll('textarea[data-ans]').forEach((t) => { if (document.activeElement !== t) t.value = getAns(t.dataset.ans); });
    rerender?.();
  };
  root.addEventListener('input', (e) => {
    const t = e.target.closest('textarea[data-ans]');
    if (t) setAns(t.dataset.ans, t.value);
  });
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-nick-save]')) login();
    if (e.target.closest('[data-nick-leave]')) {
      if (confirm('로그아웃하면 이 기기에 표시된 답이 지워져요. (서버에 저장된 답은 남아 있어요)')) {
        clearTimeout(timer); logout(); clearLocal(); setStatus('idle', ''); refresh();
      }
    }
  });
  if (!server) return;
  ready.then(async ({ user, fresh, error }) => {
    if (error) setStatus('bad', error);
    if (user) {
      if (fresh) { // 다른 계정으로 새로 로그인했다면 이전 사람의 답이 섞이지 않게
        const prev = localStorage.getItem('tk27:ans-owner');
        if (prev && prev !== user.id) clearLocal();
        localStorage.setItem('tk27:ans-owner', user.id);
      }
      await sync(user);
    }
    refresh();
  });
}
