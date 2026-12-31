import {
  MANUAL_OPTION_KEYS,
  MANUAL_QUESTIONS,
  type ManualOptionKey
} from './data';
import type { ManualQuestionAnswer } from './logic';

export type BibleCharacterId =
  | 'peter'
  | 'david'
  | 'barnabas'
  | 'paul'
  | 'joseph'
  | 'daniel'
  | 'moses'
  | 'martha'
  | 'mary'
  | 'ruth'
  | 'esther'
  | 'jonathan';

export interface BibleCharacterProfile {
  id: BibleCharacterId;
  name: string;
  alias: string;
  accent: string;
  keywords: [string, string, string];
  summary: string;
  careTip: string;
  buddies: [string, string];
}

export const BIBLE_CHARACTERS: BibleCharacterProfile[] = [
  {
    id: 'peter',
    name: '베드로',
    alias: '분위기 메이커 직진형',
    accent: '#D97742',
    keywords: ['먼저 다가가기', '즉흥 에너지', '솔직한 소통'],
    summary:
      '낯선 자리에서도 먼저 말을 건네고, 친해지면 유쾌한 장난기와 추진력으로 모임의 온도를 확 올려 주는 스타일이에요.',
    careTip: '힘들 땐 빙빙 돌리기보다 곁에서 진심으로 응원하며 다시 시작할 용기를 건네주면 금방 일어서요.',
    buddies: ['요나단', '바나바']
  },
  {
    id: 'david',
    name: '다윗',
    alias: '감성 충만 공감 아티스트',
    accent: '#B8546C',
    keywords: ['진심 공감', '취미 충전', '깊은 대화'],
    summary:
      '감정의 결이 풍부하고 마음이 통하는 사람과 깊은 대화를 나눌 때 큰 에너지를 얻어요. 나만의 취미와 음악·감성이 최고의 회복제예요.',
    careTip: '어설픈 조언보다 "네 마음이 이해돼"라는 따뜻한 공감 한마디가 가장 큰 힘이 돼요.',
    buddies: ['요나단', '마리아']
  },
  {
    id: 'barnabas',
    name: '바나바',
    alias: '다정한 격려의 아이콘',
    accent: '#2F7D6D',
    keywords: ['세심한 배려', '따뜻한 경청', '고민 상담가'],
    summary:
      '주변 사람의 작은 변화도 놓치지 않고 챙기는 따뜻한 격려자예요. 친해질수록 자연스럽게 모두의 고민 상담소가 되어 주는 든든한 존재예요.',
    careTip: '늘 남을 먼저 챙기느라 지칠 때가 있어요. 먼저 안부를 묻고 "내가 곁에 있을게"라고 말해 주세요.',
    buddies: ['바울', '베드로']
  },
  {
    id: 'paul',
    name: '바울',
    alias: '열정 만렙 해결사 기획자',
    accent: '#34568B',
    keywords: ['명확한 방향', '해결 중심', '모임 기획력'],
    summary:
      '해야 할 일이 뚜렷할 때 가장 빛나고, 문제가 생기면 함께 해결책을 찾으며 앞장서는 추진가예요. 새로운 모임이나 활동도 척척 기획해 내요.',
    careTip: '힘들 땐 막연한 위로보다 같이 해결책을 정리해 주고 "고생 많았어"라고 수고를 알아주면 좋아요.',
    buddies: ['바나바', '에스더']
  },
  {
    id: 'joseph',
    name: '요셉',
    alias: '차분한 큰그림 설계자',
    accent: '#496FAE',
    keywords: ['상황 파악', '질서 선호', '흔들림 없는 인내'],
    summary:
      '낯선 곳에서는 먼저 분위기를 차분히 살피고, 갑작스러운 변수보다 정돈된 흐름 속에서 강점을 발휘하는 안정감 있는 전략가예요.',
    careTip: '예상치 못한 변화에 지쳤을 땐 상황을 함께 정리하고 "다시 시작해도 괜찮아"라고 응원해 주세요.',
    buddies: ['다니엘', '에스더']
  },
  {
    id: 'daniel',
    name: '다니엘',
    alias: '단단한 내면의 집중가',
    accent: '#5B6FD6',
    keywords: ['혼자만의 충전', '신중한 답변', '일관된 리듬'],
    summary:
      '북적이는 일정이 이어지면 혼자 조용히 쉬는 시간으로 중심을 잡는 단단한 내면의 소유자예요. 신중하게 생각하고 깊이 있는 신뢰를 줘요.',
    careTip: '재촉하지 않고 생각할 시간과 잠시 숨 돌릴 여백을 존중해 주면 가장 편안해해요.',
    buddies: ['요셉', '마리아']
  },
  {
    id: 'moses',
    name: '모세',
    alias: '신중하고 든든한 조율가',
    accent: '#6E7B58',
    keywords: ['천천히 신중히', '역할 책임감', '조용한 헌신'],
    summary:
      '처음엔 조심스럽지만 작은 역할이라도 맡으면 끝까지 책임감 있게 해내는 스타일이에요. 묵묵한 진심으로 주변을 든든하게 지켜요.',
    careTip: '결정을 계속 내려야 할 때 금방 지쳐요. "천천히 해도 돼"라는 여유와 작은 일손을 나눠 주세요.',
    buddies: ['바나바', '마르다']
  },
  {
    id: 'martha',
    name: '마르다',
    alias: '손 빠른 실속 챙김이',
    accent: '#C48A2C',
    keywords: ['실질적 도움', '알뜰한 챙김', '부지런한 실행'],
    summary:
      '말보다 행동으로 애정을 표현하고, 모임에서 필요한 역할을 묵묵히 챙기는 실무파예요. 마음이 힘들 땐 오히려 할 일에 더 몰두하곤 해요.',
    careTip: '"고생 많았어"라는 진심 어린 인사와 함께 작은 일 하나를 슬쩍 나눠 맡아 주면 크게 감동해요.',
    buddies: ['마리아', '모세']
  },
  {
    id: 'mary',
    name: '마리아',
    alias: '고요한 경청과 진심의 사람',
    accent: '#7D5BA6',
    keywords: ['경청의 힘', '산책과 여백', '진심 어린 대화'],
    summary:
      '서두르기보다 상대의 이야기를 끝까지 들어주고, 조용한 산책과 나만의 여백 속에서 마음을 채우는 따뜻하고 깊은 성향이에요.',
    careTip: '소란이나 갈등이 길어지면 쉽게 지쳐요. 편안한 1:1 자리에서 일단 이야기를 끝까지 들어주세요.',
    buddies: ['다윗', '마르다']
  },
  {
    id: 'ruth',
    name: '룻',
    alias: '변함없는 의리의 동행자',
    accent: '#C86D7C',
    keywords: ['익숙한 곁', '세심한 기억', '끝까지 함께'],
    summary:
      '낯선 자리도 아는 사람 곁에서 시작하면 금세 안정감을 찾고, 한 번 마음을 연 사람과의 약속과 작은 일까지 오래 기억하는 의리파예요.',
    careTip: '거창한 이벤트보다 평소처럼 곁을 지켜 주고 먼저 안부를 물어봐 줄 때 가장 큰 따뜻함을 느껴요.',
    buddies: ['에스더', '요나단']
  },
  {
    id: 'esther',
    name: '에스더',
    alias: '타이밍 장인 센스 외교관',
    accent: '#8B5CF6',
    keywords: ['공통점 발견', '분위기 조율', '결정적 용기'],
    summary:
      '낯선 사람과도 공통 관심사를 센스 있게 찾아내며 부드럽게 대화를 여는 외교관이에요. 결정적인 순간엔 차분하게 판단하고 모임을 이끌어요.',
    careTip: '눈치껏 배려하느라 속으로 애쓸 때가 많아요. "네 덕분이야"라며 존재와 노력을 꼭 표현해 주세요.',
    buddies: ['요셉', '룻']
  },
  {
    id: 'jonathan',
    name: '요나단',
    alias: '유쾌하고 진심인 찐친형',
    accent: '#2A9D8F',
    keywords: ['수다 충전', '맛있는 한 끼', '든든한 응원'],
    summary:
      '가까운 사람과 맛있는 걸 먹으며 수다를 떨 때 에너지가 200% 충전되는 최고의 친구예요. 유쾌한 장난기와 변함없는 의리를 함께 가졌어요.',
    careTip: '분위기가 무거울 땐 평소처럼 편하게 대해 주고 함께 맛있는 걸 먹으며 웃을 때 금방 회복돼요.',
    buddies: ['다윗', '베드로']
  }
];

