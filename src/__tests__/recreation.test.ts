import { beforeEach, describe, expect, it } from 'vitest';
import { TOTAL_TALK_HUB_QUESTIONS } from '../features/activities/catalog';
import { TALK_QUESTIONS } from '../features/activities/talk/data';
import {
  LIKELY_FIXED_BLOCKS,
  LIKELY_QUESTIONS,
  LIKELY_QUESTION_MAP,
  LIKELY_TYPE_META
} from '../features/activities/likely/data';
import {
  buildLikelyDeck,
  createInitialLikelyState,
  getLikelyTalkedQuestions,
  isValidLikelyState,
  jumpToLikelyIdInDeck,
  moveLikelyIndex,
  passCurrentLikely,
  startLikelyFavoritesSession,
  startLikelySession,
  toggleLikelyFavorite
} from '../features/activities/likely/logic';
import { BIBLE_OPTION_KEYS, BIBLE_SITUATIONS } from '../features/activities/bible/data';
import {
  addBibleParticipants,
  createInitialBibleState,
  formatBiblePersonSummaryText,
  getBiblePersonSummaries,
  getBibleProgress,
  getBibleResultRows,
  getBibleSituationAssignmentRows,
  isValidBibleState,
  recordBibleAnswer,
  setBibleRoleAssignment,
  toggleBibleParticipantOnRole
} from '../features/activities/bible/logic';
import {
  clearActivityState,
  clearAllActivityMemoryForTest,
  getActivityStorageKey,
  loadActivityState,
  saveActivityState
} from '../features/activities/storage';

function assertBalancedBlocks(deck: string[]) {
  expect(deck.length % 9).toBe(0);
  expect(new Set(deck).size).toBe(deck.length);

  // 각 9문항 묶음마다 1~9번 유형이 정확히 1회씩 출제
  for (let start = 0; start < deck.length; start += 9) {
    const block = deck.slice(start, start + 9);
    const types = block.map((id) => LIKELY_QUESTION_MAP.get(id)!.type).sort((a, b) => a - b);
    expect(types).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  }

  // 묶음 경계에서 같은 유형 연속 금지
  for (let i = 1; i < deck.length; i++) {
    const prevType = LIKELY_QUESTION_MAP.get(deck[i - 1])!.type;
    const currType = LIKELY_QUESTION_MAP.get(deck[i])!.type;
    if (i % 9 === 0) {
      expect(currType).not.toBe(prevType);
    }
  }
}

