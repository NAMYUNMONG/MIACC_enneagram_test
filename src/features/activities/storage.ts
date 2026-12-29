export const ACTIVITY_STORAGE_VERSION = 3;

export type V3ActivitySlug = 'talk' | 'likely' | 'bible' | 'manual' | 'portfolio';

export interface ActivityEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export type ActivityLoadIssue = 'none' | 'corrupted' | 'outdated' | 'storage_unavailable';

export interface ActivityLoadResult<T> {
  data: T | null;
  storageAvailable: boolean;
  persistedInLocalStorage: boolean;
  corruptedOrOutdated: boolean;
  issue: ActivityLoadIssue;
}

const memoryStore = new Map<string, string>();

export function getActivityStorageKey(slug: V3ActivitySlug): string {
  if (slug === 'likely') {
    return 'miacc_activities_v4_likely';
  }
  return `miacc_activities_v3_${slug}`;
}

export function isStorageAccessible(): boolean {
  try {
    const probe = 'miacc_activities_v3_probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function loadActivityState<T>(
  slug: V3ActivitySlug,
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
          corruptedOrOutdated: false,
          issue: available ? 'none' : 'storage_unavailable'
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
      corruptedOrOutdated: false,
      issue: 'storage_unavailable'
    };
  }

  // 2) '이 기기에 저장'을 켜두었던 V3 localStorage 복원 (V2 키와 에니어그램 키는 절대 건드리지 않음)
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return {
        data: null,
        storageAvailable: true,
        persistedInLocalStorage: false,
        corruptedOrOutdated: false,
        issue: 'none'
      };
    }
    const parsed = JSON.parse(raw) as ActivityEnvelope<unknown>;
    if (!parsed || typeof parsed !== 'object') {
      window.localStorage.removeItem(key);
      return {
        data: null,
        storageAvailable: true,
        persistedInLocalStorage: false,
        corruptedOrOutdated: true,
        issue: 'corrupted'
      };
    }
    if (parsed.version !== ACTIVITY_STORAGE_VERSION) {
      window.localStorage.removeItem(key);
      return {
        data: null,
        storageAvailable: true,
        persistedInLocalStorage: false,
        corruptedOrOutdated: true,
        issue: 'outdated'
      };
    }
    if (validator(parsed.data)) {
      memoryStore.set(key, raw);
      return {
        data: parsed.data,
        storageAvailable: true,
        persistedInLocalStorage: true,
        corruptedOrOutdated: false,
        issue: 'none'
      };
    }
    window.localStorage.removeItem(key);
    return {
      data: null,
      storageAvailable: true,
      persistedInLocalStorage: false,
      corruptedOrOutdated: true,
      issue: 'corrupted'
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
      corruptedOrOutdated: true,
      issue: 'corrupted'
    };
  }
}

/**
 * V3 저장 정책:
 * - 항상 현재 탭 메모리에 보관하여 탭 내 이어하기를 지원
 * - persistToDevice === true 일 때만 miacc_activities_v3_<slug> 키로 localStorage에 지속 저장
 * - persistToDevice === false 일 때는 해당 V3 키만 제거 (V2 키와 에니어그램 세션은 유지)
 */
export function saveActivityState<T>(
  slug: V3ActivitySlug,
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

export function clearActivityState(slug: V3ActivitySlug): void {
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

export function getActivityBadge(slug: V3ActivitySlug): ActivityProgressBadge {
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
    if (slug === 'talk') {
      if (d.step === 'result') return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      return answers && Object.keys(answers).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'likely') {
      if (d.step === 'result') return 'completed';
      const viewed = d.viewedIds as string[] | undefined;
      return viewed && viewed.length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'bible') {
      if (d.step === 'result') return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      return answers && Object.keys(answers).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'manual') {
      if (d.step === 'preview') return 'completed';
      const answers = d.answers as Record<string, unknown> | undefined;
      return answers && Object.keys(answers).length > 0 ? 'in-progress' : 'none';
    }
    if (slug === 'portfolio') {
      if (d.step === 'result') return 'completed';
      const pick5 = d.pick5 as string[] | undefined;
      return pick5 && pick5.length > 0 ? 'in-progress' : 'none';
    }
  } catch {
    return 'none';
  }
  return 'none';
}
