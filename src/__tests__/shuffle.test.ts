import { describe, expect, it } from 'vitest';
import { QUESTIONS, calculateScores } from '../lib/score';
import { createStratifiedOrder } from '../lib/shuffle';
import type { AnswersMap, ScoreValue } from '../lib/types';

describe('문항 배열(셔플) 및 순서 독립 채점', () => {
  it('여러 무작위 순서에서 묶음별 9유형 완비, 연속 동일 유형 없음, 동일 ID 응답 시 동일 점수', () => {
    const typeById = new Map(QUESTIONS.map((q) => [q.id, q.type]));
    const fixedAnswers: AnswersMap = {};
    QUESTIONS.forEach((q, idx) => {
      fixedAnswers[q.id] = (((idx * 7 + q.type) % 5) + 1) as ScoreValue;
    });
    const baseline = calculateScores(fixedAnswers);

    for (let trial = 0; trial < 25; trial++) {
      const order = createStratifiedOrder();
      expect(order).toHaveLength(81);
      expect(new Set(order).size).toBe(81);

      // 9문항 묶음마다 1~9번 유형이 정확히 1개씩 포함
      for (let block = 0; block < 9; block++) {
        const slice = order.slice(block * 9, (block + 1) * 9);
        const typesInBlock = new Set(slice.map((id) => typeById.get(id)));
        expect(typesInBlock.size).toBe(9);
      }

      // 전체 81문항에서 연속으로 같은 유형이 나오지 않음
      for (let i = 1; i < order.length; i++) {
        expect(typeById.get(order[i])).not.toBe(typeById.get(order[i - 1]));
      }

      // 어떤 출제 순서로 응답을 기록해도 ID 기반 채점 결과는 완전히 동일
      const reorderedAnswers: AnswersMap = {};
      for (const id of order) {
        reorderedAnswers[id] = fixedAnswers[id];
      }
      const res = calculateScores(reorderedAnswers);
      expect(res.typeScores).toEqual(baseline.typeScores);
      expect(res.centers).toEqual(baseline.centers);
    }
  });
});
