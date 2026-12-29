import { BALANCE_QUESTIONS } from '../balance/data';
import { LIFE_QUESTION_CARDS } from '../cards/data';

export type TalkStage = 1 | 2 | 3 | 4 | 5;
export type TalkChoiceType = 'balance' | 'cards';
export type TalkOptionKey = 'A' | 'B' | 'C' | 'D';

export interface TalkStageMeta {
  stage: TalkStage;
  name: string;
  choiceType: TalkChoiceType;
  choiceLabel: string;
  color: string;
  hint?: string;
}

export interface TalkQuestion {
  id: string; // 고정 표시 번호: T01 ~ T50
  sourceId: string; // 출처 구분 ID: balance:B01, cards:B01, v3:T05 등
  stage: TalkStage;
  choiceType: TalkChoiceType;
  prompt: string; // 2지선다: "둘 중 하나를 고른다면?" / 4지선다: 원 질문
  options: Array<{ key: TalkOptionKey; text: string }>;
  followUpPrompt: string;
}

export const TALK_STAGES: TalkStageMeta[] = [
  { stage: 1, name: '일상과 유머', choiceType: 'balance', choiceLabel: '2지선다', color: '#D97742' },
  { stage: 2, name: '현실과 인간관계', choiceType: 'balance', choiceLabel: '2지선다', color: '#C48A2C' },
  {
    stage: 3,
    name: '교회와 성경',
    choiceType: 'balance',
    choiceLabel: '2지선다',
    color: '#496FAE',
    hint: '성경 관련 선택은 정답을 묻는 퀴즈가 아니라 취향과 상상을 나누는 질문입니다.'
  },
  { stage: 4, name: '나를 알아가기', choiceType: 'cards', choiceLabel: '4지선다', color: '#2F7D6D' },
  { stage: 5, name: '깊이 있는 인생 나눔', choiceType: 'cards', choiceLabel: '4지선다', color: '#7D5BA6' }
];

const BALANCE_MAP = new Map(BALANCE_QUESTIONS.map((q) => [q.id, q]));
const CARDS_MAP = new Map(LIFE_QUESTION_CARDS.map((q) => [q.id, q]));

function fromBalance(id: string, balanceId: string, stage: TalkStage): TalkQuestion {
  const src = BALANCE_MAP.get(balanceId);
  if (!src) {
    throw new Error(`Missing balance source question: ${balanceId}`);
  }
  return {
    id,
    sourceId: `balance:${balanceId}`,
    stage,
    choiceType: 'balance',
    prompt: '둘 중 하나를 고른다면?',
    options: [
      { key: 'A', text: src.optionA },
      { key: 'B', text: src.optionB }
    ],
    followUpPrompt: '그 선택과 관련해 떠오르는 경험이 있나요?'
  };
}

function newBalance(id: string, stage: TalkStage, optionA: string, optionB: string): TalkQuestion {
  return {
    id,
    sourceId: `v3:${id}`,
    stage,
    choiceType: 'balance',
    prompt: stage === 3 ? '둘 중 하나를 고른다면? (정답이 없는 상상 질문)' : '둘 중 하나를 고른다면?',
    options: [
      { key: 'A', text: optionA },
      { key: 'B', text: optionB }
    ],
    followUpPrompt:
      stage === 3
        ? '왜 그쪽이 더 끌렸는지 가볍게 들려주세요.'
        : '그 선택과 관련해 떠오르는 경험이 있나요?'
  };
}

function fromCard(id: string, cardId: string, stage: TalkStage): TalkQuestion {
  const src = CARDS_MAP.get(cardId);
  if (!src) {
    throw new Error(`Missing cards source question: ${cardId}`);
  }
  return {
    id,
    sourceId: `cards:${cardId}`,
    stage,
    choiceType: 'cards',
    prompt: src.text,
    options: [
      { key: 'A', text: src.options.A },
      { key: 'B', text: src.options.B },
      { key: 'C', text: src.options.C },
      { key: 'D', text: src.options.D }
    ],
    followUpPrompt: '그 답이 떠오른 장면이나 이야기가 있나요?'
  };
}

