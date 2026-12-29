export type BibleOptionKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export const BIBLE_OPTION_KEYS: BibleOptionKey[] = ['A', 'B', 'C', 'D', 'E', 'F'];

export type BibleSceneKind = 'notice' | 'alert' | 'field' | 'chat' | 'roommate' | 'live' | 'video';

export interface BibleSituation {
  id: string; // BS01 ~ BS08
  shortLabel: string;
  sceneKind: BibleSceneKind;
  sceneHeader: string;
  sceneBadge: string;
  scenePreviewLines: Array<{ sender?: string; text: string; time?: string }>;
  prompt: string;
  options: Record<BibleOptionKey, string>;
  followUpQuestion: string;
  accent: string;
}

export const BIBLE_IMAGINATION_NOTICE =
  '성경 이야기에 현대 생활·방송·채팅 설정을 더한 가상의 상상 게임입니다. 실제 성경 인용이나 지식 퀴즈가 아니며 점수·평가를 하지 않습니다.';

export const BIBLE_SITUATIONS: BibleSituation[] = [
  {
    id: 'BS01',
    shortLabel: '노아의 방주',
    sceneKind: 'notice',
    sceneHeader: '방주 건조팀 스태프 모집 공고',
    sceneBadge: '가상 모집 공고',
    scenePreviewLines: [
      { text: '대규모 목조 선박 건조 및 동물 탑승 프로젝트 함께하실 분을 찾습니다.' }
    ],
    prompt: '노아의 방주 건조팀 모집! 어떤 역할을 맡을까요?',
    options: {
      A: '방주 설계',
      B: '동물 탑승 명단 관리',
      C: '식량과 물품 구매',
      D: '동물 찾기 안내소',
      E: '방주 브이로그',
      F: '탑승 후 필요한 곳 지원'
    },
    followUpQuestion: '그 역할을 고른 이유와, 우리 모임에서 옆 사람에게 어울릴 역할은 무엇인가요?',
    accent: '#2F7D6D'
  },
  {
    id: 'BS02',
    shortLabel: '출애굽',
    sceneKind: 'alert',
    sceneHeader: '출발 알림 · 홍해 방면 긴급 여정',
    sceneBadge: '가상 출발 알림',
    scenePreviewLines: [
      { text: '지금 바로 짐을 챙겨 이동을 시작합니다. 첫 행동 하나를 선택해 주세요.' }
    ],
    prompt: '모세와 출애굽을 시작했어요. 첫 행동은?',
    options: {
      A: '지도 앱으로 경로 확인',
      B: '단체 채팅방 개설',
      C: '물과 비상식량 확보',
      D: '출발 시간 확인',
      E: '홍해 촬영 준비',
      F: '일행 따라가기'
    },
    followUpQuestion: '실제 여행이나 모임 출발 직전에도 내가 가장 먼저 챙기는 것과 닮아 있나요?',
    accent: '#496FAE'
  },
  {
    id: 'BS03',
    shortLabel: '오병이어',
    sceneKind: 'field',
    sceneHeader: '들판 현장 브리핑 · 식사 나눔 시작',
    sceneBadge: '가상 현장 설정',
    scenePreviewLines: [
      { text: '수많은 사람이 모여 있는 들판에 도착했습니다. 현장에서 가장 먼저 손이 가는 일은?' }
    ],
    prompt: '오병이어 현장에 도착했어요. 무엇을 할까요?',
    options: {
      A: '배식 줄 정리',
      B: '식사 인원 세기',
      C: '앞자리에서 지켜보기',
      D: '주변 사람 몫 챙기기',
      E: '남은 음식 담을 바구니 준비',
      F: '빵과 물고기 맛 표현하기'
    },
    followUpQuestion: '교회 행사나 수련회 현장에서 내가 자연스럽게 맡게 되는 역할과 비슷한가요?',
    accent: '#C48A2C'
  },
  {
    id: 'BS04',
    shortLabel: '열두 제자 방',
    sceneKind: 'chat',
    sceneHeader: '열두 제자 단체 채팅방 (12)',
    sceneBadge: '가상 메신저 설정',
    scenePreviewLines: [
      { sender: '베드로', text: '내일 몇 시에 어디서 모이나요?!', time: '오후 9:12' },
      { sender: '안드레', text: '간식도 미리 챙겨야 할 것 같아요', time: '오후 9:13' }
    ],
    prompt: '열두 제자 단체 채팅방에서 나는?',
    options: {
      A: '공지 정리',
      B: '리액션 담당',
      C: '질문 담당',
      D: '시간·장소 재확인',
      E: '분위기 살릴 짤 찾기',
      F: '읽고 마음속으로 대답'
    },
    followUpQuestion: '실제 청년부 단톡방에서의 내 모습과 얼마나 닮았나요?',
    accent: '#5B6FD6'
  },
  {
    id: 'BS05',
    shortLabel: '룸메이트',
    sceneKind: 'roommate',
    sceneHeader: '하숙집 입주 매칭 · 방 선택',
    sceneBadge: '가상 룸메이트 설정',
    scenePreviewLines: [
      { text: '한 학기 동안 같은 방을 쓸 룸메이트를 한 명 고를 수 있다면?' }
    ],
    prompt: '성경 속 인물과 룸메이트가 된다면?',
    options: {
      A: '찬양하는 다윗',
      B: '지혜를 나누는 솔로몬',
      C: '여행을 준비하는 바울',
      D: '동물을 돌보는 노아',
      E: '꿈을 이야기하는 요셉',
      F: '행동파 베드로'
    },
    followUpQuestion: '그 인물과 한 방을 쓰면 가장 재미있거나 의외로 힘들 것 같은 점은 무엇일까요?',
    accent: '#7D5BA6'
  },
  {
    id: 'BS06',
    shortLabel: '다윗 라이브',
    sceneKind: 'live',
    sceneHeader: 'LIVE · 다윗의 수금 첫 라이브 방송',
    sceneBadge: '가상 방송 설정',
    scenePreviewLines: [
      { sender: '시청자1', text: '어? 소리 안 나요 ㅠㅠ', time: '실시간' },
      { sender: '시청자2', text: '수금 연주는 보이는데 무음이에요!', time: '실시간' }
    ],
    prompt: '다윗의 첫 라이브 방송이 시작됐는데 채팅창에 ‘소리 안 나요’가 올라옵니다. 나는?',
    options: {
      A: '음소거부터 확인',
      B: '수금에 마이크 하나 더 설치',
      C: '채팅으로 긴급 자막 중계',
      D: '박자에 맞춰 이모지 지휘',
      E: '다윗에게 손팻말로 상황 전달',
      F: '무성영화처럼 현장 해설 시작'
    },
    followUpQuestion: '이 방송에 제목을 붙인다면?',
    accent: '#D95D5D'
  },
  {
    id: 'BS07',
    shortLabel: '삭개오 직캠',
    sceneKind: 'video',
    sceneHeader: '여리고 나무 위 직캠 · 조회수 급상승',
    sceneBadge: '가상 영상 설정',
    scenePreviewLines: [
      { text: '▶ 0:42 · 나무 위 1열에서 촬영된 예수님 행렬 영상이 화제입니다.' }
    ],
    prompt: '삭개오가 나무 위에서 찍은 예수님 행렬 영상이 화제예요. 영상 제목을 맡았다면?',
    options: {
      A: '오늘의 명당은 여기입니다',
      B: '드론 아닙니다',
      C: '올라갈 땐 몰랐다, 우리 집에 오실 줄은',
      D: '여리고 현장 직캠 1열',
      E: '나뭇잎 사이로 본 오늘',
      F: '촬영 종료, 손님맞이 시작'
    },
    followUpQuestion: '썸네일에는 어떤 한 줄을 쓸까요?',
    accent: '#D97742'
  },
  {
    id: 'BS08',
    shortLabel: '가나 단톡방',
    sceneKind: 'chat',
    sceneHeader: '가나 혼인잔치 스태프 단톡방 (8)',
    sceneBadge: '가상 메신저 설정',
    scenePreviewLines: [
      { sender: '연회장 스태프', text: '다들 수고 많으셨어요!!', time: '오후 11:04' },
      { sender: '진행팀', text: '물 떠 오신 분들, 후기 부탁드려요 🙏', time: '오후 11:05' }
    ],
    prompt: '가나 혼인잔치가 끝나고 단체 채팅방에 ‘물 떠 오신 분들, 후기 부탁드려요’가 올라왔다면?',
    options: {
      A: '분명 출발할 땐 물이었어요',
      B: '항아리 여섯 개, 팀워크 최고',
      C: '레시피 문의는 정중히 사양합니다',
      D: '저는 운반만 담당했습니다',
      E: '사진첩엔 물 사진밖에 없네요',
      F: '다음에도 불러주세요'
    },
    followUpQuestion: '이날의 단체 채팅방 이름은?',
    accent: '#B8546C'
  }
];

export const BIBLE_SITUATION_MAP = new Map(BIBLE_SITUATIONS.map((s) => [s.id, s]));

export const BIBLE_SHARING_QUESTIONS = [
  '함께하면 재미있을 조합은?',
  '서로 완전히 다른 역할을 골랐던 상황은 몇 번이었나요?'
];
