import {
  MANUAL_MAX_PICKS,
  MANUAL_QUESTIONS,
  type ManualChoiceQuestion,
  type ManualOptionKey
} from './data';

export type ManualQuestionAnswer = 'PASS' | ManualOptionKey[];

export interface ManualState {
  currentIndex: number;
  answers: Record<string, ManualQuestionAnswer>;
  selectedForCard: string[]; // 미리보기에서 공유하기로 선택한 문항 ID
  step: 'quiz' | 'preview';
}

export interface ManualRowDisplay {
  question: ManualChoiceQuestion;
  chosenTexts: string[];
  formattedLine: string; // 예: "일단 들어주세요 / 잠시 시간을 주세요"
}

const VALID_IDS = new Set(MANUAL_QUESTIONS.map((q) => q.id));
const VALID_OPT_KEYS = new Set<ManualOptionKey>(['A', 'B', 'C', 'D']);

export function createInitialManualState(): ManualState {
  return {
    currentIndex: 0,
    answers: {},
    selectedForCard: [],
    step: 'quiz'
  };
}

/**
 * 보기(A~D) 토글:
 * - 최대 2개까지 선택 가능
 * - 'PASS' 상태였다면 PASS를 해제하고 해당 보기 1개 선택으로 전환
 * - 2개 초과 시도 시 limitReached=true 반환
 */
export function toggleManualOption(
  state: ManualState,
  questionId: string,
  optKey: ManualOptionKey
): { state: ManualState; limitReached: boolean } {
  if (!VALID_IDS.has(questionId) || !VALID_OPT_KEYS.has(optKey)) {
    return { state, limitReached: false };
  }

  const prevAns = state.answers[questionId];
  const currentList: ManualOptionKey[] = Array.isArray(prevAns) ? prevAns : [];

  if (currentList.includes(optKey)) {
    const nextList = currentList.filter((k) => k !== optKey);
    const nextAnswers = { ...state.answers };
    const nextSelected = new Set(state.selectedForCard);
    if (nextList.length === 0) {
      delete nextAnswers[questionId];
      nextSelected.delete(questionId);
    } else {
      nextAnswers[questionId] = nextList;
    }
    return {
      state: {
        ...state,
        answers: nextAnswers,
        selectedForCard: Array.from(nextSelected)
      },
      limitReached: false
    };
  }

  if (currentList.length >= MANUAL_MAX_PICKS) {
    return { state, limitReached: true };
  }

  const nextList = [...currentList, optKey];
  const nextSelected = new Set(state.selectedForCard);
  nextSelected.add(questionId);

  return {
    state: {
      ...state,
      answers: { ...state.answers, [questionId]: nextList },
      selectedForCard: Array.from(nextSelected)
    },
    limitReached: false
  };
}

/**
 * '해당 없음 · 패스' 선택:
 * - 다른 보기(A~D)와 함께 저장하지 않고 단독 'PASS'로 저장
 */
export function selectManualPass(state: ManualState, questionId: string): ManualState {
  if (!VALID_IDS.has(questionId)) return state;
  return {
    ...state,
    answers: { ...state.answers, [questionId]: 'PASS' },
    selectedForCard: state.selectedForCard.filter((id) => id !== questionId)
  };
}

export function getAnsweredManualRows(
  answers: Record<string, ManualQuestionAnswer>
): ManualRowDisplay[] {
  const rows: ManualRowDisplay[] = [];
  for (const q of MANUAL_QUESTIONS) {
    const ans = answers[q.id];
    if (Array.isArray(ans) && ans.length > 0) {
      const chosenTexts = ans.map((k) => q.options[k]);
      rows.push({
        question: q,
        chosenTexts,
        formattedLine: chosenTexts.join(' / ')
      });
    }
  }
  return rows;
}

export function getSelectedManualRows(state: ManualState): ManualRowDisplay[] {
  const selectedSet = new Set(state.selectedForCard);
  return getAnsweredManualRows(state.answers).filter((r) => selectedSet.has(r.question.id));
}

export function isValidManualState(raw: unknown): raw is ManualState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'quiz' && s.step !== 'preview') return false;
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    s.currentIndex >= MANUAL_QUESTIONS.length
  ) {
    return false;
  }
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!VALID_IDS.has(k)) return false;
    if (v === 'PASS') continue;
    if (
      !Array.isArray(v) ||
      v.length === 0 ||
      v.length > MANUAL_MAX_PICKS ||
      !v.every((x) => VALID_OPT_KEYS.has(x as ManualOptionKey))
    ) {
      return false;
    }
  }
  if (!Array.isArray(s.selectedForCard)) return false;
  return true;
}
