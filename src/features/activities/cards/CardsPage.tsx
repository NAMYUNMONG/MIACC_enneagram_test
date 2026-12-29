import React, { useEffect, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  CARDS_SHARING_QUESTIONS,
  LEVEL_META,
  LIFE_QUESTION_CARDS,
  type CardFilter,
  type CardOptionKey
} from './data';
import {
  CARD_MAP,
  changeDeckFilter,
  createDeckState,
  drawNextCard,
  getRemainingIds,
  goPrevCard,
  isValidCardsState,
  jumpToCardId,
  passCurrentCard,
  reshuffleDeck,
  selectCardOption,
  toggleFavoriteCard,
  type CardsState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'cards')!;
const OPT_KEYS: CardOptionKey[] = ['A', 'B', 'C', 'D'];

interface CardsPageProps {
  onGoMain: () => void;
}

export const CardsPage: React.FC<CardsPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<CardsState>('cards', isValidCardsState));
  const [state, setState] = useState<CardsState>(
    () => initialLoad.current.data ?? createDeckState('ALL')
  );
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [showPicker, setShowPicker] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('cards', state, persistToDevice);
  }, [state, persistToDevice]);

  const currentId = state.cursor >= 0 ? state.drawnIds[state.cursor] : null;
  const currentCard = currentId ? CARD_MAP.get(currentId) ?? null : null;
  const currentChoice = currentId ? state.answers[currentId] : undefined;
  const remaining = getRemainingIds(state);
  const isFavorited = currentId ? state.favorites.includes(currentId) : false;
  const isPassed = currentId ? state.passedIds.includes(currentId) : false;
  const hasNext = state.cursor + 1 < state.drawnIds.length || remaining.length > 0;
  const answeredCount = Object.keys(state.answers).length;

  const handleRestartDeck = () => {
    const ok = window.confirm(
      '현재 덱을 초기화하고 다시 섞을까요? (즐겨찾기한 질문 ID는 유지됩니다)'
    );
    if (!ok) return;
    setState((prev) => reshuffleDeck(prev));
  };

  const handleFullReset = () => {
    const ok = window.confirm('질문 카드 진행 기록과 즐겨찾기를 모두 초기화할까요?');
    if (!ok) return;
    clearActivityState('cards');
    setState(createDeckState('ALL'));
  };

  const levelColor = currentCard ? LEVEL_META[currentCard.level].color : META.accent;

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="06 · 인생 질문 카드" />

      <ActivityIntroBanner
        slug="cards"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="3단계 24장 질문 카드 중 원하는 깊이를 골라 4개 보기 중 하나를 선택하고, 떠오른 이야기를 말로 나눠 보세요. 모임에서는 3~5장만 골라도 충분히 완료할 수 있습니다."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
      />

      {!state.completed ? (
        <section className="card">
          <div className="card-filter-row" role="tablist" aria-label="질문 깊이 필터">
            {(
              [
                { key: 'ALL', label: '전체 (24장)' },
                { key: 'A', label: 'A 가볍게 (8)' },
                { key: 'B', label: 'B 이해하기 (8)' },
                { key: 'C', label: 'C 깊이 (8)' }
              ] as Array<{ key: CardFilter; label: string }>
            ).map((tab) => {
              const active = state.filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`card-filter-btn${active ? ' active' : ''}`}
                  style={active ? { backgroundColor: META.accent, borderColor: META.accent, color: '#fff' } : undefined}
                  onClick={() => setState((prev) => changeDeckFilter(prev, tab.key))}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <span>
              소진 <strong>{state.drawnIds.length}</strong> / {state.deck.length}장 · 남은 카드{' '}
              <strong style={{ color: META.accent }}>{remaining.length}장</strong>
            </span>
            <div className="card-mini-links">
              <button
                type="button"
                className="btn-text"
                onClick={() => setShowPicker((prev) => !prev)}
              >
                {showPicker ? '번호표 닫기' : '카드 ID 선택'}
              </button>
              <button
                type="button"
                className="btn-text"
                onClick={() => setShowFavorites((prev) => !prev)}
              >
                즐겨찾기 ({state.favorites.length})
              </button>
            </div>
          </div>

          {showPicker && (
            <div className="card-id-picker" aria-label="카드 ID 직접 선택">
              {LIFE_QUESTION_CARDS.map((c) => {
                const isCur = c.id === currentId;
                const isUsed = state.drawnIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`num-chip${isCur ? ' current' : ''}${isUsed ? ' done' : ''}`}
                    style={isCur ? { backgroundColor: LEVEL_META[c.level].color, borderColor: LEVEL_META[c.level].color, color: '#fff' } : undefined}
                    onClick={() => {
                      setState((prev) => jumpToCardId(prev, c.id));
                      setShowPicker(false);
                    }}
                  >
                    {c.id}
                  </button>
                );
              })}
            </div>
          )}

          {showFavorites && (
            <div className="favorites-drawer">
              <div className="preview-header">
                <span>즐겨찾기한 질문 ({state.favorites.length}장)</span>
                <button type="button" className="btn-text" onClick={() => setShowFavorites(false)}>
                  닫기
                </button>
              </div>
              {state.favorites.length === 0 ? (
                <p className="muted-text">아직 즐겨찾기한 질문이 없습니다.</p>
              ) : (
                <ul className="fav-list">
                  {state.favorites.map((fid) => {
                    const fc = CARD_MAP.get(fid);
                    if (!fc) return null;
                    return (
                      <li key={fid}>
                        <button
                          type="button"
                          className="fav-item-btn"
                          onClick={() => {
                            setState((prev) => jumpToCardId(prev, fid));
                            setShowFavorites(false);
                          }}
                        >
                          <strong style={{ color: LEVEL_META[fc.level].color }}>{fc.id}</strong>
                          <span>{fc.text}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* 화면 표시 및 선택용 질문 카드 */}
          {currentCard && (
            <div
              className="life-question-card v2-card"
              style={{ borderTop: `6px solid ${levelColor}` }}
            >
              <div className="life-card-top">
                <span
                  className="life-card-level"
                  style={{ backgroundColor: `${levelColor}18`, color: levelColor }}
                >
                  {currentCard.id} · {currentCard.levelLabel}
                </span>
                <span className="life-card-brand">미아중앙감리교회 청년부 · 2026</span>
              </div>

              <p className="life-card-question">{currentCard.text}</p>

              <div className="choice-vertical-stack" role="radiogroup" aria-label={`질문 ${currentCard.id} 보기`}>
                {OPT_KEYS.map((key) => {
                  const selected = currentChoice === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`choice-pill-btn${selected ? ' selected' : ''}`}
                      style={selected ? { borderColor: levelColor, backgroundColor: `${levelColor}14` } : undefined}
                      onClick={() => setState((prev) => selectCardOption(prev, currentCard.id, key))}
                    >
                      <span
                        className="choice-key-badge"
                        style={selected ? { backgroundColor: levelColor, color: '#fff' } : undefined}
                      >
                        {key}
                      </span>
                      <span className="choice-pill-text">{currentCard.options[key]}</span>
                    </button>
                  );
                })}
              </div>

              {currentChoice && (
                <div className="balance-reason-prompt mt-16" role="status">
                  <strong>그 답이 떠오른 장면이 있나요?</strong>
                  <span>이유는 따로 적지 않고, 옆 사람과 말로만 편안하게 나눠 보세요.</span>
                </div>
              )}

              {isPassed && (
                <span className="life-card-passed-tag mt-16">패스한 질문</span>
              )}
            </div>
          )}

          {/* PNG 저장 전용 숨김 카드: 질문과 4개 보기만 담고 개인 선택은 제외 (V2 사양) */}
          {currentCard && (
            <div className="offscreen-capture-stage" aria-hidden="true">
              <div
                ref={captureRef}
                className="export-question-only-card"
                style={{ borderTop: `8px solid ${levelColor}` }}
              >
                <div className="life-card-top">
                  <span
                    className="life-card-level"
                    style={{ backgroundColor: `${levelColor}18`, color: levelColor }}
                  >
                    {currentCard.id} · {currentCard.levelLabel}
                  </span>
                  <span className="life-card-brand">미아중앙감리교회 청년부 · 2026</span>
                </div>
                <p className="life-card-question">{currentCard.text}</p>
                <div className="export-q-options">
                  {OPT_KEYS.map((k) => (
                    <div key={k} className="export-q-opt-row">
                      <span className="choice-key-badge">{k}</span>
                      <span>{currentCard.options[k]}</span>
                    </div>
                  ))}
                </div>
                <p className="sheet-footer-note">
                  질문과 보기만 담긴 나눔용 카드입니다. (개인 선택은 포함되지 않습니다)
                </p>
              </div>
            </div>
          )}

          <div className="cards-action-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.cursor <= 0}
              onClick={() => setState((prev) => goPrevCard(prev))}
            >
              이전
            </button>
            <button
              type="button"
              className={`btn ${isFavorited ? 'btn-fav-active' : 'btn-secondary'}`}
              onClick={() => currentId && setState((prev) => toggleFavoriteCard(prev, currentId))}
            >
              {isFavorited ? '★ 즐겨찾기됨' : '☆ 즐겨찾기'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!hasNext}
              onClick={() => setState((prev) => passCurrentCard(prev))}
            >
              패스
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!hasNext}
              onClick={() => setState((prev) => drawNextCard(prev))}
            >
              {hasNext ? '다음 카드' : '모두 뽑음'}
            </button>
          </div>

          <div className="cards-reshuffle-row">
            <button type="button" className="btn-text" onClick={handleRestartDeck}>
              현재 덱 다시 섞기 (즐겨찾기 유지)
            </button>
            {answeredCount >= 1 && (
              <button
                type="button"
                className="btn-text"
                onClick={() => setState((prev) => ({ ...prev, completed: true }))}
              >
                고른 카드 마무리 보기 ({answeredCount}장) →
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="card">
          <h2>오늘 함께 나눈 질문 카드 ({answeredCount}장)</h2>
          <p className="section-sub">
            3~5장만 골라도 충분히 깊은 대화가 됩니다. 카드를 누르면 해당 질문으로 돌아가 질문
            카드를 저장할 수 있습니다.
          </p>
          <ul className="fav-list">
            {Object.entries(state.answers).map(([cid, opt]) => {
              const card = CARD_MAP.get(cid);
              if (!card) return null;
              return (
                <li key={cid}>
                  <button
                    type="button"
                    className="fav-item-btn"
                    onClick={() => setState((prev) => jumpToCardId(prev, cid))}
                  >
                    <strong style={{ color: LEVEL_META[card.level].color }}>{card.id}</strong>
                    <span>
                      {card.text} — <strong>({opt}) {card.options[opt]}</strong>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setState((prev) => ({ ...prev, completed: false }))}
            >
              질문 카드로 돌아가기
            </button>
          </div>
        </section>
      )}

      <ActivityResultFooter
        programTitle={META.title}
        programHashPath={META.path}
        exportFilename={`miacc-2026-card-${currentCard?.id ?? 'question'}.png`}
        captureRef={captureRef}
        exportButtonLabel="이 질문 카드 저장 (질문·보기만 PNG)"
        disableExport={!currentCard || state.completed}
        sharingQuestions={CARDS_SHARING_QUESTIONS}
        onGoMain={onGoMain}
        onRestart={handleFullReset}
      />
    </main>
  );
};
