import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BALANCE_QUESTIONS } from '../features/activities/balance/data';
import {
  createInitialBalanceState,
  getBalanceSummary,
  recordBalanceChoice
} from '../features/activities/balance/logic';
import { VALUE_ITEMS } from '../features/activities/values/data';
import {
  canCompleteValues,
  createInitialValuesState,
  getValuesResult,
  selectPick1,
  togglePick3,
  togglePick5
} from '../features/activities/values/logic';
import { MANUAL_QUESTIONS } from '../features/activities/manual/data';
import {
  createInitialManualState,
  getAnsweredManualRows,
  getSelectedManualRows,
  selectManualPass,
  toggleManualOption
} from '../features/activities/manual/logic';
import { HAPPINESS_DOMAINS } from '../features/activities/happiness/data';
import {
  computeHappinessSummary,
  createInitialHappinessState,
  setDomainFrequency,
  toggleDomainPass
} from '../features/activities/happiness/logic';
import { LIFE_QUESTION_CARDS } from '../features/activities/cards/data';
import {
  changeDeckFilter,
  createDeckState,
  drawNextCard,
  getRemainingIds,
  goPrevCard,
  passCurrentCard,
  reshuffleDeck,
  selectCardOption,
  toggleFavoriteCard
} from '../features/activities/cards/logic';
import {
  clearActivityState,
  clearAllActivityMemoryForTest,
  getActivityStorageKey,
  loadActivityState,
  saveActivityState
} from '../features/activities/storage';
import { STORAGE_KEY as ENNEAGRAM_KEY, loadSession, saveSession } from '../lib/storage';
import { createStratifiedOrder } from '../lib/shuffle';
import { TEST_VERSION } from '../lib/score';

describe('01 밸런스 게임 V2', () => {
  it('고정 순번(01~12) 유지, 패스·재선택 시 중복 집계 없음', () => {
    let st = createInitialBalanceState('sync');
    expect(st.order).toEqual(BALANCE_QUESTIONS.map((q) => q.id));

    st = recordBalanceChoice(st, 'B01', 'A');
    st = recordBalanceChoice(st, 'B01', 'B');
    st = recordBalanceChoice(st, 'B02', 'PASS');

    const summary = getBalanceSummary(st);
    expect(summary.chosenCount).toBe(1);
    expect(summary.passCount).toBe(1);
    expect(summary.totalAnswered).toBe(2);
    expect(summary.chosenItems[0].choice).toBe('B');
    expect(st.selectedForExport).toEqual(['B01']);
  });
});

describe('03 가치관 탐색 V2 (5→3→1 터치 선택)', () => {
  it('15개 중 5개 한도, 3개 한도, 1개 선택 및 이전 단계 수정 시 하위 단계 정리', () => {
    expect(VALUE_ITEMS).toHaveLength(15);
    let st = createInitialValuesState();

    // 5개 선택
    for (const id of ['V01', 'V02', 'V03', 'V04', 'V05']) {
      const r = togglePick5(st, id);
      expect(r.limitReached).toBe(false);
      st = r.state;
    }
    // 6번째 시도 -> 한도 차단
    const over5 = togglePick5(st, 'V06');
    expect(over5.limitReached).toBe(true);
    expect(over5.state.pick5).toHaveLength(5);

    // 3개 선택
    for (const id of ['V01', 'V02', 'V03']) {
      const r = togglePick3(st, id);
      expect(r.limitReached).toBe(false);
      st = r.state;
    }
    // 4번째 시도 -> 한도 차단
    const over3 = togglePick3(st, 'V04');
    expect(over3.limitReached).toBe(true);

    // 1개 선택
    st = selectPick1(st, 'V02');
    expect(canCompleteValues(st)).toBe(true);

    const res = getValuesResult(st)!;
    expect(res.primary.id).toBe('V02');
    expect(res.companions.map((c) => c.id)).toEqual(['V01', 'V03']);
    // 중복 없음
    expect(new Set([res.primary.id, ...res.companions.map((c) => c.id)]).size).toBe(3);

    // 앞 단계(pick5)에서 V02를 해제하면 pick3와 pick1에서도 자동 정리됨
    const edited = togglePick5(st, 'V02').state;
    expect(edited.pick5).not.toContain('V02');
    expect(edited.pick3).not.toContain('V02');
    expect(edited.pick1).toBeNull();
    expect(canCompleteValues(edited)).toBe(false);
  });
});

