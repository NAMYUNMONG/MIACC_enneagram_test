import { VALUE_ITEMS, type ValueItem } from './data';

export type ValuesStep = 'pick5' | 'pick3' | 'pick1' | 'result';

export interface ValuesState {
  step: ValuesStep;
  pick5: string[]; // 15개 중 5개
  pick3: string[]; // pick5 중 3개
  pick1: string | null; // pick3 중 1개
}

export interface ToggleOutcome {
  state: ValuesState;
  limitReached: boolean;
}

export const VALUE_MAP = new Map<string, ValueItem>(VALUE_ITEMS.map((v) => [v.id, v]));
const VALID_IDS = new Set(VALUE_ITEMS.map((v) => v.id));

export function createInitialValuesState(): ValuesState {
  return {
    step: 'pick5',
    pick5: [],
    pick3: [],
    pick1: null
  };
}

/**
 * 1단계(5개 선택) 토글:
 * - 이미 선택된 항목을 누르면 해제하며, 뒤 단계(pick3, pick1)에서 유효하지 않게 된 선택만 자동 정리
 * - 5개 상한에 도달한 상태에서 새 항목을 누르면 변경하지 않고 limitReached=true 반환
 */
export function togglePick5(state: ValuesState, id: string): ToggleOutcome {
  if (!VALID_IDS.has(id)) return { state, limitReached: false };
  const exists = state.pick5.includes(id);

  if (exists) {
    const nextPick5 = state.pick5.filter((x) => x !== id);
    const pick5Set = new Set(nextPick5);
    const nextPick3 = state.pick3.filter((x) => pick5Set.has(x));
    const nextPick1 = state.pick1 && nextPick3.includes(state.pick1) ? state.pick1 : null;
    return {
      state: {
        ...state,
        pick5: nextPick5,
        pick3: nextPick3,
        pick1: nextPick1
      },
      limitReached: false
    };
  }

  if (state.pick5.length >= 5) {
    return { state, limitReached: true };
  }

  return {
    state: {
      ...state,
      pick5: [...state.pick5, id]
    },
    limitReached: false
  };
}

/**
 * 2단계(3개 선택) 토글:
 * - pick5에 포함된 항목만 선택 가능
 * - 해제 시 pick1이 해당 항목이었다면 자동 정리
 */
export function togglePick3(state: ValuesState, id: string): ToggleOutcome {
  if (!state.pick5.includes(id)) return { state, limitReached: false };
  const exists = state.pick3.includes(id);

  if (exists) {
    const nextPick3 = state.pick3.filter((x) => x !== id);
    const nextPick1 = state.pick1 === id ? null : state.pick1;
    return {
      state: {
        ...state,
        pick3: nextPick3,
        pick1: nextPick1
      },
      limitReached: false
    };
  }

  if (state.pick3.length >= 3) {
    return { state, limitReached: true };
  }

  return {
    state: {
      ...state,
      pick3: [...state.pick3, id]
    },
    limitReached: false
  };
}

/**
 * 3단계(1개 선택):
 * - pick3에 포함된 항목만 선택 가능
 */
export function selectPick1(state: ValuesState, id: string): ValuesState {
  if (!state.pick3.includes(id)) return state;
  return {
    ...state,
    pick1: state.pick1 === id ? null : id
  };
}

export function canCompleteValues(state: ValuesState): boolean {
  return (
    state.pick5.length === 5 &&
    state.pick3.length === 3 &&
    state.pick3.every((id) => state.pick5.includes(id)) &&
    state.pick1 !== null &&
    state.pick3.includes(state.pick1)
  );
}

export function getValuesResult(state: ValuesState): {
  primary: ValueItem;
  companions: [ValueItem, ValueItem];
  remainingTwoFromFive: ValueItem[];
} | null {
  if (!canCompleteValues(state) || !state.pick1) return null;
  const primary = VALUE_MAP.get(state.pick1)!;
  const companions = state.pick3
    .filter((id) => id !== state.pick1)
    .map((id) => VALUE_MAP.get(id)!) as [ValueItem, ValueItem];
  const pick3Set = new Set(state.pick3);
  const remainingTwoFromFive = state.pick5
    .filter((id) => !pick3Set.has(id))
    .map((id) => VALUE_MAP.get(id)!);

  return { primary, companions, remainingTwoFromFive };
}

export function isValidValuesState(raw: unknown): raw is ValuesState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'pick5' && s.step !== 'pick3' && s.step !== 'pick1' && s.step !== 'result') {
    return false;
  }
  const pick5 = s.pick5;
  if (!Array.isArray(pick5) || pick5.length > 5) return false;
  if (!pick5.every((id): id is string => typeof id === 'string' && VALID_IDS.has(id))) return false;
  const pick3 = s.pick3;
  if (!Array.isArray(pick3) || pick3.length > 3) return false;
  if (!pick3.every((id): id is string => typeof id === 'string' && pick5.includes(id))) return false;
  if (s.pick1 !== null && (typeof s.pick1 !== 'string' || !pick3.includes(s.pick1))) {
    return false;
  }
  return true;
}
