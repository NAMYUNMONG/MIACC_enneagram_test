export const ACTIVITY_STORAGE_VERSION = 1;

export type NewActivitySlug = 'balance' | 'values' | 'manual' | 'happiness' | 'cards';

export interface ActivityEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export interface ActivityLoadResult<T> {
  data: T | null;
  storageAvailable: boolean;
  corruptedOrOutdated: boolean;
}

const memoryStore = new Map<string, string>();

export function getActivityStorageKey(slug: NewActivitySlug): string {
  return `miacc_activities_v1_${slug}`;
}

export function isStorageAccessible(): boolean {
  try {
    const probe = 'miacc_activities_v1_probe';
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

  if (!available) {
    const memRaw = memoryStore.get(key);
    if (!memRaw) {
      return { data: null, storageAvailable: false, corruptedOrOutdated: false };
    }
    try {
      const parsed = JSON.parse(memRaw) as ActivityEnvelope<unknown>;
      if (parsed?.version === ACTIVITY_STORAGE_VERSION && validator(parsed.data)) {
        return { data: parsed.data, storageAvailable: false, corruptedOrOutdated: false };
      }
    } catch {
      // ignore
    }
    memoryStore.delete(key);
    return { data: null, storageAvailable: false, corruptedOrOutdated: true };
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return { data: null, storageAvailable: true, corruptedOrOutdated: false };
    }
    const parsed = JSON.parse(raw) as ActivityEnvelope<unknown>;
    if (
      parsed &&
      parsed.version === ACTIVITY_STORAGE_VERSION &&
      validator(parsed.data)
    ) {
      return { data: parsed.data, storageAvailable: true, corruptedOrOutdated: false };
    }
    window.localStorage.removeItem(key);
    return { data: null, storageAvailable: true, corruptedOrOutdated: true };
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
    return { data: null, storageAvailable: true, corruptedOrOutdated: true };
  }
}

export function saveActivityState<T>(slug: NewActivitySlug, data: T): boolean {
  const key = getActivityStorageKey(slug);
  const envelope: ActivityEnvelope<T> = {
    version: ACTIVITY_STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    data
  };
  const serialized = JSON.stringify(envelope);
  memoryStore.set(key, serialized);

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

export type ActivityProgressBadge = 'none' | 'in-progress' | 'completed';

export function getActivityBadge(slug: NewActivitySlug): ActivityProgressBadge {
  const key = getActivityStorageKey(slug);
  let raw: string | null = null;
  try {
    raw = isStorageAccessible()
      ? window.localStorage.getItem(key)
      : (memoryStore.get(key) ?? null);
  } catch {
    raw = memoryStore.get(key) ?? null;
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
      if (answers && Object.keys(answers).length > 0) return 'in-progress';
      return 'none';
    }
    if (slug === 'values') {
      if (d.completed === true) return 'completed';
      const alloc = d.allocations as Record<string, number> | undefined;
      if (alloc && Object.values(alloc).some((v) => v > 0)) return 'in-progress';
      return 'none';
    }
    if (slug === 'manual') {
      const answers = d.answers as Record<string, string> | undefined;
      const hasAny = answers && Object.values(answers).some((v) => typeof v === 'string' && v.trim().length > 0);
      if (d.step === 'preview' && hasAny) return 'completed';
      return hasAny ? 'in-progress' : 'none';
    }
    if (slug === 'happiness') {
      if (d.step === 'result') return 'completed';
      const cur = d.current as Record<string, number> | undefined;
      const des = d.desired as Record<string, number> | undefined;
      const hasAny =
        (cur && Object.values(cur).some((v) => v > 0)) ||
        (des && Object.values(des).some((v) => v > 0));
      return hasAny ? 'in-progress' : 'none';
    }
    if (slug === 'cards') {
      const drawn = d.drawnIds as string[] | undefined;
      if (drawn && drawn.length >= 24) return 'completed';
      if (drawn && drawn.length > 0) return 'in-progress';
      return 'none';
    }
  } catch {
    return 'none';
  }
  return 'none';
}