export const BIBLE_CHARACTER_MAP = new Map<BibleCharacterId, BibleCharacterProfile>(
  BIBLE_CHARACTERS.map((c) => [c.id, c])
);

export type ManualChoiceWeightMap = Record<
  string,
  Record<ManualOptionKey, Partial<Record<BibleCharacterId, number>>>
>;

/**
 * 8문항 × 6보기 = 총 48개 선택지 전체 성경 인물 성향 가중치 테이블
 */
export const MANUAL_48_BIBLE_WEIGHTS: ManualChoiceWeightMap = {
  M01: {
    A: { peter: 3, jonathan: 2, barnabas: 1 }, // 먼저 인사해요
    B: { mary: 3, david: 2, moses: 1 }, // 말을 걸어주면 편해요
    C: { joseph: 3, daniel: 2, esther: 1 }, // 분위기를 먼저 살펴요
    D: { martha: 3, moses: 2, paul: 1 }, // 작은 역할을 맡으면 편해요
    E: { ruth: 3, mary: 2, jonathan: 1 }, // 아는 사람 옆에서 시작해요
    F: { esther: 3, barnabas: 2, paul: 2 } // 공통 관심사를 찾아 물어봐요
  },
  M02: {
    A: { daniel: 3, joseph: 2, moses: 1 }, // 혼자 조용히 쉬기
    B: { jonathan: 3, peter: 2, barnabas: 2 }, // 가까운 사람과 수다 떨기
    C: { david: 3, paul: 2, esther: 1 }, // 좋아하는 취미 즐기기
    D: { moses: 3, martha: 2, ruth: 1 }, // 푹 자기
    E: { mary: 3, daniel: 2, david: 2 }, // 가볍게 산책하기
    F: { ruth: 3, jonathan: 2, martha: 2 } // 맛있는 음식을 느긋하게 먹기
  },
  M03: {
    A: { joseph: 3, martha: 2, daniel: 2 }, // 일정이 갑자기 바뀔 때
    B: { daniel: 3, mary: 2, david: 1 }, // 만남이 연달아 있을 때
    C: { barnabas: 3, esther: 2, ruth: 2 }, // 의견 충돌이 계속될 때
    D: { paul: 3, martha: 2, joseph: 2 }, // 해야 할 일이 불분명할 때
    E: { mary: 3, david: 2, daniel: 2 }, // 혼자 쉴 틈이 없을 때
    F: { moses: 3, ruth: 2, peter: 1 } // 결정을 계속 내려야 할 때
  },
  M04: {
    A: { martha: 3, paul: 2, moses: 2 }, // 고생 많았어
    B: { esther: 3, jonathan: 2, peter: 2 }, // 네 덕분이야
    C: { moses: 3, mary: 2, daniel: 1 }, // 천천히 해도 돼
    D: { ruth: 3, jonathan: 3, barnabas: 2 }, // 내가 곁에 있을게
    E: { david: 3, mary: 2, barnabas: 2 }, // 네 마음이 이해돼
    F: { peter: 3, joseph: 3, paul: 2 } // 다시 시작해도 괜찮아
  },
  M05: {
    A: { joseph: 3, martha: 2, paul: 1 }, // 짧은 메시지
    B: { peter: 3, paul: 2, jonathan: 1 }, // 통화로 바로 이야기하기
    C: { barnabas: 3, jonathan: 3, ruth: 2 }, // 만나서 이야기하기
    D: { daniel: 3, moses: 2, mary: 2 }, // 생각할 시간을 두고 답하기
    E: { david: 3, esther: 2, peter: 1 }, // 음성 메시지로 남기기
    F: { esther: 3, joseph: 2, martha: 1 } // 정해진 시간에 영상 통화하기
  },
  M06: {
    A: { moses: 3, ruth: 2, joseph: 1 }, // 말수가 줄어요
    B: { peter: 3, jonathan: 2, esther: 1 }, // 평소보다 더 떠들어요
    C: { daniel: 3, mary: 2, david: 2 }, // 혼자 있는 시간이 늘어요
    D: { paul: 3, martha: 3, joseph: 2 }, // 할 일에 더 몰두해요
    E: { david: 3, esther: 2, martha: 1 }, // 작은 일에도 예민해져요
    F: { barnabas: 3, ruth: 2, moses: 1 } // 평소 좋아하던 일도 미뤄요
  },
  M07: {
    A: { mary: 3, david: 2, barnabas: 2 }, // 일단 들어주세요
    B: { paul: 3, joseph: 2, esther: 2 }, // 해결책을 같이 찾아주세요
    C: { daniel: 3, moses: 2, joseph: 1 }, // 잠시 시간을 주세요
    D: { jonathan: 3, peter: 2, ruth: 2 }, // 평소처럼 대해주세요
    E: { martha: 3, moses: 2, paul: 1 }, // 작은 일 하나를 나눠 맡아 주세요
    F: { ruth: 3, barnabas: 2, esther: 1 } // 먼저 안부를 물어봐 주세요
  },
  M08: {
    A: { peter: 3, jonathan: 2, david: 1 }, // 장난기가 많아요
    B: { david: 3, mary: 2, daniel: 2 }, // 깊은 대화를 즐겨요
    C: { ruth: 3, martha: 2, barnabas: 2 }, // 작은 일을 잘 기억해요
    D: { jonathan: 3, peter: 2, esther: 2 }, // 즉흥적인 제안을 즐겨요
    E: { paul: 3, esther: 3, joseph: 2 }, // 새로운 모임을 잘 기획해요
    F: { barnabas: 3, moses: 2, mary: 2 } // 고민 상담을 자주 해줘요
  }
};

