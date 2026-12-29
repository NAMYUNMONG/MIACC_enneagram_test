import { HAPPINESS_DOMAINS, HAPPINESS_TOTAL, type HappinessDomain } from './data';

export type HappinessStep = 'current' | 'desired' | 'result';

export interface HappinessState {
  current: Record<string, number>;
  desired: Record<string, number>;
  step: HappinessStep;
}

export interface AllocationCheck {
  valid: boolean;
  total: number;
  remaining: number;
  error: string | null;
}

export interface HappinessRow {
  domain: HappinessDomain;
  current: number;
  desired: number;
  diff: number; // desired - current
  diffText: string;
}

export interface HappinessSummary {
  rows: HappinessRow[];
  diffSum: number;
  allEqual: boolean;
  increaseCandidates: HappinessRow[]; // desired > current (diff > 0)
  decreaseCandidates: HappinessRow[]; // desired < current (diff < 0)
}

const VALID_IDS = new Set(HAPPINESS_DOMAINS.map((d) => d.id));

function makeEmptyMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const d of HAPPINESS_DOMAINS) {
    map[d.id] = 0;
  }
  return map;
}

export function createInitialHappinessState(): HappinessState {
  return {
    current: makeEmptyMap(),
    desired: makeEmptyMap(),
    step: 'current'
  };
}

export function validateDomainScore(value: number): string | null {
  if (!Number.isFinite(value) || Number.isNaN(value)) {
    return '숫자를 입력해 주세요.';
  }
  if (!Number.isInteger(value)) {
    return '1점 단위 정수만 입력할 수 있습니다.';
  }
  if (value < 0 || value > HAPPINESS_TOTAL) {
    return `0~${HAPPINESS_TOTAL} 사이의 정수를 입력해 주세요.`;
  }
  return null;
}

export function validateAllocation100(map: Record<string, number>): AllocationCheck {
  let total = 0;
  for (const d of HAPPINESS_DOMAINS) {
    const val = map[d.id] ?? 0;
    const err = validateDomainScore(val);
    if (err) {
      return { valid: false, total, remaining: HAPPINESS_TOTAL - total, error: `${d.name}: ${err}` };
    }
    total += val;
  }

  const remaining = HAPPINESS_TOTAL - total;
  if (total !== HAPPINESS_TOTAL) {
    const error =
      total > HAPPINESS_TOTAL
        ? `합계가 ${total}점으로 100점을 초과했습니다. (${Math.abs(remaining)}점 줄여 주세요)`
        : `합계가 정확히 100점이 되어야 합니다. (남은 점수: ${remaining}점)`;
    return { valid: false, total, remaining, error };
  }

  return { valid: true, total, remaining: 0, error: null };
}

export function formatSignedDiff(diff: number): string {
  if (diff > 0) return `+${diff}`;
  return String(diff);
}

export function computeHappinessSummary(
  current: Record<string, number>,
  desired: Record<string, number>
): HappinessSummary {
  const curCheck = validateAllocation100(current);
  const desCheck = validateAllocation100(desired);
  if (!curCheck.valid || !desCheck.valid) {
    throw new Error('현재와 희망 배분 모두 합계가 정확히 100점이어야 결과를 계산할 수 있습니다.');
  }

  const rows: HappinessRow[] = HAPPINESS_DOMAINS.map((domain) => {
    const cur = current[domain.id] ?? 0;
    const des = desired[domain.id] ?? 0;
    const diff = des - cur;
    return {
      domain,
      current: cur,
      desired: des,
      diff,
      diffText: formatSignedDiff(diff)
    };
  });

  const diffSum = rows.reduce((acc, r) => acc + r.diff, 0);
  const allEqual = rows.every((r) => r.diff === 0);
  const increaseCandidates = rows
    .filter((r) => r.diff > 0)
    .sort((a, b) => b.diff - a.diff);
  const decreaseCandidates = rows
    .filter((r) => r.diff < 0)
    .sort((a, b) => a.diff - b.diff);

  return {
    rows,
    diffSum,
    allEqual,
    increaseCandidates,
    decreaseCandidates
  };
}

export function isValidHappinessState(raw: unknown): raw is HappinessState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'current' && s.step !== 'desired' && s.step !== 'result') return false;
  if (!s.current || typeof s.current !== 'object') return false;
  if (!s.desired || typeof s.desired !== 'object') return false;
  for (const mapObj of [s.current, s.desired]) {
    for (const [k, v] of Object.entries(mapObj as Record<string, unknown>)) {
      if (!VALID_IDS.has(k) || typeof v !== 'number' || !Number.isFinite(v)) return false;
    }
  }
  return true;
}
