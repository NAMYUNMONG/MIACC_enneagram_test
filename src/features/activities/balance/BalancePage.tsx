import React, { useEffect, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import { BALANCE_QUESTIONS, BALANCE_SHARING_QUESTIONS } from './data';
import {
  BALANCE_QUESTION_MAP,
  createInitialBalanceState,
  getBalanceSummary,
  isValidBalanceState,
  recordBalanceChoice,
  type BalanceMode,
  type BalanceState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'balance')!;

interface BalancePageProps {
  onGoMain: () => void;
}

export const BalancePage: React.FC<BalancePageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<BalanceState>('balance', isValidBalanceState));
  const [state, setState] = useState<BalanceState>(
    () => initialLoad.current.data ?? createInitialBalanceState('sync')
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('balance', state, persistToDevice);
  }, [state, persistToDevice]);

  const currentId = state.order[state.currentIndex];
  const currentQ = BALANCE_QUESTION_MAP.get(currentId)!;
  const currentChoice = state.answers[currentId];
  const summary = getBalanceSummary(state);

  const handleModeSwitch = (mode: BalanceMode) => {
    if (mode === state.mode) return;
    if (summary.totalAnswered > 0) {
      const ok = window.confirm(
        '진행 모드를 바꾸면 현재 선택 기록이 초기화되고 새 순서로 시작합니다. 계속할까요?'
      );
      if (!ok) return;
    }
    setState(createInitialBalanceState(mode));
  };

  const handleSelectChoice = (choice: 'A' | 'B' | 'PASS') => {
    setState((prev) => recordBalanceChoice(prev, currentId, choice));
  };

  const handleJumpNumber = (idx: number) => {
    setState((prev) => ({ ...prev, currentIndex: idx, completed: false }));
  };

  const handleNext = () => {
    if (state.currentIndex + 1 < state.order.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, completed: true }));
    }
  };

  const handlePrev = () => {
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleToggleExportItem = (qid: string) => {
    setState((prev) => {
      const exists = prev.selectedForExport.includes(qid);
      return {
        ...prev,
        selectedForExport: exists
          ? prev.selectedForExport.filter((id) => id !== qid)
          : [...prev.selectedForExport, qid]
      };
    });
  };

  const handleRestart = () => {
    const ok = window.confirm('밸런스 게임 기록을 초기화하고 처음부터 다시 시작할까요?');
    if (!ok) return;
    clearActivityState('balance');
    setState(createInitialBalanceState(state.mode));
  };

  const exportableItems = summary.chosenItems.filter((item) =>
    state.selectedForExport.includes(item.question.id)
  );

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="01 · 밸런스 게임" />

      <ActivityIntroBanner
        slug="balance"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="두 가지 선택지 중 하나를 고르고, 왜 그쪽을 택했는지 가볍게 이야기를 나누는 프로그램입니다. ‘다 같이 같은 질문’에서는 번호를 맞춰 동시에 이야기할 수 있습니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
      />

      {!state.completed ? (
        <>
          <section className="card">
            <div className="act-mode-row" role="group" aria-label="밸런스 게임 진행 방식">
              <button
                type="button"
                className={`act-mode-btn${state.mode === 'sync' ? ' active' : ''}`}
                style={state.mode === 'sync' ? { backgroundColor: META.accent, borderColor: META.accent } : undefined}
                onClick={() => handleModeSwitch('sync')}
              >
                다 같이 같은 질문 (01~12)
              </button>
              <button
                type="button"
                className={`act-mode-btn${state.mode === 'random' ? ' active' : ''}`}
                style={state.mode === 'random' ? { backgroundColor: META.accent, borderColor: META.accent } : undefined}
                onClick={() => handleModeSwitch('random')}
              >
                개인 랜덤 순서
              </button>
            </div>

            {state.mode === 'sync' && (
              <div className="balance-num-picker" aria-label="문항 번호 바로 이동">
                {BALANCE_QUESTIONS.map((q, idx) => {
                  const ans = state.answers[q.id];
                  const isCur = idx === state.currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={`num-chip${isCur ? ' current' : ''}${ans ? ' done' : ''}`}
                      style={isCur ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
                      onClick={() => handleJumpNumber(idx)}
                    >
                      {q.numberLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="act-progress-meta">
              <strong style={{ color: META.accent }}>
                질문 {currentQ.numberLabel} ({state.currentIndex + 1} / {state.order.length})
              </strong>
              <span>
                선택 {summary.chosenCount} · 패스 {summary.passCount}
              </span>
            </div>

            <div className="balance-vs-grid" role="radiogroup" aria-label={`밸런스 질문 ${currentQ.numberLabel}`}>
              <button
                type="button"
                role="radio"
                aria-checked={currentChoice === 'A'}
                className={`balance-choice-card${currentChoice === 'A' ? ' selected' : ''}`}
                style={currentChoice === 'A' ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                onClick={() => handleSelectChoice('A')}
              >
                <span className="balance-badge" style={{ backgroundColor: META.accent }}>A</span>
                <span className="balance-choice-text">{currentQ.optionA}</span>
              </button>

              <div className="balance-vs-divider" aria-hidden="true">VS</div>

              <button
                type="button"
                role="radio"
                aria-checked={currentChoice === 'B'}
                className={`balance-choice-card${currentChoice === 'B' ? ' selected' : ''}`}
                style={currentChoice === 'B' ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                onClick={() => handleSelectChoice('B')}
              >
                <span className="balance-badge" style={{ backgroundColor: '#24354C' }}>B</span>
                <span className="balance-choice-text">{currentQ.optionB}</span>
              </button>
            </div>

            {(currentChoice === 'A' || currentChoice === 'B') && (
              <div className="balance-reason-prompt" role="status">
                <strong>어떤 점 때문에 이쪽을 골랐나요?</strong>
                <span>옆 사람과 이유를 나눈 뒤 아래 ‘다음 질문’을 눌러 넘어가세요.</span>
              </div>
            )}

            {currentChoice === 'PASS' && (
              <div className="notice-banner notice-info" role="status">
                이 질문은 패스했습니다. 원하면 언제든 A 또는 B를 다시 선택할 수 있습니다.
              </div>
            )}

            <div className="balance-controls">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={state.currentIndex === 0}
                onClick={handlePrev}
              >
                이전
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleSelectChoice('PASS')}
              >
                패스
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleNext}
              >
                {state.currentIndex + 1 === state.order.length ? '결과 보기' : '다음 질문'}
              </button>
            </div>

            <div className="balance-mid-finish">
              <button
                type="button"
                className="btn-text"
                onClick={() => setState((prev) => ({ ...prev, completed: true }))}
              >
                지금까지 고른 내용으로 중간 마무리하기 →
              </button>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="card">
            <h2>나눌 항목 선택</h2>
            <p className="section-sub">
              이미지에 담고 싶은 질문만 선택할 수 있습니다. 선택하지 않은 항목은 저장 이미지에서
              제외됩니다.
            </p>
            {summary.chosenItems.length === 0 ? (
              <p className="muted-text">
                아직 A 또는 B를 선택한 문항이 없습니다. ‘되돌아가 수정하기’에서 질문을 골라 보세요.
              </p>
            ) : (
              <div className="export-select-list">
                {summary.chosenItems.map((item) => {
                  const checked = state.selectedForExport.includes(item.question.id);
                  return (
                    <label key={item.question.id} className="check-label export-check-row">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleExportItem(item.question.id)}
                      />
                      <span>
                        <strong>Q{item.question.numberLabel} ({item.choice})</strong> · {item.chosenText}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <div ref={captureRef} className="card export-result-sheet" style={{ borderTop: `6px solid ${META.accent}` }}>
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>나의 밸런스 게임 선택 기록</h2>
              <p className="sheet-meta">
                응답 {summary.chosenCount}개 · 패스 {summary.passCount}개 (담은 항목 {exportableItems.length}개)
              </p>
            </div>

            {exportableItems.length === 0 ? (
              <p className="muted-text">선택된 공유 항목이 없습니다.</p>
            ) : (
              <ul className="balance-result-list">
                {exportableItems.map((item) => (
                  <li key={item.question.id} className="balance-result-item">
                    <span className="balance-res-num" style={{ color: META.accent }}>
                      Q{item.question.numberLabel} · {item.choice}
                    </span>
                    <span className="balance-res-text">{item.chosenText}</span>
                  </li>
                ))}
              </ul>
            )}

            <p className="sheet-footer-note">
              각자의 취향과 이유를 나누기 위한 기록이며, 선택 횟수로 성격을 판정하지 않습니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-balance-game.png"
            captureRef={captureRef}
            sharingQuestions={BALANCE_SHARING_QUESTIONS}
            disableExport={exportableItems.length === 0}
            onGoMain={onGoMain}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, completed: false }))}
          />
        </>
      )}
    </main>
  );
};
