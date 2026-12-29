import {
  ANSWER_MAX_LENGTH,
  MANUAL_QUESTIONS,
  NICKNAME_MAX_LENGTH,
  type ManualQuestion
} from './data';

export interface ManualState {
  nickname: string;
  answers: Record<string, string>;
  selectedIds: string[]; // 카드에 담기로 본인이 선택한 항목 ID
  step: 'edit' | 'preview';
  persistConsent: boolean; // 기본 false (메모리 전용)
}

export interface ManualCardEntry {
  question: ManualQuestion;
  text: string;
}

const VALID_IDS = new Set(MANUAL_QUESTIONS.map((q) => q.id));

export function createInitialManualState(): ManualState {
  const answers: Record<string, string> = {};
  for (const q of MANUAL_QUESTIONS) {
    answers[q.id] = '';
  }
  return {
    nickname: '',
    answers,
    selectedIds: [],
    step: 'edit',
    persistConsent: false
  };
}

export function clampText(text: string, maxLen: number): string {
  // 서로게이트 페어(이모지)를 깨지 않도록 Array.from 기준 글자 수 제한
  const chars = Array.from(text);
  if (chars.length <= maxLen) return text;
  return chars.slice(0, maxLen).join('');
}

export function countChars(text: string): number {
  return Array.from(text).length;
}

export function getDisplayTitle(nickname: string): string {
  const trimmed = nickname.trim();
  if (!trimmed) return '나의 사용설명서';
  return `${clampText(trimmed, NICKNAME_MAX_LENGTH)}의 사용설명서`;
}

export function getNonEmptyEntries(answers: Record<string, string>): ManualCardEntry[] {
  const entries: ManualCardEntry[] = [];
  for (const q of MANUAL_QUESTIONS) {
    const raw = answers[q.id] ?? '';
    if (raw.trim().length > 0) {
      entries.push({
        question: q,
        text: clampText(raw, ANSWER_MAX_LENGTH).trim()
      });
    }
  }
  return entries;
}

export function getSelectedCardEntries(
  answers: Record<string, string>,
  selectedIds: string[]
): ManualCardEntry[] {
  const selectedSet = new Set(selectedIds);
  return getNonEmptyEntries(answers).filter((entry) => selectedSet.has(entry.question.id));
}

export function isValidManualState(raw: unknown): raw is ManualState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (typeof s.nickname !== 'string') return false;
  if (s.step !== 'edit' && s.step !== 'preview') return false;
  if (typeof s.persistConsent !== 'boolean') return false;
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!VALID_IDS.has(k) || typeof v !== 'string') return false;
  }
  if (!Array.isArray(s.selectedIds)) return false;
  return true;
}
