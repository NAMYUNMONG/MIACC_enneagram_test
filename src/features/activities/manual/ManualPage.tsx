import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  MANUAL_OPTION_KEYS,
  MANUAL_QUESTIONS,
  MANUAL_SHARING_QUESTIONS,
  type ManualOptionKey
} from './data';
import {
  createInitialManualState,
  getAnsweredManualRows,
  isValidManualState,
  selectManualPass,
  toggleManualOption,
  type ManualState
} from './logic';
import { computeManualBibleMatch } from './bibleMatch';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'manual')!;
const AUTO_ADVANCE_MS = 250;

interface ManualPageProps {
  onGoMain: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
}

export const ManualPage: React.FC<ManualPageProps> = ({
  onGoMain,
  onGoNext,
  nextProgramLabel
}) => {
  const initialLoad = useRef(loadActivityState<ManualState>('manual', isValidManualState));
  const [state, setState] = useState<ManualState>(
    () => initialLoad.current.data ?? createInitialManualState()
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false);

  const autoTimerRef = useRef<number | null>(null);
  const tapLockRef = useRef<boolean>(false);

  const cancelAutoAdvance = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    tapLockRef.current = false;
    setIsAutoAdvancing(false);
  }, []);

  useEffect(() => {
    return () => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveActivityState('manual', state, true);
  }, [state]);

  const currentQ = MANUAL_QUESTIONS[state.currentIndex];
  const currentAns = state.answers[currentQ.id];
  const currentSelectedKeys: ManualOptionKey[] = Array.isArray(currentAns) ? currentAns : [];
  const isPassed = currentAns === 'PASS';
  const hasAnswerOnCurrent = currentSelectedKeys.length > 0 || isPassed;

  const answeredRows = useMemo(() => getAnsweredManualRows(state.answers), [state.answers]);
  const bibleMatch = useMemo(() => computeManualBibleMatch(state.answers), [state.answers]);

  const scheduleAutoAdvance = (fromIndex: number) => {
    cancelAutoAdvance();
    tapLockRef.current = true;
    setIsAutoAdvancing(true);
    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      tapLockRef.current = false;
      setIsAutoAdvancing(false);
      setState((prev) => {
        if (prev.step !== 'quiz' || prev.currentIndex !== fromIndex) return prev;
        if (prev.currentIndex + 1 < MANUAL_QUESTIONS.length) {
          return { ...prev, currentIndex: prev.currentIndex + 1 };
        }
        return { ...prev, step: 'preview' };
      });
    }, AUTO_ADVANCE_MS);
  };

  const handleSelectOption = (key: ManualOptionKey) => {
    if (tapLockRef.current) {
      return;
    }
    const wasSelected = currentSelectedKeys.length === 1 && currentSelectedKeys[0] === key;
    const { state: next } = toggleManualOption(state, currentQ.id, key);
    setState(next);
    if (!wasSelected) {
      scheduleAutoAdvance(state.currentIndex);
    }
  };

  const handlePass = () => {
    cancelAutoAdvance();
    setState((prev) => selectManualPass(prev, currentQ.id));
  };

  const handleNext = () => {
    cancelAutoAdvance();
    if (state.currentIndex + 1 < MANUAL_QUESTIONS.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, step: 'preview' }));
    }
  };

  const handlePrev = () => {
    cancelAutoAdvance();
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleJumpIndex = (idx: number) => {
    cancelAutoAdvance();
    setState((prev) => ({ ...prev, currentIndex: idx }));
  };

  const handleRestart = () => {
    const ok = window.confirm('사용설명서 선택 기록을 초기화하고 처음부터 다시 선택할까요?');
    if (!ok) return;
    cancelAutoAdvance();
    clearActivityState('manual');
    setState(createInitialManualState());
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="01 · 내 캐릭터 취급 설명서" />

      <ActivityIntroBanner
        slug="manual"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="8가지 일상 질문에서 나와 가장 가까운 보기 1개를 골라 한 장의 사용설명서로 만듭니다."
        storageAvailable={storageAvailable}
      />

      {state.step === 'quiz' ? (
        <section className="card">
          <div className="balance-num-picker" aria-label="문항 바로 이동">
            {MANUAL_QUESTIONS.map((q, idx) => {
              const ans = state.answers[q.id];
              const isCur = idx === state.currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${ans && ans !== 'PASS' ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                  style={
                    isCur
                      ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' }
                      : undefined
                  }
                  onClick={() => handleJumpIndex(idx)}
                >
                  {q.title}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>
              {state.currentIndex + 1} / {MANUAL_QUESTIONS.length} · {currentQ.title}
            </strong>
            <span>
              {isPassed
                ? '패스 선택됨'
                : currentSelectedKeys.length > 0
                  ? '1개 선택됨'
                  : '6개 중 1개 선택'}
            </span>
          </div>

          <h2 className="funnel-heading">{currentQ.prompt}</h2>

          <div className="choice-vertical-stack" role="radiogroup" aria-label={currentQ.prompt}>
            {MANUAL_OPTION_KEYS.map((key) => {
              const selected = currentSelectedKeys.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: META.accent, backgroundColor: META.softBg }
                      : undefined
                  }
                  onClick={() => handleSelectOption(key)}
                >
                  <span
                    className="choice-key-badge"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {key}
                  </span>
                  <span className="choice-pill-text">{currentQ.options[key]}</span>
                </button>
              );
            })}
          </div>

          <div className="manual-aux-row">
            <button
              type="button"
              className={`pill-btn${isPassed ? ' active' : ''}`}
              aria-pressed={isPassed}
              onClick={handlePass}
            >
              {isPassed ? '✓ 해당 없음 · 패스됨' : '해당 없음 · 패스'}
            </button>
            {isAutoAdvancing && (
              <button type="button" className="btn-text" onClick={cancelAutoAdvance}>
                이동 취소
              </button>
            )}
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.currentIndex === 0}
              onClick={handlePrev}
            >
              이전 문항
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!hasAnswerOnCurrent}
              onClick={handleNext}
            >
              {state.currentIndex + 1 === MANUAL_QUESTIONS.length
                ? '사용설명서 미리보기'
                : '다음 문항'}
            </button>
          </div>

          <div className="page-bottom-reset">
            <button type="button" className="btn btn-danger-ghost" onClick={handleRestart}>
              기록 초기화 (처음부터 다시)
            </button>
          </div>
        </section>
      ) : answeredRows.length === 0 ? (
        <section className="card notice-select-card">
          <h2>선택된 항목이 없습니다</h2>
          <p className="section-sub">
            모든 문항을 패스하셨기 때문에 빈 카드를 만들지 않았습니다. 원하시는 항목을 하나 이상
            선택해 다시 만들어 보시거나 프로그램 목록으로 돌아갈 수 있습니다.
          </p>
          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setState((prev) => ({ ...prev, step: 'quiz', currentIndex: 0 }))}
            >
              다시 선택하기
            </button>
            <button type="button" className="btn btn-secondary" onClick={onGoMain}>
              프로그램 목록
            </button>
          </div>
        </section>
      ) : (
        <>
          <div
            className="card export-result-sheet manual-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>내 캐릭터 취급 설명서</h2>
              <p className="sheet-meta">
                나와 편하게 지내는 방법 · 선택 항목 {answeredRows.length}개
              </p>
            </div>

            {bibleMatch && (
              <div
                className="manual-bible-match-card"
                style={{
                  borderColor: `${bibleMatch.primary.accent}55`,
                  backgroundColor: `${bibleMatch.primary.accent}0A`
                }}
              >
                <div className="manual-bible-match-top">
                  <div
                    className="manual-bible-avatar"
                    style={{ backgroundColor: bibleMatch.primary.accent }}
                    aria-hidden="true"
                  >
                    {bibleMatch.primary.name.slice(0, 1)}
                  </div>
                  <div>
                    <span
                      className="manual-bible-kicker"
                      style={{ color: bibleMatch.primary.accent }}
                    >
                      나와 가장 닮은 성경 인물
                    </span>
                    <h3 className="manual-bible-title">{bibleMatch.primary.name}</h3>
                    <span className="manual-bible-alias">{bibleMatch.primary.alias}</span>
                  </div>
                </div>

                <div className="manual-bible-keywords">
                  {bibleMatch.primary.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="manual-bible-keyword-pill"
                      style={{
                        backgroundColor: `${bibleMatch.primary.accent}18`,
                        color: bibleMatch.primary.accent
                      }}
                    >
                      #{kw}
                    </span>
                  ))}
                </div>

                <p className="manual-bible-summary">{bibleMatch.primary.summary}</p>

                <div className="manual-bible-care">
                  <strong style={{ color: bibleMatch.primary.accent }}>
                    이 캐릭터 취급 꿀팁
                  </strong>
                  {bibleMatch.primary.careTip}
                </div>

                {bibleMatch.highlights.length > 0 && (
                  <div className="manual-bible-highlights">
                    <span className="manual-bible-highlights-label">내 선택과 닮은 포인트</span>
                    <ul className="manual-bible-highlights-list">
                      {bibleMatch.highlights.map((h) => (
                        <li key={h.questionId} className="manual-bible-highlight-chip">
                          <strong>{h.questionTitle}</strong>
                          {h.choiceText}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="manual-bible-footer-meta">
                  <span>
                    찰떡 짝꿍 인물: <strong>{bibleMatch.primary.buddies.join(' · ')}</strong>
                  </span>
                  {bibleMatch.secondary && (
                    <span>
                      비슷한 결: <strong>{bibleMatch.secondary.name}</strong>
                    </span>
                  )}
                </div>
              </div>
            )}

            <dl className="manual-spec-list">
              {answeredRows.map((row) => (
                <div key={row.question.id} className="manual-spec-item">
                  <dt style={{ color: META.accent }}>{row.question.title}</dt>
                  <dd>{row.formattedLine}</dd>
                </div>
              ))}
            </dl>

            <p className="sheet-footer-note">
              서로를 편하게 이해하고 배려하기 위해 내가 직접 고른 문구 모음입니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            sharingQuestions={MANUAL_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'quiz' }))}
          />
        </>
      )}
    </main>
  );
};
