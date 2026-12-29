import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import { VALUE_ITEMS, VALUES_SHARING_QUESTIONS } from './data';
import {
  VALUE_MAP,
  canCompleteValues,
  createInitialValuesState,
  getValuesResult,
  isValidValuesState,
  selectPick1,
  togglePick3,
  togglePick5,
  type ValuesState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'values')!;

interface ValuesPageProps {
  onGoMain: () => void;
}

export const ValuesPage: React.FC<ValuesPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<ValuesState>('values', isValidValuesState));
  const [state, setState] = useState<ValuesState>(() => {
    const loaded = initialLoad.current.data;
    if (!loaded) return createInitialValuesState();
    if (loaded.step === 'result' && !canCompleteValues(loaded)) {
      return { ...loaded, step: 'pick5' };
    }
    return loaded;
  });
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [expandedDescId, setExpandedDescId] = useState<string | null>(null);
  const [limitHint, setLimitHint] = useState<string>('');
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('values', state, persistToDevice);
  }, [state, persistToDevice]);

  const result = useMemo(() => getValuesResult(state), [state]);

  const handleToggle5 = (id: string) => {
    const { state: next, limitReached } = togglePick5(state, id);
    if (limitReached) {
      setLimitHint(
        '이미 5개를 선택했습니다. 다른 가치를 고르려면 먼저 선택한 카드 중 하나를 다시 눌러 해제해 주세요.'
      );
      return;
    }
    setLimitHint('');
    setState(next);
  };

  const handleToggle3 = (id: string) => {
    const { state: next, limitReached } = togglePick3(state, id);
    if (limitReached) {
      setLimitHint(
        '이미 3개를 선택했습니다. 다른 가치를 고르려면 먼저 선택한 카드 중 하나를 다시 눌러 해제해 주세요.'
      );
      return;
    }
    setLimitHint('');
    setState(next);
  };

  const handleSelect1 = (id: string) => {
    setLimitHint('');
    setState((prev) => selectPick1(prev, id));
  };

  const handleRestart = () => {
    const ok = window.confirm('가치관 선택 기록을 초기화하고 처음부터 다시 고를까요?');
    if (!ok) return;
    clearActivityState('values');
    setLimitHint('');
    setExpandedDescId(null);
    setState(createInitialValuesState());
  };

  const stepIndex =
    state.step === 'pick5' ? 1 : state.step === 'pick3' ? 2 : state.step === 'pick1' ? 3 : 4;

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="03 · 가치관 탐색" />

      <ActivityIntroBanner
        slug="values"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="‘올해를 돌아보며 내년에 지키고 싶은 것’을 15개 중 5개 → 3개 → 1개로 천천히 좁혀 보는 활동입니다. 각 카드의 설명 버튼을 누르면 짧은 해설을 펼쳐 볼 수 있습니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
      />

      {state.step !== 'result' ? (
        <section className="card">
          <div className="funnel-steps" aria-label="진행 단계">
            <span className={`funnel-step-pill${stepIndex === 1 ? ' active' : stepIndex > 1 ? ' done' : ''}`}>
              1단계 · 5개 ({state.pick5.length}/5)
            </span>
            <span className={`funnel-step-pill${stepIndex === 2 ? ' active' : stepIndex > 2 ? ' done' : ''}`}>
              2단계 · 3개 ({state.pick3.length}/3)
            </span>
            <span className={`funnel-step-pill${stepIndex === 3 ? ' active' : ''}`}>
              3단계 · 1개 ({state.pick1 ? 1 : 0}/1)
            </span>
          </div>

          {state.step === 'pick5' && (
            <>
              <h2 className="funnel-heading">내게 소중한 가치 5개를 골라주세요.</h2>
              <p className="section-sub">
                15개 중 정확히 5개를 선택합니다. ({state.pick5.length} / 5개 선택됨)
              </p>

              <div className="value-check-grid">
                {VALUE_ITEMS.map((item) => {
                  const selected = state.pick5.includes(item.id);
                  const expanded = expandedDescId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`value-check-card${selected ? ' selected' : ''}`}
                      style={selected ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={selected}
                        className="value-check-main"
                        onClick={() => handleToggle5(item.id)}
                      >
                        <span
                          className={`check-dot${selected ? ' on' : ''}`}
                          style={selected ? { backgroundColor: META.accent, borderColor: META.accent } : undefined}
                          aria-hidden="true"
                        >
                          {selected ? '✓' : ''}
                        </span>
                        <span className="value-check-name">{item.name}</span>
                      </button>
                      <button
                        type="button"
                        className="value-desc-toggle"
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedDescId((prev) => (prev === item.id ? null : item.id))
                        }
                      >
                        {expanded ? '접기' : '설명'}
                      </button>
                      {expanded && <p className="value-check-desc">{item.description}</p>}
                    </div>
                  );
                })}
              </div>

              {limitHint && (
                <div className="notice-banner notice-warn" role="status">
                  {limitHint}
                </div>
              )}

              <div className="mt-16">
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
                    ? '다음: 3개로 좁히기'
                    : `5개를 선택해 주세요 (${state.pick5.length} / 5)`}
                </button>
              </div>
            </>
          )}

          {state.step === 'pick3' && (
            <>
              <h2 className="funnel-heading">일정이 바빠도 놓치고 싶지 않은 3개는요?</h2>
              <p className="section-sub">
                앞에서 고른 5개 중 정확히 3개를 선택합니다. ({state.pick3.length} / 3개 선택됨)
              </p>

              <div className="value-narrow-list">
                {state.pick5.map((id) => {
                  const item = VALUE_MAP.get(id)!;
                  const selected = state.pick3.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      role="checkbox"
                      aria-checked={selected}
                      className={`value-narrow-btn${selected ? ' selected' : ''}`}
                      style={selected ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                      onClick={() => handleToggle3(id)}
                    >
                      <span
                        className={`check-dot${selected ? ' on' : ''}`}
                        style={selected ? { backgroundColor: META.accent, borderColor: META.accent } : undefined}
                        aria-hidden="true"
                      >
                        {selected ? '✓' : ''}
                      </span>
                      <div className="value-narrow-text">
                        <strong>{item.name}</strong>
                        <span>{item.description}</span>
                      </div>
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
                  이전 (5개 수정)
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
                    ? '다음: 1개 고르기'
                    : `3개를 선택해 주세요 (${state.pick3.length} / 3)`}
                </button>
              </div>
            </>
          )}

          {state.step === 'pick1' && (
            <>
              <h2 className="funnel-heading">새해 첫 달에 한 가지부터 챙긴다면?</h2>
              <p className="section-sub">
                고른 3개 중 가장 먼저 챙길 가치 1개를 선택합니다. ({state.pick1 ? 1 : 0} / 1개 선택됨)
              </p>

              <div className="value-narrow-list" role="radiogroup" aria-label="가장 먼저 챙길 가치 1개">
                {state.pick3.map((id) => {
                  const item = VALUE_MAP.get(id)!;
                  const selected = state.pick1 === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`value-narrow-btn${selected ? ' selected' : ''}`}
                      style={selected ? { borderColor: META.accent, backgroundColor: META.softBg } : undefined}
                      onClick={() => handleSelect1(id)}
                    >
                      <span
                        className={`check-dot${selected ? ' on' : ''}`}
                        style={selected ? { backgroundColor: META.accent, borderColor: META.accent } : undefined}
                        aria-hidden="true"
                      >
                        {selected ? '✓' : ''}
                      </span>
                      <div className="value-narrow-text">
                        <strong>{item.name}</strong>
                        <span>{item.description}</span>
                      </div>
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
                  이전 (3개 수정)
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canCompleteValues(state)}
                  onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
                >
                  나의 가치관 카드 보기
                </button>
              </div>
            </>
          )}
        </section>
      ) : (
        result && (
          <>
            <div
              ref={captureRef}
              className="card export-result-sheet"
              style={{ borderTop: `6px solid ${META.accent}` }}
            >
              <div className="sheet-header">
                <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
                <h2>내년에 지키고 싶은 나의 가치</h2>
                <p className="sheet-meta">15개 → 5개 → 3개 → 1개로 돌아본 새해의 중심</p>
              </div>

              {/* 가장 먼저 챙길 가치 */}
              <div className="values-primary-spotlight" style={{ borderColor: META.accent, backgroundColor: META.softBg }}>
                <span className="spotlight-label" style={{ color: META.accent }}>
                  새해 첫 달, 가장 먼저 챙길 가치
                </span>
                <strong className="spotlight-title">{result.primary.name}</strong>
                <p className="spotlight-desc">{result.primary.description}</p>
              </div>

              {/* 함께 지키고 싶은 두 가지 */}
              <div className="values-companions-block">
                <span className="panel-label">함께 지키고 싶은 두 가지</span>
                <div className="two-col-grid">
                  {result.companions.map((item) => (
                    <div key={item.id} className="info-panel">
                      <strong className="companion-name">{item.name}</strong>
                      <p className="muted-text">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5개 여정 시각 요약 */}
              <div className="values-funnel-summary">
                <span className="panel-label">처음 마음에 담은 5개 중 나머지 두 가지</span>
                <div className="keyword-row">
                  {result.remainingTwoFromFive.map((item) => (
                    <span key={item.id} className="keyword-chip" style={{ backgroundColor: '#F2F4F0', color: '#556274' }}>
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>

              <p className="sheet-footer-note">
                이 결과는 지금 마음에 와닿는 가치를 정리한 기록이며, 성격이나 가치의 우열을 평가하지
                않습니다.
              </p>
            </div>

            <ActivityResultFooter
              programTitle={META.title}
              programHashPath={META.path}
              exportFilename="miacc-2026-values.png"
              captureRef={captureRef}
              sharingQuestions={VALUES_SHARING_QUESTIONS}
              onGoMain={onGoMain}
              onRestart={handleRestart}
              onEdit={() => setState((prev) => ({ ...prev, step: 'pick1' }))}
            />
          </>
        )
      )}
    </main>
  );
};
