// 발표자 → 참석자 슬라이드 동기화
// 1) 같은 브라우저 탭끼리: BroadcastChannel (항상 켜짐, 오프라인 테스트용)
// 2) 기기 사이: Firebase Realtime Database(설정 시) 또는 ntfy.sh(기본)
import { CONFIG } from './config.js';

const params = new URLSearchParams(location.search);
export const ROOM = String(params.get('room') || CONFIG.room).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'tk27';
export const BACKEND = CONFIG.firebase && CONFIG.firebase.databaseURL ? 'firebase' : 'ntfy';

const bc = 'BroadcastChannel' in window ? new BroadcastChannel(`tk27:${ROOM}`) : null;

export function audienceUrl() {
  const u = new URL('./', location.href);
  if (params.get('room')) u.searchParams.set('room', ROOM);
  return u.href;
}

const isIndex = (v) => Number.isInteger(v) && v >= 0 && v < 1000;

/* ───────── ntfy.sh ───────── */
const NTFY = String(CONFIG.ntfyServer || 'https://ntfy.sh').replace(/\/$/, '');
const TOPIC = `tk27-${ROOM}`;

function ntfySubscribe(onSlide, onStatus) {
  let lastTime = 0;
  const es = new EventSource(`${NTFY}/${TOPIC}/sse?since=latest`);
  es.onopen = () => onStatus(true);
  es.onerror = () => onStatus(false);
  es.onmessage = (e) => {
    try {
      const m = JSON.parse(e.data);
      if (m.event !== 'message') return;
      const d = JSON.parse(m.message);
      const t = Number(d.t) || m.time * 1000;
      if (isIndex(d.i) && t >= lastTime) {
        lastTime = t;
        onSlide(d.i);
      }
    } catch { /* 형식이 다른 메시지는 무시 */ }
  };
  return () => es.close();
}

async function ntfyPublish(i) {
  const res = await fetch(`${NTFY}/${TOPIC}`, { method: 'POST', body: JSON.stringify({ i, t: Date.now() }) });
  if (!res.ok) throw new Error(`ntfy ${res.status}`);
}

/* ───────── Firebase ───────── */
const FB_VER = '10.12.2';
let fbPromise = null;
function fb() {
  fbPromise ||= Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`),
  ]).then(([app, db]) => ({ ...db, db: db.getDatabase(app.initializeApp(CONFIG.firebase)) }));
  return fbPromise;
}

function firebaseSubscribe(onSlide, onStatus) {
  const offs = [];
  fb().then(({ db, ref, onValue }) => {
    offs.push(onValue(ref(db, `rooms/${ROOM}/slide`), (s) => isIndex(s.val()) && onSlide(s.val())));
    offs.push(onValue(ref(db, '.info/connected'), (s) => onStatus(s.val() === true)));
  }).catch(() => onStatus(false));
  return () => offs.forEach((f) => f());
}

async function firebasePublish(i, pin) {
  const { db, ref, update, serverTimestamp } = await fb();
  await update(ref(db), {
    [`rooms/${ROOM}/slide`]: i,
    [`rooms/${ROOM}/auth/${pin}`]: serverTimestamp(),
  });
}

/* ───────── 공개 API ───────── */

// 참석자: 발표자의 현재 슬라이드를 구독
export function subscribe(onSlide, onStatus = () => {}) {
  if (bc) bc.onmessage = (e) => isIndex(e.data?.i) && onSlide(e.data.i);
  return BACKEND === 'firebase' ? firebaseSubscribe(onSlide, onStatus) : ntfySubscribe(onSlide, onStatus);
}

// 발표자: 현재 슬라이드를 알림 (연속 입력은 묶어서 마지막 값만 전송)
let timer = null;
export function publish(i, { pin, onResult = () => {} } = {}) {
  bc?.postMessage({ i });
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      if (BACKEND === 'firebase') await firebasePublish(i, pin);
      else await ntfyPublish(i);
      onResult(true);
    } catch (err) {
      console.warn('[sync] 전송 실패', err);
      onResult(false, err);
    }
  }, 250);
}
