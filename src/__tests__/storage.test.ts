import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, clearSession, loadSession, saveSession } from '../lib/storage';
import { createStratifiedOrder } from '../lib/shuffle';
import { TEST_VERSION } from '../lib/score';
import type { PersistedSession } from '../lib/types';

describe('로컬 저장·복원·수정·초기화 (앱 전용 키 격리)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('순서와 답변 저장 후 재접속 복원, 수정값 반영, 삭제 시 타 앱 키 보존', () => {
    window.localStorage.setItem('unrelated_other_app_key', 'keep-me');

    const order = createStratifiedOrder();
    const session: PersistedSession = {
      version: TEST_VERSION,
      order,
      currentIndex: 2,
      answers: { [order[0]]: 4, [order[1]]: 2 },
      step: 'test',
      activeSeconds: 35,
      updatedAt: new Date().toISOString()
    };

    expect(saveSession(session)).toBe(true);

    const loaded = loadSession();
    expect(loaded.session).not.toBeNull();
    expect(loaded.session?.order).toEqual(order);
    expect(loaded.session?.answers[order[0]]).toBe(4);

    // 수정값 반영
    const edited: PersistedSession = {
      ...session,
      answers: { ...session.answers, [order[0]]: 5 }
    };
    saveSession(edited);
    expect(loadSession().session?.answers[order[0]]).toBe(5);

    // 삭제 시 앱 전용 키만 제거
    clearSession();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem('unrelated_other_app_key')).toBe('keep-me');
  });

  it('손상된 JSON이나 다른 버전 데이터는 안전하게 분리 후 초기화', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken json');
    const res1 = loadSession();
    expect(res1.session).toBeNull();
    expect(res1.corruptedOrOutdated).toBe(true);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: '0.9', order: [] }));
    const res2 = loadSession();
    expect(res2.session).toBeNull();
    expect(res2.corruptedOrOutdated).toBe(true);
  });
});
