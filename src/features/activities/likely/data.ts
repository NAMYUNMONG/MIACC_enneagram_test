export type LikelyCategory =
  | '일상 속 엉뚱한 상상'
  | '함께 떠난 여행'
  | '청년부와 수련회'
  | '성경 속으로 들어간다면'
  | '송년회와 새해';

export interface LikelyQuestion {
  id: string; // ML01 ~ ML30 (모든 기기에서 동일 질문)
  category: LikelyCategory;
  text: string;
}

export const LIKELY_CATEGORIES: Array<{ name: LikelyCategory; color: string }> = [
  { name: '일상 속 엉뚱한 상상', color: '#D97742' },
  { name: '함께 떠난 여행', color: '#2F7D6D' },
  { name: '청년부와 수련회', color: '#496FAE' },
  { name: '성경 속으로 들어간다면', color: '#7D5BA6' },
  { name: '송년회와 새해', color: '#B8546C' }
];

export const LIKELY_CATEGORY_COLOR_MAP = new Map(
  LIKELY_CATEGORIES.map((c) => [c.name, c.color])
);

export const LIKELY_SAFE_NOTICE =
  '참여할 분끼리만 이름을 불러요. 나 자신이나 ‘우리 모두’도 좋아요. 떠오르는 사람이 없으면 패스해요.';

