# 미아중앙감리교회 청년부 · 2026년 송년행사 웹 프로그램 (객관식 V2)

4~8명의 청년부 구성원이 각자의 스마트폰에서 **키보드 입력 없이 버튼 터치만으로** 참여할 수 있는 송구영신 나눔 + 6종 모임 프로그램 정적 웹 애플리케이션입니다.

- **배포 주소:** https://namyunmong.github.io/MIACC_enneagram_test/
- **기술 스택:** React 19, TypeScript, Vite 6, Chart.js, html-to-image, Pretendard Variable (로컬 번들), Vitest

---

## 1. 프로그램별 바로가기 경로

| 구분 | 프로그램 | 해시 경로 | 진행 방식 | 현재 상태 |
|---|---|---|---|---|
| 메인 | 2026년 송년행사 포털 | `#/` | 송년회 허브 · 진행 가이드 | 활성 |
| 대표 나눔 | 송구영신 나눔 페이지 | `#/sharing` | 송구·영신·청년부 카드 + 유형별 나눔 | 활성 |
| 01 | 밸런스 게임 | `#/balance` | 12문항 A/B 선택 · 이유 말로 나누기 | 활성 |
| 02 | 에니어그램 검사 | `#/intro` | 81문항 5점 척도 · 8개 결과 섹션 | 활성 (`ENNEAGRAM_ENABLED = true`) |
| 03 | 가치관 탐색 | `#/values` | 15개 중 5→3→1 터치 선택 | 활성 |
| 04 | 나의 사용설명서 | `#/manual` | 8문항 × 4보기 최대 2개 선택 | 활성 |
| 05 | 행복 포트폴리오 | `#/happiness` | 8영역 × 5단계 주간 빈도 비교 | 활성 |
| 06 | 인생 질문 카드 | `#/cards` | 3단계 24장 × 4보기 질문 덱 | 활성 |

---

## 2. 에니어그램 공개 설정

`src/lib/featureFlags.ts`의 `ENNEAGRAM_ENABLED` 값으로 제어합니다.
- `true` (현재): 6개 프로그램 전체와 나눔 페이지의 에니어그램 유형별 성장 가이드가 모두 활성화됩니다.
- `false`: 메인 카드가 `준비 중`으로 비활성화되고 `#/intro`, `#/test`, `#/review`, `#/result` 직접 진입이 `#/`로 차단됩니다. 나머지 5개 프로그램과 `#/sharing`은 항상 정상 동작합니다.

---

## 3. 콘텐츠 수정 위치

- **공통 카탈로그 · 진행 가이드:** `src/features/activities/catalog.ts`
- **01 밸런스 게임:** `src/features/activities/balance/data.ts`
- **02 에니어그램:** `src/data/{questions,types,wings,centers,directions}.json`
- **03 가치관 탐색:** `src/features/activities/values/data.ts`
- **04 나의 사용설명서:** `src/features/activities/manual/data.ts`
- **05 행복 포트폴리오:** `src/features/activities/happiness/data.ts`
- **06 인생 질문 카드:** `src/features/activities/cards/data.ts`
- **송구영신 나눔 카드:** `src/pages/Sharing.tsx`

---

## 4. 로컬 저장 범위 및 개인정보 보호 (V2)

- 모든 응답과 결과는 외부 서버로 전송되지 않으며 현재 기기 브라우저에서만 동작합니다.
- **에니어그램:** `miacc_enneagram_v1_session` (신규 활동과 완전 격리)
- **신규 5개 프로그램:** 기본은 **현재 탭 메모리 보관**이며, 각 화면 상단의 `이 기기에 저장` 체크를 켠 경우에만 `miacc_activities_v2_<slug>` 키로 `localStorage`에 지속 저장됩니다. (구버전 `v1` 응답과 에니어그램 세션은 건드리지 않습니다.)
- 각 활동의 ‘다시 하기’는 해당 프로그램 키만 삭제하며 `localStorage.clear()`를 사용하지 않습니다.

---

## 5. 로컬 실행, 테스트, 배포 및 롤백

```bash
npm ci
npm run dev          # 로컬 개발 서버
npm run lint         # ESLint 검사
npm run typecheck    # TypeScript 타입 검사
npm test -- --run    # Vitest 단위 테스트
npm run build        # 프로덕션 빌드 (dist/)
npm run preview      # /MIACC_enneagram_test/ 하위 경로 미리보기
```

- **자동 배포:** `main` 브랜치 푸시 시 `.github/workflows/pages.yml`이 `lint → typecheck → test → build` 통과 후 `dist/`를 GitHub Pages에 자동 배포합니다.
- **롤백:** `git revert <commit>` 후 `main`에 푸시하면 이전 버전이 자동 재배포됩니다.
