import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  FREQUENCY_OPTIONS,
  HAPPINESS_DOMAINS,
  HAPPINESS_SHARING_QUESTIONS,
  type FrequencyIndex
} from './data';
import {
  computeHappinessSummary,
  createInitialHappinessState,
  isDomainComplete,
  isValidHappinessState,
  setDomainFrequency,
  toggleDomainPass,
  type HappinessState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'happiness')!;

interface HappinessPageProps {
  onGoMain: () => void;
}

export const HappinessPage: React.FC<HappinessPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<HappinessState>('happiness', isValidHappinessState));
  const [state, setState] = useState<HappinessState>(
    () => initialLoad.current.data ?? createInitialHappinessState()
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('happiness', state, persistToDevice);
  }, [state, persistToDevice]);

  const currentDomain = HAPPINESS_DOMAINS[state.currentIndex];
  const currentRes = state.responses[currentDomain.id];
  const isCurrentDone = isDomainComplete(currentRes);

  const completedCount = useMemo(
    () => HAPPINESS_DOMAINS.filter((d) => isDomainComplete(state.responses[d.id])).length,
    [state.responses]
  );

  const summary = useMemo(
    () => computeHappinessSummary(state.responses),
    [state.responses]
  );

  const handleSelectFreq = (field: 'current' | 'desired', val: FrequencyIndex) => {
    setState((prev) => setDomainFrequency(prev, currentDomain.id, field, val));
  };

  const handleTogglePass = () => {
    setState((prev) => toggleDomainPass(prev, currentDomain.id));
  };

  const handleNext = () => {
    if (state.currentIndex + 1 < HAPPINESS_DOMAINS.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handlePrev = () => {
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleRestart = () => {
    const ok = window.confirm('행복 포트폴리오 응답을 초기화하고 처음부터 다시 선택할까요?');
    if (!ok) return;
    clearActivityState('happiness');
    setState(createInitialHappinessState());
  };

  return (
    <main className="page-container wide-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="05 · 행복 포트폴리오" />

      <ActivityIntroBanner
        slug="happiness"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="8개 일상 영역에서 최근 4주의 빈도와 앞으로 4주의 희망 빈도를 버튼으로 비교합니다. 하루에 여러 활동을 함께할 수 있으므로 총합 제한이나 숫자 입력 없이 편하게 고르시면 됩니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
      />

      {state.step === 'quiz' ? (
        <section className="card">
          <div className="balance-num-picker" aria-label="영역 바로 이동">
            {HAPPINESS_DOMAINS.map((d, idx) => {
              const done = isDomainComplete(state.responses[d.id]);
              const isCur = idx === state.currentIndex;
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${done ? ' done' : ''}`}
                  style={isCur ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
                  onClick={() => setState((prev) => ({ ...prev, currentIndex: idx }))}
                >
                  {d.name}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <strong style={{ color: META.accent }}>
              영역 {state.currentIndex + 1} / {HAPPINESS_DOMAINS.length}
            </strong>
            <span>응답 완료 {completedCount} / {HAPPINESS_DOMAINS.length}</span>
          </div>

          <div className="domain-focus-header">
            <h2>{currentDomain.name}</h2>
            <p>{currentDomain.activity}</p>
          </div>

          <div className="freq-block">
            <p className="freq-question">
              ① 최근 4주 동안 이 활동을 보통 일주일에 며칠 했나요?
            </p>
            <div className="freq-pills-grid" role="radiogroup" aria-label="최근 4주 빈도">
              {FREQUENCY_OPTIONS.map((opt) => {
                const selected = !currentRes?.passed && currentRes?.current === opt.index;
                return (
                  <button
                    key={opt.index}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`freq-pill-btn${selected ? ' selected' : ''}`}
                    style={selected ? { backgroundColor: '#24354C', borderColor: '#24354C', color: '#fff' } : undefined}
                    onClick={() => handleSelectFreq('current', opt.index)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="freq-block">
            <p className="freq-question">
              ② 앞으로 4주 동안 일주일에 며칠 하고 싶나요?
            </p>
            <div className="freq-pills-grid" role="radiogroup" aria-label="앞으로 4주 희망 빈도">
              {FREQUENCY_OPTIONS.map((opt) => {
                const selected = !currentRes?.passed && currentRes?.desired === opt.index;
                return (
                  <button
                    key={opt.index}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`freq-pill-btn${selected ? ' selected' : ''}`}
                    style={selected ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
                    onClick={() => handleSelectFreq('desired', opt.index)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pass-row-wrap">
            <button
              type="button"
              role="checkbox"
              aria-checked={Boolean(currentRes?.passed)}
              className={`choice-pill-btn pass-choice${currentRes?.passed ? ' selected' : ''}`}
              onClick={handleTogglePass}
            >
              <span className="choice-key-badge">−</span>
              <span className="choice-pill-text">이 영역 패스 (비교에서 제외)</span>
            </button>
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.currentIndex === 0}
              onClick={handlePrev}
            >
              이전 영역
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!isCurrentDone}
              onClick={handleNext}
            >
              {state.currentIndex + 1 === HAPPINESS_DOMAINS.length
                ? '나의 행복 포트폴리오 보기'
                : '다음 영역'}
            </button>
          </div>
        </section>
      ) : summary.allPassed ? (
        <section className="card notice-select-card">
          <h2>비교할 영역이 선택되지 않았습니다</h2>
          <p className="section-sub">
            모든 영역을 패스하셨기 때문에 비교 결과를 만들지 않았습니다. 한 개 이상의 영역에서
            현재와 희망 빈도를 선택해 보세요.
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
            ref={captureRef}
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>나의 행복 포트폴리오</h2>
              <p className="sheet-meta">
                최근 4주와 앞으로 4주의 빈도 변화 방향 ({summary.compared.length}개 영역 비교)
              </p>
            </div>

            {/* 3가지 변화 방향 그룹 요약 */}
            <div className="direction-summary-grid">
              <div className="dir-group-card more">
                <span className="dir-group-badge">더 자주 하고 싶어요 ({summary.more.length})</span>
                {summary.more.length === 0 ? (
                  <p className="muted-text">해당 영역 없음</p>
                ) : (
                  <ul>
                    {summary.more.map((r) => (
                      <li key={r.domain.id}>
                        <strong>{r.domain.name}</strong> ({r.currentLabel} → {r.desiredLabel})
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="dir-group-card same">
                <span className="dir-group-badge">지금 정도가 좋아요 ({summary.same.length})</span>
                {summary.same.length === 0 ? (
                  <p className="muted-text">해당 영역 없음</p>
                ) : (
                  <ul>
                    {summary.same.map((r) => (
                      <li key={r.domain.id}>
                        <strong>{r.domain.name}</strong> ({r.currentLabel} 유지)
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="dir-group-card less">
                <span className="dir-group-badge">횟수를 줄이고 싶어요 ({summary.less.length})</span>
                {summary.less.length === 0 ? (
                  <p className="muted-text">해당 영역 없음</p>
                ) : (
                  <ul>
                    {summary.less.map((r) => (
                      <li key={r.domain.id}>
                        <strong>{r.domain.name}</strong> ({r.currentLabel} → {r.desiredLabel})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* 시각적 빈도 비교 트랙 (5단계 이산 구간 시각화) */}
            <div className="freq-visual-list">
              <div className="freq-legend">
                <span><i className="dot-cur" /> 최근 4주 (현재)</span>
                <span><i className="dot-des" style={{ backgroundColor: META.accent }} /> 앞으로 4주 (희망)</span>
              </div>

              {summary.compared.map((row) => (
                <div key={row.domain.id} className="freq-visual-row">
                  <div className="freq-visual-top">
                    <strong>{row.domain.name}</strong>
                    <span className={`dir-pill ${row.direction}`}>{row.directionLabel}</span>
                  </div>
                  <div className="freq-track-grid" aria-label={`${row.domain.name}: 현재 ${row.currentLabel}, 희망 ${row.desiredLabel}`}>
                    {FREQUENCY_OPTIONS.map((opt) => {
                      const isCur = row.currentIndex === opt.index;
                      const isDes = row.desiredIndex === opt.index;
                      return (
                        <div key={opt.index} className="freq-track-cell">
                          <span className="freq-cell-markers">
                            {isCur && <span className="marker-dot cur" title="현재" />}
                            {isDes && (
                              <span
                                className="marker-dot des"
                                style={{ backgroundColor: META.accent }}
                                title="희망"
                              />
                            )}
                          </span>
                          <span className={`freq-cell-label${isCur || isDes ? ' bold' : ''}`}>
                            {opt.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {summary.passedDomains.length > 0 && (
              <p className="muted-text mt-16">
                비교에서 제외한 영역(패스): {summary.passedDomains.map((d) => d.name).join(', ')}
              </p>
            )}

            <p className="sheet-footer-note">
              각 구간의 간격이 다르므로 일수나 점수로 환산하지 않고 변화 방향만 비교합니다. 행복
              등급이나 영역 우열을 평가하지 않습니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-happiness-portfolio.png"
            captureRef={captureRef}
            sharingQuestions={HAPPINESS_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'quiz', currentIndex: 0 }))}
          />
        </>
      )}
    </main>
  );
};
