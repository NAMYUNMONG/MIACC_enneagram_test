import { BALANCE_QUESTIONS, type BalanceQuestion } from './data';

export type BalanceMode = 'sync' | 'random';
export type BalanceAnswer = 'A' | 'B' | 'PASS';

export interface BalanceState {
  mode: BalanceMode;
  order: string[]; // question IDs
  currentIndex: number;
  answers: Record<string, BalanceAnswer>;
  completed: boolean;
  selectedForExport: string[]; // question IDs selected to include in PNG
}

const VALID_IDS = new Set(BALANCE_QUESTIONS.map((q) => q.id));
export const BALANCE_QUESTION_MAP = new Map<string, BalanceQuestion>(
  BALANCE_QUESTIONS.map((q) => [q.id, q])
);

export function createBalanceOrder(mode: BalanceMode, rng: () => number = Math.random): string[] {
  const ids = BALANCE_QUESTIONS.map((q) => q.id);
  if (mode === 'sync') return ids;
  const copy = ids.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialBalanceState(
  mode: BalanceMode = 'sync',
  rng: () => number = Math.random
): BalanceState {
  return {
    mode,
    order: createBalanceOrder(mode, rng),
    currentIndex: 0,
    answers: {},
    completed: false,
    selectedForExport: []
  };
}

export function recordBalanceChoice(
  state: BalanceState,
  questionId: string,
  choice: BalanceAnswer
): BalanceState {
  if (!VALID_IDS.has(questionId)) return state;
  const nextAnswers = { ...state.answers, [questionId]: choice };
  const nextSelected = new Set(state.selectedForExport);
  if (choice === 'A' || choice === 'B') {
    nextSelected.add(questionId);
  } else {
    nextSelected.delete(questionId);
  }
  return {
    ...state,
    answers: nextAnswers,
    selectedForExport: Array.from(nextSelected)
  };
}

export function getBalanceSummary(state: BalanceState) {
  const chosenItems: Array<{
    question: BalanceQuestion;
    choice: 'A' | 'B';
    chosenText: string;
  }> = [];
  let passCount = 0;

  // 고정 번호 순서(01~12)로 깔끔하게 정리
  for (const q of BALANCE_QUESTIONS) {
    const ans = state.answers[q.id];
    if (ans === 'A' || ans === 'B') {
      chosenItems.push({
        question: q,
        choice: ans,
        chosenText: ans === 'A' ? q.optionA : q.optionB
      });
    } else if (ans === 'PASS') {
      passCount += 1;
    }
  }

  return {
    chosenItems,
    chosenCount: chosenItems.length,
    passCount,
    totalAnswered: chosenItems.length + passCount
  };
}

export function isValidBalanceState(raw: unknown): raw is BalanceState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.mode !== 'sync' && s.mode !== 'random') return false;
  if (!Array.isArray(s.order) || s.order.length !== BALANCE_QUESTIONS.length) return false;
  if (!s.order.every((id) => typeof id === 'string' && VALID_IDS.has(id))) return false;
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    s.currentIndex >= BALANCE_QUESTIONS.length
  ) {
    return false;
  }
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!VALID_IDS.has(k) || (v !== 'A' && v !== 'B' && v !== 'PASS')) return false;
  }
  if (typeof s.completed !== 'boolean') return false;
  if (!Array.isArray(s.selectedForExport)) return false;
  return true;
}
