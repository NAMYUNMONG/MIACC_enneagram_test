import { beforeEach, describe, expect, it } from 'vitest';
import { TALK_QUESTIONS } from '../features/activities/talk/data';
import { LIKELY_CATEGORIES, LIKELY_QUESTIONS } from '../features/activities/likely/data';
import {
  buildLikelyDeck,
  createInitialLikelyState,
  getLikelyCountOptions,
  getLikelyPool,
  getLikelyTalkedQuestions,
  isValidLikelyState,
  moveLikelyIndex,
  normalizeLikelyCount,
  openLikelyById,
  passCurrentLikely,
  startLikelySession,
  toggleLikelyFavorite
} from '../features/activities/likely/logic';
import { BIBLE_OPTION_KEYS, BIBLE_SITUATIONS } from '../features/activities/bible/data';
import {
  createInitialBibleState,
  getBibleProgress,
  getBibleResultRows,
  isValidBibleState,
  recordBibleAnswer
} from '../features/activities/bible/logic';
import {
  clearActivityState,
  clearAllActivityMemoryForTest,
  getActivityStorageKey,
  loadActivityState,
  saveActivityState
} from '../features/activities/storage';

describe('가장 그럴 것 같은 사람 (#/likely · 5카테고리 30문항)', () => {
  it('30개 고유 ID, 5개 카테고리 각 6장, 기존 50문항과 ID 미혼합', () => {
    expect(LIKELY_QUESTIONS).toHaveLength(30);
    expect(new Set(LIKELY_QUESTIONS.map((q) => q.id)).size).toBe(30);
    expect(LIKELY_CATEGORIES).toHaveLength(5);

    for (const cat of LIKELY_CATEGORIES) {
      expect(LIKELY_QUESTIONS.filter((q) => q.category === cat.name)).toHaveLength(6);
    }

    // 기존 취향과 생각 나누기 50문항은 그대로 50개이며 ML ID가 섞이지 않음
    expect(TALK_QUESTIONS).toHaveLength(50);
    const talkIds = new Set(TALK_QUESTIONS.map((q) => q.id));
    for (const q of LIKELY_QUESTIONS) {
      expect(talkIds.has(q.id)).toBe(false);
    }
  });

  it('5개 빠른 시작은 5개 분야에서 1장씩 추출, 필터 경계·패스·이전 재열람 중복 방지', () => {
    const quick5 = buildLikelyDeck('ALL', 5, 'random');
    expect(quick5).toHaveLength(5);
    expect(new Set(quick5).size).toBe(5);
    const quickCats = new Set(
      quick5.map((id) => LIKELY_QUESTIONS.find((q) => q.id === id)?.category)
    );
    expect(quickCats.size).toBe(5);

    // 단일 카테고리(6장) 필터 시 10개 옵션 제외
    const catPool = getLikelyPool('함께 떠난 여행');
    expect(catPool).toHaveLength(6);
    expect(getLikelyCountOptions(catPool.length)).toEqual([5, 'ALL']);
    expect(normalizeLikelyCount(10, catPool.length)).toBe('ALL');

    // 순서대로 시작 -> 다음 -> 이전 재열람 시 viewedIds 중복 집계 없음
    let st = createInitialLikelyState();
    st = startLikelySession(st, 'ALL', 5, 'sync');
    expect(st.viewedIds).toEqual(['ML01']);
    st = moveLikelyIndex(st, 1);
    expect(st.viewedIds).toEqual(['ML01', 'ML02']);
    st = moveLikelyIndex(st, 0);
    expect(st.viewedIds).toEqual(['ML01', 'ML02']);

    // 패스는 소진되며 talkedQuestions에서 제외
    st = passCurrentLikely(st);
    expect(st.passedIds).toEqual(['ML01']);
    expect(getLikelyTalkedQuestions(st).map((q) => q.id)).toEqual(['ML02']);

    // 고정 ID 바로 열기 + 즐겨찾기
    st = openLikelyById(st, 'ML26');
    expect(st.deck[st.currentIndex]).toBe('ML26');
    st = toggleLikelyFavorite(st, 'ML26');
    expect(st.favorites).toEqual(['ML26']);
    expect(isValidLikelyState(st)).toBe(true);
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

    // BS06~08 지정 후속 질문 확인
    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS06')?.followUpQuestion).toBe(
      '이 방송에 제목을 붙인다면?'
    );
    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS07')?.followUpQuestion).toBe(
      '썸네일에는 어떤 한 줄을 쓸까요?'
    );
    expect(BIBLE_SITUATIONS.find((s) => s.id === 'BS08')?.followUpQuestion).toBe(
      '이날의 단체 채팅방 이름은?'
    );

    // 선택·수정·패스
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
});

describe('신규 모드 저장 키 격리 (miacc_activities_v3_likely / miacc_activities_v3_bible)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearAllActivityMemoryForTest();
  });

  it('likely·bible 저장 시 talk 키와 분리되며 개별 초기화 가능', () => {
    saveActivityState('likely', createInitialLikelyState(), true);
    saveActivityState('bible', createInitialBibleState(), true);

    expect(window.localStorage.getItem(getActivityStorageKey('likely'))).not.toBeNull();
    expect(window.localStorage.getItem(getActivityStorageKey('bible'))).not.toBeNull();
    expect(window.localStorage.getItem(getActivityStorageKey('talk'))).toBeNull();

    clearActivityState('likely');
    expect(loadActivityState('likely', isValidLikelyState).data).toBeNull();
    expect(loadActivityState('bible', isValidBibleState).data).not.toBeNull();
  });
});
