-- 비공개 파일럿 응답 저장용 DB 스키마 예시 (PostgreSQL / Supabase 호환)
-- 주의: 이 파일은 향후 별도 승인된 서버를 구축할 때 참고하는 예시입니다.
-- 기본 GitHub Pages 배포에서는 외부 응답 수집이 비활성화되어 있습니다.

CREATE TABLE IF NOT EXISTS pilot_responses (
  response_id UUID PRIMARY KEY,
  version VARCHAR(16) NOT NULL,
  consent BOOLEAN NOT NULL CHECK (consent = TRUE),
  answers JSONB NOT NULL,
  question_order JSONB NOT NULL,
  active_seconds INTEGER NOT NULL CHECK (active_seconds >= 0),
  type_scores JSONB NOT NULL,
  resonance_rating SMALLINT CHECK (resonance_rating BETWEEN 1 AND 5),
  retest_code VARCHAR(32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 일반 참여자 접근 차단 (인증된 운영자/서비스 롤만 조회 가능하도록 RLS 활성화)
ALTER TABLE pilot_responses ENABLE ROW LEVEL SECURITY;
