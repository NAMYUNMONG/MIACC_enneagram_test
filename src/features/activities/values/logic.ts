import { TOTAL_VALUE_POINTS, VALUE_ITEMS, VALUE_STEP, type ValueItem } from './data';

export interface ValuesState {
  allocations: Record<string, number>;
  completed: boolean;
}

export interface ValuesValidation {
  valid: boolean;
  total: number;
  remaining: number;
  errors: string[];
}

export interface RankedValueEntry {
  item: ValueItem;
  points: number;
  rank: number;
  isTied: boolean;
}

const VALID_IDS = new Set(VALUE_ITEMS.map((v) => v.id));

export function createInitialValuesState(): ValuesState {
  const allocations: Record<string, number> = {};
  for (const item of VALUE_ITEMS) {
    allocations[item.id] = 0;
  }
  return { allocations, completed: false };
}

export function validateSinglePointInput(value: number): string | null {
  if (!Number.isFinite(value) || Number.isNaN(value)) {
    return '숫자를 입력해 주세요.';
  }
  if (!Number.isInteger(value)) {
    return '소수는 입력할 수 없습니다. 10점 단위 정수로 입력해 주세요.';
  }
  if (value < 0) {
    return '음수는 입력할 수 없습니다. 0 이상의 값을 입력해 주세요.';
  }
  if (value > TOTAL_VALUE_POINTS) {
    return `한 항목에는 최대 ${TOTAL_VALUE_POINTS.toLocaleString()}포인트까지 배분할 수 있습니다.`;
  }
  if (value % VALUE_STEP !== 0) {
    return `${VALUE_STEP}점 단위로 입력해 주세요. (예: 50, 120)`;
  }
  return null;
}

export function validateValuesAllocation(allocations: Record<string, number>): ValuesValidation {
  const errors: string[] = [];
  let total = 0;

  for (const item of VALUE_ITEMS) {
    const val = allocations[item.id] ?? 0;
    const err = validateSinglePointInput(val);
    if (err) {
      errors.push(`${item.name}: ${err}`);
    } else {
      total += val;
    }
  }

  const remaining = TOTAL_VALUE_POINTS - total;
  if (errors.length === 0) {
    if (total > TOTAL_VALUE_POINTS) {
      errors.push(
        `합계가 ${total.toLocaleString()}포인트로 ${TOTAL_VALUE_POINTS.toLocaleString()}포인트를 초과했습니다. (${Math.abs(remaining).toLocaleString()}포인트 줄여 주세요)`
      );
    } else if (total < TOTAL_VALUE_POINTS) {
      errors.push(
        `정확히 ${TOTAL_VALUE_POINTS.toLocaleString()}포인트를 모두 배분해야 결과를 볼 수 있습니다. (남은 포인트: ${remaining.toLocaleString()}점)`
      );
    }
  }

  return {
    valid: errors.length === 0 && total === TOTAL_VALUE_POINTS,
    total,
    remaining,
    errors
  };
}

export function rankValuesResult(allocations: Record<string, number>): RankedValueEntry[] {
  const nonZero = VALUE_ITEMS.map((item, originalIndex) => ({
    item,
    points: allocations[item.id] ?? 0,
    originalIndex
  }))
    .filter((entry) => entry.points > 0)
    .sort((a, b) => b.points - a.points || a.originalIndex - b.originalIndex);

  const countByPoints = new Map<number, number>();
  for (const entry of nonZero) {
    countByPoints.set(entry.points, (countByPoints.get(entry.points) ?? 0) + 1);
  }

  let prevPoints: number | null = null;
  let currentRank = 0;

  return nonZero.map((entry, idx) => {
    if (entry.points !== prevPoints) {
      currentRank = idx + 1;
      prevPoints = entry.points;
    }
    return {
      item: entry.item,
      points: entry.points,
      rank: currentRank,
      isTied: (countByPoints.get(entry.points) ?? 0) > 1
    };
  });
}

export function isValidValuesState(raw: unknown): raw is ValuesState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (typeof s.completed !== 'boolean') return false;
  if (!s.allocations || typeof s.allocations !== 'object') return false;
  for (const [k, v] of Object.entries(s.allocations as Record<string, unknown>)) {
    if (!VALID_IDS.has(k) || typeof v !== 'number' || !Number.isFinite(v)) return false;
  }
  return true;
}
