import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BALANCE_QUESTIONS } from '../features/activities/balance/data';
import {
  createInitialBalanceState,
  getBalanceSummary,
  recordBalanceChoice
} from '../features/activities/balance/logic';
import { VALUE_ITEMS } from '../features/activities/values/data';
import {
  createInitialValuesState,
  rankValuesResult,
  validateValuesAllocation
} from '../features/activities/values/logic';
import {
  clampText,
  countChars,
  getDisplayTitle,
  getNonEmptyEntries,
  getSelectedCardEntries
} from '../features/activities/manual/logic';
import { HAPPINESS_DOMAINS } from '../features/activities/happiness/data';
import {
  computeHappinessSummary,
  createInitialHappinessState,
  validateAllocation100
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
  toggleFavoriteCard
} from '../features/activities/cards/logic';
import {
  clearActivityState,
  getActivityStorageKey,
  loadActivityState,
  saveActivityState
} from '../features/activities/storage';
import { STORAGE_KEY as ENNEAGRAM_KEY, loadSession, saveSession } from '../lib/storage';
import { createStratifiedOrder } from '../lib/shuffle';
import { TEST_VERSION } from '../lib/score';

describe('01 밸런스 게임 로직', () => {
  it('고정 순번(01~12) 유지, 패스·재선택 시 중복 집계 없음', () => {
    let st = createInitialBalanceState('sync');
    expect(st.order).toEqual(BALANCE_QUESTIONS.map((q) => q.id));

    st = recordBalanceChoice(st, 'B01', 'A');
    st = recordBalanceChoice(st, 'B01', 'B'); // 재선택
    st = recordBalanceChoice(st, 'B02', 'PASS');

    const summary = getBalanceSummary(st);
    expect(summary.chosenCount).toBe(1);
    expect(summary.passCount).toBe(1);
    expect(summary.totalAnswered).toBe(2);
    expect(summary.chosenItems[0].choice).toBe('B');
    expect(st.selectedForExport).toEqual(['B01']);
  });

  it('개인 랜덤 모드에서 12문항 중복 없이 섞임', () => {
    const st = createInitialBalanceState('random');
    expect(st.order).toHaveLength(12);
    expect(new Set(st.order).size).toBe(12);
  });
});

describe('03 가치관 탐색 로직', () => {
  it('990 / 1000 / 1010 / 995 / 음수 / 소수 검증 및 단일 1,000점 허용', () => {
    const base = createInitialValuesState().allocations;

    expect(validateValuesAllocation({ ...base, V01: 990 }).valid).toBe(false);
    expect(validateValuesAllocation({ ...base, V01: 1000 }).valid).toBe(true);
    expect(validateValuesAllocation({ ...base, V01: 500, V02: 510 }).valid).toBe(false);
    expect(validateValuesAllocation({ ...base, V01: 995, V02: 5 }).valid).toBe(false);
    expect(validateValuesAllocation({ ...base, V01: -10, V02: 1010 }).valid).toBe(false);
    expect(validateValuesAllocation({ ...base, V01: 10.5, V02: 989.5 }).valid).toBe(false);
  });

  it('동점 공동 순위 표시 및 원본 순서 유지', () => {
    const alloc = createInitialValuesState().allocations;
    alloc.V01 = 400;
    alloc.V08 = 300;
    alloc.V02 = 300;

    const ranked = rankValuesResult(alloc);
    expect(ranked).toHaveLength(3);
    expect(ranked[0]).toMatchObject({ rank: 1, isTied: false, points: 400 });
    expect(ranked[1].item.id).toBe('V02'); // 원본 순서 우선
    expect(ranked[1]).toMatchObject({ rank: 2, isTied: true, points: 300 });
    expect(ranked[2].item.id).toBe('V08');
    expect(ranked[2]).toMatchObject({ rank: 2, isTied: true, points: 300 });
    expect(VALUE_ITEMS).toHaveLength(15);
  });
});

describe('04 나의 사용설명서 로직', () => {
  it('공백 제외, 선택 항목만 출력, 닉네임 기본값, 긴 한글·이모지 절단', () => {
    expect(getDisplayTitle('   ')).toBe('나의 사용설명서');
    expect(getDisplayTitle('청년부친구')).toBe('청년부친구의 사용설명서');

    const emojiLong = '😊'.repeat(15);
    expect(countChars(clampText(emojiLong, 12))).toBe(12);

    const answers = {
      M01: '   ',
      M02: '산책하며 커피 마시기 ☕',
      M03: '갑작스러운 일정 변경\n줄바꿈 테스트'
    };
    const nonEmpty = getNonEmptyEntries(answers);
    expect(nonEmpty.map((e) => e.question.id)).toEqual(['M02', 'M03']);

    const selectedOnly = getSelectedCardEntries(answers, ['M03']);
    expect(selectedOnly).toHaveLength(1);
    expect(selectedOnly[0].question.id).toBe('M03');
    expect(selectedOnly[0].text).toContain('\n');
  });
});

