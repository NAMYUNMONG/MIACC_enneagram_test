export const ACTIVITY_STORAGE_VERSION = 2;

export type NewActivitySlug = 'balance' | 'values' | 'manual' | 'happiness' | 'cards';

export interface ActivityEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export interface ActivityLoadResult<T> {
  data: T | null;
  storageAvailable: boolean;
  persistedInLocalStorage: boolean;
  corruptedOrOutdated: boolean;
}

const memoryStore = new Map<string, string>();

export function getActivityStorageKey(slug: NewActivitySlug): string {
  return `miacc_activities_v2_${slug}`;
}

export function isStorageAccessible(): boolean {
  try {
    const probe = 'miacc_activities_v2_probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function loadActivityState<T>(
  slug: NewActivitySlug,
  validator: (raw: unknown) => raw is T
): ActivityLoadResult<T> {
  const key = getActivityStorageKey(slug);
  const available = isStorageAccessible();

  // 1) 현재 탭 메모리 상태가 있으면 우선 복원 (같은 탭 내 프로그램 이동 시 이어하기 지원)
  const memRaw = memoryStore.get(key);
  let hasPersisted = false;
  if (available) {
    try {
      hasPersisted = window.localStorage.getItem(key) !== null;
    } catch {
      hasPersisted = false;
    }
  }

  if (memRaw) {
    try {
      const parsed = JSON.parse(memRaw) as ActivityEnvelope<unknown>;
      if (parsed?.version === ACTIVITY_STORAGE_VERSION && validator(parsed.data)) {
        return {
          data: parsed.data,
          storageAvailable: available,
          persistedInLocalStorage: hasPersisted,
          corruptedOrOutdated: false
        };
      }
    } catch {
      // ignore corrupted memory
    }
    memoryStore.delete(key);
  }

  if (!available) {
    return {
      data: null,
      storageAvailable: false,
      persistedInLocalStorage: false,
      corruptedOrOutdated: false
    };
  }

  // 2) '이 기기에 저장'을 켜두었던 localStorage 복원
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return {
        data: null,
        storageAvailable: true,
        persistedInLocalStorage: false,
        corruptedOrOutdated: false
      };
    }
    const parsed = JSON.parse(raw) as ActivityEnvelope<unknown>;
    if (
      parsed &&
      parsed.version === ACTIVITY_STORAGE_VERSION &&
      validator(parsed.data)
    ) {
      memoryStore.set(key, raw);
      return {
        data: parsed.data,
        storageAvailable: true,
        persistedInLocalStorage: true,
        corruptedOrOutdated: false
      };
    }
    window.localStorage.removeItem(key);
    return {
      data: null,
      storageAvailable: true,
      persistedInLocalStorage: false,
      corruptedOrOutdated: true
    };
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
    return {
      data: null,
      storageAvailable: true,
      persistedInLocalStorage: false,
      corruptedOrOutdated: true
    };
  }
}

/**
 * V2 저장 정책:
 * - 항상 현재 탭 메모리에 보관하여 탭 내 이어하기를 지원
 * - persistToDevice === true 일 때만 miacc_activities_v2_<slug> 키로 localStorage에 지속 저장
 * - persistToDevice === false 일 때는 localStorage에서 해당 키만 제거
 */
export function saveActivityState<T>(
  slug: NewActivitySlug,
  data: T,
  persistToDevice = false
): boolean {
  const key = getActivityStorageKey(slug);
  const envelope: ActivityEnvelope<T> = {
    version: ACTIVITY_STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    data
  };
  const serialized = JSON.stringify(envelope);
  memoryStore.set(key, serialized);

  if (!persistToDevice) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
    return true;
  }

  if (!isStorageAccessible()) {
    return false;
  }
  try {
    window.localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}

export function clearActivityState(slug: NewActivitySlug): void {
  const key = getActivityStorageKey(slug);
  memoryStore.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function clearAllActivityMemoryForTest(): void {
  memoryStore.clear();
}

export type ActivityProgressBadge = 'none' | 'in-progress' | 'completed';

export function getActivityBadge(slug: NewActivitySlug): ActivityProgressBadge {
  const key = getActivityStorageKey(slug);
  let raw: string | null = memoryStore.get(key) ?? null;
  if (!raw) {
    try {
      raw = isStorageAccessible() ? window.localStorage.getItem(key) : null;
    } catch {
      raw = null;
    }
  }
  if (!raw) return 'none';

  try {
    const parsed = JSON.parse(raw) as ActivityEnvelope<Record<string, unknown>>;
    if (!parsed || parsed.version !== ACTIVITY_STORAGE_VERSION || !parsed.data) {
      return 'none';
    }
    const d = parsed.data;
    if (slug === 'balance') {
      if (d.completed === true) return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      return answers && Object.keys(answers).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'values') {
      if (d.step === 'result') return 'completed';
      const pick5 = d.pick5 as string[] | undefined;
      return pick5 && pick5.length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'manual') {
      if (d.step === 'preview') return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      return answers && Object.keys(answers).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'happiness') {
      if (d.step === 'result') return 'completed';
      const responses = d.responses as Record<string, unknown> | undefined;
      return responses && Object.keys(responses).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'cards') {
      if (d.completed === true) return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      if (answers && Object.keys(answers).length > 0) return 'in-progress';
      const drawn = d.drawnIds as string[] | undefined;
      return drawn && drawn.length > 1 ? 'in-progress' : 'none';
    }
  } catch {
    return 'none';
  }
  return 'none';
}