describe('가장 그럴 것 같은 사람 (#/likely · 36문항 에니어그램 연계)', () => {
  it('고유 ID 36개, 고유 질문 36개, 유형별 4개, 비어 있지 않은 해설 및 대화 허브 총 94문항', () => {
    expect(LIKELY_QUESTIONS).toHaveLength(36);
    expect(new Set(LIKELY_QUESTIONS.map((q) => q.id)).size).toBe(36);
    expect(new Set(LIKELY_QUESTIONS.map((q) => q.text)).size).toBe(36);

    for (let t = 1; t <= 9; t++) {
      const ofType = LIKELY_QUESTIONS.filter((q) => q.type === t);
      expect(ofType).toHaveLength(4);
      expect(LIKELY_TYPE_META[t as keyof typeof LIKELY_TYPE_META].name.length).toBeGreaterThan(0);
    }

    for (const q of LIKELY_QUESTIONS) {
      expect(q.id.startsWith('MLE')).toBe(true);
      expect(q.reason.trim().length).toBeGreaterThan(5);
    }

    // MLE14 확인 (6번 충성가)
    expect(LIKELY_QUESTION_MAP.get('MLE14')?.type).toBe(6);

    // 기존 50문항과 미혼합 + 전체 합계 30+20+36+8 = 94
    expect(TALK_QUESTIONS).toHaveLength(50);
    expect(TOTAL_TALK_HUB_QUESTIONS).toBe(94);
  });

  it('고정(sync) 및 무작위(random) 9·18·36문항 모두 묶음별 유형 균형 및 경계 비연속 보장', () => {
    expect(LIKELY_FIXED_BLOCKS).toHaveLength(4);

    for (const count of [9, 18, 36] as const) {
      const syncDeck = buildLikelyDeck(count, 'sync');
      expect(syncDeck).toHaveLength(count);
      assertBalancedBlocks(syncDeck);

      for (let trial = 0; trial < 20; trial++) {
        const randDeck = buildLikelyDeck(count, 'random');
        expect(randDeck).toHaveLength(count);
        assertBalancedBlocks(randDeck);
      }
    }
  });

  it('진행 중 덱 범위 내 ID 이동, 패스·재열람 중복 방지, 즐겨찾기 전용 다시보기', () => {
    let st = createInitialLikelyState();
    st = startLikelySession(st, 9, 'sync', true);
    expect(st.deck).toHaveLength(9);
    expect(st.viewedIds).toEqual(['MLE01']);

    // 덱 범위 내 ID(MLE04) 이동 허용, 범위 밖 ID(MLE14) 거부
    const inRange = jumpToLikelyIdInDeck(st, 'MLE04');
    expect(inRange.found).toBe(true);
    expect(inRange.state.currentIndex).toBe(8);
    expect(jumpToLikelyIdInDeck(st, 'MLE14').found).toBe(false);

    // 이전 재열람 시 viewedIds 중복 집계 없음
    st = moveLikelyIndex(st, 1);
    st = moveLikelyIndex(st, 0);
    expect(st.viewedIds).toEqual(['MLE01', 'MLE12']);

    // 패스 시 talkedQuestions에서 제외
    st = passCurrentLikely(st);
    expect(st.passedIds).toEqual(['MLE01']);
    expect(getLikelyTalkedQuestions(st).map((q) => q.id)).toEqual(['MLE12']);

    // 즐겨찾기 전용 다시보기
    st = toggleLikelyFavorite(st, 'MLE12');
    const favSession = startLikelyFavoritesSession(st);
    expect(favSession.favoritesOnlyMode).toBe(true);
    expect(favSession.deck).toEqual(['MLE12']);
    expect(isValidLikelyState(favSession)).toBe(true);
  });

  it('예전 ML01~ML30 저장값(v3 키)과 분리되며 구 ID는 복원 거부', () => {
    window.localStorage.clear();
    clearAllActivityMemoryForTest();

    // 구 v3 키에 ML01 기록이 있더라도 새 v4 키로 복원되지 않음
    window.localStorage.setItem(
      'miacc_activities_v3_likely',
      JSON.stringify({ version: 3, updatedAt: '2026-12-29', data: { favorites: ['ML01'] } })
    );
    expect(getActivityStorageKey('likely')).toBe('miacc_activities_v4_likely');
    expect(loadActivityState('likely', isValidLikelyState).data).toBeNull();
    // 구 v3 키는 삭제하지 않고 보존
    expect(window.localStorage.getItem('miacc_activities_v3_likely')).not.toBeNull();

    // 구 ID(ML01)를 포함한 상태는 유효성 검증 실패
    const invalidOld = { ...createInitialLikelyState(), favorites: ['ML01'] };
    expect(isValidLikelyState(invalidOld)).toBe(false);
  });
});

