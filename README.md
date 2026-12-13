<p align="center">
  <img src="assets/brand/brand-header.jpg" alt="MiroseV ChangNaem Header" width="100%">
</p>

<p align="center">
  <img src="assets/brand/brand-logo.jpg" alt="MiroseV Emblem" width="112" style="border-radius: 50%;">
</p>

<h1 align="center">창냄 (ChangNaem) for RisuAI</h1>

<p align="center">
  <strong>by <a href="https://github.com/MiroseVenner/">MiroseV</a> (Mirose Venner, The Gardener of the Poisoned Labyrinth)</strong><br>
  RisuAI · PocketRisu 채팅 안에 70여 종의 PC·모바일 디스플레이 창을 경량 Zero-Lag UI로 구현하는 통합 플러그인 (`v0.7.0`)
</p>

---

> **중요 — 공식 지원 호스트 안내**
>
> 창냄(ChangNaem)은 **공식 RisuAI (`kwaroran/RisuAI`)**와 **공식 PocketRisu (`PocketRisu/PocketRisu`)** 두 호스트만 하나의 통합 JS(`dist/cnui.js`)로 공식 지원합니다.
> **`HaejeokRisuai`(해적 리스) 등 그 외 비공식·서드파티 RisuAI 포크는 내부 API·DB·권한·로어북 구조 차이로 지원하지 않습니다.**

---

## 빠른 설치 & 네이티브 자동 업데이트

창냄은 RisuAI · PocketRisu Plugin API v3.0 네이티브 자동 업데이트 규격(`//@version`, `//@update-url`)을 준수합니다.

### 자동 업데이트 Raw URL

```text
https://raw.githubusercontent.com/MiroseVenner/MiroseV-ChangNaem/main/dist/cnui.js
```

### 초심자 3클릭 설치 방법

1. RisuAI 또는 PocketRisu의 **플러그인 설정**에서 위 Raw URL을 등록하거나 [`dist/cnui.js`](dist/cnui.js) 파일을 직접 불러옵니다.
2. 플러그인 목록에 표시되는 **창낼까?** 메뉴를 클릭합니다.
3. 자동으로 열리는 **3단계 간편 설치 마법사**에서 원하는 창 카테고리를 고르고 **완료 및 자동 설치**를 누릅니다.
   - 플러그인 활성화, 디자인 CSS 자동 적용(런타임 주입 우선 · 차단 시 `customCSS` 안전 저장), **통합 로어북 330개(S 169 / R 161)** 자동 설치 및 버전 동기화가 한 번에 완료됩니다.
   - `customCSS` 폴백이 동작한 경우 안내에 따라 **F5(새로고침) 또는 앱 재시작 1회**를 실행해 주세요.

---

## 핵심 기능 요약

- **70여 종 PC · 모바일 디스플레이 창**:
  - **영상 · 인방**: 치지직(CHZZK), SOOP(별풍선·애드벌룬), 트위치(Twitch), 유튜브(YouTube), 킥(Kick), 틱톡(TikTok), 숏폼(쇼츠·클립)
  - **커뮤니티 · SNS · 팬덤**: 디시인사이드(일반·마이너·미니), 아카라이브, 에펨코리아, 블라인드, 에브리타임, 더쿠, 네이트판, 인벤, 보배드림, 클리앙, 뽐뿌, Reddit, 4chan, X(트위터), 인스타그램, 스레드, 블루스카이, 위버스, 블로그·창작 플랫폼
  - **메신저 · AI 대화**: 카카오톡, 라인, 텔레그램, iOS/안드로이드 문자, WhatsApp, 당근채팅, 버블, ChatGPT, Claude, Gemini, Character.AI, NovelAI, RisuAI
  - **모바일 일상 · 패스 · 커머스 · 포털 · 업무 · OS · 다크웹**: 잠금화면, 전화, 은행, 당근마켓, 쇼핑몰, 메루카리, 직방/다방, 네이버 메일·Gmail·사내메일, 나무위키, 포털 뉴스·검색, 스팀, 웹툰·OTT, 슬랙, 노션, GitHub, Windows/macOS 팝업·터미널, 화상통화, 음원, 주식/코인(순수 CSS 꺾은선 차트), CCTV, TV 속보, 의료 EMR, 보딩패스·티켓·신분증·재난문자, 탐색기·엑셀·PDF, e스포츠 전적, 데이팅, 학사, 다크웹 `.onion`
  - **선택형 휴대폰 프레임 4기종 & PC/Tor 브라우저 프레임**: 최신/구형 iPhone · 갤럭시 실비율 프레임 + PC/Tor 창 프레임
- **Zero-Lag 2트랙 UI & 모바일 최적화**:
  - 옵션 선택(트랙 A) 시 DB·호스트 IPC 0회, `[일괄 적용]`/`[닫기]`(트랙 B) 시 1회 일괄 저장.
  - 활성 플랫폼만 동적 조립하는 경량 CSS 엔진 + PNG 스프라이트 시트 + 초경량 모드 지원.
  - 타 테마 플러그인(장미서재·백합정원 등) 및 외부 삽화 모듈(아르곤·카본 등)과의 공존 보호 계층 내장.
- **NovelAI V5 / V4.5 삽화 생성 엔진 (기본 OFF · Zero-Cost)**:
  - 기능을 끄면 API 호출·추가 CSS·IPC 비용 0.
  - 켜면 19개 플랫폼 렌더러의 `[🖼...]` 슬롯을 다중 API 키 로테이션, 내장 15종 그림체 + NAIA 프리셋, 봇별 캐릭터 프롬프트·V5 Character Reference로 자동 렌더링.
- **ARCHEIA 비너스 v0.5.1 호환 모드**:
  - 비너스의 가호 신성 중계 채팅 호환 코드(`packages/plugin/compat/venus/`)를 원형 보존하여 타 플랫폼과 병행 사용 가능.

---

## 문법 테스트 & 소스 직접 빌드

### 순수 문법 테스트 예제

채팅창에 그대로 복사해 각 플랫폼 렌더링을 바로 확인할 수 있는 통합 예제는 [`docs/CHAT_TESTS.md`](docs/CHAT_TESTS.md)에 정리되어 있습니다.

### 소스에서 단일 플러그인 JS 빌드 (Node.js 18+)

```bash
git clone https://github.com/MiroseVenner/MiroseV-ChangNaem.git
cd MiroseV-ChangNaem
node scripts/build_plugin.mjs
node --check dist/cnui.js
```

- `dist/cnui.js`: RisuAI · PocketRisu 네이티브 자동 업데이트용 고정 단일 JS
- `dist/SHA256SUMS.txt`: 배포 파일 SHA-256 무결성 체크섬

---

## 제작자 · MiroseV

<p align="center">
  <img src="assets/brand/brand-character-header.jpg" alt="Mirose Venner Conservatory" width="100%">
</p>

<table>
  <tr>
    <td width="110" align="center">
      <img src="assets/brand/brand-character.jpg" alt="Mirose Venner" width="96" style="border-radius: 50%;">
    </td>
    <td>
      <strong>MiroseV</strong> — <em>Mirose Venner, The Gardener of the Poisoned Labyrinth</em><br>
      GitHub 프로필: <a href="https://github.com/MiroseVenner/">https://github.com/MiroseVenner/</a><br>
      프로젝트 저장소: <a href="https://github.com/MiroseVenner/MiroseV-ChangNaem">https://github.com/MiroseVenner/MiroseV-ChangNaem</a>
    </td>
  </tr>
</table>

---

## 라이선스

본 프로젝트는 [MIT License](LICENSE)를 따릅니다.
