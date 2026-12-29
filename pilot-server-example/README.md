# 선택적 파일럿 데이터 수집 서버 예시

현재 GitHub Pages 배포는 **외부 응답 전송이 없는 개인용 모드**가 기본입니다.
향후 별도의 승인된 백엔드 서버와 비공개 DB를 구축하여 파일럿 응답을 수집하려는 경우에만 아래 절차를 참고하세요.

## 구성 파일
- `schema.sql`: 응답 ID 중복 방지(`PRIMARY KEY`), 동의 필수 제약, RLS(행 수준 보안)가 포함된 테이블 예시
- `handler.ts`: 서버 측 동의 여부·버전·Q001~Q081 완전성 검증 및 유형별 점수 재계산 예시

## 활성화 조건
1. 승인된 서버에 위 핸들러와 비공개 DB를 배포합니다. (DB 비밀키는 서버 전용 환경변수에만 저장)
2. 프런트엔드 빌드 환경에 아래 5개 변수를 **모두** 설정해야 동의 UI와 전송 기능이 활성화됩니다.
   - `VITE_PILOT_ENDPOINT`
   - `VITE_PILOT_OPERATOR`
   - `VITE_PILOT_PURPOSE`
   - `VITE_PILOT_RETENTION`
   - `VITE_PILOT_CONTACT`
3. 관리자 CSV 내보내기는 인증된 운영자 전용 환경에서 `SELECT * FROM pilot_responses ORDER BY created_at;` 결과를 CSV로 추출해 사용합니다.
