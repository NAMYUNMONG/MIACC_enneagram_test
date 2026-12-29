export interface ManualQuestion {
  id: string;
  label: string;
  prompt: string;
  placeholder: string;
}

export const NICKNAME_MAX_LENGTH = 12;
export const ANSWER_MAX_LENGTH = 80;

export const MANUAL_QUESTIONS: ManualQuestion[] = [
  {
    id: 'M01',
    label: '기본 사양',
    prompt: '나를 한 문장으로 소개한다면?',
    placeholder: '예: 조용해 보이지만 친해지면 수다쟁이가 되는 타입입니다.'
  },
  {
    id: 'M02',
    label: '충전 방법',
    prompt: '어떤 시간을 보내면 다시 힘이 나나요?',
    placeholder: '예: 좋아하는 음악 들으며 혼자 산책하거나 맛있는 커피 마실 때'
  },
  {
    id: 'M03',
    label: '방전 조건',
    prompt: '어떤 상황에서 쉽게 지치나요?',
    placeholder: '예: 일정이 갑자기 바뀌거나 말없이 눈치 봐야 하는 상황'
  },
  {
    id: 'M04',
    label: '힘이 되는 말',
    prompt: '누군가 어떤 말을 해주면 기분이 좋아지나요?',
    placeholder: '예: “오늘도 진짜 수고했어”, “네 덕분에 편했어”'
  },
  {
    id: 'M05',
    label: '알아두면 좋은 점',
    prompt: '주변 사람이 나에 대해 오해하지 않았으면 하는 점은?',
    placeholder: '예: 말이 적을 때는 화난 게 아니라 그냥 생각 정리 중이에요.'
  },
  {
    id: 'M06',
    label: '힘들 때의 신호',
    prompt: '기분이 좋지 않을 때 겉으로 어떻게 나타나나요?',
    placeholder: '예: 평소보다 말이 줄어들고 답장이 조금 느려져요.'
  },
  {
    id: 'M07',
    label: '이럴 때 도와주세요',
    prompt: '위로가 필요할 때 어떻게 대해주면 좋을까요?',
    placeholder: '예: 해결책보다 먼저 “많이 힘들었겠다”고 들어주면 좋아요.'
  },
  {
    id: 'M08',
    label: '숨겨진 기능',
    prompt: '친해지면 알 수 있는 의외의 모습은?',
    placeholder: '예: 의외로 장난기가 많고 맛집 리스트를 꼼꼼히 정리해요.'
  }
];

export const MANUAL_SHARING_QUESTIONS = [
  '서로에게 오늘부터 해줄 수 있는 배려 한 가지는 무엇인가요?'
];
