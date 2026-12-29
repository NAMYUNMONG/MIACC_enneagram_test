import {
  FREQUENCY_OPTIONS,
  HAPPINESS_DOMAINS,
  type FrequencyIndex,
  type HappinessDomain
} from './data';

export type HappinessDirection = 'more' | 'same' | 'less';

export interface DomainResponse {
  passed: boolean;
  current: FrequencyIndex | null;
  desired: FrequencyIndex | null;
}

export interface HappinessState {
  currentIndex: number;
  responses: Record<string, DomainResponse>;
  step: 'quiz' | 'result';
}

export interface HappinessComparedRow {
  domain: HappinessDomain;
  currentIndex: FrequencyIndex;
  desiredIndex: FrequencyIndex;
  currentLabel: string;
  desiredLabel: string;
  direction: HappinessDirection;
  directionLabel: string;
}

export interface HappinessSummary {
  compared: HappinessComparedRow[];
  passedDomains: HappinessDomain[];
  more: HappinessComparedRow[];
  same: HappinessComparedRow[];
  less: HappinessComparedRow[];
  allPassed: boolean;
}

const VALID_IDS = new Set(HAPPINESS_DOMAINS.map((d) => d.id));
const VALID_FREQ = new Set<number>([0, 1, 2, 3, 4]);

export function createInitialHappinessState(): HappinessState {
  return {
    currentIndex: 0,
    responses: {},
    step: 'quiz'
  };
}

export function getFrequencyLabel(idx: FrequencyIndex): string {
  return FREQUENCY_OPTIONS[idx].label;
}

export function isDomainComplete(res: DomainResponse | undefined): boolean {
  if (!res) return false;
  if (res.passed) return true;
  return res.current !== null && res.desired !== null;
}

export function setDomainFrequency(
  state: HappinessState,
  domainId: string,
  field: 'current' | 'desired',
  value: FrequencyIndex
): HappinessState {
  if (!VALID_IDS.has(domainId) || !VALID_FREQ.has(value)) return state;
  const prev = state.responses[domainId] ?? { passed: false, current: null, desired: null };
  return {
    ...state,
    responses: {
      ...state.responses,
      [domainId]: {
        ...prev,
        passed: false,
        [field]: value
      }
    }
  };
}

export function toggleDomainPass(state: HappinessState, domainId: string): HappinessState {
  if (!VALID_IDS.has(domainId)) return state;
  const prev = state.responses[domainId];
  const nextPassed = !(prev?.passed ?? false);
  return {
    ...state,
    responses: {
      ...state.responses,
      [domainId]: nextPassed
        ? { passed: true, current: null, desired: null }
        : { passed: false, current: null, desired: null }
    }
  };
}

export function compareDirection(
  current: FrequencyIndex,
  desired: FrequencyIndex
): { direction: HappinessDirection; label: string } {
  if (desired > current) {
    return { direction: 'more', label: '더 자주 하고 싶어요' };
  }
  if (desired < current) {
    return { direction: 'less', label: '횟수를 줄이고 싶어요' };
  }
  return { direction: 'same', label: '지금 정도가 좋아요' };
}

export function computeHappinessSummary(
  responses: Record<string, DomainResponse>
): HappinessSummary {
  const compared: HappinessComparedRow[] = [];
  const passedDomains: HappinessDomain[] = [];

  for (const domain of HAPPINESS_DOMAINS) {
    const res = responses[domain.id];
    if (!res || res.passed || res.current === null || res.desired === null) {
      passedDomains.push(domain);
      continue;
    }
    const { direction, label } = compareDirection(res.current, res.desired);
    compared.push({
      domain,
      currentIndex: res.current,
      desiredIndex: res.desired,
      currentLabel: getFrequencyLabel(res.current),
      desiredLabel: getFrequencyLabel(res.desired),
      direction,
      directionLabel: label
    });
  }

  return {
    compared,
    passedDomains,
    more: compared.filter((r) => r.direction === 'more'),
    same: compared.filter((r) => r.direction === 'same'),
    less: compared.filter((r) => r.direction === 'less'),
    allPassed: compared.length === 0
  };
}

export function isValidHappinessState(raw: unknown): raw is HappinessState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'quiz' && s.step !== 'result') return false;
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    s.currentIndex >= HAPPINESS_DOMAINS.length
  ) {
    return false;
  }
  if (!s.responses || typeof s.responses !== 'object') return false;
  for (const [k, v] of Object.entries(s.responses as Record<string, unknown>)) {
    if (!VALID_IDS.has(k) || !v || typeof v !== 'object') return false;
    const r = v as Record<string, unknown>;
    if (typeof r.passed !== 'boolean') return false;
    if (r.current !== null && !VALID_FREQ.has(r.current as number)) return false;
    if (r.desired !== null && !VALID_FREQ.has(r.desired as number)) return false;
  }
  return true;
}
