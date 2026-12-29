export type CardLevel = 'A' | 'B' | 'C';
export type CardFilter = 'ALL' | CardLevel;
export type CardOptionKey = 'A' | 'B' | 'C' | 'D';

export interface LifeQuestionCard {
  id: string;
  level: CardLevel;
  levelLabel: string;
  text: string;
  options: Record<CardOptionKey, string>;
}

export const LEVEL_META: Record<CardLevel, { label: string; color: string }> = {
  A: { label: '가볍게 알아가기', color: '#2F7D6D' },
  B: { label: '서로 이해하기', color: '#496FAE' },
  C: { label: '깊이 나누기', color: '#9874BD' }
};

export const LIFE_QUESTION_CARDS: LifeQuestionCard[] = [
  // A: 가볍게 알아가기 (8장)
  {
    id: 'A01',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '올해를 날씨로 표현하면?',
    options: { A: '맑은 하늘', B: '잔잔한 이슬비', C: '변화무쌍한 소나기', D: '비 온 뒤 무지개' }
  },
  {
    id: 'A02',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '갑자기 하루가 비면?',
    options: { A: '늦잠', B: '맛집 탐방', C: '취미 몰입', D: '친구 만나기' }
  },
  {
    id: 'A03',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '올해 내 일상에 가장 힘이 된 건?',
    options: { A: '음악', B: '맛있는 음식', C: '짧은 대화', D: '혼자만의 시간' }
  },
  {
    id: 'A04',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '연말 사진을 한 장만 남긴다면?',
    options: { A: '풍경', B: '함께한 사람들', C: '내가 이룬 일', D: '평범한 일상' }
  },
  {
    id: 'A05',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '모임에서 맡고 싶은 역할은?',
    options: { A: '분위기 띄우기', B: '사진과 기록', C: '이야기 들어주기', D: '일정 챙기기' }
  },
  {
    id: 'A06',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '내년에 배우고 싶은 것은?',
    options: { A: '악기', B: '요리', C: '외국어', D: '운동' }
  },
  {
    id: 'A07',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '우리 모임을 장소로 표현하면?',
    options: { A: '따뜻한 거실', B: '활기찬 운동장', C: '조용한 카페', D: '새로운 여행지' }
  },
  {
    id: 'A08',
    level: 'A',
    levelLabel: '가볍게 알아가기',
    text: '새해 첫날 받고 싶은 선물은?',
    options: { A: '손편지', B: '긴 휴식', C: '새로운 기회', D: '반가운 연락' }
  },

  // B: 서로 이해하기 (8장)
  {
    id: 'B01',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '친구의 어떤 모습에 고마움을 느끼나요?',
    options: { A: '약속을 지킬 때', B: '내 말을 기억할 때', C: '솔직하게 말할 때', D: '힘들 때 찾아올 때' }
  },
  {
    id: 'B02',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '내가 먼저 다가가기 쉬운 순간은?',
    options: { A: '관심사가 같을 때', B: '함께할 일이 있을 때', C: '먼저 웃어줄 때', D: '단둘이 있을 때' }
  },
  {
    id: 'B03',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '의견이 갈리면 먼저 무엇을 하나요?',
    options: { A: '이유를 물어요', B: '내 생각을 말해요', C: '공통점을 찾아요', D: '잠시 생각해요' }
  },
  {
    id: 'B04',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '모임에서 편안함을 느낄 때는?',
    options: { A: '침묵해도 괜찮을 때', B: '함께 웃을 때', C: '내 의견을 물어볼 때', D: '역할이 분명할 때' }
  },
  {
    id: 'B05',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '올해 가장 기억에 남는 배려는?',
    options: { A: '따뜻한 말', B: '실제적인 도움', C: '기다려 준 시간', D: '함께한 기도' }
  },
  {
    id: 'B06',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '내 마음을 표현하기 편한 방법은?',
    options: { A: '직접 말하기', B: '메시지', C: '작은 선물', D: '필요한 일 돕기' }
  },
  {
    id: 'B07',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '관계에서 앞으로 연습하고 싶은 것은?',
    options: { A: '먼저 연락하기', B: '잘 들어주기', C: '거절하기', D: '고마움 표현하기' }
  },
  {
    id: 'B08',
    level: 'B',
    levelLabel: '서로 이해하기',
    text: '내년 청년부에서 함께해 보고 싶은 일은?',
    options: { A: '소그룹 나눔', B: '봉사', C: '취미 모임', D: '말씀과 기도' }
  },

  // C: 깊이 나누기 (8장)
  {
    id: 'C01',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '올해 나를 가장 많이 바꾼 경험은?',
    options: { A: '만남', B: '새로운 도전', C: '예상 밖의 변화', D: '꾸준한 반복' }
  },
  {
    id: 'C02',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '올해 나에게 가장 필요한 말은?',
    options: { A: '충분히 애썼어', B: '다시 해도 돼', C: '쉬어도 괜찮아', D: '혼자가 아니야' }
  },
  {
    id: 'C03',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '새해에 조금 내려놓고 싶은 것은?',
    options: { A: '비교', B: '완벽해야 한다는 부담', C: '타인의 시선', D: '혼자 해결하려는 마음' }
  },
  {
    id: 'C04',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '어려울 때 나를 버티게 한 것은?',
    options: { A: '믿음과 기도', B: '사람들의 응원', C: '규칙적인 생활', D: '앞으로의 기대' }
  },
  {
    id: 'C05',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '내년에 더 용기 내고 싶은 일은?',
    options: { A: '도움 요청하기', B: '새로운 시작', C: '마음 표현하기', D: '쉼을 선택하기' }
  },
  {
    id: 'C06',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '나에게 공동체는 어떤 곳이면 좋을까요?',
    options: { A: '쉬어가는 곳', B: '함께 배우는 곳', C: '서로 돕는 곳', D: '기쁨을 나누는 곳' }
  },
  {
    id: 'C07',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '내년 이맘때 느끼고 싶은 감정은?',
    options: { A: '평안', B: '뿌듯함', C: '감사', D: '설렘' }
  },
  {
    id: 'C08',
    level: 'C',
    levelLabel: '깊이 나누기',
    text: '우리에게 전하고 싶은 축복은?',
    options: { A: '건강한 일상', B: '깊어지는 관계', C: '새로운 길을 향한 용기', D: '지친 마음의 회복' }
  }
];

export const CARDS_SHARING_QUESTIONS = [
  '그 답이 떠오른 장면이나 이야기가 있다면 편하게 들려주세요.',
  '오늘 뽑은 카드 중 가장 오래 마음에 남는 질문은 무엇인가요?'
];
