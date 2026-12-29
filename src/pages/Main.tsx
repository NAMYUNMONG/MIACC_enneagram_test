import React from 'react';
import { EnneagramHeroSvg } from '../components/EnneagramHeroSvg';
import { ENNEAGRAM_ENABLED } from '../lib/featureFlags';
import { QUESTIONS } from '../lib/score';
import type { PersistedSession } from '../lib/types';

interface MainProps {
  session: PersistedSession | null;
  onGoTestIntro: () => void;
  onGoSharing: () => void;
  onGoResultDirect: () => void;
}

export const Main: React.FC<MainProps> = ({
  session,
  onGoTestIntro,
  onGoSharing,
  onGoResultDirect
}) => {
  const answeredCount = session ? Object.keys(session.answers).length : 0;
  const isCompleted = answeredCount === QUESTIONS.length;

  return (
    <main className="page-container narrow-container" id="main-content">
      <section className="hero-card card">
        <div className="hero-badge">성인용 에니어그램 · 송년회 프로그램</div>
        <div className="hero-svg-wrap">
          <EnneagramHeroSvg />
        </div>
        <h1 className="hero-title">나는 어떤 사람일까?</h1>
        <p className="hero-meta">
          한 해를 돌아보고 새해를 맞이하며 함께 이야기를 나누는 시간
        </p>

        <div className="portal-grid">
          <button
            type="button"
            className={`portal-card portal-primary${!ENNEAGRAM_ENABLED ? ' is-disabled' : ''}`}
            disabled={!ENNEAGRAM_ENABLED}
            aria-disabled={!ENNEAGRAM_ENABLED}
            onClick={() => {
              if (!ENNEAGRAM_ENABLED) return;
              onGoTestIntro();
            }}
          >
            <span className="portal-step">STEP 01</span>
            <strong>에니어그램 테스트 진행</strong>
            <p>
              {ENNEAGRAM_ENABLED
                ? '81문항(약 8~12분)에 응답하고 나의 대표 유형, 분포, 동기, 날개, 힘의 중심을 확인합니다.'
                : '현재 에니어그램 테스트 기능은 일시적으로 비활성화되어 있습니다.'}
            </p>
            {!ENNEAGRAM_ENABLED && (
              <span className="portal-status locked">현재 비활성화</span>
            )}
            {ENNEAGRAM_ENABLED && answeredCount > 0 && !isCompleted && (
              <span className="portal-status">
                진행 중 ({answeredCount} / {QUESTIONS.length}문항)
              </span>
            )}
            {ENNEAGRAM_ENABLED && isCompleted && (
              <span className="portal-status done">검사 완료 · 결과 보유</span>
            )}
          </button>

          <button
            type="button"
            className="portal-card portal-secondary"
            onClick={onGoSharing}
          >
            <span className="portal-step">STEP 02</span>
            <strong>나눔 페이지</strong>
            <p>
              2026년을 보내고 2027년을 맞이하는 송구영신 나눔 질문 카드로 모임 시간을
              진행합니다.
            </p>
          </button>
        </div>

        {ENNEAGRAM_ENABLED && isCompleted && (
          <div className="portal-quick-result">
            <button type="button" className="btn btn-secondary" onClick={onGoResultDirect}>
              완료한 검사 결과 바로 보기
            </button>
          </div>
        )}
      </section>

      <footer className="home-footer">
        <p>
          응답 내용은 외부 서버에 전송되지 않으며, 현재 기기 브라우저에서만 동작합니다.
        </p>
      </footer>
    </main>
  );
};
