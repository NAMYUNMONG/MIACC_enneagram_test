import { LIFE_QUESTION_CARDS, type CardFilter, type LifeQuestionCard } from './data';

export interface CardsState {
  filter: CardFilter;
  deck: string[]; // 현재 덱의 전체 카드 순서 (필터 기준)
  drawnIds: string[]; // 지금까지 뽑혀서 소진된 카드 ID 목록 (히스토리 순서)
  cursor: number; // drawnIds 내 현재 보고 있는 인덱스 (-1이면 아직 뽑지 않음)
  passedIds: string[]; // 패스한 카드 ID (drawnIds에도 포함되어 소진 처리)
  favorites: string[]; // 즐겨찾기 카드 ID (덱 변경·다시 섞기 시 유지!)
}

export const CARD_MAP = new Map<string, LifeQuestionCard>(
  LIFE_QUESTION_CARDS.map((c) => [c.id, c])
);
const VALID_CARD_IDS = new Set(LIFE_QUESTION_CARDS.map((c) => c.id));

function shuffleIds(ids: string[], rng: () => number): string[] {
  const copy = ids.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCardsForFilter(filter: CardFilter): LifeQuestionCard[] {
  if (filter === 'ALL') return LIFE_QUESTION_CARDS;
  return LIFE_QUESTION_CARDS.filter((c) => c.level === filter);
}

export function createDeckState(
  filter: CardFilter = 'ALL',
  preserveFavorites: string[] = [],
  rng: () => number = Math.random
): CardsState {
  const deck = shuffleIds(
    getCardsForFilter(filter).map((c) => c.id),
    rng
  );
  // 시작 시 첫 카드 1장을 바로 열어 보여줌
  const firstId = deck[0];
  return {
    filter,
    deck,
    drawnIds: firstId ? [firstId] : [],
    cursor: firstId ? 0 : -1,
    passedIds: [],
    favorites: preserveFavorites.filter((id) => VALID_CARD_IDS.has(id))
  };
}

export function getRemainingIds(state: CardsState): string[] {
  const drawnSet = new Set(state.drawnIds);
  return state.deck.filter((id) => !drawnSet.has(id));
}

export function drawNextCard(state: CardsState): CardsState {
  // 히스토리에서 이전 카드를 보고 있었다면 소진 수를 늘리지 않고 앞으로 이동
  if (state.cursor + 1 < state.drawnIds.length) {
    return { ...state, cursor: state.cursor + 1 };
  }

  const remaining = getRemainingIds(state);
  if (remaining.length === 0) {
    return state;
  }

  const nextId = remaining[0];
  const nextDrawn = [...state.drawnIds, nextId];
  return {
    ...state,
    drawnIds: nextDrawn,
    cursor: nextDrawn.length - 1
  };
}

export function goPrevCard(state: CardsState): CardsState {
  // 이전 카드를 다시 보는 동작은 drawnIds(소진 수)를 늘리지 않음
  if (state.cursor <= 0) return state;
  return { ...state, cursor: state.cursor - 1 };
}

export function passCurrentCard(state: CardsState): CardsState {
  const currentId = state.cursor >= 0 ? state.drawnIds[state.cursor] : null;
  if (!currentId) return state;

  const nextPassed = state.passedIds.includes(currentId)
    ? state.passedIds
    : [...state.passedIds, currentId];

  const withPass: CardsState = {
    ...state,
    passedIds: nextPassed
  };
  return drawNextCard(withPass);
}

export function jumpToCardId(state: CardsState, targetId: string): CardsState {
  if (!VALID_CARD_IDS.has(targetId)) return state;
  const card = CARD_MAP.get(targetId)!;

  // 현재 필터에 없는 카드 ID를 직접 고르면 전체 덱으로 확장해 열되 기존 즐겨찾기는 유지
  let working = state;
  if (!state.deck.includes(targetId)) {
    const allIds = LIFE_QUESTION_CARDS.map((c) => c.id);
    const drawnSet = new Set(state.drawnIds);
    const rest = allIds.filter((id) => !drawnSet.has(id));
    working = {
      ...state,
      filter: card.level === state.filter ? state.filter : 'ALL',
      deck: [...state.drawnIds, ...rest]
    };
  }

  const existingIdx = working.drawnIds.indexOf(targetId);
  if (existingIdx >= 0) {
    return { ...working, cursor: existingIdx };
  }

  const nextDrawn = [...working.drawnIds, targetId];
  return {
    ...working,
    drawnIds: nextDrawn,
    cursor: nextDrawn.length - 1
  };
}

export function toggleFavoriteCard(state: CardsState, cardId: string): CardsState {
  if (!VALID_CARD_IDS.has(cardId)) return state;
  const exists = state.favorites.includes(cardId);
  return {
    ...state,
    favorites: exists
      ? state.favorites.filter((id) => id !== cardId)
      : [...state.favorites, cardId]
  };
}

export function changeDeckFilter(
  state: CardsState,
  filter: CardFilter,
  rng: () => number = Math.random
): CardsState {
  // 덱 변경 시 즐겨찾기 유지!
  return createDeckState(filter, state.favorites, rng);
}

export function reshuffleDeck(
  state: CardsState,
  rng: () => number = Math.random
): CardsState {
  // 다시 섞기 시 즐겨찾기 유지!
  return createDeckState(state.filter, state.favorites, rng);
}

export function isValidCardsState(raw: unknown): raw is CardsState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.filter !== 'ALL' && s.filter !== 'A' && s.filter !== 'B' && s.filter !== 'C') return false;
  if (!Array.isArray(s.deck) || !s.deck.every((id) => typeof id === 'string' && VALID_CARD_IDS.has(id))) {
    return false;
  }
  if (!Array.isArray(s.drawnIds) || !s.drawnIds.every((id) => typeof id === 'string' && VALID_CARD_IDS.has(id))) {
    return false;
  }
  if (typeof s.cursor !== 'number' || !Number.isInteger(s.cursor)) return false;
  if (!Array.isArray(s.passedIds) || !Array.isArray(s.favorites)) return false;
  return true;
}
