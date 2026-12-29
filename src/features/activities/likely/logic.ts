import {
  LIKELY_CATEGORIES,
  LIKELY_QUESTIONS,
  LIKELY_QUESTION_MAP,
  type LikelyCategory,
  type LikelyQuestion
} from './data';

export type LikelyCategoryFilter = 'ALL' | LikelyCategory;
export type LikelyCountOption = 5 | 10 | 'ALL';
export type LikelyOrderMode = 'sync' | 'random';

export interface LikelyState {
  step: 'setup' | 'play' | 'result';
  categoryFilter: LikelyCategoryFilter;
  countOption: LikelyCountOption;
  orderMode: LikelyOrderMode;
  deck: string[]; // 출제된 ML01~ML30 ID 목록
  currentIndex: number;
  viewedIds: string[]; // 중복 없이 함께 본 질문 ID
  passedIds: string[]; // 패스한 질문 ID
  favorites: string[]; // 즐겨찾기된 질문 ID
}

const VALID_IDS = new Set(LIKELY_QUESTIONS.map((q) => q.id));
const VALID_CATEGORIES = new Set<string>(LIKELY_CATEGORIES.map((c) => c.name));

export function shuffleLikelyIds(ids: string[], rng: () => number = Math.random): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getLikelyPool(categoryFilter: LikelyCategoryFilter): LikelyQuestion[] {
  if (categoryFilter === 'ALL') return LIKELY_QUESTIONS;
  return LIKELY_QUESTIONS.filter((q) => q.category === categoryFilter);
}

export function getLikelyCountOptions(poolSize: number): LikelyCountOption[] {
  const opts: LikelyCountOption[] = [];
  if (poolSize >= 5) opts.push(5);
  if (poolSize >= 10) opts.push(10);
  opts.push('ALL');
  return opts;
}

export function normalizeLikelyCount(
  desired: LikelyCountOption,
  poolSize: number
): LikelyCountOption {
  if (desired === 'ALL') return 'ALL';
  if (desired > poolSize) return 'ALL';
  return desired;
}

/**
 * 5개 빠른 시작(전체 카테고리 + 5개): 각 5개 분야에서 1장씩 뽑아 섞음
 */
export function buildLikelyDeck(
  categoryFilter: LikelyCategoryFilter,
  countOption: LikelyCountOption,
  orderMode: LikelyOrderMode,
  rng: () => number = Math.random
): string[] {
  if (categoryFilter === 'ALL' && countOption === 5 && orderMode === 'random') {
    const pickedPerCategory = LIKELY_CATEGORIES.map((cat) => {
      const catIds = LIKELY_QUESTIONS.filter((q) => q.category === cat.name).map((q) => q.id);
      const idx = Math.floor(rng() * catIds.length);
      return catIds[idx];
    });
    return shuffleLikelyIds(pickedPerCategory, rng);
  }

  const poolIds = getLikelyPool(categoryFilter).map((q) => q.id);
  const ordered = orderMode === 'random' ? shuffleLikelyIds(poolIds, rng) : poolIds;
  if (countOption === 'ALL' || countOption >= ordered.length) {
    return ordered;
  }
  return ordered.slice(0, countOption);
}

export function createInitialLikelyState(): LikelyState {
  const deck = buildLikelyDeck('ALL', 5, 'random');
  return {
    step: 'setup',
    categoryFilter: 'ALL',
    countOption: 5,
    orderMode: 'random',
    deck,
    currentIndex: 0,
    viewedIds: [],
    passedIds: [],
    favorites: []
  };
}

export function startLikelySession(
  prev: LikelyState,
  categoryFilter: LikelyCategoryFilter,
  countOption: LikelyCountOption,
  orderMode: LikelyOrderMode,
  rng: () => number = Math.random
): LikelyState {
  const poolSize = getLikelyPool(categoryFilter).length;
  const normalizedCount = normalizeLikelyCount(countOption, poolSize);
  const deck = buildLikelyDeck(categoryFilter, normalizedCount, orderMode, rng);
  const firstId = deck[0];
  return {
    ...prev,
    step: 'play',
    categoryFilter,
    countOption: normalizedCount,
    orderMode,
    deck,
    currentIndex: 0,
    viewedIds: firstId && !prev.viewedIds.includes(firstId) ? [...prev.viewedIds, firstId] : prev.viewedIds
  };
}