export const LIKELY_QUESTIONS: LikelyQuestion[] = [
  // 일상 속 엉뚱한 상상 (ML01~ML06)
  {
    id: 'ML01',
    category: '일상 속 엉뚱한 상상',
    text: '엘리베이터에 배경음악이 나오면 층마다 다른 악기로 연주하는 흉내를 낼 사람은?'
  },
  {
    id: 'ML02',
    category: '일상 속 엉뚱한 상상',
    text: '붕어빵 봉투를 열고 한 마리씩 이름을 붙여 줄 사람은?'
  },
  {
    id: 'ML03',
    category: '일상 속 엉뚱한 상상',
    text: '로봇청소기가 문턱을 넘을 때 옆에서 스포츠 중계를 해 줄 사람은?'
  },
  {
    id: 'ML04',
    category: '일상 속 엉뚱한 상상',
    text: '편의점 재료 세 가지로 신메뉴를 만들고 메뉴판까지 그릴 사람은?'
  },
  {
    id: 'ML05',
    category: '일상 속 엉뚱한 상상',
    text: '강아지 두 마리가 마주 보고 있으면 양쪽 목소리로 더빙해 줄 사람은?'
  },
  {
    id: 'ML06',
    category: '일상 속 엉뚱한 상상',
    text: '우리 모임에 갑자기 시그널 음악이 필요해지면 숟가락 두 개로 전주부터 시작할 사람은?'
  },

  // 함께 떠난 여행 (ML07~ML12)
  {
    id: 'ML07',
    category: '함께 떠난 여행',
    text: '여행지에서 구름 한 점을 보고 우리 팀 마스코트로 정할 사람은?'
  },
  {
    id: 'ML08',
    category: '함께 떠난 여행',
    text: '휴게소 간식 하나를 먹고 맛집 다큐멘터리처럼 시식평을 남길 사람은?'
  },
  {
    id: 'ML09',
    category: '함께 떠난 여행',
    text: '숙소에 들어가자마자 리모컨을 마이크 삼아 방 소개 영상을 찍을 사람은?'
  },
  {
    id: 'ML10',
    category: '함께 떠난 여행',
    text: '바닷가에서 모래성을 짓다가 아파트 단지와 지하철역까지 만들 사람은?'
  },
  {
    id: 'ML11',
    category: '함께 떠난 여행',
    text: '여행 기념품으로 산 자석 하나에 대서사시 같은 사연을 붙일 사람은?'
  },
  {
    id: 'ML12',
    category: '함께 떠난 여행',
    text: '기차가 터널에 들어갈 때마다 시간 여행 설정을 하나씩 추가할 사람은?'
  },

  // 청년부와 수련회 (ML13~ML18)
  {
    id: 'ML13',
    category: '청년부와 수련회',
    text: '수련회 조 이름을 정하는 사이에 구호와 응원 동작까지 완성할 사람은?'
  },
  {
    id: 'ML14',
    category: '청년부와 수련회',
    text: '교회 식당에서 오늘의 반찬을 호텔 코스 요리처럼 소개할 사람은?'
  },
  {
    id: 'ML15',
    category: '청년부와 수련회',
    text: '간식 시간에 귤 한 상자로 청년부 로고를 만들 사람은?'
  },
  {
    id: 'ML16',
    category: '청년부와 수련회',
    text: '수련회 단체 사진을 찍을 때 영화 포스터 같은 포즈를 제안할 사람은?'
  },
  {
    id: 'ML17',
    category: '청년부와 수련회',
    text: '청년부 공지 한 줄을 영화 예고편 목소리로 읽어 줄 사람은?'
  },
  {
    id: 'ML18',
    category: '청년부와 수련회',
    text: '수련회 마지막 날 분실물 소개를 홈쇼핑 방송처럼 진행할 사람은?'
  },

  // 성경 속으로 들어간다면 (ML19~ML24)
  {
    id: 'ML19',
    category: '성경 속으로 들어간다면',
    text: '노아의 방주에서 기린을 위해 지붕에 특별 전망대를 설계할 사람은?'
  },
  {
    id: 'ML20',
    category: '성경 속으로 들어간다면',
    text: '광야에서 만나로 만들 수 있는 요리 30가지를 모아 레시피북을 낼 사람은?'
  },
  {
    id: 'ML21',
    category: '성경 속으로 들어간다면',
    text: '다윗이 수금을 꺼내면 옆에서 바로 앨범 표지를 그려 줄 사람은?'
  },
  {
    id: 'ML22',
    category: '성경 속으로 들어간다면',
    text: '요나가 큰 물고기에서 나오면 가장 먼저 “안에서 소리가 울렸어요?”라고 물어볼 사람은?'
  },
  {
    id: 'ML23',
    category: '성경 속으로 들어간다면',
    text: '여리고성을 돌 때 한 바퀴마다 기념 도장을 찍는 코스를 기획할 사람은?'
  },
  {
    id: 'ML24',
    category: '성경 속으로 들어간다면',
    text: '동방박사들과 길을 떠나면 별자리를 보며 밤하늘 여행 가이드를 맡을 사람은?'
  },

  // 송년회와 새해 (ML25~ML30)
  {
    id: 'ML25',
    category: '송년회와 새해',
    text: '올해의 청년부 유행어를 모아 자막까지 넣은 시상식을 열 사람은?'
  },
  {
    id: 'ML26',
    category: '송년회와 새해',
    text: '송년회 귤껍질을 한 번에 길게 까서 새해 숫자 ‘2027’을 만들 사람은?'
  },
  {
    id: 'ML27',
    category: '송년회와 새해',
    text: '새해 첫 단체 사진에 찍힌 우리 모습을 보고 바로 영화 제목을 지어 줄 사람은?'
  },
  {
    id: 'ML28',
    category: '송년회와 새해',
    text: '새해 카운트다운이 끝나는 순간에 맞춰 직접 만든 효과음을 틀 사람은?'
  },
  {
    id: 'ML29',
    category: '송년회와 새해',
    text: '올해의 단체 사진 한 장으로 내년 달력 열두 달을 다르게 꾸밀 사람은?'
  },
  {
    id: 'ML30',
    category: '송년회와 새해',
    text: '우리 모임의 10년 뒤 동창회를 상상하며 벌써 초대장 문구까지 지을 사람은?'
  }
];

export const LIKELY_QUESTION_MAP = new Map(LIKELY_QUESTIONS.map((q) => [q.id, q]));

export const LIKELY_SHARING_QUESTIONS = [
  '어떤 장면이 떠올랐나요?',
  '오늘 가장 크게 웃었던 질문은 몇 번이었나요?'
];
