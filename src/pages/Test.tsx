import React, { useEffect, useRef, useState } from 'react';
import { SubPageHeader } from '../components/SubPageHeader';
import type { AnswersMap, QuestionItem, ScoreValue } from '../lib/types';

const SCORE_OPTIONS: Array<{ value: ScoreValue; label: string }> = [
  { value: 1, label: '전혀 그렇지 않다' },
  { value: 2, label: '대체로 그렇지 않다' },
  { value: 3, label: '보통이다' },
  { value: 4, label: '대체로 그렇다' },
  { value: 5, label: '매우 그렇다' }
];

interface TestProps {
  order: string[];
  questionMap: Map<string, QuestionItem>;
  currentIndex: number;
  answers: AnswersMap;
  editingFromReview: boolean;
  onGoMain: () => void;
  onAnswer: (questionId: string, value: ScoreValue) => void;
  onMoveIndex: (nextIndex: number) => void;
  onFinishToReview: () => void;
  onExitHome: () => void;
}

export const Test: React.FC<TestProps> = ({
  order,
  questionMap,
  currentIndex,
  answers,
  editingFromReview,
  onGoMain,
  onAnswer,
  onMoveIndex,
  onFinishToReview,
  onExitHome
}) => {
  const total = order.length;
  const currentId = order[currentIndex];
  const currentQuestion = questionMap.get(currentId);
  const selectedValue = answers[currentId];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / total) * 100);

  const [pendingValue, setPendingValue] = useState<ScoreValue | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);
  const questionHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const cancelPendingTransition = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    lockedRef.current = false;
    setPendingValue(null);
  };

  useEffect(() => {
    cancelPendingTransition();
    questionHeadingRef.current?.focus();
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [currentIndex]);

  const handleSelect = (value: ScoreValue) => {
    if (lockedRef.current || !currentQuestion) return;
    lockedRef.current = true;
    setPendingValue(value);
    onAnswer(currentQuestion.id, value);

    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      lockedRef.current = false;
      setPendingValue(null);

      if (editingFromReview) {
        onFinishToReview();
      } else if (currentIndex + 1 < total) {
        onMoveIndex(currentIndex + 1);
      } else {
        onFinishToReview();
      }
    }, 240);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        handleSelect(Number(e.key) as ScoreValue);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!currentQuestion) {
    return null;
  }

  const activeValue = pendingValue ?? selectedValue;

  const handlePrev = () => {
    cancelPendingTransition();
    if (editingFromReview) {
      onFinishToReview();
    } else if (currentIndex > 0) {
      onMoveIndex(currentIndex - 1);
    }
  };

  const handleExit = () => {
    cancelPendingTransition();
    onExitHome();
  };

  const handleGoMain = () => {
    cancelPendingTransition();
    onGoMain();
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={handleGoMain} title="검사 진행 중" />
      <header className="test-topbar">
        <div className="test-topbar-row">
          <span className="test-seq" aria-live="polite">
            문항 {currentIndex + 1} / {total}
          </span>
          <span className="test-answered">
            답한 문항 {answeredCount} / {total} ({progressPct}%)
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={answeredCount}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label="검사 진행률"
        >
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </header>

      <section className="card question-stage">
        <h1
          ref={questionHeadingRef}
          tabIndex={-1}
          className="question-prompt"
        >
          {currentQuestion.text}
        </h1>

        <div className="vertical-options" role="radiogroup" aria-label="응답 선택">
          {SCORE_OPTIONS.map((opt) => {
            const isSelected = activeValue === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`option-vertical-btn${isSelected ? ' selected' : ''}`}
                onClick={() => handleSelect(opt.value)}
              >
                <span className="opt-key" aria-hidden="true">
                  {opt.value}
                </span>
                <span className="opt-text">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <p className="keyboard-hint">PC에서는 숫자 키 1~5로도 바로 응답할 수 있습니다.</p>
      </section>

      <div className="test-bottom-nav">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePrev}
          disabled={!editingFromReview && currentIndex === 0}
        >
          {editingFromReview ? '검토 화면으로 돌아가기' : '이전 문항'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={handleExit}>
          잠시 나가기
        </button>
      </div>
    </main>
  );
};
