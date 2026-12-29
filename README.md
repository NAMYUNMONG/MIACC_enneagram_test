# 미아중앙감리교회 청년부 · 2026년 송년행사 웹 프로그램 (V3)

미아중앙감리교회 청년부 2026년 송년행사에서 참여자들이 로그인이나 별도 서버 없이 스마트폰 터치만으로 5개 프로그램에 참여하고 자연스럽게 대화를 나눌 수 있도록 구성된 정적 웹 애플리케이션입니다.

- **운영 주소:** https://namyunmong.github.io/MIACC_enneagram_test/
- **대상 저장소:** https://github.com/NAMYUNMONG/MIACC_enneagram_test

---

## 1. 5개 프로그램 구성 및 바로가기

| 순서 | 프로그램 | 해시 경로 | 핵심 구성 | 모임 시간 |
|---|---|---|---|---|
| 01 | 나의 사용설명서 | `#/manual` | 8문항 × 6보기(A~F) 단일 선택, 250ms 자동 이동 | 15분 |
| 02 | 에니어그램 | `#/intro` | 기존 81문항 5점 척도 검사, 8개 결과 섹션, PNG 저장 (`ENNEAGRAM_ENABLED`) | 25분 |
| 03 | 에니어그램 나눔 · 성장 가이드 | `#/enneagram-guide` | 1~9번 유형별 실천 리스트·자기성찰 질문·서로의 사용설명서 | 15분 |
| 04 | 취향과 생각 나누기 | `#/talk` | **4가지 대화 게임 · 총 94문항** (밸런스 30 · 질문 카드 20 · 가장 그럴 것 같은 사람 36 · 성경 인물 현대생활 8) | 10분 |
| 05 | 나의 인생 포트폴리오 | `#/portfolio` | 15가치 5→3→1 선택 + 5개 만족도 + 핵심 3개 2027년 실천 목표 | 15분 |
| 06 | 송구영신 나눔 | `#/sharing` | 2026 감사·회고, 2027 소망·청년부 활동 질문 | 15분 |

### 04. 취향과 생각 나누기 세부 모드 바로가기 및 구 링크 호환
- `#/talk` — 4가지 대화 게임 허브 및 기존 50문항(밸런스 30 + 인생 질문 20) 전체 혼합
- `#/likely` — **가장 그럴 것 같은 사람** (에니어그램 9개 유형 × 4문항 = **36문항**, 9/18/36 균등 출제, 3초 카운트다운, 지목 후 수동 유형 공개, ON/OFF 설정, 질문 전용 중립 PNG 저장)
- `#/bible` — **성경 인물 현대생활 시뮬레이션** (8개 상황 × 6지선다, 단톡방·라이브 방송 연출)
- `#/balance` → `#/talk` (밸런스 게임 프리셋), `#/cards` → `#/talk` (인생 질문 카드 프리셋)
- `#/values`, `#/happiness` → `#/portfolio` (나의 인생 포트폴리오)
- `#/`, `#/intro`, `#/test`, `#/review`, `#/result`, `#/sharing`, `#main-content` → 기존 의미 유지

---

## 2. 프로그램별 콘텐츠 수정 위치

- **프로그램 목록·순서:** `src/features/activities/catalog.ts`
- **에니어그램 활성화 토글 (`true`/`false`):** `src/lib/featureFlags.ts` (`ENNEAGRAM_ENABLED`)
- **01 나의 사용설명서 (8문항×6보기):** `src/features/activities/manual/data.ts`
- **02 에니어그램 (81문항·해설):** `src/data/questions.json`, `src/data/types.json`, `src/data/axes.json`
- **03 에니어그램 나눔 · 성장 가이드:** `src/pages/EnneagramGuide.tsx`
- **04 취향과 생각 나누기 (밸런스·질문 50문항):** `src/features/activities/talk/data.ts` (원본 재활용: `balance/data.ts`, `cards/data.ts`)
- **04-3 가장 그럴 것 같은 사람 (36문항 · MLE01~MLE36):** `src/features/activities/likely/data.ts`
- **04-4 성경 인물 현대생활 (8상황×6보기):** `src/features/activities/bible/data.ts`
- **05 나의 인생 포트폴리오 (15가치×75행동):** `src/features/activities/portfolio/data.ts`
- **06 송구영신 나눔:** `src/pages/Sharing.tsx`

---

## 3. 데이터 저장 및 개인정보 보호 방식

- 모든 응답과 결과는 외부 서버·분석 도구·URL 쿼리로 전송되지 않으며 브라우저 안에서만 동작합니다.
- **V3 신규 활동 (`talk`, `manual`, `portfolio`):**
  - 기본값은 **현재 탭 메모리 보관**입니다.
  - 사용자가 **‘이 기기에 저장’**을 켠 경우에만 `miacc_activities_v3_<slug>` 키로 `localStorage`에 저장됩니다.
  - 기존 `miacc_activities_v2_*` 기록과 에니어그램 세션(`miacc_enneagram_v1_session`)은 삭제하거나 덮어쓰지 않습니다.
  - ‘다시 하기’는 해당 활동의 기록만 초기화합니다.
- **결과 이미지 저장(PNG):** **02. 에니어그램** 결과 페이지에서만 제공하며, 로컬 번들된 `Pretendard Variable` 폰트 로딩 완료 후 PNG로 생성합니다.

---

## 4. 진행자 가이드 (4~8명 좌식 소그룹 기준)

- **에니어그램 활성 시 (90분 추천 코스):**
  0~5분 접속·안내 → 5~15분 취향과 생각 나누기(5문제) → 15~25분 에니어그램 검사 → 25~40분 검사 결과 공유 → 40~55분 나의 사용설명서 → 55~70분 나의 인생 포트폴리오 → 70~85분 송구영신 나눔 → 85~90분 축복·기도
- **에니어그램 비활성 시 (65분 추천 코스):**
  `ENNEAGRAM_ENABLED = false`로 전환하면 에니어그램 단계가 자동으로 제외되며 나머지 4개 프로그램과 송구영신 일반 나눔은 정상 운영됩니다.

---

## 5. 로컬 실행 및 검증 방법

```bash
npm ci
npm run dev        # 개발 서버 실행
npm run lint       # ESLint 검사
npm run typecheck  # TypeScript 검사
npm test -- --run  # Vitest 단위 테스트 실행
npm run build      # 프로덕션 번들 빌드 (base: /MIACC_enneagram_test/)
npm run preview    # 빌드 결과 로컬 미리보기
```

---

## 6. 배포 및 롤백 방법

- **자동 배포:** `main` 브랜치에 푸시하면 `.github/workflows/pages.yml`이 `lint → typecheck → test → build` 검증 후 GitHub Pages에 자동 배포합니다.
- **에니어그램만 빠르게 끄기:** `src/lib/featureFlags.ts`의 `ENNEAGRAM_ENABLED = false`로 변경 후 커밋·푸시하면 검사 경로와 유형별 나눔만 즉시 숨겨집니다.
- **이전 버전으로 롤백:**
  ```bash
  git log --oneline -n 10
  git revert <되돌릴_커밋_해시>
  git push origin main
  ```
  (강제 푸시 대신 `git revert`를 사용해 안전하게 이전 배포 상태로 복구합니다.)