describe('05 행복 포트폴리오 로직', () => {
  it('99 / 100 / 101 검증, 차이 부호, 차이 총합 0, 전체 동일 판정', () => {
    expect(HAPPINESS_DOMAINS).toHaveLength(8);
    const cur = createInitialHappinessState().current;
    cur.H01 = 99;
    expect(validateAllocation100(cur).valid).toBe(false);

    cur.H01 = 101;
    expect(validateAllocation100(cur).valid).toBe(false);

    const curValid = { ...createInitialHappinessState().current, H01: 40, H02: 20, H04: 40 };
    const desValid = { ...createInitialHappinessState().desired, H01: 30, H02: 35, H04: 20, H08: 15 };

    const summary = computeHappinessSummary(curValid, desValid);
    expect(summary.diffSum).toBe(0);
    expect(summary.allEqual).toBe(false);
    expect(summary.rows.find((r) => r.domain.id === 'H02')?.diffText).toBe('+15');
    expect(summary.rows.find((r) => r.domain.id === 'H04')?.diffText).toBe('-20');
    expect(summary.increaseCandidates.map((r) => r.domain.id)).toEqual(['H02', 'H08']);

    const equalSummary = computeHappinessSummary(curValid, curValid);
    expect(equalSummary.allEqual).toBe(true);
    expect(equalSummary.diffSum).toBe(0);
  });
});

describe('06 인생 질문 카드 로직', () => {
  it('24장 중복 없음, 소진, 이전 보기 시 소진 수 불변, 패스 소진, 다시 섞기·필터 변경 시 즐겨찾기 유지', () => {
    expect(LIFE_QUESTION_CARDS).toHaveLength(24);
    let st = createDeckState('ALL');
    expect(st.drawnIds).toHaveLength(1);
    expect(getRemainingIds(st)).toHaveLength(23);

    const firstId = st.drawnIds[0];
    st = toggleFavoriteCard(st, firstId);
    expect(st.favorites).toContain(firstId);

    // 다음 카드 뽑기
    st = drawNextCard(st);
    expect(st.drawnIds).toHaveLength(2);

    // 이전 카드 보기는 소진 수를 늘리지 않음
    st = goPrevCard(st);
    expect(st.cursor).toBe(0);
    expect(st.drawnIds).toHaveLength(2);

    // 패스는 현재 카드를 소진 처리하고 다음으로 이동
    st = drawNextCard(st); // cursor 1로 복귀 (소진 수 여전히 2)
    expect(st.drawnIds).toHaveLength(2);
    st = passCurrentCard(st);
    expect(st.passedIds).toHaveLength(1);
    expect(st.drawnIds).toHaveLength(3);

    // 24장 전부 뽑았을 때 중복 없음
    for (let i = 0; i < 25; i++) {
      st = drawNextCard(st);
    }
    expect(st.drawnIds).toHaveLength(24);
    expect(new Set(st.drawnIds).size).toBe(24);
    expect(getRemainingIds(st)).toHaveLength(0);

    // 덱 변경 및 다시 섞기 후에도 즐겨찾기 유지
    const filtered = changeDeckFilter(st, 'C');
    expect(filtered.deck).toHaveLength(8);
    expect(filtered.favorites).toContain(firstId);

    const reshuffled = reshuffleDeck(filtered);
    expect(reshuffled.favorites).toContain(firstId);
  });
});

describe('저장 격리, 개별 초기화 및 localStorage 차단 폴백', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('신규 활동 저장·초기화가 기존 에니어그램 세션(miacc_enneagram_v1_session)을 훼손하지 않음', () => {
    const order = createStratifiedOrder();
    saveSession({
      version: TEST_VERSION,
      order,
      currentIndex: 5,
      answers: { [order[0]]: 4, [order[1]]: 5 },
      step: 'test',
      activeSeconds: 42,
      updatedAt: new Date().toISOString()
    });

    saveActivityState('balance', createInitialBalanceState('sync'));
    saveActivityState('values', createInitialValuesState());

    expect(window.localStorage.getItem(getActivityStorageKey('balance'))).not.toBeNull();
    clearActivityState('balance');
    expect(window.localStorage.getItem(getActivityStorageKey('balance'))).toBeNull();
    expect(window.localStorage.getItem(getActivityStorageKey('values'))).not.toBeNull();

    // 기존 에니어그램 세션 그대로 보존
    const restored = loadSession().session;
    expect(restored?.order).toEqual(order);
    expect(restored?.answers[order[0]]).toBe(4);
    expect(window.localStorage.getItem(ENNEAGRAM_KEY)).not.toBeNull();
  });

  it('localStorage 차단 시 예외 없이 메모리 모드로 폴백', () => {
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const saved = saveActivityState('values', createInitialValuesState());
    expect(saved).toBe(false);

    const loaded = loadActivityState('values', (x): x is ReturnType<typeof createInitialValuesState> => Boolean(x));
    expect(loaded.storageAvailable).toBe(false);
    expect(loaded.data).not.toBeNull();

    setSpy.mockRestore();
  });
});