describe('성경 인물 현대생활 시뮬레이션 (#/bible · 8상황×6보기)', () => {
  it('8개 고유 상황 × 6개 보기(A~F), BS06~08 후속 질문 및 선택·패스 검증', () => {
    expect(BIBLE_SITUATIONS).toHaveLength(8);
    expect(new Set(BIBLE_SITUATIONS.map((s) => s.id)).size).toBe(8);
    expect(BIBLE_OPTION_KEYS).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    for (const s of BIBLE_SITUATIONS) {
      expect(Object.keys(s.options)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    }

    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS06')?.followUpQuestion).toBe(
      '이 방송에 제목을 붙인다면?'
    );
    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS07')?.followUpQuestion).toBe(
      '썸네일에는 어떤 한 줄을 쓸까요?'
    );
    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS08')?.followUpQuestion).toBe(
      '이날의 단체 채팅방 이름은?'
    );

    let st = createInitialBibleState();
    st = recordBibleAnswer(st, 'BS01', 'A');
    st = recordBibleAnswer(st, 'BS01', 'E');
    st = recordBibleAnswer(st, 'BS04', 'PASS');
    st = recordBibleAnswer(st, 'BS08', 'B');

    const prog = getBibleProgress(st);
    expect(prog.chosenCount).toBe(2);
    expect(prog.passCount).toBe(1);

    const rows = getBibleResultRows(st);
    expect(rows.map((r) => r.situation.id)).toEqual(['BS01', 'BS08']);
    expect(rows[0].chosenText).toBe('방주 브이로그');
    expect(isValidBibleState(st)).toBe(true);
  });

  it('각 상황별 역할 이름 입력·원터치 토글·사람별 한 장 정리(OO 역할 : ...) 검증', () => {
    let st = createInitialBibleState();
    st = addBibleParticipants(st, '민수, 지영');
    st = setBibleRoleAssignment(st, 'BS01', 'A', '민수');
    st = toggleBibleParticipantOnRole(st, 'BS01', 'E', '지영');
    st = setBibleRoleAssignment(st, 'BS02', 'C', '민수, 지영');
    st = setBibleRoleAssignment(st, 'BS08', 'B', '민수');

    const summaries = getBiblePersonSummaries(st);
    expect(summaries.map((p) => p.name)).toEqual(['민수', '지영']);
    expect(summaries[0].items.map((i) => i.optionText)).toEqual([
      '방주 설계',
      '물과 비상식량 확보',
      '항아리 여섯 개, 팀워크 최고'
    ]);
    expect(summaries[1].items.map((i) => i.optionText)).toEqual([
      '방주 브이로그',
      '물과 비상식량 확보'
    ]);

    const sitRows = getBibleSituationAssignmentRows(st);
    expect(sitRows.map((r) => r.situation.id)).toEqual(['BS01', 'BS02', 'BS08']);

    const formatted = formatBiblePersonSummaryText(summaries);
    expect(formatted).toContain('■ 민수 역할 (3개)');
    expect(formatted).toContain('- 노아의 방주 : 방주 설계');
    expect(formatted).toContain('- 가나 단톡방 : 항아리 여섯 개, 팀워크 최고');
    expect(formatted).toContain('■ 지영 역할 (2개)');
    expect(formatted).toContain('- 출애굽 : 물과 비상식량 확보');
    expect(isValidBibleState(st)).toBe(true);

    // 토글 해제 시 해당 역할에서 제거
    st = toggleBibleParticipantOnRole(st, 'BS01', 'E', '지영');
    expect(getBiblePersonSummaries(st)[1].items).toHaveLength(1);
  });
});

describe('신규 모드 저장 키 격리 (miacc_activities_v4_likely / miacc_activities_v3_bible)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearAllActivityMemoryForTest();
  });

  it('likely·bible 저장 시 talk 키와 분리되며 개별 초기화 가능', () => {
    saveActivityState('likely', createInitialLikelyState(), true);
    saveActivityState('bible', createInitialBibleState(), true);

    expect(window.localStorage.getItem('miacc_activities_v4_likely')).not.toBeNull();
    expect(window.localStorage.getItem('miacc_activities_v3_bible')).not.toBeNull();
    expect(window.localStorage.getItem(getActivityStorageKey('talk'))).toBeNull();

    clearActivityState('likely');
    expect(loadActivityState('likely', isValidLikelyState).data).toBeNull();
    expect(loadActivityState('bible', isValidBibleState).data).not.toBeNull();
  });
});
