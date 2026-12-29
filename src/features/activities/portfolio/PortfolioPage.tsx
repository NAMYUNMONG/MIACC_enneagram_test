import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  PORTFOLIO_ACTION_KEYS,
  PORTFOLIO_SHARING_QUESTIONS,
  PORTFOLIO_VALUES,
  PORTFOLIO_VALUE_MAP,
  SATISFACTION_OPTIONS,
  type PortfolioActionKey,
  type SatisfactionLevel
} from './data';
import {
  areAllActionsAnswered,
  areAllSatisfactionsAnswered,
  canCompletePortfolio,
  createInitialPortfolioState,
  getOrderedCore3Ids,
  getPortfolioResult,
  isValidPortfolioState,
  selectPortfolioPick1,
  setPortfolioAction,
  setPortfolioSatisfaction,
  togglePortfolioPick3,
  togglePortfolioPick5,
  type PortfolioState,
  type PortfolioStep
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'portfolio')!;

const STEP_LABELS: Array<{ key: PortfolioStep; label: string }> = [
  { key: 'pick5', label: '1. 5개' },
  { key: 'pick3', label: '2. 3개' },
  { key: 'pick1', label: '3. 핵심 1개' },
  { key: 'satisfaction', label: '4. 만족도' },
  { key: 'actions', label: '5. 새해 실천' }
];

