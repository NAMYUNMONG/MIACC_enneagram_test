import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import { TOTAL_VALUE_POINTS, VALUE_ITEMS, VALUES_SHARING_QUESTIONS } from './data';
import {
  createInitialValuesState,
  isValidValuesState,
  rankValuesResult,
  validateSinglePointInput,
  validateValuesAllocation,
  type ValuesState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'values')!;

interface ValuesPageProps {
  onGoMain: () => void;
}

export const ValuesPage: React.FC<ValuesPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<ValuesState>('values', isValidValuesState));
  const [state, setState] = useState<ValuesState>(
    () => initialLoad.current.data ?? createInitialValuesState()
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [onlySelected, setOnlySelected] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitWarning, setSubmitWarning] = useState('');
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('values', state);
  }, [state]);

  const validation = useMemo(
    () => validateValuesAllocation(state.allocations),
    [state.allocations]
  );

  const ranked = useMemo(() => rankValuesResult(state.allocations), [state.allocations]);

  const updatePoint = (id: string, nextVal: number) => {
    setSubmitWarning('');
    const err = validateSinglePointInput(nextVal);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[id] = err;
      else delete next[id];
      return next;
    });
    setState((prev) => ({
      ...prev,
      allocations: { ...prev.allocations, [id]: nextVal }
    }));
  };

  const adjustPoint = (id: string, delta: number) => {
    const cur = state.allocations[id] ?? 0;
    const rawNext = Math.max(0, Math.min(TOTAL_VALUE_POINTS, cur + delta));
    // 총합 초과 방지(증가 시 남은 포인트만큼만 추가)
    const allowedNext =
      delta > 0 && validation.remaining >= 0
        ? Math.min(rawNext, cur + validation.remaining)
        : rawNext;
    updatePoint(id, allowedNext);
  };

  const handleOpenResult = () => {
    if (!validation.valid) {
      setSubmitWarning(validation.errors[0] ?? '정확히 1,000포인트를 배분해 주세요.');
      return;
    }
    setSubmitWarning('');
    setState((prev) => ({ ...prev, completed: true }));
  };

  const handleRestart = () => {
    const ok = window.confirm('가치관 배분 내역을 초기화하고 처음부터 다시 할까요?');
    if (!ok) return;
    clearActivityState('values');
    setFieldErrors({});
    setSubmitWarning('');
    setOnlySelected(false);
    setState(createInitialValuesState());
  };

  const visibleItems = onlySelected
    ? VALUE_ITEMS.filter((item) => (state.allocations[item.id] ?? 0) > 0)
    : VALUE_ITEMS;

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="03 · 가치관 탐색" />

      <ActivityIntroBanner
        slug="values"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="내게 주어진 1,000포인트를 15가지 삶의 가치에 10점 단위로 자유롭게 나누어 보세요. 한 가지 가치에 전부 넣어도 괜찮고, 꼭 소중한 항목에만 집중해도 좋습니다."
        storageAvailable={storageAvailable}
      />

      {!state.completed ? (
        <>
          <div className="sticky-points-bar" role="status" aria-live="polite">
            <div className="points-bar-top">
              <span>
                배분 합계: <strong>{validation.total.toLocaleString()}</strong> / 1,000점
              </span>
              <span
                className={`remaining-pill${
                  validation.remaining === 0
                    ? ' exact'
                    : validation.remaining < 0
                    ? ' over'
                    : ''
                }`}
              >
                {validation.remaining === 0
                  ? '1,000점 배분 완료!'
                  : validation.remaining > 0
                  ? `남은 포인트 ${validation.remaining.toLocaleString()}점`
                  : `${Math.abs(validation.remaining).toLocaleString()}점 초과`}
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, (validation.total / TOTAL_VALUE_POINTS) * 100))}%`,
                  backgroundColor: validation.remaining < 0 ? '#b53d3d' : META.accent
                }}
              />
            </div>
          </div>

          <section className="card">
            <div className="values-toolbar">
              <span className="muted-text">15개 가치 · 10점 단위</span>
              <button
                type="button"
                className="btn-text"
                onClick={() => setOnlySelected((prev) => !prev)}
              >
                {onlySelected ? '전체 15개 보기' : '배분한 항목만 보기'}
              </button>
            </div>

            {visibleItems.length === 0 ? (
              <p className="muted-text">아직 포인트를 배분한 가치가 없습니다.</p>
            ) : (
              <div className="values-list">
                {visibleItems.map((item) => {
                  const val = state.allocations[item.id] ?? 0;
                  const err = fieldErrors[item.id];
                  return (
                    <div key={item.id} className={`value-row-card${val > 0 ? ' active' : ''}`}>
                      <div className="value-row-info">
                        <strong>{item.name}</strong>
                        <p>{item.description}</p>
                      </div>
                      <div className="value-row-controls">
                        <button
                          type="button"
                          className="step-btn"
                          aria-label={`${item.name} 10점 빼기`}
                          onClick={() => adjustPoint(item.id, -10)}
                          disabled={val <= 0}
                        >
                          −10
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={1000}
                          step={10}
                          aria-label={`${item.name} 포인트 입력`}
                          className={`point-input${err ? ' invalid' : ''}`}
                          value={val}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              updatePoint(item.id, 0);
                              return;
                            }
                            updatePoint(item.id, Number(raw));
                          }}
                        />
                        <button
                          type="button"
                          className="step-btn"
                          aria-label={`${item.name} 10점 더하기`}
                          onClick={() => adjustPoint(item.id, 10)}
                          disabled={validation.remaining <= 0}
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          className="step-btn accent"
                          aria-label={`${item.name} 50점 더하기`}
                          onClick={() => adjustPoint(item.id, 50)}
                          disabled={validation.remaining <= 0}
                        >
                          +50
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
            )}

            {submitWarning && (
              <div className="notice-banner notice-warn" role="alert">
                {submitWarning}
              </div>
            )}

            <div className="mt-16">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!validation.valid}
                onClick={handleOpenResult}
              >
                {validation.valid
                  ? '나의 가치관 결과 보기'
                  : `1,000점을 모두 배분해 주세요 (${validation.total.toLocaleString()}/1,000)`}
              </button>
            </div>
          </section>
        </>
      ) : (
        <>
          <div
            ref={captureRef}
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>나의 가치관 포트폴리오</h2>
              <p className="sheet-meta">
                선택한 가치 {ranked.length}개 · 총 {validation.total.toLocaleString()}포인트 배분
              </p>
            </div>

            <div className="values-result-bars">
              {ranked.map((entry) => {
                const pct = Math.round((entry.points / TOTAL_VALUE_POINTS) * 100);
                return (
                  <div key={entry.item.id} className="val-bar-item">
                    <div className="val-bar-top">
                      <span>
                        <strong style={{ color: META.accent }}>
                          {entry.isTied ? `공동 ${entry.rank}위` : `${entry.rank}위`}
                        </strong>{' '}
                        <strong>{entry.item.name}</strong>
                      </span>
                      <span className="val-bar-pts">
                        {entry.points.toLocaleString()}점 ({pct}%)
                      </span>
                    </div>
                    <p className="val-bar-desc">{entry.item.description}</p>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill"
                        style={{ width: `${pct}%`, backgroundColor: META.accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="sheet-footer-note">총점: {validation.total.toLocaleString()} / 1,000포인트</p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-values.png"
            captureRef={captureRef}
            sharingQuestions={VALUES_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, completed: false }))}
          />
        </>
      )}
    </main>
  );
};