export const TALK_QUESTIONS: TalkQuestion[] = [
  // 1단계: 일상과 유머 (2지선다, T01~T10)
  fromBalance('T01', 'B01', 1),
  fromBalance('T02', 'B02', 1),
  fromBalance('T03', 'B03', 1),
  fromBalance('T04', 'B10', 1),
  newBalance('T05', 1, '평생 여름 옷차림으로 지내기', '평생 겨울 옷차림으로 지내기'),
  newBalance('T06', 1, '일주일 동안 영상 없이 살기', '일주일 동안 음악 없이 살기'),
  newBalance('T07', 1, '약속마다 30분 일찍 가기', '매번 모임 장소를 직접 정하기'),
  newBalance('T08', 1, '사진마다 눈 감기', '단체 사진마다 혼자 다른 포즈'),
  newBalance('T09', 1, '평생 맛있는 아침 배달', '평생 설거지 면제'),
  newBalance('T10', 1, '말할 때마다 배경음악 나오기', '등장할 때마다 박수 소리 나기'),

  // 2단계: 현실과 인간관계 (2지선다, T11~T20)
  fromBalance('T11', 'B04', 2),
  fromBalance('T12', 'B05', 2),
  fromBalance('T13', 'B06', 2),
  fromBalance('T14', 'B07', 2),
  fromBalance('T15', 'B08', 2),
  fromBalance('T16', 'B09', 2),
  fromBalance('T17', 'B11', 2),
  fromBalance('T18', 'B12', 2),
  newBalance('T19', 2, '이사할 때 도와주는 친구', '힘든 날 새벽까지 전화해 주는 친구'),
  newBalance('T20', 2, '좋아하는 일로 여유 있게 살기', '잘하는 일로 더 많이 벌기'),

  // 3단계: 교회와 성경 (2지선다, T21~T30)
  newBalance('T21', 3, '수련회 레크리에이션 진행하기', '수련회 첫날 간증하기'),
  newBalance('T22', 3, '한 달 동안 예배 광고 맡기', '한 달 동안 새가족 안내 맡기'),
  newBalance('T23', 3, '수련회 식단 책임지기', '수련회 숙소 배정 맡기'),
  newBalance('T24', 3, '찬양팀에서 처음 보는 악기 연주하기', '성가대에서 갑자기 독창하기'),
  newBalance('T25', 3, '청년부 단체 사진 촬영 맡기', '송년 영상 편집 맡기'),
  newBalance('T26', 3, '다윗에게 찬양 배우기', '솔로몬에게 고민 상담받기'),
  newBalance('T27', 3, '모세와 홍해를 건너기', '베드로와 물 위를 걷기'),
  newBalance('T28', 3, '오병이어 현장에 함께하기', '가나의 혼인 잔치에 참석하기'),
  newBalance('T29', 3, '노아의 방주에서 동물 돌보기', '광야에서 매일 만나 모으기'),
  newBalance('T30', 3, '바울의 선교 여행에 동행하기', '누가와 함께 이야기를 기록하기'),

  // 4단계: 나를 알아가기 (4지선다, T31~T40)
  fromCard('T31', 'A01', 4),
  fromCard('T32', 'A02', 4),
  fromCard('T33', 'A03', 4),
  fromCard('T34', 'A04', 4),
  fromCard('T35', 'A05', 4),
  fromCard('T36', 'A06', 4),
  fromCard('T37', 'B01', 4),
  fromCard('T38', 'B02', 4),
  fromCard('T39', 'B03', 4),
  fromCard('T40', 'B04', 4),

  // 5단계: 깊이 있는 인생 나눔 (4지선다, T41~T50)
  fromCard('T41', 'B05', 5),
  fromCard('T42', 'B07', 5),
  fromCard('T43', 'C01', 5),
  fromCard('T44', 'C02', 5),
  fromCard('T45', 'C03', 5),
  fromCard('T46', 'C04', 5),
  fromCard('T47', 'C05', 5),
  fromCard('T48', 'C06', 5),
  fromCard('T49', 'C07', 5),
  fromCard('T50', 'C08', 5)
];

export const TALK_QUESTION_MAP = new Map(TALK_QUESTIONS.map((q) => [q.id, q]));
export const TALK_STAGE_MAP = new Map(TALK_STAGES.map((s) => [s.stage, s]));

export const TALK_SHARING_QUESTIONS = [
  '서로 가장 의외였던 선택은 몇 번이었나요?',
  '고민이 가장 길었던 질문과 그 이유를 들려주세요.',
  '오늘 나눈 이야기 중 가장 오래 마음에 남는 장면은 무엇인가요?'
];
