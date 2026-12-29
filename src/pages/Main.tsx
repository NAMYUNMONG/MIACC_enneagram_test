import React from 'react';
import { EnneagramHeroSvg } from '../components/EnneagramHeroSvg';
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
          에니어그램 성격유형검사로 나를 이해하고, 함께 이야기를 나누는 시간
        </p>

        <div className="portal-grid">
          <button
            type="button"
            className="portal-card portal-primary"
            onClick={onGoTestIntro}
          >
            <span className="portal-step">STEP 01</span>
            <strong>에니어그램 테스트 진행</strong>
            <p>
              81문항(약 8~12분)에 응답하고 나의 대표 유형, 분포, 동기, 날개, 힘의 중심을
              확인합니다.
            </p>
            {answeredCount > 0 && !isCompleted && (
              <span className="portal-status">
                진행 중 ({answeredCount} / {QUESTIONS.length}문항)
              </span>
            )}
            {isCompleted && <span className="portal-status done">검사 완료 · 결과 보유</span>}
          </button>

          <button
            type="button"
            className="portal-card portal-secondary"
            onClick={onGoSharing}
          >
            <span className="portal-step">STEP 02</span>
            <strong>나눔 페이지</strong>
            <p>
              1~9번 유형별 이번 주 실천 체크리스트와 자기성찰 질문을 보며 모임 나눔 시간을
              진행합니다.
            </p>
          </button>
        </div>

        {isCompleted && (
          <div className="portal-quick-result">
            <button type="button" className="btn btn-secondary" onClick={onGoResultDirect}>
              완료한 검사 결과 바로 보기
            </button>
          </div>
        )}
      </section>

      <footer className="home-footer">
        <p>
          이 검사는 자기이해와 모임 나눔을 위한 1차 파일럿 시범 검사이며, 응답 내용은 외부 서버에
          전송되지 않고 현재 기기 브라우저에만 저장됩니다.
        </p>
      </footer>
    </main>
  );
};
