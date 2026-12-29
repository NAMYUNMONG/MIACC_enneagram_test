import questionsData from '../data/questions.json';
import type {
  AnswersMap,
  CenterId,
  EnneagramTypeId,
  QuestionItem,
  ScoreValue
} from './types';

export const TEST_VERSION = '1.0';
export const QUESTIONS: QuestionItem[] = questionsData as QuestionItem[];
export const ALL_TYPE_IDS: EnneagramTypeId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const DIRECTION_MAP: Record<
  EnneagramTypeId,
  { growthTo: EnneagramTypeId; stressTo: EnneagramTypeId }
> = {
  1: { growthTo: 7, stressTo: 4 },
  2: { growthTo: 4, stressTo: 8 },
  3: { growthTo: 6, stressTo: 9 },
  4: { growthTo: 1, stressTo: 2 },
  5: { growthTo: 8, stressTo: 7 },
  6: { growthTo: 9, stressTo: 3 },
  7: { growthTo: 5, stressTo: 1 },
  8: { growthTo: 2, stressTo: 5 },
  9: { growthTo: 3, stressTo: 6 }
};

export interface TypeScoreSummary {
  type: EnneagramTypeId;
  raw: number; // 9 ~ 45
  average: number; // 1.00 ~ 5.00
  averageText: string; // 소수점 둘째 자리
  isHighest: boolean;
}

export interface WingEvaluation {
  baseType: EnneagramTypeId;
  neighbors: [EnneagramTypeId, EnneagramTypeId];
  scores: Record<EnneagramTypeId, number>;
  candidateWing: EnneagramTypeId | null; // 동점이면 null
  isTied: boolean;
}

export interface CenterScoreSummary {
  id: CenterId;
  types: [EnneagramTypeId, EnneagramTypeId, EnneagramTypeId];
  raw: number; // 27 ~ 135
  isHighest: boolean;
}

export interface ValidationResult {
  valid: boolean;
  missingIds: string[];
  invalidIds: string[];
  extraIds: string[];
}

export interface ScoreResult {
  typeScores: TypeScoreSummary[]; // 1~9 고정 순서
  highestRaw: number;
  highestTypes: EnneagramTypeId[]; // 단독 최고점이면 1개, 공동 최고점이면 모두 포함
  isTie: boolean;
  isCloseScore: boolean; // 1위와 2위 점수 차가 2점 이내인 경우 안내용
  centers: CenterScoreSummary[];
  highestCenters: CenterId[];
  motivationItemScores: Record<EnneagramTypeId, { desire: ScoreValue; fear: ScoreValue }>;
}

const VALID_ID_SET = new Set(QUESTIONS.map((q) => q.id));

export function isValidScoreValue(value: unknown): value is ScoreValue {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export function validateAnswers(
  answers: Record<string, unknown>,
  questions: QuestionItem[] = QUESTIONS
): ValidationResult {
  const missingIds: string[] = [];
  const invalidIds: string[] = [];
  const extraIds: string[] = [];

  for (const key of Object.keys(answers)) {
    if (!VALID_ID_SET.has(key)) {
      extraIds.push(key);
    }
  }

  for (const q of questions) {
    if (!(q.id in answers)) {
      missingIds.push(q.id);
    } else if (!isValidScoreValue(answers[q.id])) {
      invalidIds.push(q.id);
    }
  }

  return {
    valid: missingIds.length === 0 && invalidIds.length === 0 && extraIds.length === 0,
    missingIds,
    invalidIds,
    extraIds
  };
}

export function getWingNeighbors(type: EnneagramTypeId): [EnneagramTypeId, EnneagramTypeId] {
  const left = (type === 1 ? 9 : type - 1) as EnneagramTypeId;
  const right = (type === 9 ? 1 : type + 1) as EnneagramTypeId;
  return [left, right];
}

export function evaluateWing(
  baseType: EnneagramTypeId,
  scoresByType: Record<EnneagramTypeId, number>
): WingEvaluation {
  const [left, right] = getWingNeighbors(baseType);
  const leftScore = scoresByType[left];
  const rightScore = scoresByType[right];

  let candidateWing: EnneagramTypeId | null = null;
  if (leftScore > rightScore) {
    candidateWing = left;
  } else if (rightScore > leftScore) {
    candidateWing = right;
  }

  return {
    baseType,
    neighbors: [left, right],
    scores: {
      [left]: leftScore,
      [right]: rightScore
    } as Record<EnneagramTypeId, number>,
    candidateWing,
    isTied: leftScore === rightScore
  };
}

export function calculateScores(
  answers: AnswersMap,
  questions: QuestionItem[] = QUESTIONS
): ScoreResult {
  const validation = validateAnswers(answers, questions);
  if (!validation.valid) {
    throw new Error(
      `유효하지 않은 응답입니다. 누락:${validation.missingIds.length}, 오류:${validation.invalidIds.length}, 중복/미등록:${validation.extraIds.length}`
    );
  }

  const rawMap: Record<EnneagramTypeId, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0
  };

  for (const q of questions) {
    rawMap[q.type] += answers[q.id];
  }

  const highestRaw = Math.max(...ALL_TYPE_IDS.map((t) => rawMap[t]));
  const highestTypes = ALL_TYPE_IDS.filter((t) => rawMap[t] === highestRaw);

  const sortedRaws = ALL_TYPE_IDS.map((t) => rawMap[t]).sort((a, b) => b - a);
  const isCloseScore = sortedRaws[0] - sortedRaws[1] <= 2;

  const typeScores: TypeScoreSummary[] = ALL_TYPE_IDS.map((type) => {
    const raw = rawMap[type];
    const average = raw / 9;
    return {
      type,
      raw,
      average,
      averageText: average.toFixed(2),
      isHighest: raw === highestRaw
    };
  });

  const centerDefs: Array<{
    id: CenterId;
    types: [EnneagramTypeId, EnneagramTypeId, EnneagramTypeId];
  }> = [
    { id: 'gut', types: [8, 9, 1] },
    { id: 'heart', types: [2, 3, 4] },
    { id: 'head', types: [5, 6, 7] }
  ];

  const centerRaws = centerDefs.map((def) => ({
    ...def,
    raw: def.types.reduce((sum, t) => sum + rawMap[t], 0)
  }));
  const maxCenterRaw = Math.max(...centerRaws.map((c) => c.raw));

  const centers: CenterScoreSummary[] = centerRaws.map((c) => ({
    id: c.id,
    types: c.types,
    raw: c.raw,
    isHighest: c.raw === maxCenterRaw
  }));

  const highestCenters = centers.filter((c) => c.isHighest).map((c) => c.id);

  const motivationItemScores = {} as Record<
    EnneagramTypeId,
    { desire: ScoreValue; fear: ScoreValue }
  >;
  for (const t of ALL_TYPE_IDS) {
    const desireNum = (t - 1) * 9 + 8;
    const fearNum = (t - 1) * 9 + 9;
    const desireId = `Q${String(desireNum).padStart(3, '0')}`;
    const fearId = `Q${String(fearNum).padStart(3, '0')}`;
    motivationItemScores[t] = {
      desire: answers[desireId],
      fear: answers[fearId]
    };
  }

  return {
    typeScores,
    highestRaw,
    highestTypes,
    isTie: highestTypes.length > 1,
    isCloseScore,
    centers,
    highestCenters,
    motivationItemScores
  };
}
