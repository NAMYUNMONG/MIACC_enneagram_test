import { QUESTIONS, TEST_VERSION, isValidScoreValue } from './score';
import type { AnswersMap, AppStep, PersistedSession } from './types';

export const STORAGE_KEY = 'miacc_enneagram_v1_session';

const VALID_ID_SET = new Set(QUESTIONS.map((q) => q.id));
const VALID_STEPS: Set<AppStep> = new Set(['main', 'home', 'test', 'review', 'result', 'sharing']);

let memoryFallback: PersistedSession | null = null;

export interface StorageReadResult {
  session: PersistedSession | null;
  storageAvailable: boolean;
  corruptedOrOutdated: boolean;
}

export function isLocalStorageAvailable(): boolean {
  try {
    const probeKey = `${STORAGE_KEY}_probe`;
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function sanitizeSession(raw: unknown): PersistedSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (candidate.version !== TEST_VERSION) return null;

  if (!Array.isArray(candidate.order) || candidate.order.length !== QUESTIONS.length) {
    return null;
  }
  const orderSet = new Set<string>();
  for (const id of candidate.order) {
    if (typeof id !== 'string' || !VALID_ID_SET.has(id) || orderSet.has(id)) {
      return null;
    }
    orderSet.add(id);
  }

  if (
    typeof candidate.currentIndex !== 'number' ||
    !Number.isInteger(candidate.currentIndex) ||
    candidate.currentIndex < 0 ||
    candidate.currentIndex >= QUESTIONS.length
  ) {
    return null;
  }

  if (!candidate.answers || typeof candidate.answers !== 'object') {
    return null;
  }
  const sanitizedAnswers: AnswersMap = {};
  for (const [k, v] of Object.entries(candidate.answers as Record<string, unknown>)) {
    if (VALID_ID_SET.has(k) && isValidScoreValue(v)) {
      sanitizedAnswers[k] = v;
    }
  }

  const step = VALID_STEPS.has(candidate.step as AppStep)
    ? (candidate.step as AppStep)
    : 'home';

  const activeSeconds =
    typeof candidate.activeSeconds === 'number' &&
    Number.isFinite(candidate.activeSeconds) &&
    candidate.activeSeconds >= 0
      ? Math.floor(candidate.activeSeconds)
      : 0;

  return {
    version: TEST_VERSION,
    order: candidate.order as string[],
    currentIndex: candidate.currentIndex,
    answers: sanitizedAnswers,
    step,
    activeSeconds,
    updatedAt:
      typeof candidate.updatedAt === 'string'
        ? candidate.updatedAt
        : new Date().toISOString()
  };
}

export function loadSession(): StorageReadResult {
  if (!isLocalStorageAvailable()) {
    return {
      session: memoryFallback,
      storageAvailable: false,
      corruptedOrOutdated: false
    };
  }

  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    if (!text) {
      return {
        session: null,
        storageAvailable: true,
        corruptedOrOutdated: false
      };
    }

    const parsed = JSON.parse(text);
    const valid = sanitizeSession(parsed);
    if (!valid) {
      // 손상된 값이나 다른 버전은 안전하게 분리하고 삭제
      window.localStorage.removeItem(STORAGE_KEY);
      return {
        session: null,
        storageAvailable: true,
        corruptedOrOutdated: true
      };
    }

    return {
      session: valid,
      storageAvailable: true,
      corruptedOrOutdated: false
    };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    return {
      session: null,
      storageAvailable: true,
      corruptedOrOutdated: true
    };
  }
}

export function saveSession(session: PersistedSession): boolean {
  memoryFallback = session;
  if (!isLocalStorageAvailable()) {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function clearSession(): void {
  memoryFallback = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
