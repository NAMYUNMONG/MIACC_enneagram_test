import { TALK_QUESTIONS } from './talk/data';
import { LIKELY_QUESTIONS } from './likely/data';
import { BIBLE_SITUATIONS } from './bible/data';

export type ActivitySlug = 'manual' | 'enneagram' | 'portfolio' | 'talk' | 'sharing';

export const TOTAL_TALK_HUB_QUESTIONS =
  TALK_QUESTIONS.length + LIKELY_QUESTIONS.length + BIBLE_SITUATIONS.length;

export interface ActivityCatalogItem {
  id: ActivitySlug;
  order: string;
  title: string;
  path: string;
  duration: string;
  modeLabel: string;
  tagline: string;
  accent: string;
  softBg: string;
}

export const ACTIVITY_CATALOG: ActivityCatalogItem[] = [
  {
    id: 'manual',
    order: '01',
    title: '내 캐릭터 취급 설명서',
    path: '#/manual',
    duration: '15분',
    modeLabel: '8문항 · 한 장 카드',
    tagline: '나에게 힘이 되는 말과 배려를 한 장에 담아요.',
    accent: '#7D5BA6',
    softBg: '#F4EFFA'
  },
  {
    id: 'enneagram',
    order: '02',
    title: '성격 DNA 분석 : 에니어그램',
    path: '#/intro',
    duration: '25분',
    modeLabel: '81문항 개인 검사',
    tagline: '내가 자주 보이는 행동과 그 이유를 돌아봐요.',
    accent: '#34568B',
    softBg: '#EEF3FA'
  },
  {
    id: 'talk',
    order: '04',
    title: '텐션 업! 4종 미니게임',
    path: '#/talk',
    duration: '10분',
    modeLabel: `4가지 미니게임 · ${TOTAL_TALK_HUB_QUESTIONS}문항`,
    tagline: '너라면 뭐 고를래? · 찐친 질문 · 3초 지목 · 성경 패러디로 텐션을 올려요.',
    accent: '#D97742',
    softBg: '#FDF3EC'
  },
  {
    id: 'portfolio',
    order: '05',
    title: '2027 갓생 버킷 보드',
    path: '#/portfolio',
    duration: '15분',
    modeLabel: '가치·만족도·새해 실천',
    tagline: '소중한 가치와 현재의 만족도를 돌아보고 새해의 행동을 골라요.',
    accent: '#2F7D6D',
    softBg: '#EDF7F4'
  },
  {
    id: 'sharing',
    order: '06',
    title: '2026 엔딩 크레딧 & 2027 예고편',
    path: '#/sharing',
    duration: '15분',
    modeLabel: '2026 회고 · 2027 소망',
    tagline: '2026년의 감사와 2027년의 소망을 함께 나눠요.',
    accent: '#B8546C',
    softBg: '#FBF0F3'
  }
];

export interface FacilitatorStep {
  minutes: string;
  step: string;
  detail: string;
}

export function getFacilitatorTimeline(enneagramEnabled: boolean): FacilitatorStep[] {
  if (enneagramEnabled) {
    return [
      { minutes: '0~5분', step: '접속·안내', detail: '진행 방식과 자유로운 나눔·패스 원칙 안내' },
      {
        minutes: '5~20분',
        step: '01 내 캐릭터 취급 설명서',
        detail: '8문항 선택 후 나에게 힘이 되는 말과 배려 방법 나누기'
      },
      {
        minutes: '20~30분',
        step: '02 성격 DNA 분석 : 에니어그램',
        detail: '각자 스마트폰으로 81문항 개인 검사 진행'
      },
      {
        minutes: '30~45분',
        step: '03 우리끼리 유형 언박싱',
        detail: '대표 유형과 공감이 갔던 문장, 자기성찰 질문 나누기'
      },
      {
        minutes: '45~55분',
        step: '04 텐션 업! 4종 미니게임',
        detail: '너라면 뭐 고를래? · 찐친 질문 · 3초 지목 · 성경 패러디 중 골라 즐겁게 대화하기'
      },
      {
        minutes: '55~70분',
        step: '05 2027 갓생 버킷 보드',
        detail: '소중한 가치와 만족도를 돌아보고 2027년 실천 1~3개 나누기'
      },
      {
        minutes: '70~85분',
        step: '06 2026 엔딩 크레딧 & 2027 예고편',
        detail: '2026년 감사 회고와 2027년 청년부 소망 이야기'
      },
      {
        minutes: '85~90분',
        step: '축복·기도',
        detail: '옆 사람에게 축복 한마디를 전하고 함께 기도하며 마무리'
      }
    ];
  }

  return [
    { minutes: '0~5분', step: '접속·안내', detail: '진행 방식과 자유로운 나눔·패스 원칙 안내' },
    {
      minutes: '5~20분',
      step: '01 내 캐릭터 취급 설명서',
      detail: '8문항 선택 후 나에게 힘이 되는 말과 배려 방법 나누기'
    },
    {
      minutes: '20~30분',
      step: '04 텐션 업! 4종 미니게임',
      detail: '4가지 미니게임 중 하나를 골라 즐겁게 대화하기'
    },
    {
      minutes: '30~45분',
      step: '05 2027 갓생 버킷 보드',
      detail: '소중한 가치와 만족도를 돌아보고 2027년 실천 1~3개 나누기'
    },
    {
      minutes: '45~60분',
      step: '06 2026 엔딩 크레딧 & 2027 예고편',
      detail: '2026년 감사 회고와 2027년 청년부 소망 이야기'
    },
    {
      minutes: '60~65분',
      step: '축복·기도',
      detail: '옆 사람에게 축복 한마디를 전하고 함께 기도하며 마무리'
    }
  ];
}

export const FACILITATOR_TIMELINE = getFacilitatorTimeline(true);

export const SAFE_SPACE_NOTICE =
  '나누고 싶은 만큼만 이야기해 주세요. 답하기 어려운 질문은 지나가도 괜찮아요.';
