// 디스코드 로그인 — 살롱 디스코드 서버에서 쓰는 닉네임을 가져옵니다.
// 서버 없이 동작하도록 OAuth2 implicit grant(response_type=token)를 씁니다.
// 받은 토큰은 닉네임을 한 번 조회하는 데만 쓰고 저장하지 않습니다.
import { CONFIG } from './config.js';

const D = CONFIG.discord || {};
const KEY = 'tk27:discord';
const STATE = 'tk27:discord-state';
export const ENABLED = !!(D.clientId && D.guildId);

export const getUser = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
export const logout = () => localStorage.removeItem(KEY);

// 돌아올 주소: 현재 페이지(쿼리·해시 제외). 디스코드 앱의 Redirects에 같은 주소가 등록돼 있어야 합니다.
const redirectUri = () => location.origin + location.pathname;

export function login() {
  const state = crypto.getRandomValues(new Uint32Array(2)).join('-');
  sessionStorage.setItem(STATE, JSON.stringify({ state, back: location.search + location.hash }));
  const p = new URLSearchParams({
    client_id: D.clientId,
    response_type: 'token',
    redirect_uri: redirectUri(),
    scope: 'identify guilds.members.read',
    state,
    prompt: 'none',
  });
  location.href = `https://discord.com/oauth2/authorize?${p}`;
}

// 디스코드에서 돌아왔을 때 주소의 #access_token을 읽어 닉네임을 가져옵니다.
// 페이지 모듈보다 먼저 실행되도록, import 하는 순간 처리를 시작합니다.
export const ready = (async () => {
  if (!location.hash.includes('access_token=') && !location.hash.includes('error=')) return { user: getUser() };
  const h = new URLSearchParams(location.hash.slice(1));
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(STATE)) || {}; } catch {}
  sessionStorage.removeItem(STATE);
  history.replaceState(null, '', location.pathname + (saved.back || ''));

  if (h.get('error')) return { user: getUser(), error: '디스코드 로그인을 취소했어요' };
  if (!saved.state || h.get('state') !== saved.state) return { user: getUser(), error: '로그인 확인에 실패했어요. 다시 시도해 주세요' };

  try {
    const res = await fetch(`https://discord.com/api/v10/users/@me/guilds/${D.guildId}/member`, {
      headers: { Authorization: `${h.get('token_type') || 'Bearer'} ${h.get('access_token')}` },
    });
    if (res.status === 404 || res.status === 403) return { user: getUser(), error: '살롱 디스코드 서버의 멤버만 저장할 수 있어요. 서버에 먼저 참여해 주세요' };
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const m = await res.json();
    const user = {
      id: m.user.id,
      name: (m.nick || m.user.global_name || m.user.username || '').slice(0, 40),
      username: m.user.username,
    };
    localStorage.setItem(KEY, JSON.stringify(user));
    return { user, fresh: true };
  } catch (e) {
    console.warn('[discord]', e);
    return { user: getUser(), error: '디스코드 닉네임을 가져오지 못했어요. 잠시 후 다시 시도해 주세요' };
  }
})();
