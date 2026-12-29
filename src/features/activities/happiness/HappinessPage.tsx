import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Legend,
  Tooltip,
  type ChartOptions
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import { HAPPINESS_DOMAINS, HAPPINESS_SHARING_QUESTIONS, HAPPINESS_TOTAL } from './data';
import {
  computeHappinessSummary,
  createInitialHappinessState,
  isValidHappinessState,
  validateAllocation100,
  validateDomainScore,
  type HappinessState
} from './logic';

ChartJS.register(CategoryScale, LinearScale, BarElement, Legend, Tooltip);

const META = ACTIVITY_CATALOG.find((c) => c.id === 'happiness')!;

interface HappinessPageProps {
  onGoMain: () => void;
}

export const HappinessPage: React.FC<HappinessPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<HappinessState>('happiness', isValidHappinessState));
  const [state, setState] = useState<HappinessState>(() => {
    const loaded = initialLoad.current.data;
    if (!loaded) return createInitialHappinessState();
    // 저장된 상태가 result여도 합계 100이 깨졌다면 current로 복귀
    if (
      loaded.step === 'result' &&
      (!validateAllocation100(loaded.current).valid || !validateAllocation100(loaded.desired).valid)
    ) {
      return { ...loaded, step: 'current' };
    }
    return loaded;
  });
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('happiness', state);
  }, [state]);

  const { current: currentAlloc, desired: desiredAlloc, step: currentStep } = state;

  const curCheck = useMemo(() => validateAllocation100(currentAlloc), [currentAlloc]);
  const desCheck = useMemo(() => validateAllocation100(desiredAlloc), [desiredAlloc]);

  const activeKey: 'current' | 'desired' = currentStep === 'desired' ? 'desired' : 'current';
  const activeMap = activeKey === 'current' ? currentAlloc : desiredAlloc;
  const activeCheck = activeKey === 'current' ? curCheck : desCheck;

  const summary = useMemo(() => {
    if (currentStep !== 'result' || !curCheck.valid || !desCheck.valid) return null;
    return computeHappinessSummary(currentAlloc, desiredAlloc);
  }, [currentStep, currentAlloc, desiredAlloc, curCheck.valid, desCheck.valid]);

  const updateValue = (id: string, nextVal: number) => {
    const err = validateDomainScore(nextVal);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[id] = err;
      else delete next[id];
      return next;
    });
    setState((prev) => ({
      ...prev,
      [activeKey]: { ...prev[activeKey], [id]: nextVal }
    }));
  };

  const adjustValue = (id: string, delta: number) => {
    const cur = activeMap[id] ?? 0;
    const rawNext = Math.max(0, Math.min(HAPPINESS_TOTAL, cur + delta));
    const allowedNext =
      delta > 0 && activeCheck.remaining >= 0
        ? Math.min(rawNext, cur + activeCheck.remaining)
        : rawNext;
    updateValue(id, allowedNext);
  };

  const handleCopyCurrentToDesired = () => {
    const hasDesired = Object.values(state.desired).some((v) => v > 0);
    if (hasDesired) {
      const ok = window.confirm(
        '이미 입력한 희망 배분 값이 있습니다. 현재 배분 값으로 덮어쓸까요?'
      );
      if (!ok) return;
    }
    setFieldErrors({});
    setState((prev) => ({
      ...prev,
      desired: { ...prev.current }
    }));
  };

  const handleRestart = () => {
    const ok = window.confirm('행복 포트폴리오 기록을 초기화하고 처음부터 다시 할까요?');
    if (!ok) return;
    clearActivityState('happiness');
    setFieldErrors({});
    setState(createInitialHappinessState());
  };

  const chartData = useMemo(() => {
    if (!summary) return null;
    return {
      labels: summary.rows.map((r) => r.domain.name),
      datasets: [
        {
          label: '최근 한 달 (현재)',
          data: summary.rows.map((r) => r.current),
          backgroundColor: '#9AA8B8',
          borderRadius: 6
        },
        {
          label: '앞으로 한 달 (희망)',
          data: summary.rows.map((r) => r.desired),
          backgroundColor: META.accent,
          borderRadius: 6
        }
      ]
    };
  }, [summary]);

  const chartOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          color: '#556274',
          font: { family: "'Pretendard Variable', Pretendard, sans-serif", size: 11 }
        },
        grid: { color: '#E6EBE5' }
      },
      y: {
        ticks: {
          color: '#212B36',
          font: { family: "'Pretendard Variable', Pretendard, sans-serif", size: 12, weight: 600 }
        },
        grid: { display: false }
      }
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#212B36',
          font: { family: "'Pretendard Variable', Pretendard, sans-serif", size: 12, weight: 600 }
        }
      }
    }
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
        description="① 최근 한 달 동안 실제로 마음과 시간을 쓴 비중(100점)과 ② 앞으로 한 달 동안 쓰고 싶은 비중(100점)을 8개 영역에 나누어 비교해 봅니다."
        storageAvailable={storageAvailable}
      />

      {state.step !== 'result' ? (
        <>
          <div className="happiness-step-pills" role="tablist" aria-label="행복 포트폴리오 입력 단계">
            <button
              type="button"
              role="tab"
              aria-selected={state.step === 'current'}
              className={`step-pill${state.step === 'current' ? ' active' : ''}`}
              style={state.step === 'current' ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
              onClick={() => {
                setFieldErrors({});
                setState((prev) => ({ ...prev, step: 'current' }));
              }}
            >
              1단계 · 최근 한 달 ({curCheck.total}/100)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={state.step === 'desired'}
              className={`step-pill${state.step === 'desired' ? ' active' : ''}`}
              style={state.step === 'desired' ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
              onClick={() => {
                setFieldErrors({});
                setState((prev) => ({ ...prev, step: 'desired' }));
              }}
            >
              2단계 · 앞으로 한 달 ({desCheck.total}/100)
            </button>
          </div>

          <div className="sticky-points-bar" role="status" aria-live="polite">
            <div className="points-bar-top">
              <span>
                {state.step === 'current'
                  ? '최근 한 달 실제 비중 합계'
                  : '앞으로 한 달 희망 비중 합계'}
                : <strong>{activeCheck.total}</strong> / 100점
              </span>
              <span
                className={`remaining-pill${
                  activeCheck.remaining === 0
                    ? ' exact'
                    : activeCheck.remaining < 0
                    ? ' over'
                    : ''
                }`}
              >
                {activeCheck.remaining === 0
                  ? '100점 완료!'
                  : activeCheck.remaining > 0
                  ? `남은 점수 ${activeCheck.remaining}점`
                  : `${Math.abs(activeCheck.remaining)}점 초과`}
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, activeCheck.total))}%`,
                  backgroundColor: activeCheck.remaining < 0 ? '#b53d3d' : META.accent
                }}
              />
            </div>
          </div>

          <section className="card">
            <div className="values-toolbar">
              <strong>
                {state.step === 'current'
                  ? '① 최근 한 달 동안 실제로 마음과 시간을 쓴 비중'
                  : '② 앞으로 한 달 동안 쓰고 싶은 비중'}
              </strong>
              {state.step === 'desired' && curCheck.valid && (
                <button
                  type="button"
                  className="btn-text"
                  onClick={handleCopyCurrentToDesired}
                >
                  현재 배분을 희망에 복사
                </button>
              )}
            </div>

            <div className="values-list">
              {HAPPINESS_DOMAINS.map((domain) => {
                const val = activeMap[domain.id] ?? 0;
                const err = fieldErrors[domain.id];
                return (
                  <div key={domain.id} className={`value-row-card${val > 0 ? ' active' : ''}`}>
                    <div className="value-row-info">
                      <strong>{domain.name}</strong>
                    </div>
                    <div className="value-row-controls">
                      <button
                        type="button"
                        className="step-btn"
                        aria-label={`${domain.name} 5점 빼기`}
                        onClick={() => adjustValue(domain.id, -5)}
                        disabled={val <= 0}
                      >
                        −5
                      </button>
                      <button
                        type="button"
                        className="step-btn"
                        aria-label={`${domain.name} 1점 빼기`}
                        onClick={() => adjustValue(domain.id, -1)}
                        disabled={val <= 0}
                      >
                        −1
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        step={1}
                        aria-label={`${domain.name} 점수 입력`}
                        className={`point-input${err ? ' invalid' : ''}`}
                        value={val}
                        onChange={(e) => {
                          if (e.target.value === '') {
                            updateValue(domain.id, 0);
                            return;
                          }
                          updateValue(domain.id, Number(e.target.value));
                        }}
                      />
                      <button
                        type="button"
                        className="step-btn"
                        aria-label={`${domain.name} 1점 더하기`}
                        onClick={() => adjustValue(domain.id, 1)}
                        disabled={activeCheck.remaining <= 0}
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        className="step-btn accent"
                        aria-label={`${domain.name} 5점 더하기`}
                        onClick={() => adjustValue(domain.id, 5)}
                        disabled={activeCheck.remaining <= 0}
                      >
                        +5
                      </button>
                    </div>
                    {err && (
                      <p className="field-error" role="alert">
                        {err}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="happiness-nav-row mt-16">
              {state.step === 'desired' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setFieldErrors({});
                    setState((prev) => ({ ...prev, step: 'current' }));
                  }}
                >
                  1단계(현재) 수정
                </button>
              )}

              {state.step === 'current' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!curCheck.valid}
                  onClick={() => {
                    setFieldErrors({});
                    setState((prev) => ({ ...prev, step: 'desired' }));
                  }}
                >
                  {curCheck.valid
                    ? '2단계(앞으로 한 달 희망)로 이동'
                    : `1단계 합계를 100점으로 맞춰 주세요 (${curCheck.total}/100)`}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!curCheck.valid || !desCheck.valid}
                  onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
                >
                  {curCheck.valid && desCheck.valid
                    ? '현재 vs 희망 결과 비교하기'
                    : `양쪽 합계가 모두 100점이어야 합니다 (현재 ${curCheck.total} / 희망 ${desCheck.total})`}
                </button>
              )}
            </div>
          </section>
        </>
      ) : (
        summary && (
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
                  최근 한 달 실제 비중(100점) vs 앞으로 한 달 희망 비중(100점)
                </p>
              </div>

              {summary.allEqual ? (
                <div className="notice-banner notice-info">
                  현재와 희망 배분에 차이가 없습니다. 지금의 일상 리듬을 잘 유지해 보세요.
                </div>
              ) : (
                <div className="notice-banner notice-info">
                  <strong>앞으로 더 늘리고 싶은 영역 ({summary.increaseCandidates.length}개):</strong>{' '}
                  {summary.increaseCandidates
                    .map((r) => `${r.domain.name} (${r.diffText})`)
                    .join(', ')}
                </div>
              )}

              {chartData && (
                <div
                  className="happiness-chart-box"
                  role="img"
                  aria-label="8개 영역별 현재와 희망 비중 비교 가로 막대 그래프"
                >
                  <Bar data={chartData} options={chartOptions} />
                </div>
              )}

              <div className="table-scroll-wrap">
                <table className="happiness-table">
                  <thead>
                    <tr>
                      <th scope="col">영역</th>
                      <th scope="col">현재</th>
                      <th scope="col">희망</th>
                      <th scope="col">차이 (희망−현재)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.rows.map((r) => (
                      <tr key={r.domain.id} className={r.diff > 0 ? 'row-increase' : ''}>
                        <td>{r.domain.name}</td>
                        <td>{r.current}점</td>
                        <td>{r.desired}점</td>
                        <td
                          className={
                            r.diff > 0
                              ? 'diff-pos'
                              : r.diff < 0
                              ? 'diff-neg'
                              : 'diff-zero'
                          }
                        >
                          {r.diffText}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th>합계</th>
                      <th>100점</th>
                      <th>100점</th>
                      <th>{summary.diffSum}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <p className="sheet-footer-note">
                이 결과는 일상의 시간·마음 배분을 돌아보는 참고 자료이며, 행복도나 신앙 수준을
                점수로 평가하지 않습니다.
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
              onEdit={() => setState((prev) => ({ ...prev, step: 'desired' }))}
            />
          </>
        )
      )}
    </main>
  );
};
