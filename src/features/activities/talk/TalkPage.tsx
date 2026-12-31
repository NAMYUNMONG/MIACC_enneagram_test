import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG, TOTAL_TALK_HUB_QUESTIONS } from '../catalog';
import { LIKELY_QUESTIONS } from '../likely/data';
import { BIBLE_SITUATIONS } from '../bible/data';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityIcon } from '../components/ActivityIcons';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  TALK_QUESTION_MAP,
  TALK_SHARING_QUESTIONS,
  TALK_STAGES,
  TALK_STAGE_MAP,
  type TalkOptionKey
} from './data';
import {
  createInitialTalkState,
  getAvailableCountOptions,
  getFilteredPool,
  getTalkProgress,
  getTalkResultRows,
  isValidTalkState,
  normalizeCountOption,
  recordTalkAnswer,
  startTalkSession,
  toggleTalkFavorite,
  type TalkCountOption,
  type TalkModeFilter,
  type TalkOrderMode,
  type TalkStageFilter,
  type TalkState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'talk')!;

interface TalkPageProps {
  initialPresetMode?: TalkModeFilter;
  openInSetup?: boolean;
  onGoMain: () => void;
  onOpenLikely: () => void;
  onOpenBible: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
}

export const TalkPage: React.FC<TalkPageProps> = ({
  initialPresetMode,
  openInSetup = false,
  onGoMain,
  onOpenLikely,
  onOpenBible,
  onGoNext,
  nextProgramLabel
}) => {
  const initialLoad = useRef(loadActivityState<TalkState>('talk', isValidTalkState));
  const [state, setState] = useState<TalkState>(() => {
    const saved = initialLoad.current.data;
    if (saved) {
      if (openInSetup) {
        return {
          ...saved,
          step: 'setup',
          modeFilter: initialPresetMode ?? saved.modeFilter,
          stageFilter: 'ALL'
        };
      }
      if (initialPresetMode && saved.step === 'setup') {
        return { ...saved, modeFilter: initialPresetMode, stageFilter: 'ALL' };
      }
      return saved;
    }
    return createInitialTalkState(initialPresetMode ?? 'all');
  });
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  useEffect(() => {
    saveActivityState('talk', state, true);
  }, [state]);

  useEffect(() => {
    if (!initialPresetMode) return;
    setState((prev) => {
      if (prev.modeFilter === initialPresetMode && prev.step === 'setup') return prev;
      if (initialPresetMode === 'all' && prev.step !== 'setup') return prev;
      const poolSize = getFilteredPool(initialPresetMode, 'ALL').length;
      return {
        ...prev,
        step: 'setup',
        modeFilter: initialPresetMode,
        stageFilter: 'ALL',
        countOption: normalizeCountOption(prev.countOption, poolSize)
      };
    });
  }, [initialPresetMode]);

  // Setup-stage derived values
  const visibleStages = useMemo(
    () =>
      TALK_STAGES.filter(
        (s) => state.modeFilter === 'all' || s.choiceType === state.modeFilter
      ),
    [state.modeFilter]
  );

  const setupPoolSize = useMemo(
    () => getFilteredPool(state.modeFilter, state.stageFilter).length,
    [state.modeFilter, state.stageFilter]
  );

  const countOptions = useMemo(() => getAvailableCountOptions(setupPoolSize), [setupPoolSize]);

  const effectiveCount = normalizeCountOption(state.countOption, setupPoolSize);

  const currentId = state.deck[state.currentIndex];
  const currentQ = currentId ? TALK_QUESTION_MAP.get(currentId) ?? null : null;
  const currentStageMeta = currentQ ? TALK_STAGE_MAP.get(currentQ.stage) ?? null : null;
  const currentAns = currentQ ? state.answers[currentQ.id] : undefined;
  const isCurrentFav = currentQ ? state.favorites.includes(currentQ.id) : false;

  const progress = useMemo(() => getTalkProgress(state), [state]);
  const resultRows = useMemo(() => getTalkResultRows(state), [state]);
  const exportRows = useMemo(
    () => resultRows.filter((r) => state.selectedForExport.includes(r.question.id)),
    [resultRows, state.selectedForExport]
  );

  const handleSelectMode = (mode: TalkModeFilter) => {
    setState((prev) => {
      const nextStage: TalkStageFilter =
        mode === 'all'
          ? 'ALL'
          : prev.stageFilter !== 'ALL' &&
              TALK_STAGE_MAP.get(prev.stageFilter)?.choiceType !== mode
            ? 'ALL'
            : prev.stageFilter;
      const poolSize = getFilteredPool(mode, nextStage).length;
      return {
        ...prev,
        modeFilter: mode,
        stageFilter: nextStage,
        countOption: normalizeCountOption(prev.countOption, poolSize)
      };
    });
  };

  const handleSelectStage = (stage: TalkStageFilter) => {
    setState((prev) => {
      const poolSize = getFilteredPool(prev.modeFilter, stage).length;
      return {
        ...prev,
        stageFilter: stage,
        countOption: normalizeCountOption(prev.countOption, poolSize)
      };
    });
  };

  const handleSelectCount = (count: TalkCountOption) => {
    setState((prev) => ({ ...prev, countOption: count }));
  };

  const handleSelectOrder = (orderMode: TalkOrderMode) => {
    setState((prev) => ({ ...prev, orderMode }));
  };

  const handleStart = () => {
    setState((prev) =>
      startTalkSession(
        prev,
        prev.modeFilter,
        prev.stageFilter,
        prev.countOption,
        prev.orderMode
      )
    );
  };

  const handlePickOption = (optKey: TalkOptionKey) => {
    if (!currentQ) return;
    setState((prev) => recordTalkAnswer(prev, currentQ.id, optKey));
  };

  const handlePass = () => {
    if (!currentQ) return;
    setState((prev) => recordTalkAnswer(prev, currentQ.id, 'PASS'));
  };

  const handleNext = () => {
    if (state.currentIndex + 1 < state.deck.length) {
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

  const handleToggleFav = () => {
    if (!currentQ) return;
    setState((prev) => toggleTalkFavorite(prev, currentQ.id));
  };

  const handleToggleExportRow = (qid: string) => {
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
    const ok = window.confirm('취향과 생각 나누기 진행 기록을 초기화하고 처음부터 시작할까요?');
    if (!ok) return;
    clearActivityState('talk');
    setShowFavoritesOnly(false);
    setState(createInitialTalkState('all'));
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 텐션 업! 4종 미니게임" />

      {state.step !== 'setup' && (
        <div className="sub-back-bar">
          <button
            type="button"
            className="btn-text"
            onClick={() => setState((prev) => ({ ...prev, step: 'setup' }))}
          >
            ← 4종 미니게임 선택으로 돌아가기
          </button>
        </div>
      )}

      <ActivityIntroBanner
        slug="talk"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="4가지 미니게임으로 각자의 취향과 생각을 가볍게 나누어요."
        storageAvailable={storageAvailable}
      />

      {state.step === 'setup' && (
        <section className="card talk-setup-card">
          {/* 바로 이동하는 레크리에이션 2종 */}
          <div className="setup-group">
            <div className="talk-hub-title-row">
              <h2 className="setup-label">바로 시작하는 레크리에이션</h2>
              <span className="talk-total-pill">총 {TOTAL_TALK_HUB_QUESTIONS}문항 · 4가지 게임</span>
            </div>
            <div className="talk-four-games-grid">
              <button
                type="button"
                className="talk-game-card is-standalone"
                onClick={onOpenLikely}
              >
                <div className="talk-game-card-top">
                  <ActivityIcon slug="likely" color="#E07A38" size={38} />
                  <span
                    className="talk-game-badge"
                    style={{ color: '#E07A38', backgroundColor: '#FEF3EA' }}
                  >
                    유형 공개 · {LIKELY_QUESTIONS.length}문항
                  </span>
                </div>
                <strong>3초 지목! 찐 주인공 찾기 →</strong>
                <span>지목 후 관련 에니어그램 성향을 공개해요</span>
              </button>

              <button
                type="button"
                className="talk-game-card is-standalone"
                onClick={onOpenBible}
              >
                <div className="talk-game-card-top">
                  <ActivityIcon slug="bible" color="#496FAE" size={38} />
                  <span
                    className="talk-game-badge"
                    style={{ color: '#496FAE', backgroundColor: '#EEF3FA' }}
                  >
                    6지선다 상황극 · {BIBLE_SITUATIONS.length}문항
                  </span>
                </div>
                <strong>성경 패러디! 오늘의 캐스팅 →</strong>
                <span>단톡방·라이브 방송 속 내 역할을 골라요</span>
              </button>
            </div>
          </div>

          {/* 선택형 대화 게임 (밸런스 · 인생 질문 · 전체 혼합) */}
          <div className="setup-group">
            <h2 className="setup-label">1. 선택형 미니게임 고르기 (50문항)</h2>
            <div className="talk-four-games-grid">
              <button
                type="button"
                aria-pressed={state.modeFilter === 'balance'}
                className={`talk-game-card${state.modeFilter === 'balance' ? ' active' : ''}`}
                style={
                  state.modeFilter === 'balance'
                    ? { borderColor: '#D97742', backgroundColor: '#FDF3EC' }
                    : undefined
                }
                onClick={() => handleSelectMode('balance')}
              >
                <div className="talk-game-card-top">
                  <ActivityIcon slug="balance" color="#D97742" size={38} />
                  <span
                    className="talk-game-badge"
                    style={{ color: '#D97742', backgroundColor: '#FDF3EC' }}
                  >
                    {state.modeFilter === 'balance' ? '✓ 선택됨 · ' : ''}2지선다 · 30문항
                  </span>
                </div>
                <strong>너라면 뭐 고를래?</strong>
                <span>둘 중 하나를 고르고 이유를 나눠요</span>
              </button>

              <button
                type="button"
                aria-pressed={state.modeFilter === 'cards'}
                className={`talk-game-card${state.modeFilter === 'cards' ? ' active' : ''}`}
                style={
                  state.modeFilter === 'cards'
                    ? { borderColor: '#2F7D6D', backgroundColor: '#EDF7F4' }
                    : undefined
                }
                onClick={() => handleSelectMode('cards')}
              >
                <div className="talk-game-card-top">
                  <ActivityIcon slug="cards" color="#2F7D6D" size={38} />
                  <span
                    className="talk-game-badge"
                    style={{ color: '#2F7D6D', backgroundColor: '#EDF7F4' }}
                  >
                    {state.modeFilter === 'cards' ? '✓ 선택됨 · ' : ''}4지선다 · 20문항
                  </span>
                </div>
                <strong>찐친 등극 질문 카드</strong>
                <span>나를 돌아보고 깊이 있는 대화를 나눠요</span>
              </button>
            </div>

            <div className="talk-mixed-option-row">
              <button
                type="button"
                aria-pressed={state.modeFilter === 'all'}
                className={`pill-btn${state.modeFilter === 'all' ? ' active' : ''}`}
                onClick={() => handleSelectMode('all')}
              >
                {state.modeFilter === 'all' ? '✓ 선택됨 · ' : ''}전체 혼합 (밸런스 30 + 인생 질문 20 고르게 섞기)
              </button>
            </div>
          </div>

          {/* 밸런스 게임 / 인생 질문 카드 선택 시에만 주제 단계 필터 표시 */}
          {state.modeFilter !== 'all' && (
            <div className="setup-group">
              <h2 className="setup-label">2. 주제 단계 필터</h2>
              <div className="filter-pill-row" role="radiogroup" aria-label="주제 단계 필터">
                <button
                  type="button"
                  role="radio"
                  aria-checked={state.stageFilter === 'ALL'}
                  className={`pill-btn${state.stageFilter === 'ALL' ? ' active' : ''}`}
                  onClick={() => handleSelectStage('ALL')}
                >
                  전체 ({getFilteredPool(state.modeFilter, 'ALL').length})
                </button>
                {visibleStages.map((s) => {
                  const active = state.stageFilter === s.stage;
                  return (
                    <button
                      key={s.stage}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`pill-btn${active ? ' active' : ''}`}
                      style={
                        active
                          ? { backgroundColor: s.color, borderColor: s.color, color: '#fff' }
                          : undefined
                      }
                      onClick={() => handleSelectStage(s.stage)}
                    >
                      {s.stage}단계 {s.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="setup-group">
            <h2 className="setup-label">
              {state.modeFilter === 'all' ? '2. 진행 시간 · 순서 선택' : '3. 진행 시간 · 순서 선택'}
            </h2>
            <div className="filter-pill-row" role="radiogroup" aria-label="진행 시간 프로그램 선택">
              {countOptions.map((c) => {
                const active = effectiveCount === c;
                const label =
                  c === 5
                    ? '5분 프로그램 (5문항)'
                    : c === 10
                      ? '10분 프로그램 (10문항)'
                      : c === 20
                        ? '20분 프로그램 (20문항)'
                        : `전체 진행 (${setupPoolSize}문항)`;
                return (
                  <button
                    key={String(c)}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`pill-btn${active ? ' active' : ''}`}
                    onClick={() => handleSelectCount(c)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="filter-pill-row mt-12" role="radiogroup" aria-label="진행 순서 선택">
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'sync'}
                className={`pill-btn${state.orderMode === 'sync' ? ' active' : ''}`}
                onClick={() => handleSelectOrder('sync')}
              >
                다 같이 같은 순서 (번호 이동)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'random'}
                className={`pill-btn${state.orderMode === 'random' ? ' active' : ''}`}
                onClick={() => handleSelectOrder('random')}
              >
                랜덤 섞기 (중복 없음)
              </button>
            </div>
          </div>

          <div className="funnel-nav-row mt-16">
            <button type="button" className="btn btn-primary" onClick={handleStart}>
              {state.modeFilter === 'all'
                ? '전체 혼합'
                : state.modeFilter === 'balance'
                  ? '너라면 뭐 고를래?'
                  : '찐친 등극 질문 카드'}{' '}
              ·{' '}
              {effectiveCount === 'ALL'
                ? `전체 ${setupPoolSize}문항 시작하기`
                : `${effectiveCount}분 프로그램 시작하기`}
            </button>
            {progress.chosenCount > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
              >
                이전 결과 보기 ({progress.chosenCount}개)
              </button>
            )}
          </div>
        </section>
      )}

      {state.step === 'play' && currentQ && currentStageMeta && (
        <section className="card talk-play-card">
          <div className="act-progress-meta">
            <span
              className="talk-stage-badge"
              style={{
                backgroundColor: `${currentStageMeta.color}18`,
                color: currentStageMeta.color
              }}
            >
              {currentQ.id} · {currentStageMeta.stage}단계 {currentStageMeta.name} (
              {currentStageMeta.choiceLabel})
            </span>
            <span className="talk-progress-count">
              {state.currentIndex + 1} / {state.deck.length} · 진행 {progress.progressedCount}
            </span>
          </div>

          {state.orderMode === 'sync' && (
            <div className="balance-num-picker" aria-label="문항 번호 바로 이동">
              {state.deck.map((id, idx) => {
                const ans = state.answers[id];
                const isCur = idx === state.currentIndex;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`num-chip${isCur ? ' current' : ''}${ans && ans !== 'PASS' ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                    style={
                      isCur
                        ? {
                            backgroundColor: currentStageMeta.color,
                            borderColor: currentStageMeta.color,
                            color: '#fff'
                          }
                        : undefined
                    }
                    onClick={() => setState((prev) => ({ ...prev, currentIndex: idx }))}
                  >
                    {id}
                  </button>
                );
              })}
            </div>
          )}

          <div className="talk-question-box">
            <h2 className="funnel-heading">{currentQ.prompt}</h2>
            {currentStageMeta.hint && (
              <p className="talk-stage-hint">{currentStageMeta.hint}</p>
            )}
          </div>

          <div
            className={
              currentQ.choiceType === 'balance' ? 'balance-ab-grid' : 'choice-vertical-stack'
            }
            role="radiogroup"
            aria-label={`${currentQ.id} 선택지`}
          >
            {currentQ.options.map((opt) => {
              const selected = currentAns === opt.key;
              if (currentQ.choiceType === 'balance') {
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`balance-choice-btn${selected ? ' selected' : ''}`}
                    style={
                      selected
                        ? {
                            borderColor: currentStageMeta.color,
                            backgroundColor: `${currentStageMeta.color}14`
                          }
                        : undefined
                    }
                    onClick={() => handlePickOption(opt.key)}
                  >
                    <span
                      className="choice-key-badge"
                      style={
                        selected
                          ? { backgroundColor: currentStageMeta.color, color: '#fff' }
                          : undefined
                      }
                    >
                      {opt.key}
                    </span>
                    <span className="balance-choice-text">{opt.text}</span>
                    {selected && <span className="choice-selected-mark">선택됨</span>}
                  </button>
                );
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? {
                          borderColor: currentStageMeta.color,
                          backgroundColor: `${currentStageMeta.color}14`
                        }
                      : undefined
                  }
                  onClick={() => handlePickOption(opt.key)}
                >
                  <span
                    className="choice-key-badge"
                    style={
                      selected
                        ? { backgroundColor: currentStageMeta.color, color: '#fff' }
                        : undefined
                    }
                  >
                    {opt.key}
                  </span>
                  <span className="choice-pill-text">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {currentAns && currentAns !== 'PASS' && (
            <div className="spoken-followup-box" role="status" aria-live="polite">
              <strong>대화 이어가기</strong>
              <p>{currentQ.followUpPrompt}</p>
            </div>
          )}

          {currentAns === 'PASS' && (
            <div className="notice-banner notice-info" role="status">
              이 문항은 패스했습니다. 결과 카드에는 포함되지 않으며 언제든 다시 선택할 수 있어요.
            </div>
          )}

          <div className="talk-utility-row">
            <button
              type="button"
              className={`pill-btn${isCurrentFav ? ' active' : ''}`}
              aria-pressed={isCurrentFav}
              onClick={handleToggleFav}
            >
              {isCurrentFav ? '★ 즐겨찾기됨' : '☆ 즐겨찾기'} ({state.favorites.length})
            </button>
            <button
              type="button"
              className={`pill-btn${currentAns === 'PASS' ? ' active' : ''}`}
              onClick={handlePass}
            >
              이 문항 패스
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setState((prev) => ({ ...prev, step: 'setup' }))}
            >
              다른 게임 선택
            </button>
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.currentIndex === 0}
              onClick={handlePrev}
            >
              이전
            </button>
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              {state.currentIndex + 1 === state.deck.length ? '결과 보기' : '다음 문항'}
            </button>
          </div>

          {progress.chosenCount > 0 && state.currentIndex + 1 < state.deck.length && (
            <div className="mid-finish-wrap">
              <button
                type="button"
                className="btn-text"
                onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
              >
                지금까지 고른 {progress.chosenCount}개로 중간 마무리하기 →
              </button>
            </div>
          )}
        </section>
      )}

      {state.step === 'result' && (
        <>
          {resultRows.length === 0 ? (
            <section className="card notice-select-card">
              <h2>선택한 답변이 없습니다</h2>
              <p className="section-sub">
                모든 문항을 패스했거나 아직 고른 항목이 없습니다. 마음에 드는 질문을 하나 이상
                골라 나만의 기록을 만들어 보세요.
              </p>
              <div className="funnel-nav-row mt-16">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setState((prev) => ({ ...prev, step: 'play', currentIndex: 0 }))}
                >
                  문항으로 돌아가기
                </button>
                <button type="button" className="btn btn-secondary" onClick={onGoMain}>
                  프로그램 목록
                </button>
              </div>
            </section>
          ) : (
            <>
              <section className="card">
                <div className="talk-result-filter-head">
                  <div>
                    <h2>결과 카드에 표시할 항목 선택</h2>
                    <p className="section-sub">
                      내가 체크한 항목만 아래 결과 카드에 표시됩니다.
                    </p>
                  </div>
                  {state.favorites.length > 0 && (
                    <button
                      type="button"
                      className={`pill-btn${showFavoritesOnly ? ' active' : ''}`}
                      onClick={() => setShowFavoritesOnly((prev) => !prev)}
                    >
                      ★ 즐겨찾기만 ({state.favorites.length})
                    </button>
                  )}
                </div>

                <div className="export-select-list">
                  {resultRows
                    .filter(
                      (row) => !showFavoritesOnly || state.favorites.includes(row.question.id)
                    )
                    .map((row) => {
                      const checked = state.selectedForExport.includes(row.question.id);
                      const isFav = state.favorites.includes(row.question.id);
                      return (
                        <label key={row.question.id} className="check-label export-check-row">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleExportRow(row.question.id)}
                          />
                          <span>
                            <strong>
                              {row.question.id}
                              {isFav ? ' ★' : ''}
                            </strong>{' '}
                            {row.question.choiceType === 'cards' ? `${row.question.prompt} · ` : ''}
                            {row.chosenText}
                          </span>
                        </label>
                      );
                    })}
                </div>
              </section>

              <div
                className="card export-result-sheet"
                style={{ borderTop: `6px solid ${META.accent}` }}
              >
                <div className="sheet-header">
                  <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
                  <h2>텐션 업! 4종 미니게임</h2>
                  <p className="sheet-meta">내가 선택한 이야기 · {exportRows.length}개</p>
                </div>

                {exportRows.length === 0 ? (
                  <p className="muted-text">위 목록에서 카드에 담을 항목을 하나 이상 선택해 주세요.</p>
                ) : (
                  <ul className="talk-export-list">
                    {exportRows.map((row) => {
                      const stageMeta = TALK_STAGE_MAP.get(row.question.stage);
                      return (
                        <li key={row.question.id} className="talk-export-item">
                          <div className="talk-export-meta">
                            <span
                              className="talk-export-num"
                              style={{ color: stageMeta?.color ?? META.accent }}
                            >
                              {row.question.id}
                            </span>
                            {row.question.choiceType === 'cards' && (
                              <span className="talk-export-q">{row.question.prompt}</span>
                            )}
                          </div>
                          <p className="talk-export-answer">{row.chosenText}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <p className="sheet-footer-note">
                  성격이나 신앙을 평가하는 점수가 아니라 서로를 알아가기 위해 고른 기록입니다.
                </p>
              </div>

              <ActivityResultFooter
                programTitle={META.title}
                programHashPath={META.path}
                sharingQuestions={TALK_SHARING_QUESTIONS}
                onGoMain={onGoMain}
                onGoNext={onGoNext}
                nextProgramLabel={nextProgramLabel}
                onRestart={handleRestart}
                onEdit={() => setState((prev) => ({ ...prev, step: 'play' }))}
                editLabel="문항으로 돌아가기"
              />
            </>
          )}
        </>
      )}

      {state.step !== 'result' && (
        <div className="page-bottom-reset">
          <button type="button" className="btn btn-danger-ghost" onClick={handleRestart}>
            기록 초기화 (처음부터 다시)
          </button>
        </div>
      )}
    </main>
  );
};
