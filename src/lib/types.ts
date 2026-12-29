export type EnneagramTypeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type CenterId = 'gut' | 'heart' | 'head';

export type ScoreValue = 1 | 2 | 3 | 4 | 5;

export interface QuestionItem {
  id: string;
  type: EnneagramTypeId;
  text: string;
}

export interface StrengthCautionPair {
  trait: string;
  strength: string;
  caution: string;
}

export interface TypeRelationships {
  dailyCommunication: string;
  conflict: string;
  workAndCommunity: string;
  closeRelationships: string;
  howOthersCanHelp: string;
}

export interface TypeProfile {
  id: EnneagramTypeId;
  name: string;
  englishName: string;
  subtitle: string;
  color: string;
  center: CenterId;
  wings: [EnneagramTypeId, EnneagramTypeId];
  growthTo: EnneagramTypeId;
  stressTo: EnneagramTypeId;
  tagline: string;
  keywords: string[];
  overview: string[];
  motivation: {
    coreDesire: string;
    coreFear: string;
    repeatedBehaviors: string[];
    reflectionPrompt: string;
  };
  strengthsAndCautions: StrengthCautionPair[];
  relationships: TypeRelationships;
  growthGuide: {
    weeklyChecklist: string[];
    reflectionQuestions: string[];
  };
}

export interface WingProfile {
  key: string;
  baseType: EnneagramTypeId;
  wingType: EnneagramTypeId;
  alias: string;
  coreDrive: string;
  secondaryTrait: string;
  conflictExample: string;
  practiceTip: string;
}

export interface CenterProfile {
  id: CenterId;
  name: string;
  subtitle: string;
  types: EnneagramTypeId[];
  focus: string;
  summary: string;
  decisionExample: string;
  balanceTip: string;
}

export interface DirectionEntry {
  from: EnneagramTypeId;
  to: EnneagramTypeId;
  theme: string;
  summary: string;
  behaviors: string[];
  practice: string;
}

export interface DirectionPair {
  growth: DirectionEntry;
  stress: DirectionEntry;
}

export type AnswersMap = Record<string, ScoreValue>;

export type AppStep = 'main' | 'home' | 'test' | 'review' | 'result' | 'sharing';

export interface PersistedSession {
  version: string;
  order: string[];
  currentIndex: number;
  answers: AnswersMap;
  step: AppStep;
  activeSeconds: number;
  updatedAt: string;
}
