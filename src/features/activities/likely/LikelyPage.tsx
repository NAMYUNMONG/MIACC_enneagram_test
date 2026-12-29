import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toBlob } from 'html-to-image';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  LIKELY_FOLLOWUP_PROMPTS,
  LIKELY_QUESTIONS,
  LIKELY_QUESTION_MAP,
  LIKELY_REVEAL_DISCLAIMER,
  LIKELY_SHARING_QUESTIONS,
  LIKELY_START_NOTICE,
  LIKELY_TYPE_META
} from './data';
import {
  createInitialLikelyState,
  getLikelyFavoriteQuestions,
  getLikelyTalkedQuestions,
  isValidLikelyState,
  jumpToLikelyIdInDeck,
  moveLikelyIndex,
  passCurrentLikely,
  startLikelyFavoritesSession,
  startLikelySession,
  toggleLikelyFavorite,
  type LikelyCountOption,
  type LikelyOrderMode,
  type LikelyState
} from './logic';

const NEUTRAL_ACCENT = '#D97742';
const COUNT_OPTIONS: LikelyCountOption[] = [9, 18, 36];

type PlayPhase = 'question' | 'countdown' | 'nominate' | 'typeShown';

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
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);

  // 진행 복원·새로고침·이동 시 항상 'question' 단계에서 시작 (사전 유형 노출 방지)
  const [phase, setPhase] = useState<PlayPhase>('question');
  const [countdownNum, setCountdownNum] = useState<3 | 2 | 1>(3);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [showIdPicker, setShowIdPicker] = useState(false);
  const [idNotice, setIdNotice] = useState('');

  // 질문 전용 중립 PNG 저장 상태 (유형·이름·지목 정보 미포함)
  const [pngBusy, setPngBusy] = useState(false);
  const [pngPreviewUrl, setPngPreviewUrl] = useState<string | null>(null);
  const [pngStatus, setPngStatus] = useState('');

  const timerRef = useRef<number | null>(null);
  const nominateGuardUntilRef = useRef<number>(0);
  const questionPngRef = useRef<HTMLDivElement | null>(null);

  const resetToQuestionPhase = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase('question');
    setCountdownNum(3);
    setShowFollowUp(false);
    setIdNotice('');
    setPngStatus('');
    setPngPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (pngPreviewUrl) URL.revokeObjectURL(pngPreviewUrl);
    };
  }, [pngPreviewUrl]);

  useEffect(() => {
    saveActivityState('likely', state, true);
  }, [state]);

  const currentId = state.deck[state.currentIndex];
  const currentQ = currentId ? LIKELY_QUESTION_MAP.get(currentId) ?? null : null;
  const isLastQuestion = state.currentIndex + 1 >= state.deck.length;
  const isCurrentFav = currentQ ? state.favorites.includes(currentQ.id) : false;

  // 유형 메타는 오직 'typeShown' 단계에서만 조회하여 화면에 표시 (사전 노출 원천 차단)
  const revealedTypeMeta =
    phase === 'typeShown' && currentQ && state.revealTypeEnabled
      ? LIKELY_TYPE_META[currentQ.type]
      : null;

  const talkedQuestions = useMemo(() => getLikelyTalkedQuestions(state), [state]);
  const favoriteQuestions = useMemo(() => getLikelyFavoriteQuestions(state), [state]);

  const enterNominatePhase = useCallback(() => {
    nominateGuardUntilRef.current = Date.now() + 300;
    setPhase('nominate');
  }, []);

  const handleStartCountdown = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    let remaining: 3 | 2 | 1 = 3;
    setCountdownNum(3);
    setPhase('countdown');

    timerRef.current = window.setInterval(() => {
      if (remaining === 3) {
        remaining = 2;
        setCountdownNum(2);
      } else if (remaining === 2) {
        remaining = 1;
        setCountdownNum(1);
      } else {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        enterNominatePhase();
      }
    }, 1000);
  };

  const handleDirectNominate = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    enterNominatePhase();
  };

  const handleRevealType = () => {
    // 연속 탭으로 지목 단계를 실수로 건너뛰는 현상 방지
    if (Date.now() < nominateGuardUntilRef.current) return;
    if (!state.revealTypeEnabled) return;
    setShowFollowUp(false);
    setPhase('typeShown');
  };

  const handleStart = (override?: {
    count?: LikelyCountOption;
    order?: LikelyOrderMode;
  }) => {
    resetToQuestionPhase();
    setShowIdPicker(false);
    setState((prev) =>
      startLikelySession(
        prev,
        override?.count ?? prev.countOption,
        override?.order ?? prev.orderMode,
        prev.revealTypeEnabled
      )
    );
  };

  const handleStartFavorites = () => {
    resetToQuestionPhase();
    setShowIdPicker(false);
    setState((prev) => startLikelyFavoritesSession(prev));
  };

  const handleJumpInDeck = (id: string) => {
    const { state: next, found } = jumpToLikelyIdInDeck(state, id);
    if (!found) {
      setIdNotice(`${id} 문항은 현재 진행 중인 ${state.deck.length}문항 목록에 없습니다.`);
      return;
    }
    resetToQuestionPhase();
    setShowIdPicker(false);
    setState(next);
  };

  const handlePrev = () => {
    resetToQuestionPhase();
    setState((prev) => moveLikelyIndex(prev, prev.currentIndex - 1));
  };

  const handleNext = () => {
    if (phase === 'nominate' && Date.now() < nominateGuardUntilRef.current) return;
    resetToQuestionPhase();
    if (!isLastQuestion) {
      setState((prev) => moveLikelyIndex(prev, prev.currentIndex + 1));
    } else {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handlePass = () => {
    resetToQuestionPhase();
    setState((prev) => passCurrentLikely(prev));
  };

  const handleFinishEarly = () => {
    resetToQuestionPhase();
    setState((prev) => ({ ...prev, step: 'result' }));
  };

  const handleToggleRevealSetting = (enabled: boolean) => {
    setState((prev) => ({ ...prev, revealTypeEnabled: enabled }));
    if (!enabled && phase === 'typeShown') {
      setPhase('nominate');
      setShowFollowUp(false);
    }
  };

  const handleSaveQuestionPng = async () => {
    if (!questionPngRef.current || !currentQ || pngBusy) return;
    setPngBusy(true);
    setPngStatus('');
    if (pngPreviewUrl) {
      URL.revokeObjectURL(pngPreviewUrl);
      setPngPreviewUrl(null);
    }

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const blob = await toBlob(questionPngRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#FFFFFF'
      });
      if (!blob) throw new Error('PNG 생성 실패');
      const objUrl = URL.createObjectURL(blob);
      setPngPreviewUrl(objUrl);
      try {
        const link = document.createElement('a');
        link.download = `miacc-likely-${currentQ.id.toLowerCase()}.png`;
        link.href = objUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setPngStatus('질문 카드 이미지가 저장되었습니다. (유형·이름 정보 미포함)');
      } catch {
        setPngStatus('아래 미리보기 이미지를 길게 눌러 저장해 주세요.');
      }
    } catch {
      setPngStatus('이미지 생성 중 일시적인 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setPngBusy(false);
    }
  };

  const handleRestart = () => {
    const ok = window.confirm('가장 그럴 것 같은 사람 진행 기록을 초기화하고 처음부터 시작할까요?');
    if (!ok) return;
    resetToQuestionPhase();
    clearActivityState('likely');
    setState(createInitialLikelyState());
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 가장 그럴 것 같은 사람" />

      <div className="sub-back-bar">
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            resetToQuestionPhase();
            onGoTalk();
          }}
        >
          ← 4가지 게임 선택으로 돌아가기
        </button>
      </div>

      <ActivityIntroBanner
        slug="talk"
        order="04-3"
        title="가장 그럴 것 같은 사람"
        accent={NEUTRAL_ACCENT}
        duration="5~15분"
        description={`에니어그램 9개 유형과 연결된 ${LIKELY_QUESTIONS.length}문항으로 진행하는 좌식 대화 게임입니다. 지목을 마친 뒤 진행자가 직접 눌러 관련 성향과 해설을 공개할 수 있어요.`}
        storageAvailable={storageAvailable}
        extraNotice={LIKELY_START_NOTICE}
      />

      {state.step === 'setup' && (
        <section className="card talk-setup-card">
          <div className="setup-group">
            <h2 className="setup-label">1. 진행 분량 선택 (9개 유형 균등 출제)</h2>
            <div className="filter-pill-row" role="radiogroup" aria-label="진행 분량 선택">
              {COUNT_OPTIONS.map((c) => {
                const active = state.countOption === c;
                const perType = c / 9;
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`pill-btn${active ? ' active' : ''}`}
                    onClick={() => setState((prev) => ({ ...prev, countOption: c }))}
                  >
                    {c}문항 (유형별 {perType}개)
                  </button>
                );
              })}
            </div>
          </div>

          <div className="setup-group">
            <h2 className="setup-label">2. 출제 순서</h2>
            <div className="mode-toggle-row" role="radiogroup" aria-label="출제 순서 선택">
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'random'}
                className={`mode-chip${state.orderMode === 'random' ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, orderMode: 'random' }))}
              >
                무작위 섞기 (유형별 균형)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={state.orderMode === 'sync'}
                className={`mode-chip${state.orderMode === 'sync' ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, orderMode: 'sync' }))}
              >
                같은 순서로 보기 (고정 묶음)
              </button>
            </div>
          </div>

          <div className="setup-group">
            <h2 className="setup-label">3. 에니어그램 유형 공개 설정</h2>
            <label className="check-label likely-reveal-toggle">
              <input
                type="checkbox"
                checked={state.revealTypeEnabled}
                onChange={(e) => handleToggleRevealSetting(e.target.checked)}
              />
              <span>
                <strong>지목 후 유형 공개</strong>{' '}
                <small>
                  {state.revealTypeEnabled
                    ? '(켜짐 · 지목 완료 후 진행자가 누를 때만 공개)'
                    : '(꺼짐 · 유형 해설 없이 질문 게임만 진행)'}
                </small>
              </span>
            </label>
          </div>

          <div className="funnel-nav-row">
            <button type="button" className="btn btn-primary" onClick={() => handleStart()}>
              {state.countOption}문항 시작하기
            </button>
            {state.favorites.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={handleStartFavorites}>
                ★ 즐겨찾기만 다시 보기 ({state.favorites.length})
              </button>
            )}
          </div>
        </section>
      )}

      {state.step === 'play' && currentQ && (
        <section className="card likely-stage-card">
          <div className="act-progress-meta">
            <span
              className="talk-stage-badge"
              style={{
                backgroundColor: `${NEUTRAL_ACCENT}18`,
                color: NEUTRAL_ACCENT
              }}
            >
              {currentQ.id}
              {state.favoritesOnlyMode ? ' · 즐겨찾기' : ''}
            </span>
            <span className="talk-progress-count">
              {state.currentIndex + 1} / {state.deck.length} · 본 질문 {state.viewedIds.length}
            </span>
          </div>

          {/* 질문 카드 (공개 전에는 유형 색상·키워드·이유 일절 미노출) */}
          <div
            className="likely-card-face"
            style={{
              borderColor: revealedTypeMeta ? `${revealedTypeMeta.color}70` : `${NEUTRAL_ACCENT}45`
            }}
          >
            <p className="likely-prompt-kicker" style={{ color: NEUTRAL_ACCENT }}>
              이 장면에 누가 떠오르나요?
            </p>
            <h2 className="likely-question-text">{currentQ.text}</h2>

            {/* 단계 4: 지목 완료 후 진행자가 직접 눌렀을 때만 같은 카드에 해설 펼침 */}
            {revealedTypeMeta && (
              <div
                className="likely-type-reveal-box"
                style={{
                  borderColor: `${revealedTypeMeta.color}45`,
                  backgroundColor: `${revealedTypeMeta.color}0D`
                }}
                role="region"
                aria-label="연결된 에니어그램 성향 해설"
              >
                <p className="reveal-type-headline" style={{ color: revealedTypeMeta.color }}>
                  이 질문과 연결한 성향은 {revealedTypeMeta.type}번 {revealedTypeMeta.name}예요.
                </p>
                <span
                  className="reveal-keywords-pill"
                  style={{
                    backgroundColor: `${revealedTypeMeta.color}1C`,
                    color: revealedTypeMeta.color
                  }}
                >
                  {revealedTypeMeta.keywords}
                </span>
                <p className="reveal-reason-text">{currentQ.reason}</p>
                <p className="reveal-disclaimer-text">{LIKELY_REVEAL_DISCLAIMER}</p>

                <div className="reveal-followup-wrap">
                  <button
                    type="button"
                    className="pill-btn"
                    aria-expanded={showFollowUp}
                    onClick={() => setShowFollowUp((prev) => !prev)}
                  >
                    {showFollowUp ? '추가 나눔 닫기' : '한마디 더 나누기'}
                  </button>

                  {showFollowUp && (
                    <div className="reveal-followup-box">
                      <ul>
                        {LIKELY_FOLLOWUP_PROMPTS.map((p, idx) => (
                          <li key={idx}>“{p}”</li>
                        ))}
                      </ul>
                      <p className="reveal-followup-note">
                        성경 배경 문항은 유쾌한 상상 질문이에요. 원하시면 자신의 검사 결과와
                        비슷하거나 다른 점을 편하게 나눠 보세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 단계별 진행 컨트롤 */}
          <div className="likely-countdown-panel" aria-live="polite">
            {phase === 'question' && (
              <div className="likely-trigger-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ backgroundColor: NEUTRAL_ACCENT }}
                  onClick={handleStartCountdown}
                >
                  카운트다운 시작 (3 → 2 → 1)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDirectNominate}
                >
                  바로 지목하기
                </button>
              </div>
            )}

            {phase === 'countdown' && (
              <div className="countdown-active-box">
                <span
                  key={countdownNum}
                  className="countdown-big-num"
                  style={{ color: NEUTRAL_ACCENT }}
                >
                  {countdownNum}
                </span>
                <p className="countdown-caption">마음속으로 떠오른 사람을 준비해 주세요...</p>
                <button type="button" className="btn-text" onClick={resetToQuestionPhase}>
                  취소
                </button>
              </div>
            )}

            {phase === 'nominate' && (
              <div className="countdown-revealed-box" role="status">
                <strong className="revealed-headline" style={{ color: NEUTRAL_ACCENT }}>
                  하나, 둘, 셋! 동시에 이름을 불러 주세요.
                </strong>
                <p className="revealed-tip">
                  떠오르는 사람이 없으면 패스해도 좋아요. 지목된 분도 편하게 듣기만 하셔도 돼요.
                </p>

                <div className="likely-trigger-row mt-12">
                  {state.revealTypeEnabled ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleRevealType}
                      >
                        지목 완료 · 유형 공개
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleNext}
                      >
                        {isLastQuestion ? '공개 없이 마치기' : '공개 없이 다음으로'}
                      </button>
                    </>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      {isLastQuestion ? '마치기' : '다음 질문'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {phase === 'typeShown' && (
              <div className="likely-trigger-row">
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  {isLastQuestion ? '마치기' : '다음 질문'}
                </button>
              </div>
            )}
          </div>

          {/* 보조 컨트롤 */}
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
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                setShowIdPicker((prev) => !prev);
                setIdNotice('');
              }}
            >
              번호 이동
            </button>
            <button
              type="button"
              className="pill-btn"
              disabled={pngBusy}
              onClick={handleSaveQuestionPng}
            >
              {pngBusy ? '이미지 생성 중...' : '질문 이미지 저장'}
            </button>
            <button
              type="button"
              className={`pill-btn${state.revealTypeEnabled ? ' active' : ''}`}
              aria-pressed={state.revealTypeEnabled}
              onClick={() => handleToggleRevealSetting(!state.revealTypeEnabled)}
            >
              유형 공개 {state.revealTypeEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {pngStatus && (
            <p className="inline-status mt-12" role="status">
              {pngStatus}
            </p>
          )}

          {pngPreviewUrl && (
            <div className="preview-modal-inline mt-12">
              <div className="preview-header">
                <span>질문 카드 이미지 미리보기 (유형 미포함)</span>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => {
                    URL.revokeObjectURL(pngPreviewUrl);
                    setPngPreviewUrl(null);
                  }}
                >
                  닫기
                </button>
              </div>
              <img
                src={pngPreviewUrl}
                alt={`${currentQ.id} 질문 카드`}
                className="preview-img"
              />
            </div>
          )}

          {showIdPicker && (
            <div className="likely-id-picker-box mt-12">
              <p className="section-sub">
                현재 진행 중인 {state.deck.length}문항 목록 안에서 바로 이동할 수 있습니다.
              </p>
              <div className="balance-num-picker" aria-label="진행 중인 문항 번호 바로 이동">
                {state.deck.map((id, idx) => (
                  <button
                    key={id}
                    type="button"
                    className={`num-chip${idx === state.currentIndex ? ' current' : ''}${state.viewedIds.includes(id) ? ' done' : ''}`}
                    style={
                      idx === state.currentIndex
                        ? {
                            backgroundColor: NEUTRAL_ACCENT,
                            borderColor: NEUTRAL_ACCENT,
                            color: '#fff'
                          }
                        : undefined
                    }
                    onClick={() => handleJumpInDeck(id)}
                  >
                    {idx + 1}. {id}
                  </button>
                ))}
              </div>
              {idNotice && (
                <p className="inline-status mt-12" role="status">
                  {idNotice}
                </p>
              )}
            </div>
          )}

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.currentIndex === 0}
              onClick={handlePrev}
            >
              이전 질문
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleFinishEarly}>
              마치기
            </button>
          </div>

          {/* 오프스크린 중립 질문 전용 PNG 캡처 카드 (유형·키워드·해설 절대 미포함) */}
          <div className="offscreen-capture-host" aria-hidden="true">
            <div ref={questionPngRef} className="export-question-only-card">
              <div className="sheet-header">
                <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
                <h2>가장 그럴 것 같은 사람</h2>
                <p className="sheet-meta">{currentQ.id} · 이 장면에 누가 떠오르나요?</p>
              </div>
              <p className="export-likely-q-text">{currentQ.text}</p>
              <p className="sheet-footer-note">
                이름이나 지목 기록·유형 해설은 포함되지 않은 질문 카드입니다.
              </p>
            </div>
          </div>
        </section>
      )}

      {state.step === 'result' && (
        <>
          <div
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${NEUTRAL_ACCENT}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>오늘 새롭게 발견한 서로의 모습이 있나요?</h2>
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
                  return (
                    <li key={q.id} className="talk-export-item">
                      <div className="talk-export-meta">
                        <span className="talk-export-num" style={{ color: NEUTRAL_ACCENT }}>
                          {q.id}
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
              이름이나 지목 기록은 저장하지 않으며, 함께 나눈 질문 목록만 담았습니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle="가장 그럴 것 같은 사람"
            programHashPath="#/likely"
            sharingQuestions={LIKELY_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => {
              resetToQuestionPhase();
              onGoTalk();
            }}
            editLabel="대화 놀이터로"
          />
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
