import React, { useEffect, useRef, useState } from 'react';
import { SubPageHeader } from '../components/SubPageHeader';
import type { AnswersMap, QuestionItem, ScoreValue } from '../lib/types';
import { validateAnswers } from '../lib/score';

const SCORE_LABELS: Record<ScoreValue, string> = {
  1: '1 · 전혀 그렇지 않다',
  2: '2 · 대체로 그렇지 않다',
  3: '3 · 보통이다',
  4: '4 · 대체로 그렇다',
  5: '5 · 매우 그렇다'
};

interface ReviewProps {
  order: string[];
  questionMap: Map<string, QuestionItem>;
  answers: AnswersMap;
  onGoMain: () => void;
  onEditQuestion: (orderIndex: number) => void;
  onGoToResult: () => void;
  onGoHome: () => void;
}

export const Review: React.FC<ReviewProps> = ({
  order,
  questionMap,
  answers,
  onGoMain,
  onEditQuestion,
  onGoToResult,
  onGoHome
}) => {
  const [showList, setShowList] = useState(false);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const total = order.length;
  const validation = validateAnswers(answers);
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = total - answeredCount;
  const progressPct = Math.round((answeredCount / total) * 100);

  const firstUnansweredOrderIdx = order.findIndex((id) => !answers[id]);

  const handleConfirmResult = () => {
    if (!validation.valid) {
      if (firstUnansweredOrderIdx >= 0) {
        onEditQuestion(firstUnansweredOrderIdx);
      }
      return;
    }
    onGoToResult();
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="완료 및 검토" />
      <section className="card review-summary-card">
        <div className="hero-badge">완료 및 검토</div>
        <h1 ref={headingRef} tabIndex={-1} className="review-title">
          {validation.valid
            ? '모든 문항에 응답하셨습니다'
            : `아직 응답하지 않은 문항이 ${unansweredCount}개 있습니다`}
        </h1>

        <div className="review-stats-grid">
          <div className="stat-box">
            <span className="stat-label">응답 완료</span>
            <strong className="stat-value">{answeredCount}문항</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">미응답</span>
            <strong className={`stat-value${unansweredCount > 0 ? ' stat-warn' : ''}`}>
              {unansweredCount}문항
            </strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">진행률</span>
            <strong className="stat-value">{progressPct}%</strong>
          </div>
        </div>

        <div className="review-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirmResult}
          >
            {validation.valid
              ? '나의 검사 결과 확인하기'
              : `미응답 문항으로 이동 (${firstUnansweredOrderIdx + 1}번)`}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={showList}
            onClick={() => setShowList((prev) => !prev)}
          >
            {showList ? '응답 목록 접기' : '답변 다시 확인하기'}
          </button>

          <button type="button" className="btn btn-ghost" onClick={onGoHome}>
            시작 화면으로
          </button>
        </div>
      </section>

      {showList && (
        <section className="card review-list-card" aria-label="출제 순서별 응답 목록">
          <h2>출제 순서별 응답 목록</h2>
          <p className="section-sub">
            문항을 선택하면 해당 문항으로 이동해 답변을 수정하고 다시 이 화면으로 돌아옵니다.
          </p>
          <ol className="review-list">
            {order.map((qid, idx) => {
              const q = questionMap.get(qid);
              if (!q) return null;
              const ans = answers[qid];
              return (
                <li key={qid} className="review-list-item">
                  <button
                    type="button"
                    className={`review-item-btn${!ans ? ' unanswered' : ''}`}
                    onClick={() => onEditQuestion(idx)}
                  >
                    <div className="review-item-top">
                      <span className="review-item-num">문항 {idx + 1}</span>
                      <span className={`review-item-ans${!ans ? ' missing' : ''}`}>
                        {ans ? SCORE_LABELS[ans] : '미응답 · 눌러서 입력'}
                      </span>
                    </div>
                    <p className="review-item-text">{q.text}</p>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
};
