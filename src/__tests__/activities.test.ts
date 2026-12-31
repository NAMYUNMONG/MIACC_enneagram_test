import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ACTIVITY_CATALOG, getFacilitatorTimeline } from '../features/activities/catalog';
import { TALK_QUESTIONS, TALK_STAGES } from '../features/activities/talk/data';
import {
  buildTalkDeck,
  createInitialTalkState,
  getAvailableCountOptions,
  getFilteredPool,
  getTalkProgress,
  getTalkResultRows,
  normalizeCountOption,
  recordTalkAnswer,
  startTalkSession,
  toggleTalkFavorite
} from '../features/activities/talk/logic';
import { MANUAL_OPTION_KEYS, MANUAL_QUESTIONS } from '../features/activities/manual/data';
import {
  createInitialManualState,
  getAnsweredManualRows,
  getSelectedManualRows,
  isValidManualState,
  selectManualPass,
  toggleManualOption
} from '../features/activities/manual/logic';
import {
  BIBLE_CHARACTERS,
  MANUAL_48_BIBLE_WEIGHTS,
  computeManualBibleMatch,
  getTotalManualBibleMappingCount
} from '../features/activities/manual/bibleMatch';
import { PORTFOLIO_ACTION_KEYS, PORTFOLIO_VALUES } from '../features/activities/portfolio/data';
import {
  canCompletePortfolio,
  createInitialPortfolioState,
  getPortfolioResult,
  isValidPortfolioState,
  selectPortfolioPick1,
  setPortfolioAction,
  setPortfolioSatisfaction,
  togglePortfolioPick3,
  togglePortfolioPick5
} from '../features/activities/portfolio/logic';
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

describe('V3 첫 화면 5개 프로그램 카탈로그 및 진행 가이드', () => {
  it('송구영신 나눔 포함 총 5개 프로그램 순서·경로·진행 가이드 확인', () => {
    expect(ACTIVITY_CATALOG).toHaveLength(5);
    expect(ACTIVITY_CATALOG.map((c) => c.id)).toEqual([
      'manual',
      'enneagram',
      'talk',
      'portfolio',
      'sharing'
    ]);
    expect(ACTIVITY_CATALOG.map((c) => c.path)).toEqual([
      '#/manual',
      '#/intro',
      '#/talk',
      '#/portfolio',
      '#/sharing'
    ]);
    expect(getFacilitatorTimeline(true).length).toBeGreaterThan(
      getFacilitatorTimeline(false).length
    );
  });
});

describe('01 취향과 생각 나누기 V3 (50문항 통합 덱)', () => {
  it('50문항 ID 중복 없음, 단계별 10개, 2지선다 30개·4지선다 20개, B01 출처 충돌 없음', () => {
    expect(TALK_QUESTIONS).toHaveLength(50);
    expect(new Set(TALK_QUESTIONS.map((q) => q.id)).size).toBe(50);
    expect(new Set(TALK_QUESTIONS.map((q) => q.sourceId)).size).toBe(50);

    // balance:B01과 cards:B01이 각각 별도 sourceId로 공존
    expect(TALK_QUESTIONS.find((q) => q.id === 'T01')?.sourceId).toBe('balance:B01');
    expect(TALK_QUESTIONS.find((q) => q.id === 'T37')?.sourceId).toBe('cards:B01');

    // 단계별 정확히 10문항
    for (const s of TALK_STAGES) {
      expect(TALK_QUESTIONS.filter((q) => q.stage === s.stage)).toHaveLength(10);
    }

    // 2지선다 30개, 4지선다 20개
    expect(TALK_QUESTIONS.filter((q) => q.options.length === 2)).toHaveLength(30);
    expect(TALK_QUESTIONS.filter((q) => q.options.length === 4)).toHaveLength(20);

    // 제외된 카드 A07, A08, B06, B08은 기본 덱에 노출되지 않음
    const sourceIds = new Set(TALK_QUESTIONS.map((q) => q.sourceId));
    expect(sourceIds.has('cards:A07')).toBe(false);
    expect(sourceIds.has('cards:A08')).toBe(false);
    expect(sourceIds.has('cards:B06')).toBe(false);
    expect(sourceIds.has('cards:B08')).toBe(false);
  });

  it('필터 수 초과 정규화, 다 같이/랜덤 순서, 패스·재선택·즐겨찾기 동작 확인', () => {
    // 1단계만 선택 시 풀은 10개 -> 20개 옵션은 노출되지 않고 정규화됨
    const stage1Pool = getFilteredPool('all', 1);
    expect(stage1Pool).toHaveLength(10);
    expect(getAvailableCountOptions(stage1Pool.length)).toEqual([5, 10, 'ALL']);
    expect(normalizeCountOption(20, stage1Pool.length)).toBe('ALL');

    // 다 같이 모드는 같은 조건에서 항상 동일 순서
    const syncA = buildTalkDeck('balance', 'ALL', 10, 'sync');
    const syncB = buildTalkDeck('balance', 'ALL', 10, 'sync');
    expect(syncA).toEqual(syncB);

    // 랜덤 모드는 중복 없음
    const randDeck = buildTalkDeck('all', 'ALL', 'ALL', 'random');
    expect(randDeck).toHaveLength(50);
    expect(new Set(randDeck).size).toBe(50);

    // 선택 -> 재선택 -> 패스 -> 즐겨찾기
    let st = createInitialTalkState('all');
    st = startTalkSession(st, 'all', 'ALL', 10, 'sync');
    st = recordTalkAnswer(st, 'T01', 'A');
    st = recordTalkAnswer(st, 'T01', 'B');
    st = recordTalkAnswer(st, 'T02', 'PASS');
    st = toggleTalkFavorite(st, 'T01');

    const progress = getTalkProgress(st);
    expect(progress.progressedCount).toBe(2);
    expect(progress.chosenCount).toBe(1);
    expect(progress.passCount).toBe(1);

    const rows = getTalkResultRows(st);
    expect(rows).toHaveLength(1);
    expect(rows[0].question.id).toBe('T01');
    expect(rows[0].chosenKey).toBe('B');
    expect(st.favorites).toEqual(['T01']);
  });
});

