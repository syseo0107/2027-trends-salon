// ─────────────────────────────────────────────
//  동기화 설정
// ─────────────────────────────────────────────
// room: 발표마다 다른 값을 쓰면 다른 발표와 섞이지 않습니다.
//       주소 뒤에 ?room=원하는이름 을 붙여도 됩니다 (영문·숫자·-·_ 만).
//
// 기본은 ntfy.sh (가입 없이 쓰는 무료 공개 중계 서버)로 동작합니다.
//   - 한 IP에서 동시 구독이 30개로 제한되므로, 강의장 와이파이(같은 공인 IP)에
//     30명 넘게 붙는다면 아래 firebase 설정을 채워 쓰는 것을 권합니다.
//
// firebase: Firebase Realtime Database 설정을 넣으면 ntfy 대신 Firebase를 씁니다.
//           README.md의 "Firebase로 바꾸기"를 참고하세요.
export const CONFIG = {
  room: 'tk27-alpha-q7m4x2',
  ntfyServer: 'https://ntfy.sh',
  firebase: null,
  // 답변 저장소 (디스코드 닉네임으로 이어 쓰기). 둘 다 비어 있으면 이 기기에만 저장합니다.
  //   firebaseURL: Firebase Realtime Database 주소 (예: 'https://xxx-default-rtdb.asia-southeast1.firebasedatabase.app')
  //   jsonblobIndex: jsonblob.com 색인 blob id
  // 디스코드 로그인: 살롱 서버(guildId)의 닉네임으로 답을 저장합니다. clientId는 디스코드 개발자 포털의 앱 ID.
  discord: { clientId: '1582934095741067437', guildId: '1222453526727233536' },
  answers: { firebaseURL: 'https://trends-salon-2027-default-rtdb.asia-southeast1.firebasedatabase.app', jsonblobIndex: '' },
  // firebase: {
  //   apiKey: '...',
  //   authDomain: '...firebaseapp.com',
  //   databaseURL: 'https://...firebasedatabase.app',
  //   projectId: '...',
  //   appId: '...',
  // },
};