describe('04 나의 사용설명서 V2 (8문항×4보기, 단일 선택)', () => {
  it('단일 선택 교체, 패스 배타 저장, 선택 공개 행만 카드 출력', () => {
    expect(MANUAL_QUESTIONS).toHaveLength(8);
    expect(MANUAL_QUESTIONS[0].prompt).toBe('낯선 모임에서 나의 모습과 가장 가까운 것은?');
    expect(MANUAL_QUESTIONS[7].prompt).toBe('친해지면 알게 되는 가장 의외의 모습은?');

    let st = createInitialManualState();

    const r1 = toggleManualOption(st, 'M07', 'A');
    expect(r1.limitReached).toBe(false);
    st = r1.state;
    expect(st.answers.M07).toEqual(['A']);

    // 다른 보기 선택 시 기존 선택을 즉시 교체 (단일 선택)
    const r2 = toggleManualOption(st, 'M07', 'C');
    expect(r2.limitReached).toBe(false);
    st = r2.state;
    expect(st.answers.M07).toEqual(['C']);

    // 다른 문항 추가 후 패스 전환 확인
    st = toggleManualOption(st, 'M01', 'B').state;
    st = selectManualPass(st, 'M01');
    expect(st.answers.M01).toBe('PASS');

    const answered = getAnsweredManualRows(st.answers);
    expect(answered).toHaveLength(1);
    expect(answered[0].question.title).toBe('도움받는 법');
    expect(answered[0].formattedLine).toBe('잠시 시간을 주세요');

    // 선택 공개 필터
    expect(getSelectedManualRows(st)).toHaveLength(1);
    const hidden = { ...st, selectedForCard: [] };
    expect(getSelectedManualRows(hidden)).toHaveLength(0);
  });
});

describe('05 행복 포트폴리오 V2 (8영역×5단계 빈도 비교)', () => {
  it('영역별 증가·동일·감소·패스 분류 및 전부 패스 시 빈 결과 처리', () => {
    expect(HAPPINESS_DOMAINS).toHaveLength(8);
    let st = createInitialHappinessState();

    // H01: 1일(1) -> 4~5일(3) = 더 자주 하고 싶어요
    st = setDomainFrequency(st, 'H01', 'current', 1);
    st = setDomainFrequency(st, 'H01', 'desired', 3);
    // H02: 2~3일(2) -> 2~3일(2) = 지금 정도가 좋아요
    st = setDomainFrequency(st, 'H02', 'current', 2);
    st = setDomainFrequency(st, 'H02', 'desired', 2);
    // H04: 6~7일(4) -> 2~3일(2) = 횟수를 줄이고 싶어요
    st = setDomainFrequency(st, 'H04', 'current', 4);
    st = setDomainFrequency(st, 'H04', 'desired', 2);
    // H03: 패스
    st = toggleDomainPass(st, 'H03');

    const summary = computeHappinessSummary(st.responses);
    expect(summary.allPassed).toBe(false);
    expect(summary.more.map((r) => r.domain.id)).toEqual(['H01']);
    expect(summary.same.map((r) => r.domain.id)).toEqual(['H02']);
    expect(summary.less.map((r) => r.domain.id)).toEqual(['H04']);
    expect(summary.passedDomains.map((d) => d.id)).toContain('H03');

    // 전부 패스
    let allPassState = createInitialHappinessState();
    for (const d of HAPPINESS_DOMAINS) {
      allPassState = toggleDomainPass(allPassState, d.id);
    }
    expect(computeHappinessSummary(allPassState.responses).allPassed).toBe(true);
  });
});

