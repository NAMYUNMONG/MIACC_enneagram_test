import {
  BIBLE_OPTION_KEYS,
  BIBLE_SITUATIONS,
  BIBLE_SITUATION_MAP,
  type BibleOptionKey,
  type BibleSituation
} from './data';

export type BibleAnswerValue = BibleOptionKey | 'PASS';

export type BibleRoleAssignments = Record<string, Partial<Record<BibleOptionKey, string>>>;

export interface BibleState {
  step: 'play' | 'result';
  currentIndex: number;
  answers: Record<string, BibleAnswerValue>;
  selectedForExport: string[];
  roleAssignments?: BibleRoleAssignments;
  participants?: string[];
}

export interface BibleResultRow {
  situation: BibleSituation;
  chosenKey: BibleOptionKey;
  chosenText: string;
}

export interface BiblePersonRoleItem {
  situation: BibleSituation;
  optionKey: BibleOptionKey;
  optionText: string;
}

export interface BiblePersonSummary {
  name: string;
  items: BiblePersonRoleItem[];
}

export interface BibleSituationAssignmentRow {
  situation: BibleSituation;
  roles: Array<{
    optionKey: BibleOptionKey;
    optionText: string;
    names: string[];
  }>;
}

const VALID_IDS = new Set(BIBLE_SITUATIONS.map((s) => s.id));
const VALID_OPT_KEYS = new Set<BibleOptionKey>(BIBLE_OPTION_KEYS);

export function createInitialBibleState(): BibleState {
  return {
    step: 'play',
    currentIndex: 0,
    answers: {},
    selectedForExport: [],
    roleAssignments: {},
    participants: []
  };
}

export function parseRoleNames(raw: string): string[] {
  if (!raw) return [];
  const parts = raw
    .split(/[,/·\n]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of parts) {
    if (seen.has(name)) continue;
    seen.add(name);
    unique.push(name);
  }
  return unique;
}

export function recordBibleAnswer(
  state: BibleState,
  situationId: string,
  value: BibleAnswerValue
): BibleState {
  if (!VALID_IDS.has(situationId)) return state;
  if (value !== 'PASS' && !VALID_OPT_KEYS.has(value)) return state;

  const nextSelected = new Set(state.selectedForExport);
  if (value === 'PASS') {
    nextSelected.delete(situationId);
  } else {
    nextSelected.add(situationId);
  }

  return {
    ...state,
    answers: { ...state.answers, [situationId]: value },
    selectedForExport: Array.from(nextSelected)
  };
}

export function setBibleRoleAssignment(
  state: BibleState,
  situationId: string,
  optionKey: BibleOptionKey,
  rawNameText: string
): BibleState {
  if (!VALID_IDS.has(situationId) || !VALID_OPT_KEYS.has(optionKey)) return state;

  const prevAll = state.roleAssignments ?? {};
  const prevSit = { ...(prevAll[situationId] ?? {}) };
  if (rawNameText === '') {
    delete prevSit[optionKey];
  } else {
    prevSit[optionKey] = rawNameText;
  }

  const nextAll: BibleRoleAssignments = { ...prevAll };
  if (Object.keys(prevSit).length === 0) {
    delete nextAll[situationId];
  } else {
    nextAll[situationId] = prevSit;
  }

  const nextAnswers = { ...state.answers };
  const nextSelected = new Set(state.selectedForExport);
  if (rawNameText.trim().length > 0 && nextAnswers[situationId] === 'PASS') {
    delete nextAnswers[situationId];
    nextSelected.add(situationId);
  }

  return {
    ...state,
    answers: nextAnswers,
    selectedForExport: Array.from(nextSelected),
    roleAssignments: nextAll
  };
}

export function toggleBibleParticipantOnRole(
  state: BibleState,
  situationId: string,
  optionKey: BibleOptionKey,
  participantName: string
): BibleState {
  const cleanName = participantName.trim();
  if (!cleanName) return state;
  const currentRaw = state.roleAssignments?.[situationId]?.[optionKey] ?? '';
  const currentNames = parseRoleNames(currentRaw);
  const exists = currentNames.includes(cleanName);
  const nextNames = exists
    ? currentNames.filter((n) => n !== cleanName)
    : [...currentNames, cleanName];
  return setBibleRoleAssignment(state, situationId, optionKey, nextNames.join(', '));
}

export function addBibleParticipants(state: BibleState, rawInput: string): BibleState {
  const incoming = parseRoleNames(rawInput);
  if (incoming.length === 0) return state;
  const existing = state.participants ?? [];
  const merged = [...existing];
  for (const name of incoming) {
    if (!merged.includes(name)) {
      merged.push(name);
    }
  }
  return {
    ...state,
    participants: merged
  };
}

export function removeBibleParticipant(state: BibleState, name: string): BibleState {
  const existing = state.participants ?? [];
  return {
    ...state,
    participants: existing.filter((item) => item !== name)
  };
}

export function getKnownBibleParticipants(state: BibleState): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  for (const name of state.participants ?? []) {
    const clean = name.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    ordered.push(clean);
  }
  const assignments = state.roleAssignments ?? {};
  for (const sit of BIBLE_SITUATIONS) {
    const sitMap = assignments[sit.id];
    if (!sitMap) continue;
    for (const key of BIBLE_OPTION_KEYS) {
      const names = parseRoleNames(sitMap[key] ?? '');
      for (const name of names) {
        if (seen.has(name)) continue;
        seen.add(name);
        ordered.push(name);
      }
    }
  }
  return ordered;
}

