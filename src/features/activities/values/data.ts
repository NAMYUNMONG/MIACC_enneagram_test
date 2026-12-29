export interface ValueItem {
  id: string;
  name: string;
  description: string;
}

export const TOTAL_VALUE_POINTS = 1000;
export const VALUE_STEP = 10;

export const VALUE_ITEMS: ValueItem[] = [
  { id: 'V01', name: '경제적 자유', description: '돈 때문에 원하는 선택을 포기하지 않는 여유' },
  { id: 'V02', name: '건강', description: '일상을 활기차게 감당할 수 있는 몸과 마음의 힘' },
  { id: 'V03', name: '사랑', description: '깊이 아끼고 마음을 주고받는 따뜻한 친밀감' },
  { id: 'V04', name: '시간적 자유', description: '내가 원하는 속도와 리듬으로 하루를 쓰는 여유' },
  { id: 'V05', name: '인정과 명예', description: '나의 노력과 실력이 정당하게 평가받는 보람' },
  { id: 'V06', name: '생활의 안정', description: '일상의 기본을 예측할 수 있는 든든함' },
  { id: 'V07', name: '지혜', description: '상황의 본질을 분별하고 바른 결정을 내리는 통찰' },
  { id: 'V08', name: '가족', description: '언제든 돌아가 기대고 함께 살아가는 든든한 울타리' },
  { id: 'V09', name: '우정', description: '꾸밈없이 웃고 고민을 나눌 수 있는 소중한 벗' },
  { id: 'V10', name: '열정', description: '가슴 뛰는 일에 온 마음을 다해 몰입하는 에너지' },
  { id: 'V11', name: '선한 영향력', description: '내 삶과 섬김이 이웃과 공동체에 좋은 변화를 전하는 기쁨' },
  { id: 'V12', name: '마음의 평온', description: '흔들리는 상황 속에서도 중심을 지키는 고요한 안식' },
  { id: 'V13', name: '재능', description: '나만의 은사와 역량을 갈고닦아 마음껏 펼치는 성취' },
  { id: 'V14', name: '소중한 추억', description: '시간이 지나도 마음을 데워 주는 잊지 못할 순간들' },
  { id: 'V15', name: '자기확신', description: '남의 시선에 흔들리지 않고 나 자신을 믿어 주는 단단함' }
];

export const VALUES_SHARING_QUESTIONS = [
  '가장 많이 투자한 가치는 왜 중요한가요?',
  '포인트가 더 있다면 어떤 가치에 쓰고 싶나요?',
  '이번 주에 그 가치를 위해 할 수 있는 작은 일은 무엇인가요?'
];