describe('06 인생 질문 카드 V2 (24장×4보기)', () => {
  it('24장 중복 없음, 선택·소진·이전·패스·다시 섞기 시 즐겨찾기 ID 유지', () => {
    expect(LIFE_QUESTION_CARDS).toHaveLength(24);
    for (const c of LIFE_QUESTION_CARDS) {
      expect(Object.keys(c.options)).toEqual(['A', 'B', 'C', 'D']);
    }

    let st = createDeckState('ALL');
    const firstId = st.drawnIds[0];
    st = selectCardOption(st, firstId, 'B');
    expect(st.answers[firstId]).toBe('B');

    st = toggleFavoriteCard(st, firstId);
    st = drawNextCard(st);
    expect(st.drawnIds).toHaveLength(2);

    // 이전 보기 시 소진 수 불변
    st = goPrevCard(st);
    expect(st.cursor).toBe(0);
    expect(st.drawnIds).toHaveLength(2);

    // 패스 소진
    st = drawNextCard(st);
    st = passCurrentCard(st);
    expect(st.passedIds).toHaveLength(1);
    expect(st.drawnIds).toHaveLength(3);

    // 전체 24장 중복 없음
    for (let i = 0; i < 25; i++) {
      st = drawNextCard(st);
    }
    expect(st.drawnIds).toHaveLength(24);
    expect(new Set(st.drawnIds).size).toBe(24);
    expect(getRemainingIds(st)).toHaveLength(0);

    // 덱 변경 및 다시 섞기 후 즐겨찾기 유지
    const filtered = changeDeckFilter(st, 'B');
    expect(filtered.deck).toHaveLength(8);
    expect(filtered.favorites).toContain(firstId);
    expect(reshuffleDeck(filtered).favorites).toContain(firstId);
  });
});

describe('V2 저장 격리 (메모리 기본 + 선택 저장 + 에니어그램 세션 보존)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearAllActivityMemoryForTest();
  });

  it('기본은 메모리 전용(localStorage 미기록), 선택 저장 시 v2 키 사용 및 에니어그램 세션 보존', () => {
    const order = createStratifiedOrder();
    saveSession({
      version: TEST_VERSION,
      order,
      currentIndex: 3,
      answers: { [order[0]]: 5 },
      step: 'test',
      activeSeconds: 20,
      updatedAt: new Date().toISOString()
    });

    // 기본(false) -> 메모리에는 있으나 localStorage에는 기록 안 됨
    saveActivityState('values', createInitialValuesState(), false);
    expect(window.localStorage.getItem(getActivityStorageKey('values'))).toBeNull();
    expect(
      loadActivityState('values', (x): x is ReturnType<typeof createInitialValuesState> => Boolean(x))
        .data
    ).not.toBeNull();

    // 선택 저장(true) -> miacc_activities_v2_values 키에 기록
    saveActivityState('values', createInitialValuesState(), true);
    expect(window.localStorage.getItem('miacc_activities_v2_values')).not.toBeNull();

    // 개별 초기화 시 에니어그램 세션 무손상
    clearActivityState('values');
    expect(window.localStorage.getItem('miacc_activities_v2_values')).toBeNull();
    expect(window.localStorage.getItem(ENNEAGRAM_KEY)).not.toBeNull();
    expect(loadSession().session?.order).toEqual(order);
  });

  it('localStorage 차단 시 예외 없이 메모리 모드로 폴백', () => {
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });

    const ok = saveActivityState('manual', createInitialManualState(), true);
    expect(ok).toBe(false);
    expect(
      loadActivityState('manual', (x): x is ReturnType<typeof createInitialManualState> => Boolean(x))
        .storageAvailable
    ).toBe(false);

    setSpy.mockRestore();
  });
});
