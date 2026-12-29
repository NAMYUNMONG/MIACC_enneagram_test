import type { EnneagramTypeId } from '../../../lib/types';
import {
  LIKELY_FIXED_BLOCKS,
  LIKELY_QUESTIONS,
  LIKELY_QUESTION_MAP,
  type LikelyQuestion
} from './data';

export type LikelyCountOption = 9 | 18 | 36;
export type LikelyOrderMode = 'sync' | 'random';

export interface LikelyState {
  step: 'setup' | 'play' | 'result';
  countOption: LikelyCountOption;
  orderMode: LikelyOrderMode;
  revealTypeEnabled: boolean; // 기본 켜짐 (지목 후 유형 공개)
  favoritesOnlyMode: boolean; // 즐겨찾기 전용 다시보기 여부
  deck: string[]; // 출제된 MLE01~MLE36 목록
  currentIndex: number;
  viewedIds: string[]; // 중복 없이 함께 본 질문 ID
  passedIds: string[]; // 패스한 질문 ID
  favorites: string[]; // 즐겨찾기된 MLE01~MLE36 ID
}

const VALID_IDS = new Set(LIKELY_QUESTIONS.map((q) => q.id));
const ALL_TYPES: EnneagramTypeId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function shuffleStrings(ids: string[], rng: () => number = Math.random): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 9·18·36문항 균형 출제 덱 생성:
 * - 9문항을 1묶음(1~9번 유형 각 1회)으로 구성 (9=1묶음, 18=2묶음, 36=4묶음)
 * - 같은 순서('sync'): 지시서의 고정 4묶음에서 필요한 묶음 수만 순서대로 사용
 * - 무작위('random'): 유형별 4개를 먼저 각각 섞고, 묶음마다 1개씩 뽑아 묶음 내 재셔플.
 *   묶음 경계에서 같은 유형이 연속되면 다음 묶음 첫 항목을 다른 항목과 교환.
 */
export function buildLikelyDeck(
  countOption: LikelyCountOption,
  orderMode: LikelyOrderMode,
  rng: () => number = Math.random
): string[] {
  const blockCount = countOption / 9;

  if (orderMode === 'sync') {
    const result: string[] = [];
    for (let b = 0; b < blockCount; b++) {
      result.push(...LIKELY_FIXED_BLOCKS[b]);
    }
    return result;
  }

  // 유형별 4문항씩 그룹화 후 각각 셔플
  const perTypePools = new Map<EnneagramTypeId, string[]>();
  for (const t of ALL_TYPES) {
    const ids = LIKELY_QUESTIONS.filter((q) => q.type === t).map((q) => q.id);
    perTypePools.set(t, shuffleStrings(ids, rng));
  }

  const result: string[] = [];
  let prevLastType: EnneagramTypeId | null = null;

  for (let b = 0; b < blockCount; b++) {
    const rawBlock = ALL_TYPES.map((t) => perTypePools.get(t)![b]);
    const block = shuffleStrings(rawBlock, rng);

    // 묶음 경계 연속 유형 방지
    if (prevLastType !== null) {
      const firstType = LIKELY_QUESTION_MAP.get(block[0])?.type;
      if (firstType === prevLastType) {
        const swapIdx = block.findIndex(
          (id, idx) => idx > 0 && LIKELY_QUESTION_MAP.get(id)?.type !== prevLastType
        );
        if (swapIdx > 0) {
          [block[0], block[swapIdx]] = [block[swapIdx], block[0]];
        }
      }
    }

    prevLastType = LIKELY_QUESTION_MAP.get(block[block.length - 1])?.type ?? null;
    result.push(...block);
  }

  return result;
}

export function createInitialLikelyState(): LikelyState {
  const deck = buildLikelyDeck(9, 'random');
  return {
    step: 'setup',
    countOption: 9,
    orderMode: 'random',
    revealTypeEnabled: true,
    favoritesOnlyMode: false,
    deck,
    currentIndex: 0,
    viewedIds: [],
    passedIds: [],
    favorites: []
  };
}

export function startLikelySession(
  prev: LikelyState,
  countOption: LikelyCountOption,
  orderMode: LikelyOrderMode,
  revealTypeEnabled: boolean,
  rng: () => number = Math.random
): LikelyState {
  const deck = buildLikelyDeck(countOption, orderMode, rng);
  const firstId = deck[0];
  return {
    ...prev,
    step: 'play',
    countOption,
    orderMode,
    revealTypeEnabled,
    favoritesOnlyMode: false,
    deck,
    currentIndex: 0,
    viewedIds: firstId ? [firstId] : [],
    passedIds: []
  };
}

/** 즐겨찾기 전용 다시보기 (균등 배정 대상 제외, 저장한 카드만 사용) */
export function startLikelyFavoritesSession(prev: LikelyState): LikelyState {
  const favDeck = prev.favorites.filter((id) => VALID_IDS.has(id));
  if (favDeck.length === 0) return prev;
  return {
    ...prev,
    step: 'play',
    favoritesOnlyMode: true,
    deck: favDeck,
    currentIndex: 0,
    viewedIds: [favDeck[0]],
    passedIds: []
  };
}

/** 진행 중인 덱 범위 안에서만 ID 이동 허용 */
export function jumpToLikelyIdInDeck(
  state: LikelyState,
  id: string
): { state: LikelyState; found: boolean } {
  const idx = state.deck.indexOf(id);
  if (idx < 0) {
    return { state, found: false };
  }
  const nextViewed = state.viewedIds.includes(id) ? state.viewedIds : [...state.viewedIds, id];
  return {
    state: {
      ...state,
      step: 'play',
      currentIndex: idx,
      viewedIds: nextViewed
    },
    found: true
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

/** 현재 문항 패스: 소진 처리 후 다음 문항으로 이동(마지막이면 종료) */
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
  if (s.countOption !== 9 && s.countOption !== 18 && s.countOption !== 36) return false;
  if (s.orderMode !== 'sync' && s.orderMode !== 'random') return false;
  if (typeof s.revealTypeEnabled !== 'boolean') return false;
  if (typeof s.favoritesOnlyMode !== 'boolean') return false;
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
