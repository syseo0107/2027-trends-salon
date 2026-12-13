# [신년특집] 2027 트렌드 인사이트 & 회고 살롱

《트렌드 코리아 2027》 × 《시대예보: 수고인류의 시간》

- 사전 안내: https://syseo0107.github.io/2027-trends-salon/prep.html
- 참석자(QR): https://syseo0107.github.io/2027-trends-salon/
- 발표자: https://syseo0107.github.io/2027-trends-salon/host.html

발표자가 슬라이드를 넘기면, QR로 들어온 참석자의 휴대폰 화면도 같은 키워드의 요약·사례·질문·링크로 따라 넘어갑니다.

| 화면 | 주소 | 용도 |
|---|---|---|
| 참석자 | `index.html` (사이트 첫 화면) | 휴대폰용. QR이 이 주소를 가리킵니다 |
| 발표자 | `host.html` | 프로젝터용 16:9 슬라이드 |
| 사전 안내 | `prep.html` | 참석 전에 읽는 요약·발제문·미리 생각해 오기 |

## 발표자 단축키

| 키 | 동작 |
|---|---|
| → · Space · PageDown · Enter | 다음 |
| ← · PageUp · Backspace | 이전 |
| Home / End | 처음 / 끝 |
| Q | QR 크게 보기 (Esc로 닫기) |
| N | 발표자 노트 |
| F | 전체 화면 |
| 화면 클릭 | 오른쪽 2/3 다음, 왼쪽 1/3 이전 |

참석자 화면에는 **따라가기** 스위치, **이전·목차·다음** 버튼이 있습니다. 혼자 넘겨 보면 따라가기가 꺼지고, 상단 배너의 **따라가기**를 누르면 발표자 슬라이드로 돌아옵니다.

## 파일

- `slides.js` — 트렌드 코리아 슬라이드와 전체 순서 (발표자·참석자·사전 안내 공용)
- `salon.js` — 회고 · 수고인류 · 두 책 연결 · 로드맵 슬라이드
- `config.js` — 동기화 설정 (room 이름, Firebase)
- `host.html / host.js / host.css` — 발표자 화면
- `index.html / audience.js / audience.css` — 참석자 화면
- `sync.js` — 동기화, `qr.js` — QR 생성
- `database.rules.json` — Firebase를 쓸 때의 보안 규칙

## 로컬에서 미리 보기

```bash
python3 -m http.server 5173
```

`http://localhost:5173/host.html` 과 `http://localhost:5173/` 를 각각 열어 보세요. (ES 모듈이라 파일을 더블클릭해서 열면 동작하지 않습니다.)
휴대폰으로 테스트하려면 같은 와이파이에서 `http://<내 컴퓨터 IP>:5173/host.html` 로 열면 QR도 그 주소로 만들어집니다.

## 배포 (둘 중 하나)

- **Netlify Drop**: https://app.netlify.com/drop 에 이 폴더를 끌어다 놓기 → 받은 주소 뒤에 `/host.html`
- **GitHub Pages**: 저장소에 파일을 올리고 Settings → Pages에서 브랜치 지정

`.claude/` 폴더는 로컬 미리 보기 설정이라 올리지 않아도 됩니다.

## 동기화 방식

기본은 **ntfy.sh** (가입 없는 공개 중계 서버)입니다. 바로 동작하지만 알아 둘 점이 있습니다.

- 한 공인 IP에서 동시 접속이 30개로 제한됩니다. 강의장 와이파이로 30명 넘게 접속한다면 참석자에게 LTE/5G 사용을 안내하거나 Firebase로 바꾸세요.
- room 이름을 아는 사람은 누구나 슬라이드 번호를 보낼 수 있습니다. 발표마다 `config.js`의 `room`을 바꾸거나 `host.html?room=새이름` 으로 열면 QR에도 그 room이 들어갑니다.
- 보내는 내용은 슬라이드 번호뿐입니다.

### Firebase로 바꾸기 (인원 많을 때 · 발표자 비밀번호 필요할 때)

1. https://console.firebase.google.com 에서 프로젝트 생성 → **Realtime Database** 만들기
2. 프로젝트 설정 → 웹 앱 추가 → 나오는 설정값을 `config.js`의 `firebase`에 붙여 넣기 (`databaseURL` 필수)
3. `database.rules.json`의 `여기에_발표자_비밀번호` 두 곳을 원하는 비밀번호(영문·숫자)로 바꾼 뒤, 콘솔의 Realtime Database → 규칙 탭에 붙여 넣고 게시
4. `host.html`을 열면 비밀번호를 한 번 묻습니다. 참석자는 읽기만 할 수 있습니다.

## 내용 출처

키워드 설명은 아래 공개 기사·서평을 바탕으로 직접 요약했습니다. 정확한 내용은 책 『트렌드 코리아 2027』(김난도 외, 미래의창)을 확인하세요.

- 여성신문 https://www.womennews.co.kr/news/articleView.html?idxno=282795
- 토픽나우 https://www.topicnow.kr/news/economy/trend-korea-2027-ten-keywords-2026-09-30/
- 더브리프 https://www.thebriefai.kr/news/articleView.html?idxno=13606
- teamhai https://teamhai.co.kr/blog/trendkorea-2027
