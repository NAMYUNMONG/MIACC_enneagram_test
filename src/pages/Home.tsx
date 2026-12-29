import React, { useState } from 'react';
import { EnneagramHeroSvg } from '../components/EnneagramHeroSvg';
import { SubPageHeader } from '../components/SubPageHeader';
import type { PersistedSession } from '../lib/types';
import { QUESTIONS } from '../lib/score';

interface HomeProps {
  session: PersistedSession | null;
  storageAvailable: boolean;
  corruptedNotice: boolean;
  onGoMain: () => void;
  onGoNext?: () => void;
  onStartNew: () => void;
  onResume: () => void;
  onViewResult: () => void;
  onClearRecord: () => void;
}

export const Home: React.FC<HomeProps> = ({
  session,
  storageAvailable,
  corruptedNotice,
  onGoMain,
  onGoNext,
  onStartNew,
  onResume,
  onViewResult,
  onClearRecord
}) => {
  const [showIntro, setShowIntro] = useState(false);

  const answeredCount = session ? Object.keys(session.answers).length : 0;
  const hasRecord = Boolean(session && answeredCount > 0);
  const isCompleted = answeredCount === QUESTIONS.length;

  const handleStartClick = () => {
    if (hasRecord) {
      const ok = window.confirm(
        '새 검사를 시작하면 이 기기에 저장된 기존 응답 기록이 새 검사로 교체됩니다. 계속하시겠습니까?'
      );
      if (!ok) return;
    }
    onStartNew();
  };

  const handleClearClick = () => {
    const ok = window.confirm('이 기기에 저장된 에니어그램 검사 기록을 삭제할까요?');
    if (!ok) return;
    onClearRecord();
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="에니어그램 테스트" />
      <section className="hero-card card">
        <div className="hero-badge">1차 파일럿 V1.0 · 자기이해 참고 검사</div>
        <div className="hero-svg-wrap">
          <EnneagramHeroSvg />
        </div>
        <h1 className="hero-title">나는 어떤 사람일까?</h1>
        <p className="hero-meta">성인용 · 81문항 · 약 8~12분</p>

        <blockquote className="guide-quote">
          정답이나 오답은 없습니다. 이상적인 모습이나 다른 사람이 기대하는 모습보다 지난 몇
          년간 평소 자연스럽게 반복해 온 생각과 행동을 떠올려 주세요. 각 문항에서 자신에게
          가장 가까운 답을 하나 선택해 주세요.
        </blockquote>

        {!storageAvailable && (
          <div className="notice-banner notice-warn" role="status">
            현재 브라우저의 저장 공간이 제한되어 있어, 검사 진행 상태는 이 탭이 열려 있는
            동안만 유지됩니다(새로고침 시 이어하기 제한).
          </div>
        )}

        {corruptedNotice && (
          <div className="notice-banner notice-info" role="status">
            이전 버전이거나 손상된 저장 기록을 안전하게 정리했습니다. 새롭게 검사를 시작해
            주세요.
          </div>
        )}

        <div className="home-actions">
          {hasRecord && !isCompleted && (
            <button type="button" className="btn btn-primary" onClick={onResume}>
              이어하기 ({answeredCount} / {QUESTIONS.length}문항 완료)
            </button>
          )}

          {hasRecord && isCompleted && (
            <button type="button" className="btn btn-primary" onClick={onViewResult}>
              결과 다시 보기
            </button>
          )}

          <button
            type="button"
            className={hasRecord ? 'btn btn-secondary' : 'btn btn-primary'}
            onClick={handleStartClick}
          >
            {hasRecord ? '새로 검사 시작하기' : '검사 시작'}
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            aria-expanded={showIntro}
            onClick={() => setShowIntro((prev) => !prev)}
          >
            {showIntro ? '에니어그램 소개 닫기' : '에니어그램 소개'}
          </button>

          {onGoNext && (
            <button type="button" className="btn btn-secondary" onClick={onGoNext}>
              다음 프로그램: 03 에니어그램 나눔 · 성장 가이드 →
            </button>
          )}

          {hasRecord && (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={handleClearClick}
            >
              이 기기의 검사 기록 삭제
            </button>
          )}
        </div>
      </section>

      {showIntro && (
        <section className="card intro-detail-card" aria-label="에니어그램 소개">
          <h2>에니어그램이란?</h2>
          <p>
            에니어그램(Enneagram)은 사람의 생각·감정·행동 습관을 9가지 성격유형으로 살펴보는
            자기이해 모델입니다. 겉으로 드러나는 행동뿐 아니라 그 행동을 이끄는 내면의 핵심
            욕구와 두려움, 장·가슴·머리 세 가지 힘의 중심, 인접한 날개 성향, 그리고 성장과
            스트레스 방향을 함께 이해하는 데 초점을 둡니다.
          </p>
          <p>
            어느 유형이 더 좋거나 나쁜 것은 없으며, 모든 사람 안에는 아홉 가지 경향이 모두
            공존합니다. 이번 검사는 그중 최근 몇 년간 나에게 가장 두드러지게 나타난 경향을
            살펴보고, 일상과 관계에서 균형을 찾는 힌트를 얻기 위해 구성되었습니다.
          </p>
        </section>
      )}

      <footer className="home-footer">
        <p>
          이 검사는 자기이해를 위한 시범 검사이며, 의학적·심리학적 진단이나 채용·평가 용도가
          아닙니다.
        </p>
        <p>
          응답 내용은 외부 서버로 전송되지 않고 현재 기기 브라우저에만 저장됩니다. 다만 정적 웹
          호스팅(GitHub Pages)의 일반적인 접속 기록은 호스팅 서비스 정책을 따릅니다.
        </p>
      </footer>
    </main>
  );
};
