import {
  PORTFOLIO_ACTION_KEYS,
  PORTFOLIO_VALUES,
  PORTFOLIO_VALUE_MAP,
  SATISFACTION_LABEL_MAP,
  type PortfolioActionKey,
  type PortfolioValueItem,
  type SatisfactionLevel
} from './data';

export type PortfolioStep =
  | 'pick5'
  | 'pick3'
  | 'pick1'
  | 'satisfaction'
  | 'actions'
  | 'result';

export type SatisfactionAnswer = SatisfactionLevel | 'PASS';
export type ActionAnswer = PortfolioActionKey | 'PASS';

export interface PortfolioState {
  step: PortfolioStep;
  pick5: string[];
  pick3: string[];
  pick1: string | null;
  satisfaction: Record<string, SatisfactionAnswer>;
  actions: Record<string, ActionAnswer>;
  satIndex: number;
  actIndex: number;
  includeSatisfactionInExport: boolean;
}

export interface PortfolioSatisfactionRow {
  item: PortfolioValueItem;
  answer: SatisfactionAnswer | undefined;
  label: string;
}

export interface PortfolioActionRow {
  item: PortfolioValueItem;
  isPrimary: boolean;
  answer: ActionAnswer | undefined;
  actionText: string | null;
}

export interface PortfolioResultSummary {
  primary: PortfolioValueItem;
  companions: PortfolioValueItem[];
  satisfactionRows: PortfolioSatisfactionRow[];
  actionRows: PortfolioActionRow[];
  chosenActionRows: PortfolioActionRow[];
}

const VALID_IDS = new Set(PORTFOLIO_VALUES.map((v) => v.id));
const VALID_ACTION_KEYS = new Set<PortfolioActionKey>(PORTFOLIO_ACTION_KEYS);

export function createInitialPortfolioState(): PortfolioState {
  return {
    step: 'pick5',
    pick5: [],
    pick3: [],
    pick1: null,
    satisfaction: {},
    actions: {},
    satIndex: 0,
    actIndex: 0,
    includeSatisfactionInExport: false
  };
}

/**
 * 1단계(15 -> 5):
 * - 5개 초과 선택 차단
 * - 제외된 가치 ID는 pick3, pick1, satisfaction, actions에서 함께 정리
 */
