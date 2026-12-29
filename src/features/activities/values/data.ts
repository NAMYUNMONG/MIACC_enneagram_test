export interface ValueItem {
  id: string;
  name: string;
  description: string;
}

export const VALUE_ITEMS: ValueItem[] = [
  { id: 'V01', name: '경제적 자유', description: '돈 때문에 원하는 선택을 포기하지 않는 여유' },
  { id: 'V02', name: '건강', description: '몸과 마음을 돌보는 생활' },
  { id: 'V03', name: '사랑', description: '서로 아끼고 깊이 이해하는 관계' },
  { id: 'V04', name: '시간적 자유', description: '내 시간을 스스로 정하는 것' },
  { id: 'V05', name: '인정과 명예', description: '노력과 기여를 인정받는 것' },
  { id: 'V06', name: '생활의 안정', description: '내일의 일상을 예측할 수 있는 든든함' },
  { id: 'V07', name: '지혜', description: '중요한 순간에 현명하게 판단하는 힘' },
  { id: 'V08', name: '가족', description: '가족과 보내는 따뜻한 시간' },
  { id: 'V09', name: '우정', description: '믿고 의지할 수 있는 친구' },
  { id: 'V10', name: '열정', description: '마음을 다해 몰두할 일' },
  { id: 'V11', name: '선한 영향력', description: '내 행동이 누군가에게 좋은 변화를 주는 것' },
  { id: 'V12', name: '마음의 평온', description: '흔들린 마음을 다시 차분하게 돌보는 것' },
  { id: 'V13', name: '재능', description: '내가 잘하는 것을 키울 기회' },
  { id: 'V14', name: '소중한 추억', description: '오래 기억하고 싶은 경험' },
  { id: 'V15', name: '자기확신', description: '내 결정을 믿고 나아가는 힘' }
];

export const VALUES_SHARING_QUESTIONS = [
  '마지막까지 고민한 두 가지는 무엇이었나요?',
  '이번 주에 이 가치를 위해 어떤 시간을 내고 싶나요?'
];
