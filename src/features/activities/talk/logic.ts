import {
  TALK_QUESTIONS,
  TALK_QUESTION_MAP,
  type TalkOptionKey,
  type TalkQuestion,
  type TalkStage
} from './data';

export type TalkModeFilter = 'all' | 'balance' | 'cards';
export type TalkStageFilter = 'ALL' | TalkStage;
export type TalkCountOption = 5 | 10 | 20 | 'ALL';
export type TalkOrderMode = 'sync' | 'random';
export type TalkAnswerValue = TalkOptionKey | 'PASS';

export interface TalkState {
  step: 'setup' | 'play' | 'result';
  modeFilter: TalkModeFilter;
  stageFilter: TalkStageFilter;
  countOption: TalkCountOption;
  orderMode: TalkOrderMode;
  deck: string[]; // 출제된 T01~T50 목록
  currentIndex: number;
  answers: Record<string, TalkAnswerValue>;
  favorites: string[]; // 즐겨찾기된 T01~T50 ID
  selectedForExport: string[]; // 결과 이미지에 포함할 T01~T50 ID
}

export interface TalkResultRow {
  question: TalkQuestion;
  chosenKey: TalkOptionKey;
  chosenText: string;
}

const VALID_IDS = new Set(TALK_QUESTIONS.map((q) => q.id));

export function shuffleStrings(ids: string[], rng: () => number = Math.random): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getFilteredPool(
  modeFilter: TalkModeFilter,
  stageFilter: TalkStageFilter
): TalkQuestion[] {
  return TALK_QUESTIONS.filter((q) => {
    if (modeFilter !== 'all' && q.choiceType !== modeFilter) return false;
    if (stageFilter !== 'ALL' && q.stage !== stageFilter) return false;
    return true;
  });
}

export function getAvailableCountOptions(poolSize: number): TalkCountOption[] {
  const opts: TalkCountOption[] = [];
  if (poolSize >= 5) opts.push(5);
  if (poolSize >= 10) opts.push(10);
  if (poolSize >= 20) opts.push(20);
  opts.push('ALL');
  return opts;
}

export function normalizeCountOption(
  desired: TalkCountOption,
  poolSize: number
): TalkCountOption {
  if (desired === 'ALL') return 'ALL';
  if (desired > poolSize) return 'ALL';
  return desired;
}

export function buildTalkDeck(
  modeFilter: TalkModeFilter,
  stageFilter: TalkStageFilter,
  countOption: TalkCountOption,
  orderMode: TalkOrderMode,
  rng: () => number = Math.random
): string[] {
  const pool = getFilteredPool(modeFilter, stageFilter).map((q) => q.id);
  const ordered = orderMode === 'random' ? shuffleStrings(pool, rng) : pool;
  if (countOption === 'ALL' || countOption >= ordered.length) {
    return ordered;
  }
  return ordered.slice(0, countOption);
}

export function createInitialTalkState(presetMode: TalkModeFilter = 'all'): TalkState {
  const defaultCount: TalkCountOption = 10;
  const deck = buildTalkDeck(presetMode, 'ALL', defaultCount, 'sync');
  return {
    step: 'setup',
    modeFilter: presetMode,
    stageFilter: 'ALL',
    countOption: defaultCount,
    orderMode: 'sync',
    deck,
    currentIndex: 0,
    answers: {},
    favorites: [],
    selectedForExport: []
  };
}

export function startTalkSession(
  prev: TalkState,
  modeFilter: TalkModeFilter,
  stageFilter: TalkStageFilter,
  countOption: TalkCountOption,
  orderMode: TalkOrderMode,
  rng: () => number = Math.random
): TalkState {
  const poolSize = getFilteredPool(modeFilter, stageFilter).length;
  const normalizedCount = normalizeCountOption(countOption, poolSize);
  const deck = buildTalkDeck(modeFilter, stageFilter, normalizedCount, orderMode, rng);
  return {
    ...prev,
    step: 'play',
    modeFilter,
    stageFilter,
    countOption: normalizedCount,
    orderMode,
    deck,
    currentIndex: 0
  };
}

export function recordTalkAnswer(
  state: TalkState,
  questionId: string,
  value: TalkAnswerValue
): TalkState {
  const q = TALK_QUESTION_MAP.get(questionId);
  if (!q) return state;
  if (value !== 'PASS' && !q.options.some((o) => o.key === value)) {
    return state;
  }

  const nextSelected = new Set(state.selectedForExport);
  if (value === 'PASS') {
    nextSelected.delete(questionId);
  } else {
    nextSelected.add(questionId);
  }

  return {
    ...state,
    answers: { ...state.answers, [questionId]: value },
    selectedForExport: Array.from(nextSelected)
  };
}

export function toggleTalkFavorite(state: TalkState, questionId: string): TalkState {
  if (!VALID_IDS.has(questionId)) return state;
  const exists = state.favorites.includes(questionId);
  return {
    ...state,
    favorites: exists
      ? state.favorites.filter((id) => id !== questionId)
      : [...state.favorites, questionId]
  };
}

export function getTalkProgress(state: TalkState): {
  total: number;
  progressedCount: number;
  chosenCount: number;
  passCount: number;
} {
  let chosenCount = 0;
  let passCount = 0;
  for (const id of state.deck) {
    const ans = state.answers[id];
    if (ans === 'PASS') {
      passCount += 1;
    } else if (ans) {
      chosenCount += 1;
    }
  }
  return {
    total: state.deck.length,
    progressedCount: chosenCount + passCount,
    chosenCount,
    passCount
  };
}

export function getTalkResultRows(state: TalkState): TalkResultRow[] {
  const rows: TalkResultRow[] = [];
  const seen = new Set<string>();
  const orderedIds = [...state.deck, ...Object.keys(state.answers)];

  for (const id of orderedIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const ans = state.answers[id];
    if (!ans || ans === 'PASS') continue;
    const q = TALK_QUESTION_MAP.get(id);
    if (!q) continue;
    const opt = q.options.find((o) => o.key === ans);
    if (!opt) continue;
    rows.push({
      question: q,
      chosenKey: ans,
      chosenText: opt.text
    });
  }
  return rows;
}

export function isValidTalkState(raw: unknown): raw is TalkState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'setup' && s.step !== 'play' && s.step !== 'result') return false;
  if (s.modeFilter !== 'all' && s.modeFilter !== 'balance' && s.modeFilter !== 'cards') {
    return false;
  }
  if (
    s.stageFilter !== 'ALL' &&
    s.stageFilter !== 1 &&
    s.stageFilter !== 2 &&
    s.stageFilter !== 3 &&
    s.stageFilter !== 4 &&
    s.stageFilter !== 5
  ) {
    return false;
  }
  if (
    s.countOption !== 5 &&
    s.countOption !== 10 &&
    s.countOption !== 20 &&
    s.countOption !== 'ALL'
  ) {
    return false;
  }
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
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    const q = TALK_QUESTION_MAP.get(k);
    if (!q) return false;
    if (v === 'PASS') continue;
    if (typeof v !== 'string' || !q.options.some((o) => o.key === v)) return false;
  }
  if (
    !Array.isArray(s.favorites) ||
    !s.favorites.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  if (
    !Array.isArray(s.selectedForExport) ||
    !s.selectedForExport.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  return true;
}