export function getBiblePersonSummaries(state: BibleState): BiblePersonSummary[] {
  const assignments = state.roleAssignments ?? {};
  const map = new Map<string, BiblePersonRoleItem[]>();

  // 등록된 참여자 순서를 우선 반영하되, 실제 배정된 항목이 있는 참여자만 최종 포함
  const orderedSeed = getKnownBibleParticipants(state);
  for (const name of orderedSeed) {
    map.set(name, []);
  }

  for (const sit of BIBLE_SITUATIONS) {
    if (state.answers[sit.id] === 'PASS') continue;
    const sitMap = assignments[sit.id];
    if (!sitMap) continue;
    for (const key of BIBLE_OPTION_KEYS) {
      const names = parseRoleNames(sitMap[key] ?? '');
      for (const name of names) {
        const list = map.get(name) ?? [];
        list.push({
          situation: sit,
          optionKey: key,
          optionText: sit.options[key]
        });
        map.set(name, list);
      }
    }
  }

  const summaries: BiblePersonSummary[] = [];
  for (const [name, items] of map.entries()) {
    if (items.length === 0) continue;
    summaries.push({ name, items });
  }
  return summaries;
}

export function getBibleSituationAssignmentRows(state: BibleState): BibleSituationAssignmentRow[] {
  const assignments = state.roleAssignments ?? {};
  const rows: BibleSituationAssignmentRow[] = [];

  for (const sit of BIBLE_SITUATIONS) {
    if (state.answers[sit.id] === 'PASS') continue;
    const sitMap = assignments[sit.id];
    if (!sitMap) continue;
    const roles: BibleSituationAssignmentRow['roles'] = [];
    for (const key of BIBLE_OPTION_KEYS) {
      const names = parseRoleNames(sitMap[key] ?? '');
      if (names.length === 0) continue;
      roles.push({
        optionKey: key,
        optionText: sit.options[key],
        names
      });
    }
    if (roles.length > 0) {
      rows.push({ situation: sit, roles });
    }
  }

  return rows;
}

export function formatBiblePersonSummaryText(summaries: BiblePersonSummary[]): string {
  const lines = ['[성경 인물 현대생활 · 역할 한 장 정리]'];
  for (const person of summaries) {
    lines.push('');
    lines.push(`■ ${person.name} 역할 (${person.items.length}개)`);
    for (const item of person.items) {
      lines.push(`- ${item.situation.shortLabel} : ${item.optionText}`);
    }
  }
  return lines.join('\n');
}

export function getBibleResultRows(state: BibleState): BibleResultRow[] {
  const rows: BibleResultRow[] = [];
  for (const sit of BIBLE_SITUATIONS) {
    const ans = state.answers[sit.id];
    if (!ans || ans === 'PASS') continue;
    rows.push({
      situation: sit,
      chosenKey: ans,
      chosenText: sit.options[ans]
    });
  }
  return rows;
}

export function getBibleProgress(state: BibleState): {
  total: number;
  chosenCount: number;
  passCount: number;
  progressedCount: number;
  assignedSituationCount: number;
  assignedRoleCount: number;
} {
  let chosenCount = 0;
  let passCount = 0;
  let assignedSituationCount = 0;
  let assignedRoleCount = 0;
  const assignments = state.roleAssignments ?? {};

  for (const sit of BIBLE_SITUATIONS) {
    const ans = state.answers[sit.id];
    if (ans === 'PASS') {
      passCount += 1;
      continue;
    }
    if (ans) chosenCount += 1;

    const sitMap = assignments[sit.id];
    if (sitMap) {
      let sitAssigned = 0;
      for (const key of BIBLE_OPTION_KEYS) {
        if (parseRoleNames(sitMap[key] ?? '').length > 0) {
          sitAssigned += 1;
        }
      }
      if (sitAssigned > 0) {
        assignedSituationCount += 1;
        assignedRoleCount += sitAssigned;
      }
    }
  }

  return {
    total: BIBLE_SITUATIONS.length,
    chosenCount,
    passCount,
    progressedCount: chosenCount + passCount,
    assignedSituationCount,
    assignedRoleCount
  };
}

export function isValidBibleState(raw: unknown): raw is BibleState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (s.step !== 'play' && s.step !== 'result') return false;
  if (
    typeof s.currentIndex !== 'number' ||
    !Number.isInteger(s.currentIndex) ||
    s.currentIndex < 0 ||
    s.currentIndex >= BIBLE_SITUATIONS.length
  ) {
    return false;
  }
  if (!s.answers || typeof s.answers !== 'object') return false;
  for (const [k, v] of Object.entries(s.answers as Record<string, unknown>)) {
    if (!BIBLE_SITUATION_MAP.has(k)) return false;
    if (v === 'PASS') continue;
    if (typeof v !== 'string' || !VALID_OPT_KEYS.has(v as BibleOptionKey)) return false;
  }
  if (
    !Array.isArray(s.selectedForExport) ||
    !s.selectedForExport.every((id) => typeof id === 'string' && VALID_IDS.has(id))
  ) {
    return false;
  }
  if (s.roleAssignments !== undefined) {
    if (!s.roleAssignments || typeof s.roleAssignments !== 'object') return false;
    for (const [sitId, optMap] of Object.entries(s.roleAssignments as Record<string, unknown>)) {
      if (!BIBLE_SITUATION_MAP.has(sitId)) return false;
      if (!optMap || typeof optMap !== 'object') return false;
      for (const [optKey, val] of Object.entries(optMap as Record<string, unknown>)) {
        if (!VALID_OPT_KEYS.has(optKey as BibleOptionKey)) return false;
        if (typeof val !== 'string') return false;
      }
    }
  }
  if (s.participants !== undefined) {
    if (!Array.isArray(s.participants) || !s.participants.every((p) => typeof p === 'string')) {
      return false;
    }
  }
  return true;
}
