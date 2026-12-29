export type CardLevel = 'A' | 'B' | 'C';
export type CardFilter = 'ALL' | CardLevel;

export interface LifeQuestionCard {
  id: string;
  level: CardLevel;
  levelLabel: string;
  text: string;
}

export const LEVEL_META: Record<CardLevel, { label: string; color: string }> = {
  A: { label: '가볍게 알아가기', color: '#2F7D6D' },
  B: { label: '서로 이해하기', color: '#496FAE' },
  C: { label: '깊이 나누기', color: '#9874BD' }
};

export const LIFE_QUESTION_CARDS: LifeQuestionCard[] = [
  // A: 가볍게 알아가기 (8장)
  { id: 'A01', level: 'A', levelLabel: '가볍게 알아가기', text: '올해 가장 자주 웃었던 순간은?' },
  { id: 'A02', level: 'A', levelLabel: '가볍게 알아가기', text: '하루가 통째로 비면 뭘 하고 싶나요?' },
  { id: 'A03', level: 'A', levelLabel: '가볍게 알아가기', text: '올해 처음 해 보고 또 하고 싶은 일은?' },
  { id: 'A04', level: 'A', levelLabel: '가볍게 알아가기', text: '요즘 내 하루를 닮은 날씨는?' },
  { id: 'A05', level: 'A', levelLabel: '가볍게 알아가기', text: '최근 가장 맛있었던 한 끼는?' },
  { id: 'A06', level: 'A', levelLabel: '가볍게 알아가기', text: '연말에 꼭 하고 싶은 소소한 일은?' },
  { id: 'A07', level: 'A', levelLabel: '가볍게 알아가기', text: '우리 모임에 어울리는 별명을 붙인다면?' },
  { id: 'A08', level: 'A', levelLabel: '가볍게 알아가기', text: '내년에 배우고 싶은 엉뚱한 기술은?' },

  // B: 서로 이해하기 (8장)
  { id: 'B01', level: 'B', levelLabel: '서로 이해하기', text: '주변 사람들이 내게 자주 부탁하는 일은?' },
  { id: 'B02', level: 'B', levelLabel: '서로 이해하기', text: '내가 좋은 친구라고 느끼는 순간은?' },
  { id: 'B03', level: 'B', levelLabel: '서로 이해하기', text: '혼자 있고 싶을 때 어떤 신호를 보내나요?' },
  { id: 'B04', level: 'B', levelLabel: '서로 이해하기', text: '먼저 다가와 줘서 고마웠던 순간은?' },
  { id: 'B05', level: 'B', levelLabel: '서로 이해하기', text: '칭찬을 받을 때 어떤 말이 오래 남나요?' },
  { id: 'B06', level: 'B', levelLabel: '서로 이해하기', text: '내 의견이 다를 때 어떻게 표현하는 편인가요?' },
  { id: 'B07', level: 'B', levelLabel: '서로 이해하기', text: '모임에서 내가 편하게 맡을 수 있는 역할은?' },
  { id: 'B08', level: 'B', levelLabel: '서로 이해하기', text: '다른 사람이 나를 잘 이해한다고 느낄 때는?' },

  // C: 깊이 나누기 (8장)
  { id: 'C01', level: 'C', levelLabel: '깊이 나누기', text: '올해 나를 가장 많이 바꾼 경험은?' },
  { id: 'C02', level: 'C', levelLabel: '깊이 나누기', text: '이제는 내려놓고 싶은 기대가 있나요?' },
  { id: 'C03', level: 'C', levelLabel: '깊이 나누기', text: '지난 연말의 나에게 해주고 싶은 말은?' },
  { id: 'C04', level: 'C', levelLabel: '깊이 나누기', text: '내년에도 꼭 지키고 싶은 삶의 기준은?' },
  { id: 'C05', level: 'C', levelLabel: '깊이 나누기', text: '나를 편견 없이 받아준 사람에게 배운 것은?' },
  { id: 'C06', level: 'C', levelLabel: '깊이 나누기', text: '힘든 시기에 나를 버티게 해준 것은?' },
  { id: 'C07', level: 'C', levelLabel: '깊이 나누기', text: '우리 공동체가 내년에 더 자주 나눴으면 하는 이야기는?' },
  { id: 'C08', level: 'C', levelLabel: '깊이 나누기', text: '오늘 함께한 사람들에게 건네고 싶은 축복은?' }
];

export const CARDS_SHARING_QUESTIONS = [
  '오늘 뽑은 질문 중 가장 오래 기억에 남을 것 같은 카드는 무엇인가요?',
  '즐겨찾기해 둔 질문이 있다면 내년 모임에서도 다시 나눠 보세요.'
];
