# 오락실 MT 퀴즈쇼 — 작업 메모 (다른 PC에서 이어서 고칠 때 먼저 읽기)

교사 게임 동아리 "오락실" MT 레크리에이션용 퀴즈 발표 화면. 설명은 README.md, 여기는 고치는 사람(Claude)용 메모.

- 여는 주소: https://berryst41.github.io/toy-store/%EC%98%A4%EB%9D%BD%EC%8B%A4-MT-%ED%80%B4%EC%A6%88/
- 딸기농장 바로가기(berryst41.github.io)의 장난감 칸에도 🕹️로 올라가 있음.
- 고치면 README.md 버전 기록 표, toy-store 루트 README의 "🕹️ 열기 vX.Y.Z" 글자, toy-store/CLAUDE.md 작업 기록 한 줄도 같이 고친다.

## 파일
- `index.html` 하나에 다 들어 있음. **문제를 바꾸려면 `<script>` 맨 위 배열만 고치면 됨.**
  - `LOL` 롤 문제(list=이름 문제, mosaic, skill) · `SONGS` 노래(유튜브 id `v`, 시작 초 `s`, 게임 BGM은 `game:true`) · `LYRICS` 가사 · `BALANCE` 밸런스 게임 · `BODY_WORDS` 몸으로 말해요 제시어 · `CLUB` 오락실 퀴즈(`a:'???'`면 "정답 미정") · `PARTS` 순서
- `img/` 챔피언 그림(라이엇 Data Dragon 16.24.1, `sq_영문id.png`, `load_영문id.jpg`, `sk_영문id_키.png`). 새 챔피언을 넣으면 그림도 받아야 함. 학교망은 ddragon이 가끔 차단 HTML을 주니 PNG인지 확인.

- `img/logo_1~3.webp` 시작 화면 로고 오·락·실(사용자가 준 원본에서 글자별로 누끼, 투명 배경, 높이 1000). 크기·간격은 `.cover-logo`의 `--h`·`--gap`. 바꾸려면 이 파일들만 바꿔 넣기.

- `guide.html` 공동 진행자용 설명서(사진은 `img/guide/`). 단추·순서·문제 수를 바꾸면 설명서 글과 사진도 같이 고친다.

## 순서 (v0.4.17)
1부 롤 15 → 2부 노래 30(K-pop 듣기 15 + 가사 5, 게임 BGM 10) → 쉬어가기 교사 밸런스 게임(점수 없음) → 3부 몸으로 말해요(60초, 정답 누르면 +1) → 4부 오락실 퀴즈 → 마지막 시상식(전체 점수 합계, 꼴찌부터 발표). 부별 시상은 사용자가 빼 달라고 함.

## 화면 종류 (주소 끝 #)
- (없음) 큰 화면. 팀 설정·노래 준비·진행자 화면·팀장 폰 연결 버튼.
- `#presenter` 진행자 창. BroadcastChannel로 같은 브라우저의 큰 화면을 조종, 지금 정답·다음 문제 보임.
- `#answers` 폰 정답지(전체 정답 목록).
- `#view` 팀장 폰 보기 전용. 큰 화면이 Supabase **bombanana** 프로젝트 Realtime broadcast 채널 `oraksil-mt-live`로 stage HTML 스냅숏을 보냄(저장 안 함, 표 없음, 무료). 폰은 처음에 팀 번호+팀 이름을 보내 큰 화면 팀 이름을 바꿀 수 있음.

## 함정
- 유튜브는 IFrame API. iframe 상자를 DOM에서 옮기면 다시 불러와져 끊김 → 위치만 CSS로 바꿈. 아티팩트(claude.ai)는 유튜브를 못 넣어서 GitHub Pages로 올림.
- Black Han Sans는 굵기 400만 있음. h1 기본 굵게가 가짜 굵게로 글자를 겹치게 함 → `font-weight:400; font-synthesis:none`.
- Black Han Sans는 작게 쓰면 뭉개져 "롤"이 "굴"로 보임 → 문제·정답 같은 큰 글자에만 쓰고, 부 제목은 Noto Sans KR 900, 가사는 800, 메뉴·단추·창 제목·진행자 정답은 Noto Sans KR 700.
- 점수·팀 이름·노래 시작 초는 그 브라우저 localStorage(`oraksil-` 앞글자)에만 저장.
- 시험은 폴더에서 `python -m http.server 8765` 켜고 Playwright로. file://로 열면 유튜브가 안 됨.

- 몸으로 말해요 제시어는 **동작만 봐도 바로 떠오르는 짧은 말**로(사용자가 "쿠키런 슬라이드·교사 연수 졸기"는 너무 어렵다고 함). 교사 제시어는 괜찮지만 짧고 어느 학교에나 있는 것만, 다른 놀이와 헷갈리는 놀이는 넣지 않기. 제시어를 바꾸면 저장 이름 `bodyLeft4`·`bodyPass4`의 숫자도 올려야 브라우저에 남은 옛 제시어가 안 나옴.

- **하나 고칠 때마다** 커밋·푸시하고 `guide.html` 설명서도 같이 고친다(사용자 요청 2026-12-28).

## 남은 일
- 없음. 4부의 현재 인원·영어 닉네임은 일부러 "단톡방에서 확인", "4명 이상 참가했던 게임 5개"는 "진행자가 판정"으로 둠(게임 목록을 받으면 `CLUB`의 `a`에 넣기).
