import { describe, expect, it } from 'vitest';
import {
  ALL_TYPE_IDS,
  DIRECTION_MAP,
  QUESTIONS,
  calculateScores,
  evaluateWing,
  validateAnswers
} from '../lib/score';
import type { AnswersMap, EnneagramTypeId, ScoreValue } from '../lib/types';

function makeUniformAnswers(value: ScoreValue): AnswersMap {
  const answers: AnswersMap = {};
  for (const q of QUESTIONS) {
    answers[q.id] = value;
  }
  return answers;
}

function makeTypeScoreAnswers(targetScores: Record<EnneagramTypeId, number>): AnswersMap {
  const answers: AnswersMap = {};
  for (const type of ALL_TYPE_IDS) {
    const qs = QUESTIONS.filter((q) => q.type === type);
    const target = targetScores[type];
    let remaining = target - 9; // 각 문항 기본 1점
    for (const q of qs) {
      const add = Math.min(4, remaining);
      answers[q.id] = (1 + add) as ScoreValue;
      remaining -= add;
    }
  }
  return answers;
}

describe('에니어그램 채점 및 예외 처리 (Section 7 인수 기준)', () => {
  it('전체 문항: 81개 고유 ID, 유형별 9개, Q001~Q081 순번 일치', () => {
    expect(QUESTIONS).toHaveLength(81);
    const ids = new Set(QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(81);
    expect(QUESTIONS[0].id).toBe('Q001');
    expect(QUESTIONS[80].id).toBe('Q081');

    for (const t of ALL_TYPE_IDS) {
      expect(QUESTIONS.filter((q) => q.type === t)).toHaveLength(9);
    }
  });

  it('모두 1 / 모두 3 / 모두 5 응답 시 각 유형 9/27/45, 각 중심 27/81/135, 전원 공동 최고점', () => {
    for (const val of [1, 3, 5] as ScoreValue[]) {
      const res = calculateScores(makeUniformAnswers(val));
      expect(res.highestRaw).toBe(val * 9);
      expect(res.highestTypes).toEqual(ALL_TYPE_IDS);
      expect(res.isTie).toBe(true);
      for (const s of res.typeScores) {
        expect(s.raw).toBe(val * 9);
        expect(s.averageText).toBe(val.toFixed(2));
        expect(s.isHighest).toBe(true);
      }
      for (const c of res.centers) {
        expect(c.raw).toBe(val * 27);
        expect(c.isHighest).toBe(true);
      }
    }
  });

  it('유형 1~9 점수 [40,36,27,31,38,34,25,29,43] -> 9번, 9w1 후보, 장 112·가슴 94·머리 97, 성장 3·스트레스 6', () => {
    const answers = makeTypeScoreAnswers({
      1: 40,
      2: 36,
      3: 27,
      4: 31,
      5: 38,
      6: 34,
      7: 25,
      8: 29,
      9: 43
    });

    const res = calculateScores(answers);
    expect(res.isTie).toBe(false);
    expect(res.highestTypes).toEqual([9]);
    expect(res.highestRaw).toBe(43);

    const rawByType = Object.fromEntries(res.typeScores.map((s) => [s.type, s.raw])) as Record<
      EnneagramTypeId,
      number
    >;
    const wing = evaluateWing(9, rawByType);
    expect(wing.neighbors).toEqual([8, 1]);
    expect(wing.candidateWing).toBe(1);
    expect(wing.isTied).toBe(false);

    const gut = res.centers.find((c) => c.id === 'gut')!;
    const heart = res.centers.find((c) => c.id === 'heart')!;
    const head = res.centers.find((c) => c.id === 'head')!;
    expect(gut.raw).toBe(112);
    expect(heart.raw).toBe(94);
    expect(head.raw).toBe(97);

    expect(DIRECTION_MAP[9]).toEqual({ growthTo: 3, stressTo: 6 });
  });

  it('9번 단독 최고, 1번과 8번 동점 -> 9w1과 9w8 동등 표시 (candidateWing = null)', () => {
    const answers = makeTypeScoreAnswers({
      1: 35,
      2: 20,
      3: 20,
      4: 20,
      5: 20,
      6: 20,
      7: 20,
      8: 35,
      9: 42
    });
    const res = calculateScores(answers);
    expect(res.highestTypes).toEqual([9]);
    const rawByType = Object.fromEntries(res.typeScores.map((s) => [s.type, s.raw])) as Record<
      EnneagramTypeId,
      number
    >;
    const wing = evaluateWing(9, rawByType);
    expect(wing.isTied).toBe(true);
    expect(wing.candidateWing).toBeNull();
  });

  it('1번 단독 최고 -> 날개 후보는 9번과 2번에서만 비교', () => {
    const answers = makeTypeScoreAnswers({
      1: 44,
      2: 30,
      3: 41,
      4: 40,
      5: 40,
      6: 40,
      7: 40,
      8: 40,
      9: 34
    });
    const res = calculateScores(answers);
    expect(res.highestTypes).toEqual([1]);
    const rawByType = Object.fromEntries(res.typeScores.map((s) => [s.type, s.raw])) as Record<
      EnneagramTypeId,
      number
    >;
    const wing = evaluateWing(1, rawByType);
    expect(wing.neighbors).toEqual([9, 2]);
    expect(wing.candidateWing).toBe(9);
  });

  it('누락·미등록 ID·범위 밖·소수 응답 시 잘못된 결과 산출 차단', () => {
    const base = makeUniformAnswers(3);

    // 누락
    const missing = { ...base };
    delete missing.Q010;
    expect(validateAnswers(missing).valid).toBe(false);
    expect(() => calculateScores(missing)).toThrow();

    // 범위 밖 (0, 6)
    const outOfRange = { ...base, Q001: 6 as unknown as ScoreValue };
    expect(validateAnswers(outOfRange).valid).toBe(false);
    expect(() => calculateScores(outOfRange)).toThrow();

    // 소수 (2.5)
    const floatVal = { ...base, Q002: 2.5 as unknown as ScoreValue };
    expect(validateAnswers(floatVal).valid).toBe(false);
    expect(() => calculateScores(floatVal)).toThrow();

    // 미등록 ID
    const extraId = { ...base, Q999: 3 as ScoreValue };
    expect(validateAnswers(extraId).valid).toBe(false);
    expect(() => calculateScores(extraId)).toThrow();
  });
});
