import {
  BIBLE_OPTION_KEYS,
  BIBLE_SITUATIONS,
  BIBLE_SITUATION_MAP,
  type BibleOptionKey,
  type BibleSituation
} from './data';

export type BibleAnswerValue = BibleOptionKey | 'PASS';

export interface BibleState {
  step: 'play' | 'result';
  currentIndex: number;
  answers: Record<string, BibleAnswerValue>;
  selectedForExport: string[];
}

export interface BibleResultRow {
  situation: BibleSituation;
  chosenKey: BibleOptionKey;
  chosenText: string;
}

const VALID_IDS = new Set(BIBLE_SITUATIONS.map((s) => s.id));
const VALID_OPT_KEYS = new Set<BibleOptionKey>(BIBLE_OPTION_KEYS);

export function createInitialBibleState(): BibleState {
  return {
    step: 'play',
    currentIndex: 0,
    answers: {},
    selectedForExport: []
  };
}

export function recordBibleAnswer(
  state: BibleState,
  situationId: string,
  value: BibleAnswerValue
): BibleState {
  if (!VALID_IDS.has(situationId)) return state;
  if (value !== 'PASS' && !VALID_OPT_KEYS.has(value)) return state;

  const nextSelected = new Set(state.selectedForExport);
  if (value === 'PASS') {
    nextSelected.delete(situationId);
  } else {
    nextSelected.add(situationId);
  }

  return {
    ...state,
    answers: { ...state.answers, [situationId]: value },
    selectedForExport: Array.from(nextSelected)
  };
}

export function getBibleResultRows(state: BibleState): BibleResultRow[] {
  const rows: BibleResultRow[] = [];
  for (const sit of BIBLE_SITUATIONS) {
    const ans = state.answers[sit.id];
    if (!ans || ans === 'PASS') continue;
    rows.push({
      situation: sit,
      chosenKey: ans,
      chosenText: sit.options[ans]
    });
  }
  return rows;
}

export function getBibleProgress(state: BibleState): {
  total: number;
  chosenCount: number;
  passCount: number;
  progressedCount: number;
} {
  let chosenCount = 0;
  let passCount = 0;
  for (const sit of BIBLE_SITUATIONS) {
    const ans = state.answers[sit.id];
    if (ans === 'PASS') passCount += 1;
    else if (ans) chosenCount += 1;
  }
  return {
    total: BIBLE_SITUATIONS.length,
    chosenCount,
    passCount,
    progressedCount: chosenCount + passCount
  };
}

export function isValidBibleState(raw: unknown): raw is BibleState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'play' && s.step !== 'result') return false;
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    s.currentIndex >= BIBLE_SITUATIONS.length
  ) {
    return false;
  }
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!BIBLE_SITUATION_MAP.has(k)) return false;
    if (v === 'PASS') continue;
    if (typeof v !== 'string' || !VALID_OPT_KEYS.has(v as BibleOptionKey)) return false;
  }
  if (
    !Array.isArray(s.selectedForExport) ||
    !s.selectedForExport.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  return true;
}
