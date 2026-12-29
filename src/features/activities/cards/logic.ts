import {
  LIFE_QUESTION_CARDS,
  type CardFilter,
  type CardOptionKey,
  type LifeQuestionCard
} from './data';

export interface CardsState {
  filter: CardFilter;
  deck: string[];
  drawnIds: string[];
  cursor: number;
  answers: Record<string, CardOptionKey>; // 카드별 개인 선택 (PNG에는 제외됨)
  passedIds: string[];
  favorites: string[]; // 질문 ID만 보관 (덱 변경·다시 섞기 시 유지)
  completed: boolean;
}

export const CARD_MAP = new Map<string, LifeQuestionCard>(
  LIFE_QUESTION_CARDS.map((c) => [c.id, c])
);
const VALID_CARD_IDS = new Set(LIFE_QUESTION_CARDS.map((c) => c.id));
const VALID_OPT_KEYS = new Set<CardOptionKey>(['A', 'B', 'C', 'D']);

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
  const firstId = deck[0];
  return {
    filter,
    deck,
    drawnIds: firstId ? [firstId] : [],
    cursor: firstId ? 0 : -1,
    answers: {},
    passedIds: [],
    favorites: preserveFavorites.filter((id) => VALID_CARD_IDS.has(id)),
    completed: false
  };
}

export function getRemainingIds(state: CardsState): string[] {
  const drawnSet = new Set(state.drawnIds);
  return state.deck.filter((id) => !drawnSet.has(id));
}

export function selectCardOption(
  state: CardsState,
  cardId: string,
  opt: CardOptionKey
): CardsState {
  if (!VALID_CARD_IDS.has(cardId) || !VALID_OPT_KEYS.has(opt)) return state;
  return {
    ...state,
    answers: { ...state.answers, [cardId]: opt },
    passedIds: state.passedIds.filter((id) => id !== cardId)
  };
}

export function drawNextCard(state: CardsState): CardsState {
  if (state.cursor + 1 < state.drawnIds.length) {
    return { ...state, cursor: state.cursor + 1 };
  }
  const remaining = getRemainingIds(state);
  if (remaining.length === 0) return state;

  const nextId = remaining[0];
  const nextDrawn = [...state.drawnIds, nextId];
  return {
    ...state,
    drawnIds: nextDrawn,
    cursor: nextDrawn.length - 1
  };
}

export function goPrevCard(state: CardsState): CardsState {
  if (state.cursor <= 0) return state;
  return { ...state, cursor: state.cursor - 1 };
}

export function passCurrentCard(state: CardsState): CardsState {
  const currentId = state.cursor >= 0 ? state.drawnIds[state.cursor] : null;
  if (!currentId) return state;

  const nextAnswers = { ...state.answers };
  delete nextAnswers[currentId];

  const nextPassed = state.passedIds.includes(currentId)
    ? state.passedIds
    : [...state.passedIds, currentId];

  return drawNextCard({
    ...state,
    answers: nextAnswers,
    passedIds: nextPassed
  });
}

export function jumpToCardId(state: CardsState, targetId: string): CardsState {
  if (!VALID_CARD_IDS.has(targetId)) return state;
  const card = CARD_MAP.get(targetId)!;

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
    return { ...working, cursor: existingIdx, completed: false };
  }

  const nextDrawn = [...working.drawnIds, targetId];
  return {
    ...working,
    drawnIds: nextDrawn,
    cursor: nextDrawn.length - 1,
    completed: false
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
  return createDeckState(filter, state.favorites, rng);
}

export function reshuffleDeck(
  state: CardsState,
  rng: () => number = Math.random
): CardsState {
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
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!VALID_CARD_IDS.has(k) || !VALID_OPT_KEYS.has(v as CardOptionKey)) return false;
  }
  if (!Array.isArray(s.passedIds) || !Array.isArray(s.favorites)) return false;
  if (typeof s.completed !== 'boolean') return false;
  return true;
}
