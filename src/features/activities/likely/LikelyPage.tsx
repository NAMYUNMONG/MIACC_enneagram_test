import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  LIKELY_CATEGORIES,
  LIKELY_CATEGORY_COLOR_MAP,
  LIKELY_QUESTIONS,
  LIKELY_QUESTION_MAP,
  LIKELY_SAFE_NOTICE,
  LIKELY_SHARING_QUESTIONS
} from './data';
import {
  createInitialLikelyState,
  getLikelyCountOptions,
  getLikelyFavoriteQuestions,
  getLikelyPool,
  getLikelyTalkedQuestions,
  isValidLikelyState,
  moveLikelyIndex,
  normalizeLikelyCount,
  openLikelyById,
  passCurrentLikely,
  startLikelySession,
  toggleLikelyFavorite,
  type LikelyCategoryFilter,
  type LikelyCountOption,
  type LikelyOrderMode,
  type LikelyState
} from './logic';

const ACCENT = '#E07A38';

interface LikelyPageProps {
  onGoMain: () => void;
  onGoTalk: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
}

export const LikelyPage: React.FC<LikelyPageProps> = ({
  onGoMain,
  onGoTalk,
  onGoNext,
  nextProgramLabel
}) => {
  const initialLoad = useRef(loadActivityState<LikelyState>('likely', isValidLikelyState));
  const [state, setState] = useState<LikelyState>(
    () => initialLoad.current.data ?? createInitialLikelyState()
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);

  // 3초 카운트다운 상태 ('idle' | 3 | 2 | 1 | 'revealed')
  const [countdown, setCountdown] = useState<'idle' | 3 | 2 | 1 | 'revealed'>('idle');
  const [showIdPicker, setShowIdPicker] = useState(false);

  const timerRef = useRef<number | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);

  const cancelCountdown = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdown('idle');
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveActivityState('likely', state, persistToDevice);
  }, [state, persistToDevice]);

  const poolSize = useMemo(() => getLikelyPool(state.categoryFilter).length, [state.categoryFilter]);
  const countOptions = useMemo(() => getLikelyCountOptions(poolSize), [poolSize]);
  const effectiveCount = normalizeLikelyCount(state.countOption, poolSize);

  const currentId = state.deck[state.currentIndex];
  const currentQ = currentId ? LIKELY_QUESTION_MAP.get(currentId) ?? null : null;
  const currentColor = currentQ
    ? LIKELY_CATEGORY_COLOR_MAP.get(currentQ.category) ?? ACCENT
    : ACCENT;
  const isCurrentFav = currentQ ? state.favorites.includes(currentQ.id) : false;

  const talkedQuestions = useMemo(() => getLikelyTalkedQuestions(state), [state]);
  const favoriteQuestions = useMemo(() => getLikelyFavoriteQuestions(state), [state]);

  const handleStartCountdown = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    let remaining: 3 | 2 | 1 = 3;
    setCountdown(3);
    timerRef.current = window.setInterval(() => {
      if (remaining === 3) {
        remaining = 2;
        setCountdown(2);
      } else if (remaining === 2) {
        remaining = 1;
        setCountdown(1);
      } else {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setCountdown('revealed');
      }
    }, 1000);
  };

  const handleInstantReveal = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdown('revealed');
  };

  const handleCategoryChange = (cat: LikelyCategoryFilter) => {
    setState((prev) => {
      const nextPoolSize = getLikelyPool(cat).length;
      return {
        ...prev,
        categoryFilter: cat,
        countOption: normalizeLikelyCount(prev.countOption, nextPoolSize)
      };
    });
  };

  const handleStart = (override?: {
    category?: LikelyCategoryFilter;
    count?: LikelyCountOption;
    order?: LikelyOrderMode;
  }) => {
    cancelCountdown();
    setShowIdPicker(false);
    setState((prev) =>
      startLikelySession(
        prev,
        override?.category ?? prev.categoryFilter,
        override?.count ?? prev.countOption,
        override?.order ?? prev.orderMode
      )
    );
  };

  const handleOpenFixedId = (id: string) => {
    cancelCountdown();
    setShowIdPicker(false);
    setState((prev) => openLikelyById(prev, id));
  };

  const handlePrev = () => {
    cancelCountdown();
    setState((prev) => moveLikelyIndex(prev, prev.currentIndex - 1));
  };

  const handleNext = () => {
    cancelCountdown();
    if (state.currentIndex + 1 < state.deck.length) {
      setState((prev) => moveLikelyIndex(prev, prev.currentIndex + 1));
    } else {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handlePass = () => {
    cancelCountdown();
    setState((prev) => passCurrentLikely(prev));
  };

  const handleReshuffle = () => {
    cancelCountdown();
    setState((prev) =>
      startLikelySession(prev, prev.categoryFilter, prev.countOption, 'random')
    );
  };

  const handleFinishEarly = () => {
    cancelCountdown();
    setState((prev) => ({ ...prev, step: 'result' }));
  };

  const handleRestart = () => {
    const ok = window.confirm('가장 그럴 것 같은 사람 진행 기록을 초기화할까요?');
    if (!ok) return;
    cancelCountdown();
    clearActivityState('likely');
    setState(createInitialLikelyState());
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="01 · 가장 그럴 것 같은 사람" />

      <div className="sub-back-bar">
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            cancelCountdown();
            onGoTalk();
          }}
        >
          ← 4가지 게임 선택으로 돌아가기
        </button>
      </div>

      <ActivityIntroBanner
        slug="talk"
        order="01-3"
        title="가장 그럴 것 같은 사람"
        accent={ACCENT}
        duration="5~10분"
        description="진행자 휴대폰 한 대로 4~8명이 둘러앉아 즐기는 좌식 대화 게임입니다. 점수나 투표 기록 없이 웃으며 서로의 장면을 떠올려 보세요."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
        extraNotice={LIKELY_SAFE_NOTICE}
      />

      {state.step === 'setup' && (
        <section className="card talk-setup-card">
          <div className="setup-group">
            <h2 className="setup-label">빠른 시작 (5개 분야 각 1장씩 섞기)</h2>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleStart({ category: 'ALL', count: 5, order: 'random' })}
            >
              5문항 빠른 시작 (추천 · 5~10분)
            </button>
          </div>

          <div className="setup-group">
            <h2 className="setup-label">1. 카테고리 선택 (5개 분야 · 총 30문항)</h2>
            <div className="filter-pill-row" role="radiogroup" aria-label="카테고리 선택">
              <button
                type="button"
                role="radio"
                aria-checked={state.categoryFilter === 'ALL'}
                className={`pill-btn${state.categoryFilter === 'ALL' ? ' active' : ''}`}
                onClick={() => handleCategoryChange('ALL')}
              >
                전체 (30)
              </button>
              {LIKELY_CATEGORIES.map((cat) => {
                const active = state.categoryFilter === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`pill-btn${active ? ' active' : ''}`}
                    style={
                      active
                        ? { backgroundColor: cat.color, borderColor: cat.color, color: '#fff' }
                        : undefined
                    }
                    onClick={() => handleCategoryChange(cat.name)}
                  >
                    {cat.name} (6)
                  </button>
                );
              })}
            </div>
          </div>

          <div className="setup-group">
            <h2 className="setup-label">2. 문항 수 · 진행 순서</h2>
            <div className="filter-pill-row" role="radiogroup" aria-label="문항 수 선택">
              {countOptions.map((c) => {
                const active = effectiveCount === c;
                return (
                  <button
                    key={String(c)}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`pill-btn${active ? ' active' : ''}`}
                    onClick={() => setState((prev) => ({ ...prev, countOption: c }))}
                  >
                    {c === 'ALL' ? `전체 (${poolSize}개)` : `${c}개`}
                  </button>
                );
              })}
            </div>

            <div className="mode-toggle-row mt-12" role="radiogroup" aria-label="출제 방식">
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'random'}
                className={`mode-chip${state.orderMode === 'random' ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, orderMode: 'random' }))}
              >
                무작위 섞기 (중복 없음)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'sync'}
                className={`mode-chip${state.orderMode === 'sync' ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, orderMode: 'sync' }))}
              >
                순서대로 보기 (고정 번호)
              </button>
            </div>
          </div>

          <div className="funnel-nav-row">
            <button type="button" className="btn btn-primary" onClick={() => handleStart()}>
              선택 조건으로 시작 ({effectiveCount === 'ALL' ? poolSize : effectiveCount}문항)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-expanded={showIdPicker}
              onClick={() => setShowIdPicker((prev) => !prev)}
            >
              {showIdPicker ? '문항 직접 선택 닫기' : '문항 번호(ML01~ML30) 직접 열기'}
            </button>
          </div>

          {showIdPicker && (
            <div className="likely-id-picker-box">
              <p className="section-sub">
                같은 번호(ML01~ML30)는 모든 기기에서 동일한 질문을 가리킵니다.
              </p>
              <div className="balance-num-picker" aria-label="고정 문항 바로 열기">
                {LIKELY_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className="num-chip"
                    onClick={() => handleOpenFixedId(q.id)}
                  >
                    {q.id}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {state.step === 'play' && currentQ && (
        <section className="card likely-stage-card">
          <div className="act-progress-meta">
            <span
              className="talk-stage-badge"
              style={{ backgroundColor: `${currentColor}18`, color: currentColor }}
            >
              {currentQ.id} · {currentQ.category}
            </span>
            <span className="talk-progress-count">
              {state.currentIndex + 1} / {state.deck.length} · 본 질문 {state.viewedIds.length}
            </span>
          </div>

          <div className="likely-card-face" style={{ borderColor: `${currentColor}45` }}>
            <p className="likely-prompt-kicker" style={{ color: currentColor }}>
              이 장면에 누가 떠오르나요?
            </p>
            <h2 className="likely-question-text">{currentQ.text}</h2>
          </div>

          {/* 3초 카운트다운 / 바로 공개 영역 */}
          <div className="likely-countdown-panel" aria-live="polite">
            {countdown === 'idle' && (
              <div className="likely-trigger-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ backgroundColor: currentColor }}
                  onClick={handleStartCountdown}
                >
                  하나 둘 셋! (3초 카운트다운)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleInstantReveal}
                >
                  타이머 없이 바로 공개
                </button>
              </div>
            )}

            {(countdown === 3 || countdown === 2 || countdown === 1) && (
              <div className="countdown-active-box">
                <span key={countdown} className="countdown-big-num" style={{ color: currentColor }}>
                  {countdown}
                </span>
                <p className="countdown-caption">마음속으로 떠오른 사람을 준비해 주세요...</p>
                <button type="button" className="btn-text" onClick={cancelCountdown}>
                  카운트다운 취소
                </button>
              </div>
            )}

            {countdown === 'revealed' && (
              <div className="countdown-revealed-box" role="status">
                <strong className="revealed-headline" style={{ color: currentColor }}>
                  떠오른 사람을 동시에 말해 주세요!
                </strong>
                <p className="revealed-followup">선택 질문 · “어떤 장면이 떠올랐나요?”</p>
                <p className="revealed-tip">
                  지목된 분은 해명하거나 따라 하지 않아도 괜찮아요. 집중 지목이 이어지면{' '}
                  <strong>‘다음엔 두 사람이 한 팀이라면?’</strong>으로 바꿔 보세요.
                </p>
              </div>
            )}
          </div>

          <div className="talk-utility-row">
            <button
              type="button"
              className={`pill-btn${isCurrentFav ? ' active' : ''}`}
              aria-pressed={isCurrentFav}
              onClick={() => setState((prev) => toggleLikelyFavorite(prev, currentQ.id))}
            >
              {isCurrentFav ? '★ 즐겨찾기됨' : '☆ 즐겨찾기'} ({state.favorites.length})
            </button>
            <button type="button" className="pill-btn" onClick={handlePass}>
              이 문항 패스
            </button>
            <button type="button" className="pill-btn" onClick={handleReshuffle}>
              다시 섞기
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setShowIdPicker((prev) => !prev)}
            >
              번호 이동
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                cancelCountdown();
                onGoTalk();
              }}
            >
              다른 게임 선택
            </button>
          </div>

          {showIdPicker && (
            <div className="likely-id-picker-box mt-12">
              <div className="balance-num-picker" aria-label="문항 번호 바로 열기">
                {LIKELY_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className={`num-chip${q.id === currentQ.id ? ' current' : ''}${state.viewedIds.includes(q.id) ? ' done' : ''}`}
                    style={
                      q.id === currentQ.id
                        ? { backgroundColor: currentColor, borderColor: currentColor, color: '#fff' }
                        : undefined
                    }
                    onClick={() => handleOpenFixedId(q.id)}
                  >
                    {q.id}
                  </button>
                ))}
              </div>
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
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              {state.currentIndex + 1 === state.deck.length ? '함께 본 질문 정리' : '다음 문항'}
            </button>
          </div>

          {state.currentIndex + 1 < state.deck.length && (
            <div className="mid-finish-wrap">
              <button type="button" className="btn-text" onClick={handleFinishEarly}>
                여기서 중간 마무리하기 →
              </button>
            </div>
          )}
        </section>
      )}

      {state.step === 'result' && (
        <>
          <div
            ref={captureRef}
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${ACCENT}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>가장 그럴 것 같은 사람</h2>
              <p className="sheet-meta">
                함께 나눈 질문 {talkedQuestions.length}개 · 즐겨찾기 {favoriteQuestions.length}개
              </p>
            </div>

            {talkedQuestions.length === 0 ? (
              <p className="muted-text">함께 나눈 질문이 아직 없습니다.</p>
            ) : (
              <ul className="talk-export-list">
                {talkedQuestions.map((q) => {
                  const isFav = state.favorites.includes(q.id);
                  const color = LIKELY_CATEGORY_COLOR_MAP.get(q.category) ?? ACCENT;
                  return (
                    <li key={q.id} className="talk-export-item">
                      <div className="talk-export-meta">
                        <span className="talk-export-num" style={{ color }}>
                          {q.id} · {q.category}
                          {isFav ? ' ★' : ''}
                        </span>
                      </div>
                      <p className="talk-export-answer">{q.text}</p>
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="sheet-footer-note">
              이름이나 지목 기록은 저장하지 않으며, 함께 웃고 나눈 질문 목록만 담았습니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle="가장 그럴 것 같은 사람"
            programHashPath="#/likely"
            exportFilename="miacc-2026-most-likely-questions.png"
            exportButtonLabel="함께 본 질문 이미지 저장 (질문만 PNG)"
            captureRef={captureRef}
            sharingQuestions={LIKELY_SHARING_QUESTIONS}
            disableExport={talkedQuestions.length === 0}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'play' }))}
            editLabel="질문으로 돌아가기"
          />
        </>
      )}
    </main>
  );
};
