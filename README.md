<p align="center">
  <img src="assets/brand/brand-header.jpg" alt="MiroseV ChangNaem Header" width="100%">
</p>

<p align="center">
  <img src="assets/brand/brand-logo.jpg" alt="MiroseV Emblem" width="112" style="border-radius: 50%;">
</p>

<h1 align="center">창냄 (ChangNaem) 베타 테스트 v0.9.7 for RisuAI</h1>

<p align="center">
  <strong>by <a href="https://github.com/MiroseVenner/">MiroseV</a> (Mirose Venner, The Gardener of the Poisoned Labyrinth)</strong><br>
  RisuAI · PocketRisu 채팅 안에 70여 종의 PC·모바일 디스플레이 창과 NovelAI V5 / V4.5 삽화 생성 엔진을 경량 Zero-Lag UI로 구현하는 통합 플러그인 (<code>v0.9.7 베타 테스트</code> · <strong>초기 6종 권한 일괄 요청</strong> · <strong>미수정 로어북 부팅 자동 덮어씌우기 &amp; 레거시 자동 이름 변경</strong> · <strong>4모듈 완전 분리</strong> · <strong>V5 Danbooru 태거 &amp; 심즈4 의상 슬롯</strong> · <strong>3단 삽화 이미지 스튜디오</strong>)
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
   - 설치·업데이트 직후 창냄이 정상 동작에 필요한 **초기 6종 권한(DB 읽기 · 화면 DOM 제어 · 채팅 스크립트 훅 · DB 쓰기 · 삽화 인레이 · 내장 보조 AI)**을 한 번에 요청합니다.
2. 플러그인 목록에 표시되는 **창냄** 메뉴(1줄 라벨 + 상태 알약 배지)를 클릭합니다.
3. 자동으로 열리는 **3단계 간편 설치 마법사**에서 원하는 창 카테고리를 고르고 **완료 및 자동 설치**를 누릅니다.
   - 플러그인 활성화, 디자인 CSS 자동 적용(런타임 주입 우선 · 차단 시 `customCSS` 안전 저장), **분할 로어북 3모듈 — 문법(S 167) · 분위기(R 160) · 삽화(NAI 3)** 자동 설치·강제 활성화 및 기존 통합 로어북 안전 이관(구 모듈은 OFF 백업 보존)이 한 번에 완료됩니다.
   - `customCSS` 폴백이 동작한 경우 안내에 따라 **F5(새로고침) 또는 앱 재시작 1회**를 실행해 주세요.

> [!IMPORTANT]
> **로어북 · 모듈 자동 관리 안내 (v0.9.5 ~ v0.9.7)**
> 1. **4모듈 분리 자동 관리**: 창냄은 자기 소유 모듈을 **문법(`S` 167)** · **분위기(`R` 160)** · **삽화(`NAI` 3)** 3개 로어북 모듈과 별도의 **이미지 보관함(`cnui-image-vault-v1`)**으로 분리해 자동 설치·활성화합니다. 타 제작자 모듈 및 캐릭터/채팅 연결은 절대 건드리지 않습니다.
> 2. **업그레이드 시 미수정 로어북 부팅 자동 덮어씌우기**: 플러그인이 새 버전으로 업데이트되면, 사용자가 수정하지 않은 로어북 항목은 부팅 시 최신 규격으로 자동 덮어씌워지며 **사용자가 직접 수정한 본문·키워드·항시활성 설정 및 커스텀 추가 항목은 안전하게 보존**됩니다.
> 3. **구 통합 로어북 자동 비활성화 및 이름 변경**: 기존 단일 통합 로어북을 사용하던 경우 사용자 수정 내용을 새 분할 모듈로 자동 이관한 뒤, 구 모듈은 비활성화(OFF)하고 이름을 **`창냄 레거시 모듈(사용자가 수정한적 없다면 삭제해도 됩니다)`**로 자동 변경해 둡니다. 직접 수정한 기록이 없다면 모듈 목록에서 안심하고 삭제하셔도 됩니다.

---

## 핵심 기능 요약

- **70여 종 PC · 모바일 디스플레이 창**:
  - **영상 · 인방**: 치지직(CHZZK), SOOP(별풍선·애드벌룬), 트위치(Twitch), 유튜브(YouTube), 킥(Kick), 틱톡(TikTok), 숏폼(쇼츠·클립)
  - **커뮤니티 · SNS · 팬덤**: 디시인사이드(일반·마이너·미니), 아카라이브, 에펨코리아, 블라인드, 에브리타임, 더쿠, 네이트판, 인벤, 보배드림, 클리앙, 뽐뿌, Reddit, 4chan, X(트위터), 인스타그램, 스레드, 블루스카이, 위버스, 블로그·창작 플랫폼
  - **메신저 · AI 대화**: 카카오톡, 라인, 텔레그램, iOS/안드로이드 문자, WhatsApp, 당근채팅, 버블, ChatGPT, Claude, Gemini, Character.AI, NovelAI, RisuAI
  - **모바일 일상 · 패스 · 커머스 · 포털 · 업무 · OS · 다크웹**: 잠금화면, 전화, 은행, 당근마켓, 쇼핑몰, 메루카리, 직방/다방, 네이버 메일·Gmail·사내메일, 나무위키, 포털 뉴스·검색, 스팀, 웹툰·OTT, 슬랙, 노션, GitHub, Windows/macOS 팝업·터미널, 화상통화, 음원, 주식/코인(순수 CSS 꺾은선 차트), CCTV, TV 속보, 의료 EMR, 보딩패스·티켓·신분증·재난문자, 탐색기·엑셀·PDF, e스포츠 전적, 데이팅, 학사, 다크웹 `.onion`
  - **선택형 휴대폰 프레임 4기종 & PC/Tor 브라우저 프레임**: 최신/구형 iPhone · 갤럭시 실비율 프레임 + PC/Tor 창 프레임
