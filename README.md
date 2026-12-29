# 미아중앙감리교회 청년부 · 2026년 송년행사 웹 프로그램

4~8명의 청년부 구성원이 각자의 스마트폰이나 진행자 화면으로 로그인·서버 없이 참여할 수 있는 송구영신 나눔 + 6종 모임 프로그램 정적 웹 애플리케이션입니다.

- **배포 주소:** https://namyunmong.github.io/MIACC_enneagram_test/
- **기술 스택:** React 19, TypeScript, Vite 6, Chart.js, html-to-image, Pretendard Variable (로컬 번들), Vitest

---

## 1. 프로그램별 바로가기 경로

| 구분 | 프로그램 | 해시 경로 | 현재 상태 |
|---|---|---|---|
| 메인 | 2026년 송년행사 포털 | `#/` | 활성 |
| 대표 나눔 | 송구영신 나눔 페이지 | `#/sharing` | 활성 |
| 01 | 밸런스 게임 (12문항) | `#/balance` | 활성 |
| 02 | 에니어그램 성격유형검사 (81문항) | `#/intro` | 비활성 (`ENNEAGRAM_ENABLED = false`) |
| 03 | 가치관 탐색 (15개 가치 · 1,000점) | `#/values` | 활성 |
| 04 | 나의 사용설명서 (8문항 카드) | `#/manual` | 활성 |
| 05 | 행복 포트폴리오 (8영역 · 현재 vs 희망) | `#/happiness` | 활성 |
| 06 | 인생 질문 카드 (3단계 · 24장) | `#/cards` | 활성 |

---

## 2. 에니어그램 공개 설정

`src/lib/featureFlags.ts`의 `ENNEAGRAM_ENABLED` 값으로 제어합니다.
- `false` (현재 기본): 메인 카드가 `준비 중`으로 비활성화되고 `#/intro`, `#/test`, `#/review`, `#/result` 직접 진입이 `#/`로 차단됩니다. 나머지 5개 프로그램과 `#/sharing`은 항상 정상 동작합니다.
- `true`: 81문항 에니어그램 검사, 8개 섹션 결과 화면, 나눔 페이지의 유형별 성장 가이드가 모두 활성화됩니다.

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

## 4. 로컬 저장 범위 및 개인정보 보호

- 모든 응답과 결과는 외부 서버로 전송되지 않으며 현재 기기 브라우저에만 저장됩니다.
- **에니어그램:** `miacc_enneagram_v1_session` (신규 활동과 완전 격리)
- **신규 5개 프로그램:** `miacc_activities_v1_<slug>` (`balance`, `values`, `manual`, `happiness`, `cards`)
- **나의 사용설명서:** 자유 입력 내용은 기본적으로 **메모리 전용**이며, 사용자가 `이 기기에 저장` 체크박스에 직접 동의한 경우에만 `localStorage`에 저장됩니다.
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
