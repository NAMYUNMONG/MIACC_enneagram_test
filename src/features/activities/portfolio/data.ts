export type SatisfactionLevel = 1 | 2 | 3 | 4 | 5;
export type PortfolioActionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export const PORTFOLIO_ACTION_KEYS: PortfolioActionKey[] = ['A', 'B', 'C', 'D', 'E'];

export const SATISFACTION_OPTIONS: Array<{
  level: SatisfactionLevel;
  badge: string;
  label: string;
}> = [
  { level: 1, badge: '①', label: '매우 불만족' },
  { level: 2, badge: '②', label: '대체로 불만족' },
  { level: 3, badge: '③', label: '보통' },
  { level: 4, badge: '④', label: '대체로 만족' },
  { level: 5, badge: '⑤', label: '매우 만족' }
];

export const SATISFACTION_LABEL_MAP: Record<SatisfactionLevel, string> = {
  1: '매우 불만족',
  2: '대체로 불만족',
  3: '보통',
  4: '대체로 만족',
  5: '매우 만족'
};

export interface PortfolioValueItem {
  id: string; // V3 고유 ID (P01~P15, V2 ID와 분리)
  name: string;
  satisfactionQuestion: string;
  actions: Record<PortfolioActionKey, string>;
}

export const PORTFOLIO_VALUES: PortfolioValueItem[] = [
  {
    id: 'P01',
    name: '가족',
    satisfactionQuestion: '가족과의 관계에 얼마나 만족하나요?',
    actions: {
      A: '먼저 안부 묻기',
      B: '함께 식사하기',
      C: '감사 표현하기',
      D: '새로운 추억 만들기',
      E: '지금의 관계 유지하기'
    }
  },
  {
    id: 'P02',
    name: '건강',
    satisfactionQuestion: '내 몸과 마음을 돌본 정도에 얼마나 만족하나요?',
    actions: {
      A: '주 2회 산책하기',
      B: '잠드는 시간 정하기',
      C: '끼니 챙기기',
      D: '휴식 시간 확보하기',
      E: '지금 습관 이어가기'
    }
  },
  {
    id: 'P03',
    name: '사랑',
    satisfactionQuestion: '사랑을 주고받는 방식에 얼마나 만족하나요?',
    actions: {
      A: '고마움 표현하기',
      B: '먼저 연락하기',
      C: '상대의 말 끝까지 듣기',
      D: '작은 도움 건네기',
      E: '지금의 표현 이어가기'
    }
  },
  {
    id: 'P04',
    name: '시간적 자유',
    satisfactionQuestion: '내 뜻대로 쓸 수 있는 시간에 얼마나 만족하나요?',
    actions: {
      A: '주 1회 빈 시간 두기',
      B: '알림 끄기',
      C: '불필요한 약속 줄이기',
      D: '나만의 아침 만들기',
      E: '현재 여유 유지하기'
    }
  },
  {
    id: 'P05',
    name: '경제적 자유',
    satisfactionQuestion: '경제적으로 선택할 수 있는 범위에 얼마나 만족하나요?',
    actions: {
      A: '지출 돌아보기',
      B: '저축 목표 정하기',
      C: '정기결제 점검하기',
      D: '소비 전 하루 기다리기',
      E: '지금의 계획 유지하기'
    }
  },
  {
    id: 'P06',
    name: '성취',
    satisfactionQuestion: '스스로 세운 목표의 진행에 얼마나 만족하나요?',
    actions: {
      A: '작은 목표 하나 정하기',
      B: '주간 기록 남기기',
      C: '미뤘던 일 끝내기',
      D: '동료에게 피드백 받기',
      E: '지금 속도 유지하기'
    }
  },
  {
    id: 'P07',
    name: '신앙',
    satisfactionQuestion: '나의 신앙생활에 얼마나 만족하나요?',
    actions: {
      A: '하루를 기도로 시작하기',
      B: '말씀 한 구절 묵상하기',
      C: '감사한 일 기억하기',
      D: '공동체와 함께 섬기기',
      E: '지금의 신앙생활 이어가기'
    }
  },
  {
    id: 'P08',
    name: '우정',
    satisfactionQuestion: '친구와의 교류에 얼마나 만족하나요?',
    actions: {
      A: '오랜 친구에게 연락하기',
      B: '함께할 날짜 잡기',
      C: '친구의 기쁜 일 축하하기',
      D: '힘든 친구 안부 묻기',
      E: '현재 만남 이어가기'
    }
  },
  {
    id: 'P09',
    name: '마음의 평온',
    satisfactionQuestion: '마음 편히 쉬는 시간에 얼마나 만족하나요?',
    actions: {
      A: '조용히 하루 돌아보기',
      B: '잠들기 전 휴대폰 내려놓기',
      C: '감정에 이름 붙이기',
      D: '걱정 나누기',
      E: '지금의 쉼 유지하기'
    }
  },
  {
    id: 'P10',
    name: '자기계발',
    satisfactionQuestion: '새롭게 배우고 성장한 정도에 얼마나 만족하나요?',
    actions: {
      A: '관심 분야 책 읽기',
      B: '강의 한 편 듣기',
      C: '배운 것 적용하기',
      D: '함께 공부할 사람 찾기',
      E: '지금의 학습 이어가기'
    }
  },
  {
    id: 'P11',
    name: '안정',
    satisfactionQuestion: '일상이 안정적으로 유지되는 정도에 얼마나 만족하나요?',
    actions: {
      A: '다음 주 일정 살피기',
      B: '아침 루틴 만들기',
      C: '중요한 일 미리 준비하기',
      D: '생활 공간 정돈하기',
      E: '기존 생활 리듬 지키기'
    }
  },
  {
    id: 'P12',
    name: '새로운 경험',
    satisfactionQuestion: '낯선 일을 시도한 정도에 얼마나 만족하나요?',
    actions: {
      A: '처음 가는 곳 방문하기',
      B: '새 취미 체험하기',
      C: '새로운 사람과 대화하기',
      D: '낯선 역할 맡아보기',
      E: '현재 도전 이어가기'
    }
  },
  {
    id: 'P13',
    name: '선한 영향력',
    satisfactionQuestion: '주변에 보탬이 된 경험에 얼마나 만족하나요?',
    actions: {
      A: '작은 봉사 참여하기',
      B: '가진 물건 나누기',
      C: '한 사람 격려하기',
      D: '내 재능으로 돕기',
      E: '지금의 섬김 이어가기'
    }
  },
  {
    id: 'P14',
    name: '인정',
    satisfactionQuestion: '노력과 기여를 인정받은 경험에 얼마나 만족하나요?',
    actions: {
      A: '내 노력을 기록하기',
      B: '기여한 일 공유하기',
      C: '구체적 피드백 요청하기',
      D: '스스로 성과 축하하기',
      E: '지금의 소통 이어가기'
    }
  },
  {
    id: 'P15',
    name: '즐거움',
    satisfactionQuestion: '일상에서 즐거움을 누린 정도에 얼마나 만족하나요?',
    actions: {
      A: '좋아하는 취미 시간 잡기',
      B: '친구와 놀기',
      C: '작은 즐거움 기록하기',
      D: '새로운 음식 맛보기',
      E: '지금의 즐거움 이어가기'
    }
  }
];

export const PORTFOLIO_VALUE_MAP = new Map(PORTFOLIO_VALUES.map((v) => [v.id, v]));

export const PORTFOLIO_SHARING_QUESTIONS = [
  '마지막까지 고민한 가치는 무엇인가요?',
  '이번 주에 가장 작게 시작할 수 있는 행동은 무엇인가요?'
];