- **Zero-Lag 2트랙 UI & 모바일 최적화**:
  - 옵션 선택(트랙 A) 시 DB·호스트 IPC 0회, `[변경 적용]`/`[닫기]`(트랙 B) 시 1회 일괄 저장.
  - RisuPotify 스타일 단일 컬럼 설정 창 & 4종 화면 테마(`리스포티파이` · `장미서재` · `백합정원` · `블랙앤화이트`) O(1) 즉시 전환 지원.
  - 활성 플랫폼만 동적 조립하는 경량 CSS 엔진 + PNG 스프라이트 시트 + 초경량 모드 지원.
  - 타 테마 플러그인(장미서재·백합정원 등) 및 외부 삽화 모듈(아르곤·카본 등)과의 공존 보호 계층 내장.
- **NovelAI V5 / V4.5 삽화 생성 엔진 (v0.9.7, 기본 OFF · Zero-Cost)**:
  - 기능을 끄면 API 호출·추가 CSS·IPC 비용 0.
  - 켜면 `createInlay` + `{{inlay::id}}` 0-IPC 즉시 렌더링과 3중 영구 복원(`readInlay` → `readImage` → `getLocalPluginStorage()`), 4모듈 분리 구조(문법/분위기/삽화 지시/그림 자산 폴백 보관함)로 쾌적하게 동작.
  - **V5 Danbooru 태거 & 심즈4 의상 슬롯**: 봇 카드·로어북 AI 외형 자동 추출, 4파트 외형 태그(체형·외형·악세서리·네거티브), 8종 기본 + 커스텀 심즈4 의상 슬롯, 다중 캐릭터 좌표(`use_coords`), 구도·소품 연속성, 커뮤니티 이미지-퍼스트 지침 지원.
  - **3단 삽화 이미지 스튜디오**: 카테고리·서비스별 필터, 즐겨찾기, 대형 프리뷰, Danbooru 프롬프트/네거티브 열람·복사, 새 시드/같은 시드 재생성, 다운로드·삭제를 설정창 내부 3단 갤러리에서 관리.
- **ARCHEIA 비너스 v0.5.1 호환 모드**:
  - 비너스의 가호 신성 중계 채팅 호환 코드(`packages/plugin/compat/venus/`)를 원형 보존하여 타 플랫폼과 병행 사용 가능.

---

## 베타 업데이트 내역 (v0.9.0 → v0.9.7)

> 아래 내역은 베타 테스트 계열(`v0.9.0 ~ v0.9.7`)의 주요 변경점을 이전 알파/프리뷰 이력과 분리해 정리한 요약입니다.

- **v0.9.7**:
  - 초기 설치·권한 확인 시 RisuAI V3 **6종 권한(`DB 읽기 · 화면 DOM 제어 · 채팅 스크립트 훅 · DB 쓰기 · 삽화 인레이 · 내장 보조 AI`) 일괄 요청**으로 확장 (거부 시에도 안전 폴백 유지).
  - 업그레이드 시 **미수정 로어북 항목 부팅 자동 덮어씌우기**(내용·키워드·항시활성 변경분 및 커스텀 항목은 보호).
  - 구 통합 로어북을 자동 비활성화(OFF)하고 **`창냄 레거시 모듈(사용자가 수정한적 없다면 삭제해도 됩니다)`**로 이름 자동 변경.
- **v0.9.6**:
  - PocketRisu 모바일 설정창 레이아웃·터치 대응 보강 및 세로(`tall`/`portrait`) 삽화 전체 출력(잘림 방지) 개선.
- **v0.9.5**:
  - 창냄 소유 모듈 **4모듈 완전 분리** (`문법 S 167` · `분위기 R 160` · `삽화 NAI 3` + `이미지 보관함` 폴백).
  - **V5 Danbooru 태거 & 심즈4 8종 기본 + 커스텀 의상 슬롯**, 봇 카드·로어북 AI 외형 자동 추출, 다중 캐릭터 좌표(`use_coords`), 구도·소품 연속성, 커뮤니티 이미지-퍼스트 지침 추가.
  - 설정창 내 **3단 삽화 이미지 스튜디오** (카테고리/서비스 필터 · 즐겨찾기 · 대형 프리뷰 · 프롬프트 열람/복사 · 새 시드/같은 시드 재생성) 도입.
- **v0.9.3 ~ v0.9.4**:
  - RisuAI V3 샌드박스 프록시/DOM 제약 대응(클릭 위임 좌표 히트테스트, 병렬 청크 `SafeClassArray` 언랩, `requestChatData`/`readInlay` 호환), PocketRisu 영구 DB 쓰기 동의 및 모듈 쓰기 직렬화 큐(`cnuiModuleWrite`), 모듈 캐시 바운스 반영.
- **v0.9.0 ~ v0.9.2**:
  - NovelAI V5 / V4.5 삽화 생성 엔진 베타 도입 (`createInlay` + `{{inlay::id}}` 0-IPC 렌더링, 3중 영구 복원, 기본 OFF Zero-Cost, 로어북 330항목 확장).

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

## 라이선스

본 프로젝트는 [GNU Affero General Public License v3.0 (GNU AGPL-3.0)](LICENSE)을 따릅니다.
