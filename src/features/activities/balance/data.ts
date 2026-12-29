export interface BalanceQuestion {
  id: string;
  numberLabel: string;
  optionA: string;
  optionB: string;
}

export const BALANCE_QUESTIONS: BalanceQuestion[] = [
  { id: 'B01', numberLabel: '01', optionA: '여행 일정은 분 단위로 짜기', optionB: '숙소만 예약하고 떠나기' },
  { id: 'B02', numberLabel: '02', optionA: '매일 한 시간 일찍 퇴근', optionB: '매달 사흘 연속 추가 휴가' },
  { id: 'B03', numberLabel: '03', optionA: '평생 좋아하는 한 메뉴 무료', optionB: '매주 처음 먹는 메뉴 무료' },
  { id: 'B04', numberLabel: '04', optionA: '친구 열 명과 떠들썩한 하루', optionB: '친구 한 명과 깊은 대화' },
  { id: 'B05', numberLabel: '05', optionA: '모임에서 기획 맡기', optionB: '현장에서 진행 맡기' },
  { id: 'B06', numberLabel: '06', optionA: '고민을 들으면 먼저 공감하기', optionB: '먼저 해결책을 같이 찾기' },
  { id: 'B07', numberLabel: '07', optionA: '친구가 내게 불편한 사실도 바로 말해 주기', optionB: '마음이 준비될 때까지 기다려 주기' },
  { id: 'B08', numberLabel: '08', optionA: '실패해도 원하는 일에 도전하기', optionB: '익숙한 일에서 실력을 더 키우기' },
  { id: 'B09', numberLabel: '09', optionA: '한 분야의 전문가 되기', optionB: '여러 분야를 두루 잘하기' },
  { id: 'B10', numberLabel: '10', optionA: '올해의 하루를 다시 살아보기', optionB: '내년의 하루를 미리 만나보기' },
  { id: 'B11', numberLabel: '11', optionA: '나를 바꾼 사람에게 감사 편지 보내기', optionB: '나중에 읽을 나에게 편지 쓰기' },
  { id: 'B12', numberLabel: '12', optionA: '내년에는 새로운 만남 늘리기', optionB: '지금 곁에 있는 사람과 더 깊어지기' }
];

export const BALANCE_SHARING_QUESTIONS = [
  '서로 가장 의외였던 선택은 몇 번이었나요?',
  '고민이 가장 길었던 질문과 그 이유를 들려주세요.',
  '같은 선택을 했는데도 서로 다른 이유를 가진 질문이 있었나요?'
];
