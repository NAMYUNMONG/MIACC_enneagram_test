import { describe, expect, it } from 'vitest';
import {
  parseHashToRoute,
  parseHashWithMeta,
  resolveAllowedRoute,
  routeToHash
} from '../lib/router';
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

describe('V3 라우터, 레거시 경로 리다이렉트 및 ENNEAGRAM_ENABLED 양쪽 검증', () => {
  it('#main-content 스킵 앵커 유지 및 구 경로 4개(balance/cards/values/happiness) 매핑', () => {
    expect(parseHashToRoute('#main-content')).toBeNull();
    expect(parseHashToRoute('#/')).toBe('main');
    expect(parseHashToRoute('#/talk')).toBe('talk');
    expect(parseHashToRoute('#/intro')).toBe('home');
    expect(parseHashToRoute('#/manual')).toBe('manual');
    expect(parseHashToRoute('#/portfolio')).toBe('portfolio');
    expect(parseHashToRoute('#/sharing')).toBe('sharing');

    // 구 경로 4개 매핑 확인
    expect(parseHashWithMeta('#/balance')).toEqual({
      view: 'talk',
      talkPreset: 'balance',
      legacyRedirected: true
    });
    expect(parseHashWithMeta('#/cards')).toEqual({
      view: 'talk',
      talkPreset: 'cards',
      legacyRedirected: true
    });
    expect(parseHashWithMeta('#/values')).toEqual({
      view: 'portfolio',
      legacyRedirected: true
    });
    expect(parseHashWithMeta('#/happiness')).toEqual({
      view: 'portfolio',
      legacyRedirected: true
    });

    expect(parseHashToRoute('#/likely')).toBe('likely');
    expect(parseHashToRoute('#/bible')).toBe('bible');
    expect(parseHashWithMeta('#/likely')).toEqual({
      view: 'likely',
      talkPreset: 'likely',
      legacyRedirected: false
    });
    expect(parseHashWithMeta('#/bible')).toEqual({
      view: 'bible',
      talkPreset: 'bible',
      legacyRedirected: false
    });

    expect(parseHashToRoute('#/enneagram-guide')).toBe('enneagram-guide');
    expect(routeToHash('talk')).toBe('#/talk');
    expect(routeToHash('likely')).toBe('#/likely');
    expect(routeToHash('bible')).toBe('#/bible');
    expect(routeToHash('enneagram-guide')).toBe('#/enneagram-guide');
    expect(routeToHash('portfolio')).toBe('#/portfolio');
    expect(routeToHash('home')).toBe('#/intro');
  });

  it('ENNEAGRAM_ENABLED=false일 때 4개 활동 + likely/bible + #/sharing 허용, 에니어그램 전용 경로 차단', () => {
    const completed = makeCompletedSession();
    for (const view of [
      'main',
      'talk',
      'likely',
      'bible',
      'manual',
      'portfolio',
      'sharing'
    ] as const) {
      expect(resolveAllowedRoute(view, completed, false)).toBe(view);
    }
    for (const blocked of ['home', 'test', 'review', 'result', 'enneagram-guide'] as const) {
      expect(resolveAllowedRoute(blocked, completed, false)).toBe('main');
    }
  });

  it('ENNEAGRAM_ENABLED=true일 때 에니어그램 경로 허용 및 미완료 시 result 차단', () => {
    const completed = makeCompletedSession();
    expect(resolveAllowedRoute('home', null, true)).toBe('home');
    expect(resolveAllowedRoute('enneagram-guide', null, true)).toBe('enneagram-guide');
    expect(resolveAllowedRoute('result', null, true)).toBe('main');
    expect(resolveAllowedRoute('result', completed, true)).toBe('result');
    expect(resolveAllowedRoute('test', completed, true)).toBe('test');
    expect(resolveAllowedRoute('review', completed, true)).toBe('review');
  });
});