interface PortfolioPageProps {
  onGoMain: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  onGoMain,
  onGoNext,
  nextProgramLabel
}) => {
  const initialLoad = useRef(loadActivityState<PortfolioState>('portfolio', isValidPortfolioState));
  const [state, setState] = useState<PortfolioState>(
    () => initialLoad.current.data ?? createInitialPortfolioState()
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [limitHint, setLimitHint] = useState('');
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('portfolio', state, persistToDevice);
  }, [state, persistToDevice]);

  const orderedCore3Ids = useMemo(() => getOrderedCore3Ids(state), [state]);
  const result = useMemo(() => getPortfolioResult(state), [state]);

  const currentSatId = state.pick5[Math.min(state.satIndex, Math.max(0, state.pick5.length - 1))];
  const currentSatItem = currentSatId ? PORTFOLIO_VALUE_MAP.get(currentSatId) ?? null : null;
  const currentSatAns = currentSatId ? state.satisfaction[currentSatId] : undefined;

  const currentActId =
    orderedCore3Ids[Math.min(state.actIndex, Math.max(0, orderedCore3Ids.length - 1))];
  const currentActItem = currentActId ? PORTFOLIO_VALUE_MAP.get(currentActId) ?? null : null;
  const currentActAns = currentActId ? state.actions[currentActId] : undefined;

  const handleToggle5 = (id: string) => {
    const { state: next, limitReached } = togglePortfolioPick5(state, id);
    if (limitReached) {
      setLimitHint('5개까지 선택할 수 있어요. 다른 가치를 고르려면 기존 선택을 한 번 더 눌러 해제해 주세요.');
      return;
    }
    setLimitHint('');
    setState(next);
  };

  const handleToggle3 = (id: string) => {
    const { state: next, limitReached } = togglePortfolioPick3(state, id);
    if (limitReached) {
      setLimitHint('3개까지 선택할 수 있어요. 다른 가치를 고르려면 기존 선택을 한 번 더 눌러 해제해 주세요.');
      return;
    }
    setLimitHint('');
    setState(next);
  };

  const handlePick1 = (id: string) => {
    setLimitHint('');
    setState((prev) => selectPortfolioPick1(prev, id));
  };

  const handleGoSatisfaction = () => {
    setLimitHint('');
    const firstUnanswered = state.pick5.findIndex((id) => state.satisfaction[id] === undefined);
    setState((prev) => ({
      ...prev,
      step: 'satisfaction',
      satIndex: firstUnanswered >= 0 ? firstUnanswered : 0
    }));
  };

  const handleSelectSatisfaction = (val: SatisfactionLevel | 'PASS') => {
    if (!currentSatId) return;
    setState((prev) => setPortfolioSatisfaction(prev, currentSatId, val));
  };

  const handleNextSatisfaction = () => {
    if (state.satIndex + 1 < state.pick5.length) {
      setState((prev) => ({ ...prev, satIndex: prev.satIndex + 1 }));
    } else if (areAllSatisfactionsAnswered(state)) {
      const coreIds = getOrderedCore3Ids(state);
      const firstUnanswered = coreIds.findIndex((id) => state.actions[id] === undefined);
      setState((prev) => ({
        ...prev,
        step: 'actions',
        actIndex: firstUnanswered >= 0 ? firstUnanswered : 0
      }));
    }
  };

  const handleSelectAction = (val: PortfolioActionKey | 'PASS') => {
    if (!currentActId) return;
    setState((prev) => setPortfolioAction(prev, currentActId, val));
  };

  const handleNextAction = () => {
    if (state.actIndex + 1 < orderedCore3Ids.length) {
      setState((prev) => ({ ...prev, actIndex: prev.actIndex + 1 }));
    } else if (canCompletePortfolio(state)) {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handleRestart = () => {
    const ok = window.confirm('나의 인생 포트폴리오 기록을 초기화하고 처음부터 다시 시작할까요?');
    if (!ok) return;
    clearActivityState('portfolio');
    setLimitHint('');
    setState(createInitialPortfolioState());
  };

  const activeStepIdx = STEP_LABELS.findIndex((s) => s.key === state.step);

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 나의 인생 포트폴리오" />

      <ActivityIntroBanner
        slug="portfolio"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="15가지 가치 중 소중한 5개 → 3개 → 핵심 1개를 고르고, 지난 한 달의 만족도와 2027년 실천 목표를 한 장의 포트폴리오로 정리합니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
      />

      {state.step !== 'result' && (
        <div className="funnel-stepper portfolio-stepper" aria-label="진행 단계">
          {STEP_LABELS.map((s, idx) => (
            <span
              key={s.key}
              className={`step-pill${idx === activeStepIdx ? ' active' : ''}${idx < activeStepIdx ? ' done' : ''}`}
            >
              {s.label}
            </span>
          ))}
        </div>
      )}

      {/* 1단계: 15개 -> 5개 */}
      {state.step === 'pick5' && (
        <section className="card">
          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>1단계 · 소중한 가치 5개 고르기</strong>
            <span>{state.pick5.length} / 5 선택</span>
          </div>
          <h2 className="funnel-heading">지금 내 삶에서 소중한 가치 5개를 골라 주세요</h2>
          <p className="section-sub">
            15개 중 마음이 가장 먼저 가는 5개를 선택하면 다음 단계로 넘어갑니다.
          </p>

          <div className="portfolio-values-grid">
            {PORTFOLIO_VALUES.map((item) => {
              const selected = state.pick5.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  className={`portfolio-val-chip${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: META.accent, backgroundColor: META.softBg }
                      : undefined
                  }
                  onClick={() => handleToggle5(item.id)}
                >
                  <span className="portfolio-val-name">{item.name}</span>
                  <span
                    className="portfolio-val-check"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {selected ? '✓' : '+'}
                  </span>
                </button>
              );
            })}
          </div>

          {limitHint && (
            <div className="notice-banner notice-warn" role="status">
              {limitHint}
            </div>
          )}

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-primary"
              disabled={state.pick5.length !== 5}
              onClick={() => {
                setLimitHint('');
                setState((prev) => ({ ...prev, step: 'pick3' }));
              }}
            >
              {state.pick5.length === 5
                ? '다음: 3개 고르기 →'
                : `5개를 선택해 주세요 (${state.pick5.length} / 5)`}
            </button>
          </div>
        </section>
      )}

      {/* 2단계: 5개 -> 3개 */}
      {state.step === 'pick3' && (
        <section className="card">
          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>2단계 · 새해에도 지키고 싶은 3개 고르기</strong>
            <span>{state.pick3.length} / 3 선택</span>
          </div>
          <h2 className="funnel-heading">고른 5개 중 2027년에도 꼭 지키고 싶은 3개는?</h2>
          <p className="section-sub">
            여기서 고른 3개에 대해 새해 실천 행동을 정합니다. 나머지 2개의 만족도도 함께 돌아봅니다.
          </p>

          <div className="choice-vertical-stack">
            {state.pick5.map((id) => {
              const item = PORTFOLIO_VALUE_MAP.get(id);
              if (!item) return null;
              const selected = state.pick3.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: META.accent, backgroundColor: META.softBg }
                      : undefined
                  }
                  onClick={() => handleToggle3(id)}
                >
                  <span
                    className="choice-key-badge"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {selected ? '✓' : '+'}
                  </span>
                  <span className="choice-pill-text">{item.name}</span>
                </button>
              );
            })}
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
              onClick={() => {
                setLimitHint('');
                setState((prev) => ({ ...prev, step: 'pick5' }));
              }}
            >
              ← 5개 다시 고르기
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={state.pick3.length !== 3}
              onClick={() => {
                setLimitHint('');
                setState((prev) => ({ ...prev, step: 'pick1' }));
              }}
            >
              {state.pick3.length === 3
                ? '다음: 핵심 1개 고르기 →'
                : `3개를 선택해 주세요 (${state.pick3.length} / 3)`}
            </button>
          </div>
        </section>
      )}

      {/* 3단계: 3개 -> 핵심 1개 */}
      {state.step === 'pick1' && (
        <section className="card">
          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>3단계 · 가장 먼저 챙길 핵심 가치 1개</strong>
            <span>{state.pick1 ? '1 / 1 선택' : '0 / 1 선택'}</span>
          </div>
          <h2 className="funnel-heading">3개 중 새해에 가장 먼저 챙기고 싶은 1개는?</h2>
          <p className="section-sub">
            나머지 2개 사이에는 순위를 매기지 않고 ‘함께 지킬 가치’로 나란히 담아 드립니다.
          </p>

          <div className="choice-vertical-stack" role="radiogroup" aria-label="핵심 가치 1개 선택">
            {state.pick3.map((id) => {
              const item = PORTFOLIO_VALUE_MAP.get(id);
              if (!item) return null;
              const selected = state.pick1 === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: META.accent, backgroundColor: META.softBg }
                      : undefined
                  }
                  onClick={() => handlePick1(id)}
                >
                  <span
                    className="choice-key-badge"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {selected ? '★' : '○'}
                  </span>
                  <span className="choice-pill-text">{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setState((prev) => ({ ...prev, step: 'pick3' }))}
            >
              ← 3개 다시 고르기
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!state.pick1}
              onClick={handleGoSatisfaction}
            >
              다음: 5개 만족도 돌아보기 →
            </button>
          </div>
        </section>
      )}

      {/* 4단계: 처음 고른 5개 모두의 현재 만족도 */}
      {state.step === 'satisfaction' && currentSatItem && (
        <section className="card">
          <div className="balance-num-picker" aria-label="만족도 문항 바로 이동">
            {state.pick5.map((id, idx) => {
              const item = PORTFOLIO_VALUE_MAP.get(id);
              if (!item) return null;
              const ans = state.satisfaction[id];
              const isCur = idx === state.satIndex;
              return (
                <button
                  key={id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${ans && ans !== 'PASS' ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                  style={
                    isCur
                      ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' }
                      : undefined
                  }
                  onClick={() => setState((prev) => ({ ...prev, satIndex: idx }))}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>
              4단계 · 현재 만족도 ({state.satIndex + 1} / {state.pick5.length})
            </strong>
            <span>{currentSatItem.name}</span>
          </div>

          <p className="portfolio-kicker">지난 한 달을 돌아보며</p>
          <h2 className="funnel-heading">{currentSatItem.satisfactionQuestion}</h2>

          <div
            className="choice-vertical-stack"
            role="radiogroup"
            aria-label={currentSatItem.satisfactionQuestion}
          >
            {SATISFACTION_OPTIONS.map((opt) => {
              const selected = currentSatAns === opt.level;
              return (
                <button
                  key={opt.level}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: META.accent, backgroundColor: META.softBg }
                      : undefined
                  }
                  onClick={() => handleSelectSatisfaction(opt.level)}
                >
                  <span
                    className="choice-key-badge"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {opt.level}
                  </span>
                  <span className="choice-pill-text">
                    {opt.badge} {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="manual-aux-row">
            <button
              type="button"
              className={`pill-btn${currentSatAns === 'PASS' ? ' active' : ''}`}
              aria-pressed={currentSatAns === 'PASS'}
              onClick={() => handleSelectSatisfaction('PASS')}
            >
              {currentSatAns === 'PASS' ? '✓ 이 항목 건너뜀' : '이 항목 건너뛰기 (패스)'}
            </button>
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (state.satIndex > 0) {
                  setState((prev) => ({ ...prev, satIndex: prev.satIndex - 1 }));
                } else {
                  setState((prev) => ({ ...prev, step: 'pick1' }));
                }
              }}
            >
              {state.satIndex === 0 ? '← 핵심 1개 수정' : '이전 가치'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={
                currentSatAns === undefined ||
                (state.satIndex + 1 === state.pick5.length && !areAllSatisfactionsAnswered(state))
              }
              onClick={handleNextSatisfaction}
            >
              {state.satIndex + 1 === state.pick5.length
                ? '다음: 2027년 실천 고르기 →'
                : '다음 가치'}
            </button>
          </div>
        </section>
      )}

      {/* 5단계: 핵심 포함 3개 가치별 2027년 실천 목표 */}
      {state.step === 'actions' && currentActItem && (
        <section className="card">
          <div className="balance-num-picker" aria-label="2027년 실천 문항 바로 이동">
            {orderedCore3Ids.map((id, idx) => {
              const item = PORTFOLIO_VALUE_MAP.get(id);
              if (!item) return null;
              const ans = state.actions[id];
              const isCur = idx === state.actIndex;
              return (
                <button
                  key={id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${ans && ans !== 'PASS' ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                  style={
                    isCur
                      ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' }
                      : undefined
                  }
                  onClick={() => setState((prev) => ({ ...prev, actIndex: idx }))}
                >
                  {id === state.pick1 ? `★ ${item.name}` : item.name}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>
              5단계 · 2027년 실천 ({state.actIndex + 1} / {orderedCore3Ids.length})
            </strong>
            <span>
              {currentActItem.id === state.pick1
                ? `핵심 · ${currentActItem.name}`
                : currentActItem.name}
            </span>
          </div>

          <p className="portfolio-kicker">[{currentActItem.name}] 가치를 위해</p>
          <h2 className="funnel-heading">
            2027년에 이 가치를 위해 가장 먼저 해보고 싶은 일은?
          </h2>

          <div
            className="choice-vertical-stack"
            role="radiogroup"
            aria-label={`${currentActItem.name} 2027년 실천 선택`}
          >
            {PORTFOLIO_ACTION_KEYS.map((key) => {
              const selected = currentActAns === key;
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
                  onClick={() => handleSelectAction(key)}
                >
                  <span
                    className="choice-key-badge"
                    style={selected ? { backgroundColor: META.accent, color: '#fff' } : undefined}
                  >
                    {key}
                  </span>
                  <span className="choice-pill-text">{currentActItem.actions[key]}</span>
                </button>
              );
            })}
          </div>

          <div className="manual-aux-row">
            <button
              type="button"
              className={`pill-btn${currentActAns === 'PASS' ? ' active' : ''}`}
              aria-pressed={currentActAns === 'PASS'}
              onClick={() => handleSelectAction('PASS')}
            >
              {currentActAns === 'PASS' ? '✓ 이 실천 건너뜀' : '이 실천 건너뛰기 (패스)'}
            </button>
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (state.actIndex > 0) {
                  setState((prev) => ({ ...prev, actIndex: prev.actIndex - 1 }));
                } else {
                  setState((prev) => ({
                    ...prev,
                    step: 'satisfaction',
                    satIndex: Math.max(0, prev.pick5.length - 1)
                  }));
                }
              }}
            >
              {state.actIndex === 0 ? '← 만족도로' : '이전 가치'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={
                currentActAns === undefined ||
                (state.actIndex + 1 === orderedCore3Ids.length && !areAllActionsAnswered(state))
              }
              onClick={handleNextAction}
            >
              {state.actIndex + 1 === orderedCore3Ids.length
                ? '나의 인생 포트폴리오 보기'
                : '다음 가치'}
            </button>
          </div>
        </section>
      )}

      {/* 결과 화면 */}
      {state.step === 'result' && result && (
        <>
          <section className="card">
            <h2>저장 이미지 옵션</h2>
            <p className="section-sub">
              기본 저장 이미지에는 <strong>핵심 가치 3개와 2027년 실천 약속</strong>만 담깁니다.
              현재 만족도는 아래에서 직접 체크한 경우에만 이미지에 포함됩니다.
            </p>
            <label className="check-label export-check-row">
              <input
                type="checkbox"
                checked={state.includeSatisfactionInExport}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    includeSatisfactionInExport: e.target.checked
                  }))
                }
              />
              <span>
                <strong>저장 이미지에 현재 만족도 포함</strong> (기본 꺼짐)
              </span>
            </label>
          </section>

          <div
            ref={captureRef}
            className="card export-result-sheet portfolio-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>나의 인생 포트폴리오</h2>
              <p className="sheet-meta">2026년의 나를 돌아보고, 2027년의 한 걸음을 고르다</p>
            </div>

            {/* 1) 먼저 챙길 가치 1개 + 함께 지킬 가치 2개 */}
            <div className="portfolio-result-block">
              <div className="values-primary-spotlight" style={{ borderColor: META.accent }}>
                <span className="spotlight-kicker" style={{ color: META.accent }}>
                  가장 먼저 챙길 가치
                </span>
                <h3>{result.primary.name}</h3>
              </div>

              <div className="values-companions-block">
                <span className="panel-label">함께 지킬 가치 두 가지</span>
                <div className="values-companions-grid">
                  {result.companions.map((c) => (
                    <div key={c.id} className="values-companion-card">
                      <strong>{c.name}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 2) 처음 고른 5개 가치별 현재 만족도 (화면에서는 항상 표시, 이미지 저장 시 옵션 반영) */}
            <div
              className="portfolio-result-block"
              data-export-hide={state.includeSatisfactionInExport ? undefined : 'true'}
            >
              <span className="panel-label">처음 고른 5개 가치별 현재 만족도 (지난 한 달)</span>
              <ul className="portfolio-sat-list">
                {result.satisfactionRows.map((row) => {
                  const score = typeof row.answer === 'number' ? row.answer : null;
                  return (
                    <li key={row.item.id} className="portfolio-sat-row">
                      <div className="portfolio-sat-head">
                        <strong>{row.item.name}</strong>
                        <span className="portfolio-sat-label">{row.label}</span>
                      </div>
                      <div className="portfolio-sat-bar" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((lv) => (
                          <span
                            key={lv}
                            className={`sat-segment${score !== null && lv <= score ? ' filled' : ''}`}
                            style={
                              score !== null && lv <= score
                                ? { backgroundColor: META.accent }
                                : undefined
                            }
                          />
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 3) 2027년 실천 약속 (최대 3개) */}
            <div className="portfolio-result-block">
              <span className="panel-label">2027년 실천 약속</span>
              {result.chosenActionRows.length === 0 ? (
                <p className="muted-text">선택한 실천 약속이 없습니다 (모두 건너뜀).</p>
              ) : (
                <ul className="portfolio-action-list">
                  {result.actionRows.map((row) => (
                    <li
                      key={row.item.id}
                      className={`portfolio-action-item${row.actionText ? '' : ' is-passed'}`}
                    >
                      <span
                        className="portfolio-action-badge"
                        style={
                          row.isPrimary
                            ? { backgroundColor: META.accent, color: '#fff' }
                            : { backgroundColor: META.softBg, color: META.accent }
                        }
                      >
                        {row.isPrimary ? `★ ${row.item.name}` : row.item.name}
                      </span>
                      <p className="portfolio-action-text">
                        {row.actionText ?? '건너뜀'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="sheet-footer-note">
              점수나 등급이 아니라 2027년의 일상을 따뜻하게 가꾸기 위한 나만의 약속입니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-life-portfolio.png"
            captureRef={captureRef}
            sharingQuestions={PORTFOLIO_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'pick5' }))}
            editLabel="선택 수정하기"
          />
        </>
      )}
    </main>
  );
};
