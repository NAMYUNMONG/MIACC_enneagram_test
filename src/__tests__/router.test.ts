import { describe, expect, it } from 'vitest';
import { parseHashToRoute, resolveAllowedRoute, routeToHash } from '../lib/router';
import { QUESTIONS, TEST_VERSION } from '../lib/score';
import { createStratifiedOrder } from '../lib/shuffle';
import type { AnswersMap, PersistedSession } from '../lib/types';

function makeCompletedSession(): PersistedSession {
  const answers: AnswersMap = {};
  for (const q of QUESTIONS) {
    answers[q.id] = 3;
  }
  return {
    version: TEST_VERSION,
    order: createStratifiedOrder(),
    currentIndex: 80,
    answers,
    step: 'result',
    activeSeconds: 120,
    updatedAt: new Date().toISOString()
  };
}

describe('라우터 및 ENNEAGRAM_ENABLED false/true 양쪽 검증', () => {
  it('#main-content 스킵 앵커는 라우트를 변경하지 않음(null 반환)', () => {
    expect(parseHashToRoute('#main-content')).toBeNull();
    expect(parseHashToRoute('#/balance')).toBe('balance');
    expect(parseHashToRoute('#/values')).toBe('values');
    expect(parseHashToRoute('#/manual')).toBe('manual');
    expect(parseHashToRoute('#/happiness')).toBe('happiness');
    expect(parseHashToRoute('#/cards')).toBe('cards');
    expect(parseHashToRoute('#/sharing')).toBe('sharing');
    expect(parseHashToRoute('#/intro')).toBe('home');
    expect(routeToHash('balance')).toBe('#/balance');
    expect(routeToHash('home')).toBe('#/intro');
  });

  it('ENNEAGRAM_ENABLED=false일 때 신규 5개 + #/sharing 허용, 에니어그램 전용 경로 차단', () => {
    const completed = makeCompletedSession();
    for (const view of ['main', 'sharing', 'balance', 'values', 'manual', 'happiness', 'cards'] as const) {
      expect(resolveAllowedRoute(view, completed, false)).toBe(view);
    }
    for (const blocked of ['home', 'test', 'review', 'result'] as const) {
      expect(resolveAllowedRoute(blocked, completed, false)).toBe('main');
    }
  });

  it('ENNEAGRAM_ENABLED=true일 때 에니어그램 경로 허용 및 미완료 시 result 차단', () => {
    const completed = makeCompletedSession();
    expect(resolveAllowedRoute('home', null, true)).toBe('home');
    expect(resolveAllowedRoute('result', null, true)).toBe('main');
    expect(resolveAllowedRoute('result', completed, true)).toBe('result');
    expect(resolveAllowedRoute('test', completed, true)).toBe('test');
    expect(resolveAllowedRoute('review', completed, true)).toBe('review');
  });
});
