import type { EnneagramTypeId, QuestionItem } from './types';
import { ALL_TYPE_IDS, QUESTIONS } from './score';

export type RandomFn = () => number;

function shuffleInPlace<T>(items: T[], rng: RandomFn): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 9개 유형별로 각 9문항을 독립적으로 섞은 뒤,
 * 각 유형에서 1개씩 꺼내 9문항짜리 묶음 9개를 구성합니다.
 * 묶음 내부도 섞고, 묶음 경계에서 동일 유형이 연속되지 않도록 보정합니다.
 */
export function createStratifiedOrder(
  questions: QuestionItem[] = QUESTIONS,
  rng: RandomFn = Math.random
): string[] {
  const byType = new Map<EnneagramTypeId, string[]>();
  for (const type of ALL_TYPE_IDS) {
    const ids = questions.filter((q) => q.type === type).map((q) => q.id);
    byType.set(type, shuffleInPlace(ids, rng));
  }

  const typeLookup = new Map<string, EnneagramTypeId>(
    questions.map((q) => [q.id, q.type])
  );

  const order: string[] = [];
  for (let block = 0; block < 9; block++) {
    const blockIds: string[] = [];
    for (const type of ALL_TYPE_IDS) {
      const list = byType.get(type);
      if (list && list[block]) {
        blockIds.push(list[block]);
      }
    }

    const shuffledBlock = shuffleInPlace(blockIds, rng);

    // 이전 묶음의 마지막 문항과 현재 묶음의 첫 문항이 같은 유형이면 교체
    if (order.length > 0 && shuffledBlock.length > 1) {
      const prevType = typeLookup.get(order[order.length - 1]);
      if (typeLookup.get(shuffledBlock[0]) === prevType) {
        const swapIdx = shuffledBlock.findIndex(
          (id) => typeLookup.get(id) !== prevType
        );
        if (swapIdx > 0) {
          [shuffledBlock[0], shuffledBlock[swapIdx]] = [
            shuffledBlock[swapIdx],
            shuffledBlock[0]
          ];
        }
      }
    }

    order.push(...shuffledBlock);
  }

  return order;
}
