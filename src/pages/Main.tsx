import React from 'react';
import { YearEndHeroSvg } from '../components/YearEndHeroSvg';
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
    <main className="page-container narrow-container yearend-main" id="main-content">
      <section className="yearend-hero-card">
        <div className="yearend-top-ribbon">
          <span className="church-kicker">미아중앙감리교회 청년부</span>
        </div>

        <div className="yearend-emblem-wrap">
          <YearEndHeroSvg />
        </div>

        <h1 className="yearend-title">2026년 송년행사</h1>
        <p className="yearend-subtitle">
          송구영신(送舊迎新) · 감사로 한 해를 닫고, 소망으로 새해를 열며
        </p>

        <p className="yearend-invitation">
          올 한 해 각자의 자리에서 묵묵히 걸어온 우리가 한자리에 모였습니다.
          <br />
          지나온 2026년의 은혜를 차분히 돌아보고, 다가오는 2027년의 걸음을 함께 축복하는
          따뜻한 시간이 되기를 소망합니다.
        </p>

        <div className="yearend-divider" aria-hidden="true">
          <span>PROGRAM</span>
        </div>

        <div className="yearend-program-grid">
          <button
            type="button"
            className="yearend-program-card featured"
            onClick={onGoSharing}
          >
            <div className="program-card-head">
              <span className="program-tag active">OPEN</span>
              <span className="program-arrow" aria-hidden="true">
                →
              </span>
            </div>
            <strong>송구영신 나눔 페이지</strong>
            <p>
              2026년 감사 회고, 2027년 새해 소망, 그리고 우리가 함께 그려 갈 내년 청년부
              활동 이야기를 나눕니다.
            </p>
            <span className="program-cta">나눔 질문 카드 열기</span>
          </button>

          <button
            type="button"
            className={`yearend-program-card${!ENNEAGRAM_ENABLED ? ' is-disabled' : ''}`}
            disabled={!ENNEAGRAM_ENABLED}
            aria-disabled={!ENNEAGRAM_ENABLED}
            onClick={() => {
              if (!ENNEAGRAM_ENABLED) return;
              onGoTestIntro();
            }}
          >
            <div className="program-card-head">
              <span className={`program-tag${ENNEAGRAM_ENABLED ? '' : ' locked'}`}>
                {ENNEAGRAM_ENABLED ? 'TEST' : '준비 중'}
              </span>
              {ENNEAGRAM_ENABLED && (
                <span className="program-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </div>
            <strong>에니어그램 성격유형검사</strong>
            <p>
              {ENNEAGRAM_ENABLED
                ? '81문항(약 8~12분)으로 나의 성향과 내면 동기를 차분히 살펴보고 서로를 깊이 이해합니다.'
                : '현재 에니어그램 테스트 파트는 일시 비활성화되어 있습니다.'}
            </p>
            {ENNEAGRAM_ENABLED && answeredCount > 0 && !isCompleted && (
              <span className="portal-status">
                진행 중 ({answeredCount} / {QUESTIONS.length}문항)
              </span>
            )}
            {ENNEAGRAM_ENABLED && isCompleted && (
              <span className="portal-status done">검사 완료 · 결과 보유</span>
            )}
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

      <footer className="yearend-footer">
        <p className="yearend-footer-brand">미아중앙감리교회 청년부 · 2026 Year-End Gathering</p>
        <p className="yearend-footer-note">
          본 페이지는 송년행사 진행을 위한 웹 프로그램이며 별도 개인정보를 수집하지 않습니다.
        </p>
      </footer>
    </main>
  );
};
