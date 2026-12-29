# 성인용 에니어그램 성격유형검사 V1.0

성인이 모바일(카카오톡·QR 링크)과 PC에서 로그인 없이 약 8~12분 동안 81문항에 응답하고, 9개 섹션으로 구성된 상세 해설 결과를 즉시 읽을 수 있는 정적 웹 애플리케이션입니다.

- **배포 주소:** https://namyunmong.github.io/MIACC_enneagram_test/
- **기술 스택:** React 19, TypeScript, Vite 6, Chart.js, html-to-image, Pretendard Variable (로컬 번들), Vitest

---

## 1. 로컬 실행 및 테스트

```bash
npm ci
npm run dev          # 로컬 개발 서버 실행
npm run lint         # ESLint 검사
npm run typecheck    # TypeScript 타입 검사
npm test -- --run    # 단위 테스트 실행 (Vitest)
npm run build        # 프로덕션 빌드 (dist/ 생성)
npm run preview      # /MIACC_enneagram_test/ 하위 경로 미리보기
```

---

## 2. 저장소 구조 및 콘텐츠 수정 위치

```text
MIACC_enneagram_test/
├── .github/workflows/pages.yml     # GitHub Actions: 검증·빌드·GitHub Pages 배포
├── index.html                      # Vite 진입점 HTML
├── vite.config.ts                  # base: '/MIACC_enneagram_test/' 및 Vitest 설정
├── pilot-server-example/           # 선택적 파일럿 수집 서버 예시(비활성 기본)
└── src/
    ├── main.tsx                    # Pretendard 폰트 및 앱 마운트
    ├── App.tsx                     # 해시 라우팅(#/, #/test, #/review, #/result) 및 상태 관리
    ├── styles/global.css           # 아이보리(#F8F9F7) 테마, Pretendard, 접근성 스타일
    ├── data/
    │   ├── questions.json          # 81문항 원본 (Q001~Q081, 수정 주의)
    │   ├── types.json              # 9개 기본 유형 해설 (01·03·06·07·09 섹션)
    │   ├── wings.json              # 18개 방향성 날개 해설 (1w9~9w1)
    │   ├── centers.json            # 3개 힘의 중심 해설 (장·가슴·머리)
    │   └── directions.json         # 9개 성장 + 9개 스트레스 방향 해설
    ├── lib/
    │   ├── score.ts                # 채점, 검증, 동점·날개·중심 계산
    │   ├── shuffle.ts              # 9유형 균등 9묶음 셔플 (연속 동일 유형 방지)
    │   ├── storage.ts              # 전용 localStorage 저장·복원·메모리 폴백
    │   └── collection.ts           # 선택적 파일럿 수집 클라이언트 (기본 비활성)
    ├── components/                 # SVG 일러스트, 방사형 차트, PNG 카드 저장
    ├── pages/                      # Home, Test, Review, Result 화면
    └── __tests__/                  # 채점·셔플·콘텐츠·저장·수집 단위 테스트
```

---

## 3. 채점 규칙 및 저장·초기화

- **채점:** `Q001`~`Q081`의 고유 ID와 유형(1~9)을 기준으로 동일 가중치(1~5점, 역채점 없음)로 합산합니다. 유형당 원점수는 `9~45점`, 평균은 `합계 ÷ 9`(소수점 둘째 자리)로 표시하며 81문항 전체 총점은 판정에 사용하지 않습니다.
- **동점 및 날개:** 공동 최고점이 나오면 번호순으로 강제 선택하지 않고 사용자가 동점 유형 중 해설을 전환해 열람할 수 있게 합니다. 날개는 기본 유형 양옆 두 번호만 비교합니다.
- **힘의 중심:** 장(`8+9+1`), 가슴(`2+3+4`), 머리(`5+6+7`)를 각 `27~135점`으로 합산합니다.
- **저장 및 초기화:** 브라우저 `localStorage`의 `miacc_enneagram_v1_session` 키에만 진행 상태를 저장합니다. 시작·결과 화면의 **기록 삭제** 버튼으로 해당 앱 기록만 안전하게 제거할 수 있으며, 저장이 차단된 브라우저에서도 메모리 모드로 검사를 완료할 수 있습니다.

---

## 4. 파일럿 데이터 수집 모드

기본 배포는 **외부 응답 전송이 없는 개인용 모드**입니다. 분석 SDK나 외부 설문 전송을 포함하지 않습니다.
별도 서버와 비공개 DB를 구축해 파일럿 수집을 활성화하려면 `pilot-server-example/README.md`를 참고해 5개 `VITE_PILOT_*` 환경변수를 모두 설정하세요.

---

## 5. 배포 및 롤백 절차

- **자동 배포:** `main` 브랜치에 푸시하거나 GitHub Actions 탭에서 `Deploy Enneagram App to GitHub Pages` 워크플로를 수동 실행하면 `lint → typecheck → test → build` 통과 후 `dist/`가 GitHub Pages에 자동 배포됩니다.
- **롤백:** 이전 커밋으로 `git revert <commit>` 후 `main`에 푸시하면 이전 버전이 자동으로 재배포됩니다.