export interface ManualBibleMatchHighlight {
  questionId: string;
  questionTitle: string;
  choiceText: string;
  weight: number;
}

export interface ManualBibleMatchResult {
  primary: BibleCharacterProfile;
  secondary: BibleCharacterProfile | null;
  score: number;
  answeredCount: number;
  highlights: ManualBibleMatchHighlight[];
}

export function getTotalManualBibleMappingCount(): number {
  let count = 0;
  for (const q of MANUAL_QUESTIONS) {
    const qMap = MANUAL_48_BIBLE_WEIGHTS[q.id];
    if (!qMap) continue;
    for (const k of MANUAL_OPTION_KEYS) {
      if (qMap[k] && Object.keys(qMap[k]).length > 0) {
        count += 1;
      }
    }
  }
  return count;
}

export function computeManualBibleMatch(
  answers: Record<string, ManualQuestionAnswer>
): ManualBibleMatchResult | null {
  const scores: Record<BibleCharacterId, number> = {
    peter: 0,
    david: 0,
    barnabas: 0,
    paul: 0,
    joseph: 0,
    daniel: 0,
    moses: 0,
    martha: 0,
    mary: 0,
    ruth: 0,
    esther: 0,
    jonathan: 0
  };
  const strongHits: Record<BibleCharacterId, number> = { ...scores };
  const lastHitOrder: Record<BibleCharacterId, number> = { ...scores };
  const hitsByChar: Record<BibleCharacterId, ManualBibleMatchHighlight[]> = {
    peter: [],
    david: [],
    barnabas: [],
    paul: [],
    joseph: [],
    daniel: [],
    moses: [],
    martha: [],
    mary: [],
    ruth: [],
    esther: [],
    jonathan: []
  };

  let answeredCount = 0;

  MANUAL_QUESTIONS.forEach((q, qIdx) => {
    const ans = answers[q.id];
    if (!Array.isArray(ans) || ans.length === 0) return;
    answeredCount += 1;
    const chosenKey = ans[0];
    const weights = MANUAL_48_BIBLE_WEIGHTS[q.id]?.[chosenKey];
    if (!weights) return;

    for (const [charId, weight] of Object.entries(weights) as Array<[BibleCharacterId, number]>) {
      scores[charId] += weight;
      if (weight >= 3) {
        strongHits[charId] += 1;
      }
      lastHitOrder[charId] = qIdx + 1;
      hitsByChar[charId].push({
        questionId: q.id,
        questionTitle: q.title,
        choiceText: q.options[chosenKey],
        weight
      });
    }
  });

  if (answeredCount === 0) return null;

  const ranked = [...BIBLE_CHARACTERS].sort((a, b) => {
    if (scores[b.id] !== scores[a.id]) return scores[b.id] - scores[a.id];
    if (strongHits[b.id] !== strongHits[a.id]) return strongHits[b.id] - strongHits[a.id];
    if (lastHitOrder[b.id] !== lastHitOrder[a.id]) return lastHitOrder[b.id] - lastHitOrder[a.id];
    return a.id.localeCompare(b.id);
  });

  const primary = ranked[0];
  const secondary = ranked[1] && scores[ranked[1].id] > 0 ? ranked[1] : null;
  const highlights = [...hitsByChar[primary.id]]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  return {
    primary,
    secondary,
    score: scores[primary.id],
    answeredCount,
    highlights
  };
}