describe('03 나의 사용설명서 V3 (8문항×6보기 A~F, 단일 선택)', () => {
  it('8문항×6보기, E/F 저장·복원·카드 반영, 단일 선택 교체, 패스 배타 및 선택 공개 확인', () => {
    expect(MANUAL_QUESTIONS).toHaveLength(8);
    expect(MANUAL_OPTION_KEYS).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    for (const q of MANUAL_QUESTIONS) {
      expect(Object.keys(q.options)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    }

    let st = createInitialManualState();
    st = toggleManualOption(st, 'M01', 'E').state;
    expect(st.answers.M01).toEqual(['E']);

    // 다른 보기(F) 선택 시 단일 선택 교체
    st = toggleManualOption(st, 'M01', 'F').state;
    expect(st.answers.M01).toEqual(['F']);

    // 패스 전환 확인
    st = toggleManualOption(st, 'M02', 'E').state;
    st = selectManualPass(st, 'M02');
    expect(st.answers.M02).toBe('PASS');
    expect(isValidManualState(st)).toBe(true);

    const answered = getAnsweredManualRows(st.answers);
    expect(answered).toHaveLength(1);
    expect(answered[0].question.id).toBe('M01');
    expect(answered[0].formattedLine).toBe('공통 관심사를 찾아 물어봐요');

    expect(getSelectedManualRows(st)).toHaveLength(1);
    expect(getSelectedManualRows({ ...st, selectedForCard: [] })).toHaveLength(0);
  });

  it('48개 선택지 전체 성경 인물 가중치 매핑 및 12명 전원 1위 도달 가능성 검증', () => {
    expect(getTotalManualBibleMappingCount()).toBe(48);
    expect(BIBLE_CHARACTERS).toHaveLength(12);

    // 전체 패스/미응답 시 null 반환
    expect(computeManualBibleMatch({})).toBeNull();
    expect(computeManualBibleMatch({ M01: 'PASS' })).toBeNull();

    // 12명 각각에 대해 가장 높은 가중치 보기를 고르면 해당 인물이 1위로 매칭되어야 함
    for (const char of BIBLE_CHARACTERS) {
      const answers: Record<string, 'PASS' | typeof MANUAL_OPTION_KEYS> = {};
      for (const q of MANUAL_QUESTIONS) {
        let bestKey = MANUAL_OPTION_KEYS[0];
        let bestW = -1;
        for (const k of MANUAL_OPTION_KEYS) {
          const w = MANUAL_48_BIBLE_WEIGHTS[q.id][k][char.id] ?? 0;
          if (w > bestW) {
            bestW = w;
            bestKey = k;
          }
        }
        answers[q.id] = [bestKey];
      }
      const match = computeManualBibleMatch(answers);
      expect(match).not.toBeNull();
      expect(match!.primary.id).toBe(char.id);
      expect(match!.highlights.length).toBeGreaterThan(0);
    }
  });
});

describe('04 나의 인생 포트폴리오 V3 (15가치×75행동, 5→3→1, 만족도5·행동3)', () => {
  it('지시서 검증 시나리오: 건강을 3개에서 빼고 우정을 넣으면 건강 행동만 빠지고 건강 만족도는 유지', () => {
    expect(PORTFOLIO_VALUES).toHaveLength(15);
    const totalActions = PORTFOLIO_VALUES.reduce(
      (sum, v) => sum + Object.keys(v.actions).length,
      0
    );
    expect(totalActions).toBe(75);
    expect(PORTFOLIO_ACTION_KEYS).toEqual(['A', 'B', 'C', 'D', 'E']);

    let st = createInitialPortfolioState();

    // 가족(P01), 신앙(P07), 건강(P02), 우정(P08), 즐거움(P15) 5개 선택
    for (const id of ['P01', 'P07', 'P02', 'P08', 'P15']) {
      const r = togglePortfolioPick5(st, id);
      expect(r.limitReached).toBe(false);
      st = r.state;
    }
    // 6번째 시도 차단
    expect(togglePortfolioPick5(st, 'P03').limitReached).toBe(true);

    // 앞 세 가지(가족 P01, 신앙 P07, 건강 P02) 선택 + 핵심 가족(P01) 확정
    for (const id of ['P01', 'P07', 'P02']) {
      st = togglePortfolioPick3(st, id).state;
    }
    st = selectPortfolioPick1(st, 'P01');

    // 5개 모두 만족도 응답 (즐거움은 PASS 테스트)
    st = setPortfolioSatisfaction(st, 'P01', 5);
    st = setPortfolioSatisfaction(st, 'P07', 4);
    st = setPortfolioSatisfaction(st, 'P02', 2);
    st = setPortfolioSatisfaction(st, 'P08', 3);
    st = setPortfolioSatisfaction(st, 'P15', 'PASS');

    // 3개 행동 선택 (E '유지' 보기 포함)
    st = setPortfolioAction(st, 'P01', 'A');
    st = setPortfolioAction(st, 'P07', 'E');
    st = setPortfolioAction(st, 'P02', 'A');
    expect(canCompletePortfolio(st)).toBe(true);

    // 이후 건강(P02) 대신 우정(P08)을 3개 안에 넣기
    st = togglePortfolioPick3(st, 'P02').state;
    st = togglePortfolioPick3(st, 'P08').state;

    // 건강 행동은 빠지고, 건강 만족도(2)는 그대로 유지되어야 함!
    expect(st.actions.P02).toBeUndefined();
    expect(st.satisfaction.P02).toBe(2);
    // 가족과 신앙 행동도 유지됨
    expect(st.actions.P01).toBe('A');
    expect(st.actions.P07).toBe('E');
    // 우정 행동은 아직 미응답이므로 완료 불가
    expect(canCompletePortfolio(st)).toBe(false);

    // 우정 행동 응답 후 완료 가능
    st = setPortfolioAction(st, 'P08', 'B');
    expect(canCompletePortfolio(st)).toBe(true);
    expect(isValidPortfolioState(st)).toBe(true);

    // 핵심만 신앙(P07)으로 바꿔도 3개 행동은 그대로 유지
    st = selectPortfolioPick1(st, 'P07');
    expect(canCompletePortfolio(st)).toBe(true);
    expect(st.actions.P01).toBe('A');
    expect(st.actions.P07).toBe('E');
    expect(st.actions.P08).toBe('B');

    const res = getPortfolioResult(st)!;
    expect(res.primary.id).toBe('P07');
    expect(res.companions.map((c) => c.id)).toEqual(['P01', 'P08']);
    expect(res.satisfactionRows).toHaveLength(5);
    expect(res.satisfactionRows.find((r) => r.item.id === 'P15')?.label).toBe('건너뜀');
  });
});

describe('V3 저장 격리 (메모리 기본 + 선택 저장 + V2/에니어그램 세션 보존)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearAllActivityMemoryForTest();
  });

  it('기본 메모리 전용, 선택 저장 시 v3 키 사용, V2 및 에니어그램 세션 불변', () => {
    // 기존 V2 기록 및 에니어그램 기록 심어두기
    window.localStorage.setItem('miacc_activities_v2_values', '{"legacy":true}');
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

    // 기본(false) -> localStorage 미기록
    saveActivityState('portfolio', createInitialPortfolioState(), false);
    expect(window.localStorage.getItem(getActivityStorageKey('portfolio'))).toBeNull();
    expect(loadActivityState('portfolio', isValidPortfolioState).data).not.toBeNull();

    // opt-in(true) -> miacc_activities_v3_portfolio 기록
    saveActivityState('portfolio', createInitialPortfolioState(), true);
    expect(window.localStorage.getItem('miacc_activities_v3_portfolio')).not.toBeNull();

    // 초기화 시 해당 V3 활동만 삭제, V2 및 에니어그램 세션 유지
    clearActivityState('portfolio');
    expect(window.localStorage.getItem('miacc_activities_v3_portfolio')).toBeNull();
    expect(window.localStorage.getItem('miacc_activities_v2_values')).toBe('{"legacy":true}');
    expect(window.localStorage.getItem(ENNEAGRAM_KEY)).not.toBeNull();
    expect(loadSession().session?.answers[order[0]]).toBe(5);
  });

  it('스토리지 접근 차단 및 손상·구버전 값 분리 처리', () => {
    // 구버전 envelope
    window.localStorage.setItem(
      getActivityStorageKey('manual'),
      JSON.stringify({ version: 2, updatedAt: '2026-01-01', data: {} })
    );
    const outdated = loadActivityState('manual', isValidManualState);
    expect(outdated.data).toBeNull();
    expect(outdated.issue).toBe('outdated');

    // 손상 JSON
    window.localStorage.setItem(getActivityStorageKey('manual'), '{broken');
    const corrupted = loadActivityState('manual', isValidManualState);
    expect(corrupted.data).toBeNull();
    expect(corrupted.issue).toBe('corrupted');

    // 스토리지 접근 실패
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const res = loadActivityState('talk', (raw: unknown): raw is object => Boolean(raw));
    expect(res.storageAvailable).toBe(false);
    expect(res.issue).toBe('storage_unavailable');
    spy.mockRestore();
  });
});
