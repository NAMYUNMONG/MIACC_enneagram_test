import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  MANUAL_MAX_PICKS,
  MANUAL_QUESTIONS,
  MANUAL_SHARING_QUESTIONS,
  type ManualOptionKey
} from './data';
import {
  createInitialManualState,
  getAnsweredManualRows,
  getSelectedManualRows,
  isValidManualState,
  selectManualPass,
  toggleManualOption,
  type ManualState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'manual')!;
const OPTION_KEYS: ManualOptionKey[] = ['A', 'B', 'C', 'D'];

interface ManualPageProps {
  onGoMain: () => void;
}

export const ManualPage: React.FC<ManualPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<ManualState>('manual', isValidManualState));
  const [state, setState] = useState<ManualState>(
    () => initialLoad.current.data ?? createInitialManualState()
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [limitHint, setLimitHint] = useState('');
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('manual', state, persistToDevice);
  }, [state, persistToDevice]);

  const currentQ = MANUAL_QUESTIONS[state.currentIndex];
  const currentAns = state.answers[currentQ.id];
  const currentSelectedKeys: ManualOptionKey[] = Array.isArray(currentAns) ? currentAns : [];
  const isPassed = currentAns === 'PASS';
  const hasAnswerOnCurrent = currentSelectedKeys.length > 0 || isPassed;

  const answeredRows = useMemo(() => getAnsweredManualRows(state.answers), [state.answers]);
  const selectedCardRows = useMemo(() => getSelectedManualRows(state), [state]);

  const handleToggleOption = (key: ManualOptionKey) => {
    const { state: next, limitReached } = toggleManualOption(state, currentQ.id, key);
    if (limitReached) {
      setLimitHint(
        `최대 ${MANUAL_MAX_PICKS}개까지 선택할 수 있어요. 다른 보기를 고르려면 기존 선택을 한 번 더 눌러 해제해 주세요.`
      );
      return;
    }
    setLimitHint('');
    setState(next);
  };

  const handlePass = () => {
    setLimitHint('');
    setState((prev) => selectManualPass(prev, currentQ.id));
  };

  const handleNext = () => {
    setLimitHint('');
    if (state.currentIndex + 1 < MANUAL_QUESTIONS.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, step: 'preview' }));
    }
  };

  const handlePrev = () => {
    setLimitHint('');
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleToggleCardRow = (qid: string) => {
    setState((prev) => {
      const exists = prev.selectedForCard.includes(qid);
      return {
        ...prev,
        selectedForCard: exists
          ? prev.selectedForCard.filter((id) => id !== qid)
          : [...prev.selectedForCard, qid]
      };
    });
  };

  const handleRestart = () => {
    const ok = window.confirm('사용설명서 선택 기록을 초기화하고 처음부터 다시 선택할까요?');
    if (!ok) return;
    clearActivityState('manual');
    setLimitHint('');
    setState(createInitialManualState());
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 나의 사용설명서" />

      <ActivityIntroBanner
        slug="manual"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="8가지 일상 질문에서 나와 가까운 보기를 최대 2개까지 골라 한 장의 사용설명서로 만듭니다. 키보드 입력 없이 터치만으로 진행하며, 1개만 고르거나 패스해도 넘어갈 수 있습니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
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
                  className={`num-chip${isCur ? ' current' : ''}${ans ? ' done' : ''}`}
                  style={isCur ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
                  onClick={() => {
                    setLimitHint('');
                    setState((prev) => ({ ...prev, currentIndex: idx }));
                  }}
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
                : `${currentSelectedKeys.length} / 최대 ${MANUAL_MAX_PICKS}개 선택`}
            </span>
          </div>

          <h2 className="funnel-heading">{currentQ.prompt}</h2>

          <div className="choice-vertical-stack">
            {OPTION_KEYS.map((key) => {
              const selected = currentSelectedKeys.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={selected ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                  onClick={() => handleToggleOption(key)}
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

            <button
              type="button"
              role="checkbox"
              aria-checked={isPassed}
              className={`choice-pill-btn pass-choice${isPassed ? ' selected' : ''}`}
              onClick={handlePass}
            >
              <span className="choice-key-badge">−</span>
              <span className="choice-pill-text">해당 없음 · 패스</span>
            </button>
          </div>

          {limitHint && (
            <div className="notice-banner notice-warn" role="status">
              {limitHint}
            </div>
          )}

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
          <section className="card">
            <h2>공유할 행 선택</h2>
            <p className="section-sub">
              내가 선택한 항목만 아래 사용설명서 카드와 저장 이미지에 담깁니다.
            </p>
            <div className="export-select-list">
              {answeredRows.map((row) => {
                const checked = state.selectedForCard.includes(row.question.id);
                return (
                  <label key={row.question.id} className="check-label export-check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleCardRow(row.question.id)}
                    />
                    <span>
                      <strong>{row.question.title}</strong> · {row.formattedLine}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <div
            ref={captureRef}
            className="card export-result-sheet manual-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>나의 사용설명서</h2>
              <p className="sheet-meta">나와 편하게 지내는 방법 · 선택 항목 {selectedCardRows.length}개</p>
            </div>

            {selectedCardRows.length === 0 ? (
              <p className="muted-text">위 목록에서 카드에 담을 행을 하나 이상 선택해 주세요.</p>
            ) : (
              <dl className="manual-spec-list">
                {selectedCardRows.map((row) => (
                  <div key={row.question.id} className="manual-spec-item">
                    <dt style={{ color: META.accent }}>{row.question.title}</dt>
                    <dd>{row.formattedLine}</dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="sheet-footer-note">
              서로를 편하게 이해하고 배려하기 위해 내가 직접 고른 문구 모음입니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-my-manual.png"
            captureRef={captureRef}
            sharingQuestions={MANUAL_SHARING_QUESTIONS}
            disableExport={selectedCardRows.length === 0}
            onGoMain={onGoMain}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'quiz' }))}
          />
        </>
      )}
    </main>
  );
};
