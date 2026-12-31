export type ManualOptionKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export const MANUAL_OPTION_KEYS: ManualOptionKey[] = ['A', 'B', 'C', 'D', 'E', 'F'];

export interface ManualChoiceQuestion {
  id: string;
  title: string;
  prompt: string;
  options: Record<ManualOptionKey, string>;
}

export const MANUAL_MAX_PICKS = 1;

export const MANUAL_QUESTIONS: ManualChoiceQuestion[] = [
  {
    id: 'M01',
    title: '첫 만남',
    prompt: '낯선 모임에서 나의 모습과 가장 가까운 것은?',
    options: {
      A: '먼저 인사해요',
      B: '말을 걸어주면 편해요',
      C: '분위기를 먼저 살펴요',
      D: '작은 역할을 맡으면 편해요',
      E: '아는 사람 옆에서 시작해요',
      F: '공통 관심사를 찾아 물어봐요'
    }
  },
  {
    id: 'M02',
    title: '충전 방법',
    prompt: '지친 하루 끝에 가장 효과적인 충전 방법은?',
    options: {
      A: '혼자 조용히 쉬기',
      B: '가까운 사람과 수다 떨기',
      C: '좋아하는 취미 즐기기',
      D: '푹 자기',
      E: '가볍게 산책하기',
      F: '맛있는 음식을 느긋하게 먹기'
    }
  },
  {
    id: 'M03',
    title: '방전 조건',
    prompt: '가장 빠르게 에너지가 소진되는 상황은?',
    options: {
      A: '일정이 갑자기 바뀔 때',
      B: '만남이 연달아 있을 때',
      C: '의견 충돌이 계속될 때',
      D: '해야 할 일이 불분명할 때',
      E: '혼자 쉴 틈이 없을 때',
      F: '결정을 계속 내려야 할 때'
    }
  },
  {
    id: 'M04',
    title: '힘이 되는 말',
    prompt: '힘들 때 들으면 가장 힘이 되는 말은?',
    options: {
      A: '고생 많았어',
      B: '네 덕분이야',
      C: '천천히 해도 돼',
      D: '내가 곁에 있을게',
      E: '네 마음이 이해돼',
      F: '다시 시작해도 괜찮아'
    }
  },
  {
    id: 'M05',
    title: '연락 방식',
    prompt: '내가 가장 편하게 느끼는 소통 방식은?',
    options: {
      A: '짧은 메시지',
      B: '통화로 바로 이야기하기',
      C: '만나서 이야기하기',
      D: '생각할 시간을 두고 답하기',
      E: '음성 메시지로 남기기',
      F: '정해진 시간에 영상 통화하기'
    }
  },
  {
    id: 'M06',
    title: '힘들 때 신호',
    prompt: '마음이 힘들 때 가장 먼저 나타나는 변화는?',
    options: {
      A: '말수가 줄어요',
      B: '평소보다 더 떠들어요',
      C: '혼자 있는 시간이 늘어요',
      D: '할 일에 더 몰두해요',
      E: '작은 일에도 예민해져요',
      F: '평소 좋아하던 일도 미뤄요'
    }
  },
  {
    id: 'M07',
    title: '도움받는 법',
    prompt: '힘들 때 상대방에게 가장 바라는 행동은?',
    options: {
      A: '일단 들어주세요',
      B: '해결책을 같이 찾아주세요',
      C: '잠시 시간을 주세요',
      D: '평소처럼 대해주세요',
      E: '작은 일 하나를 나눠 맡아 주세요',
      F: '먼저 안부를 물어봐 주세요'
    }
  },
  {
    id: 'M08',
    title: '숨겨진 모습',
    prompt: '친해지면 알게 되는 가장 의외의 모습은?',
    options: {
      A: '장난기가 많아요',
      B: '깊은 대화를 즐겨요',
      C: '작은 일을 잘 기억해요',
      D: '즉흥적인 제안을 즐겨요',
      E: '새로운 모임을 잘 기획해요',
      F: '고민 상담을 자주 해줘요'
    }
  }
];

export const MANUAL_SHARING_QUESTIONS = [
  '나와 가장 닮은 성경 인물 결과에서 가장 공감 가는 포인트는 무엇인가요?',
  '내가 힘들어 보일 때 한 가지만 기억해 준다면 무엇이 좋을까요?',
  '서로 비슷하게 고른 항목이나 의외였던 항목은 무엇인가요?'
];
