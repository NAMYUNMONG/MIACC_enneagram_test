export interface HappinessDomain {
  id: string;
  name: string;
  activity: string;
}

export type FrequencyIndex = 0 | 1 | 2 | 3 | 4;

export const FREQUENCY_OPTIONS: Array<{ index: FrequencyIndex; label: string }> = [
  { index: 0, label: '0일' },
  { index: 1, label: '1일' },
  { index: 2, label: '2~3일' },
  { index: 3, label: '4~5일' },
  { index: 4, label: '6~7일' }
];

export const HAPPINESS_DOMAINS: HappinessDomain[] = [
  { id: 'H01', name: '가족', activity: '가족과 연락하거나 함께 시간 보내기' },
  { id: 'H02', name: '건강', activity: '내 몸을 돌보는 운동이나 휴식 챙기기' },
  { id: 'H03', name: '경제적 안정', activity: '소비·저축 계획이나 지출 돌아보기' },
  { id: 'H04', name: '일과 성취', activity: '일이나 공부에서 정한 목표에 집중하기' },
  { id: 'H05', name: '친구와 인간관계', activity: '친구나 지인과 안부 나누기' },
  { id: 'H06', name: '취미와 여가', activity: '좋아하는 일을 즐길 시간 내기' },
  { id: 'H07', name: '자기계발', activity: '새로운 지식이나 기술 익히기' },
  { id: 'H08', name: '신앙·가치관·내적 성장', activity: '기도·묵상이나 하루를 돌아보는 시간 갖기' }
];

export const HAPPINESS_SHARING_QUESTIONS = [
  '바꿔보고 싶은 영역 하나를 고른다면?',
  '‘지금 정도가 좋아요’라고 고른 영역을 잘 지키고 있는 나만의 비결이 있나요?'
];