export function togglePortfolioPick5(
  state: PortfolioState,
  id: string
): { state: PortfolioState; limitReached: boolean } {
  if (!VALID_IDS.has(id)) return { state, limitReached: false };

  if (state.pick5.includes(id)) {
    const nextPick5 = state.pick5.filter((x) => x !== id);
    const nextPick3 = state.pick3.filter((x) => x !== id);
    const nextPick1 = state.pick1 === id ? null : state.pick1;
    const nextSatisfaction = { ...state.satisfaction };
    delete nextSatisfaction[id];
    const nextActions = { ...state.actions };
    delete nextActions[id];

    return {
      state: {
        ...state,
        pick5: nextPick5,
        pick3: nextPick3,
        pick1: nextPick1,
        satisfaction: nextSatisfaction,
        actions: nextActions,
        satIndex: 0,
        actIndex: 0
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
 * 2단계(5 -> 3):
 * - pick5 안에 있는 항목만 선택 가능, 3개 초과 차단
 * - pick3에서 제외된 항목은 pick1과 actions에서만 제거하고,
 *   pick5에 남아 있는 한 satisfaction 응답은 그대로 보존함
 */
export function togglePortfolioPick3(
  state: PortfolioState,
  id: string
): { state: PortfolioState; limitReached: boolean } {
  if (!state.pick5.includes(id)) return { state, limitReached: false };

  if (state.pick3.includes(id)) {
    const nextPick3 = state.pick3.filter((x) => x !== id);
    const nextPick1 = state.pick1 === id ? null : state.pick1;
    const nextActions = { ...state.actions };
    delete nextActions[id];

    return {
      state: {
        ...state,
        pick3: nextPick3,
        pick1: nextPick1,
        actions: nextActions,
        actIndex: 0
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
 * 3단계(3 -> 1):
 * - 핵심 1개만 변경해도 기존 3개의 유효한 만족도·행동 응답은 그대로 유지
 */
export function selectPortfolioPick1(state: PortfolioState, id: string): PortfolioState {
  if (!state.pick3.includes(id)) return state;
  return {
    ...state,
    pick1: id
  };
}

export function setPortfolioSatisfaction(
  state: PortfolioState,
  id: string,
  answer: SatisfactionAnswer
): PortfolioState {
  if (!state.pick5.includes(id)) return state;
  return {
    ...state,
    satisfaction: { ...state.satisfaction, [id]: answer }
  };
}

export function setPortfolioAction(
  state: PortfolioState,
  id: string,
  answer: ActionAnswer
): PortfolioState {
  if (!state.pick3.includes(id)) return state;
  if (answer !== 'PASS' && !VALID_ACTION_KEYS.has(answer)) return state;
  return {
    ...state,
    actions: { ...state.actions, [id]: answer }
  };
}

/** 핵심 1개를 먼저, 나머지 2개를 원래 선택 순으로 정렬 */
export function getOrderedCore3Ids(state: PortfolioState): string[] {
  if (!state.pick1 || !state.pick3.includes(state.pick1)) {
    return [...state.pick3];
  }
  return [state.pick1, ...state.pick3.filter((id) => id !== state.pick1)];
}

export function areAllSatisfactionsAnswered(state: PortfolioState): boolean {
  return state.pick5.length === 5 && state.pick5.every((id) => state.satisfaction[id] !== undefined);
}

export function areAllActionsAnswered(state: PortfolioState): boolean {
  return state.pick3.length === 3 && state.pick3.every((id) => state.actions[id] !== undefined);
}

/**
 * 완료 전 정합성 검사:
 * - 5개 -> 3개 -> 1개 포함 관계
 * - 5개 만족도 응답/패스 여부
 * - 3개 실천 행동 응답/패스 여부
 */
export function canCompletePortfolio(state: PortfolioState): boolean {
  if (state.pick5.length !== 5) return false;
  if (state.pick3.length !== 3) return false;
  if (!state.pick1) return false;
  if (!state.pick3.every((id) => state.pick5.includes(id))) return false;
  if (!state.pick3.includes(state.pick1)) return false;
  if (!areAllSatisfactionsAnswered(state)) return false;
  if (!areAllActionsAnswered(state)) return false;
  return true;
}

export function getPortfolioResult(state: PortfolioState): PortfolioResultSummary | null {
  if (!canCompletePortfolio(state) || !state.pick1) return null;
  const primary = PORTFOLIO_VALUE_MAP.get(state.pick1);
  if (!primary) return null;

  const companions = state.pick3
    .filter((id) => id !== state.pick1)
    .map((id) => PORTFOLIO_VALUE_MAP.get(id))
    .filter((x): x is PortfolioValueItem => Boolean(x));

  if (companions.length !== 2) return null;

  const satisfactionRows: PortfolioSatisfactionRow[] = state.pick5
    .map((id) => PORTFOLIO_VALUE_MAP.get(id))
    .filter((x): x is PortfolioValueItem => Boolean(x))
    .map((item) => {
      const answer = state.satisfaction[item.id];
      const label =
        answer === 'PASS' || answer === undefined
          ? '건너뜀'
          : `${answer} · ${SATISFACTION_LABEL_MAP[answer]}`;
      return { item, answer, label };
    });

  const actionRows: PortfolioActionRow[] = getOrderedCore3Ids(state)
    .map((id) => PORTFOLIO_VALUE_MAP.get(id))
    .filter((x): x is PortfolioValueItem => Boolean(x))
    .map((item) => {
      const answer = state.actions[item.id];
      const actionText = answer && answer !== 'PASS' ? item.actions[answer] : null;
      return {
        item,
        isPrimary: item.id === primary.id,
        answer,
        actionText
      };
    });

  return {
    primary,
    companions,
    satisfactionRows,
    actionRows,
    chosenActionRows: actionRows.filter((r) => r.actionText !== null)
  };
}

export function isValidPortfolioState(raw: unknown): raw is PortfolioState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  const validSteps: PortfolioStep[] = [
    'pick5',
    'pick3',
    'pick1',
    'satisfaction',
    'actions',
    'result'
  ];
  if (!validSteps.includes(s.step as PortfolioStep)) return false;

  if (
    !Array.isArray(s.pick5) ||
    s.pick5.length > 5 ||
    !s.pick5.every((id): id is string => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  const pick5 = s.pick5;

  if (
    !Array.isArray(s.pick3) ||
    s.pick3.length > 3 ||
    !s.pick3.every((id): id is string => typeof id === 'string' && pick5.includes(id))
  ) {
    return false;
  }
  const pick3 = s.pick3;

  if (s.pick1 !== null && (typeof s.pick1 !== 'string' || !pick3.includes(s.pick1))) {
    return false;
  }

  if (!s.satisfaction || typeof s.satisfaction !== 'object') return false;
  for (const [k, v] of Object.entries(s.satisfaction as Record<string, unknown>)) {
    if (!pick5.includes(k)) return false;
    if (v !== 'PASS' && v !== 1 && v !== 2 && v !== 3 && v !== 4 && v !== 5) return false;
  }

  if (!s.actions || typeof s.actions !== 'object') return false;
  for (const [k, v] of Object.entries(s.actions as Record<string, unknown>)) {
    if (!pick3.includes(k)) return false;
    if (v !== 'PASS' && !VALID_ACTION_KEYS.has(v as PortfolioActionKey)) return false;
  }

  if (typeof s.satIndex !== 'number' || !Number.isInteger(s.satIndex) || s.satIndex < 0) {
    return false;
  }
  if (typeof s.actIndex !== 'number' || !Number.isInteger(s.actIndex) || s.actIndex < 0) {
    return false;
  }
  if (typeof s.includeSatisfactionInExport !== 'boolean') return false;

  return true;
}
