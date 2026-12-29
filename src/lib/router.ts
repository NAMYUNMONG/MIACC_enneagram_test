import { QUESTIONS, validateAnswers } from './score';
import type { PersistedSession } from './types';

export type RouteView =
  | 'main'
  | 'sharing'
  | 'home'
  | 'test'
  | 'review'
  | 'result'
  | 'balance'
  | 'values'
  | 'manual'
  | 'happiness'
  | 'cards';

const NEW_ACTIVITY_VIEWS: Set<RouteView> = new Set([
  'balance',
  'values',
  'manual',
  'happiness',
  'cards'
]);

/**
 * URL 해시를 화면 종류로 변환합니다.
 * #main-content 같은 접근성 스킵 앵커는 null을 반환해 현재 화면을 유지합니다.
 */
export function parseHashToRoute(rawHash: string): RouteView | null {
  const cleaned = rawHash.replace(/^#/, '').trim();
  if (cleaned === 'main-content') {
    return null;
  }
  const normalized = cleaned.replace(/^\/?/, '').trim();
  if (normalized === '' || normalized === '/') return 'main';
  if (normalized === 'intro') return 'home';
  if (
    normalized === 'sharing' ||
    normalized === 'test' ||
    normalized === 'review' ||
    normalized === 'result' ||
    normalized === 'balance' ||
    normalized === 'values' ||
    normalized === 'manual' ||
    normalized === 'happiness' ||
    normalized === 'cards'
  ) {
    return normalized;
  }
  return 'main';
}

export function routeToHash(view: RouteView): string {
  if (view === 'main') return '#/';
  if (view === 'home') return '#/intro';
  return `#/${view}`;
}

/**
 * 허용 경로 판정:
 * - main, sharing, 신규 5개 프로그램은 항상 허용
 * - 에니어그램 전용 경로(home/intro, test, review, result)만 enneagramEnabled 플래그를 확인
 */
export function resolveAllowedRoute(
  requested: RouteView,
  session: PersistedSession | null,
  enneagramEnabled: boolean
): RouteView {
  if (requested === 'main' || requested === 'sharing' || NEW_ACTIVITY_VIEWS.has(requested)) {
    return requested;
  }

  if (!enneagramEnabled) {
    return 'main';
  }

  if (requested === 'home') {
    return 'home';
  }
  if (requested === 'result') {
    return session && validateAnswers(session.answers).valid ? 'result' : 'main';
  }
  if (requested === 'review') {
    return session && Object.keys(session.answers).length > 0 ? 'review' : 'main';
  }
  if (requested === 'test') {
    return session && session.order.length === QUESTIONS.length ? 'test' : 'main';
  }
  return 'main';
}
