import { QUESTIONS, validateAnswers } from './score';
import type { PersistedSession } from './types';

export type RouteView =
  | 'main'
  | 'talk'
  | 'likely'
  | 'bible'
  | 'home'
  | 'test'
  | 'review'
  | 'result'
  | 'enneagram-guide'
  | 'manual'
  | 'portfolio'
  | 'sharing';

export type TalkPresetMode = 'all' | 'balance' | 'cards' | 'likely' | 'bible';

export interface ParsedHashRoute {
  view: RouteView;
  talkPreset?: TalkPresetMode;
  legacyRedirected: boolean;
}

const ALWAYS_ALLOWED_VIEWS: Set<RouteView> = new Set([
  'main',
  'talk',
  'likely',
  'bible',
  'manual',
  'portfolio',
  'sharing'
]);

/**
 * URL 해시를 화면 종류 및 진입 프리셋으로 변환합니다.
 * - #/likely, #/bible은 각각 신규 대화 게임 모드로 직접 연결됩니다.
 * - #/enneagram-guide는 에니어그램 나눔 및 유형별 성장 가이드로 직접 연결됩니다.
 * - #/balance, #/cards는 #/talk의 해당 모드 프리셋으로 연결됩니다.
 * - #/values, #/happiness는 #/portfolio로 연결됩니다.
 * - #main-content 같은 접근성 스킵 앵커는 null을 반환해 현재 화면을 유지합니다.
 */
export function parseHashWithMeta(rawHash: string): ParsedHashRoute | null {
  const cleaned = rawHash.replace(/^#/, '').trim();
  if (cleaned === 'main-content') {
    return null;
  }
  const normalized = cleaned.replace(/^\/?/, '').trim();
  if (normalized === '' || normalized === '/') {
    return { view: 'main', legacyRedirected: false };
  }
  if (normalized === 'intro') {
    return { view: 'home', legacyRedirected: false };
  }
  if (normalized === 'likely') {
    return { view: 'likely', talkPreset: 'likely', legacyRedirected: false };
  }
  if (normalized === 'bible') {
    return { view: 'bible', talkPreset: 'bible', legacyRedirected: false };
  }
  if (normalized === 'balance') {
    return { view: 'talk', talkPreset: 'balance', legacyRedirected: true };
  }
  if (normalized === 'cards') {
    return { view: 'talk', talkPreset: 'cards', legacyRedirected: true };
  }
  if (normalized === 'values' || normalized === 'happiness') {
    return { view: 'portfolio', legacyRedirected: true };
  }
  if (normalized === 'talk') {
    return { view: 'talk', talkPreset: 'all', legacyRedirected: false };
  }
  if (
    normalized === 'enneagram-guide' ||
    normalized === 'manual' ||
    normalized === 'portfolio' ||
    normalized === 'sharing' ||
    normalized === 'test' ||
    normalized === 'review' ||
    normalized === 'result'
  ) {
    return { view: normalized, legacyRedirected: false };
  }
  return { view: 'main', legacyRedirected: normalized !== '' };
}

export function parseHashToRoute(rawHash: string): RouteView | null {
  const parsed = parseHashWithMeta(rawHash);
  return parsed ? parsed.view : null;
}

export function routeToHash(view: RouteView): string {
  if (view === 'main') return '#/';
  if (view === 'home') return '#/intro';
  return `#/${view}`;
}

/**
 * 허용 경로 판정:
 * - main, talk, likely, bible, manual, portfolio, sharing은 에니어그램 플래그와 무관하게 항상 허용
 * - 에니어그램 전용 경로(home/intro, test, review, result, enneagram-guide)만 enneagramEnabled 플래그를 확인
 */
export function resolveAllowedRoute(
  requested: RouteView,
  session: PersistedSession | null,
  enneagramEnabled: boolean
): RouteView {
  if (ALWAYS_ALLOWED_VIEWS.has(requested)) {
    return requested;
  }

  if (!enneagramEnabled) {
    return 'main';
  }

  if (requested === 'home' || requested === 'enneagram-guide') {
    return requested;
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
