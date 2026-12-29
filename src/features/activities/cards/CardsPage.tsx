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
  type CardFilter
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
  toggleFavoriteCard,
  type CardsState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'cards')!;

interface CardsPageProps {
  onGoMain: () => void;
}

export const CardsPage: React.FC<CardsPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<CardsState>('cards', isValidCardsState));
  const [state, setState] = useState<CardsState>(
    () => initialLoad.current.data ?? createDeckState('ALL')
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [showPicker, setShowPicker] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('cards', state);
  }, [state]);

  const currentId = state.cursor >= 0 ? state.drawnIds[state.cursor] : null;
  const currentCard = currentId ? CARD_MAP.get(currentId) ?? null : null;
  const remaining = getRemainingIds(state);
  const isFavorited = currentId ? state.favorites.includes(currentId) : false;
  const isPassed = currentId ? state.passedIds.includes(currentId) : false;
  const hasNext = state.cursor + 1 < state.drawnIds.length || remaining.length > 0;

  const handleRestartDeck = () => {
    const ok = window.confirm(
      '현재 덱을 초기화하고 다시 섞을까요? (즐겨찾기한 카드는 유지됩니다)'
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
        description="가볍게 알아가기(A), 서로 이해하기(B), 깊이 나누기(C) 3단계 24장 중에서 원하는 깊이를 골라 한 장씩 뽑아 보세요. 카드 번호를 맞춰 모두 같은 질문을 열 수도 있습니다."
        storageAvailable={storageAvailable}
      />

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

        {/* PNG 저장 대상: 현재 질문 카드 1장 */}
        {currentCard && (
          <div
            ref={captureRef}
            className="life-question-card"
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

            {isPassed && (
              <span className="life-card-passed-tag" data-export-hide="true">
                패스한 질문
              </span>
            )}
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
            disabled={remaining.length === 0 && state.cursor + 1 >= state.drawnIds.length}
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
        </div>
      </section>

      <ActivityResultFooter
        programTitle={META.title}
        programHashPath={META.path}
        exportFilename={`miacc-2026-card-${currentCard?.id ?? 'question'}.png`}
        captureRef={captureRef}
        exportButtonLabel="이 질문 카드 1장 저장 (PNG)"
        sharingQuestions={CARDS_SHARING_QUESTIONS}
        onGoMain={onGoMain}
        onRestart={handleFullReset}
      />
    </main>
  );
};
