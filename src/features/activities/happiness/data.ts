export interface HappinessDomain {
  id: string;
  name: string;
}

export const HAPPINESS_TOTAL = 100;

export const HAPPINESS_DOMAINS: HappinessDomain[] = [
  { id: 'H01', name: '가족' },
  { id: 'H02', name: '건강' },
  { id: 'H03', name: '경제적 안정' },
  { id: 'H04', name: '일과 성취' },
  { id: 'H05', name: '친구와 인간관계' },
  { id: 'H06', name: '취미와 여가' },
  { id: 'H07', name: '자기계발' },
  { id: 'H08', name: '신앙·가치관·내적 성장' }
];

export const HAPPINESS_SHARING_QUESTIONS = [
  '늘리고 싶은 영역에 이번 주 어떤 시간을 내볼까요?',
  '최근 한 달 동안 예상보다 많은 비중을 차지했던 영역은 무엇인가요?'
];