/** 특정 고정 ID(ML01~ML30)를 바로 열기 */
export function openLikelyById(prev: LikelyState, id: string): LikelyState {
  if (!VALID_IDS.has(id)) return prev;
  const existingIdx = prev.deck.indexOf(id);
  let nextDeck = prev.deck;
  let nextIdx = existingIdx;
  if (existingIdx < 0) {
    nextDeck = LIKELY_QUESTIONS.map((q) => q.id);
    nextIdx = nextDeck.indexOf(id);
  }
  const nextViewed = prev.viewedIds.includes(id) ? prev.viewedIds : [...prev.viewedIds, id];
  return {
    ...prev,
    step: 'play',
    deck: nextDeck,
    currentIndex: Math.max(0, nextIdx),
    viewedIds: nextViewed
  };
}

/** 이전/다음 이동 시 viewedIds 중복 집계 방지 */
export function moveLikelyIndex(state: LikelyState, nextIndex: number): LikelyState {
  if (state.deck.length === 0) return state;
  const clamped = Math.max(0, Math.min(state.deck.length - 1, nextIndex));
  const id = state.deck[clamped];
  const nextViewed =
    id && !state.viewedIds.includes(id) ? [...state.viewedIds, id] : state.viewedIds;
  return {
    ...state,
    currentIndex: clamped,
    viewedIds: nextViewed
  };
}

/** 현재 문항 패스: 패스로 소진하고 다음 문항으로 이동(마지막이면 결과로) */
export function passCurrentLikely(state: LikelyState): LikelyState {
  const id = state.deck[state.currentIndex];
  if (!id) return state;
  const nextPassed = state.passedIds.includes(id) ? state.passedIds : [...state.passedIds, id];
  const nextViewed = state.viewedIds.includes(id) ? state.viewedIds : [...state.viewedIds, id];

  if (state.currentIndex + 1 < state.deck.length) {
    const nextId = state.deck[state.currentIndex + 1];
    const withNextViewed =
      nextId && !nextViewed.includes(nextId) ? [...nextViewed, nextId] : nextViewed;
    return {
      ...state,
      currentIndex: state.currentIndex + 1,
      viewedIds: withNextViewed,
      passedIds: nextPassed
    };
  }

  return {
    ...state,
    step: 'result',
    viewedIds: nextViewed,
    passedIds: nextPassed
  };
}

export function toggleLikelyFavorite(state: LikelyState, id: string): LikelyState {
  if (!VALID_IDS.has(id)) return state;
  const exists = state.favorites.includes(id);
  return {
    ...state,
    favorites: exists ? state.favorites.filter((x) => x !== id) : [...state.favorites, id]
  };
}

export function getLikelyTalkedQuestions(state: LikelyState): LikelyQuestion[] {
  const passedSet = new Set(state.passedIds);
  return state.viewedIds
    .filter((id) => !passedSet.has(id))
    .map((id) => LIKELY_QUESTION_MAP.get(id))
    .filter((q): q is LikelyQuestion => Boolean(q));
}

export function getLikelyFavoriteQuestions(state: LikelyState): LikelyQuestion[] {
  return state.favorites
    .map((id) => LIKELY_QUESTION_MAP.get(id))
    .filter((q): q is LikelyQuestion => Boolean(q));
}

export function isValidLikelyState(raw: unknown): raw is LikelyState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'setup' && s.step !== 'play' && s.step !== 'result') return false;
  if (
    s.categoryFilter !== 'ALL' &&
    (typeof s.categoryFilter !== 'string' || !VALID_CATEGORIES.has(s.categoryFilter))
  ) {
    return false;
  }
  if (s.countOption !== 5 && s.countOption !== 10 && s.countOption !== 'ALL') return false;
  if (s.orderMode !== 'sync' && s.orderMode !== 'random') return false;
  if (!Array.isArray(s.deck) || !s.deck.every((id) => typeof id === 'string' && VALID_IDS.has(id))) {
    return false;
  }
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    (s.deck.length > 0 && s.currentIndex >= s.deck.length)
  ) {
    return false;
  }
  if (
    !Array.isArray(s.viewedIds) ||
    !s.viewedIds.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  if (
    !Array.isArray(s.passedIds) ||
    !s.passedIds.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  if (
    !Array.isArray(s.favorites) ||
    !s.favorites.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  return true;
}
