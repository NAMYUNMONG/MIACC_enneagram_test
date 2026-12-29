export type ActivitySlug =
  | 'balance'
  | 'enneagram'
  | 'values'
  | 'manual'
  | 'happiness'
  | 'cards';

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
    id: 'balance',
    order: '01',
    title: '밸런스 게임',
    path: '#/balance',
    duration: '5~10분',
    modeLabel: '함께 · 개인',
    tagline: '둘 중 하나를 고르고 서로의 이유를 들어봐요.',
    accent: '#D97742',
    softBg: '#FDF3EC'
  },
  {
    id: 'enneagram',
    order: '02',
    title: '에니어그램 검사',
    path: '#/intro',
    duration: '검사 8~12분',
    modeLabel: '개인 검사',
    tagline: '내 행동과 감정에 담긴 동기를 돌아봐요.',
    accent: '#34568B',
    softBg: '#EEF3FA'
  },
  {
    id: 'values',
    order: '03',
    title: '가치관 탐색',
    path: '#/values',
    duration: '10~15분',
    modeLabel: '5→3→1 선택',
    tagline: '소중한 가치 5개를 고르고 3개, 1개로 좁혀 봐요.',
    accent: '#2F7D6D',
    softBg: '#EDF7F4'
  },
  {
    id: 'manual',
    order: '04',
    title: '나의 사용설명서',
    path: '#/manual',
    duration: '10~15분',
    modeLabel: '한 장 카드',
    tagline: '나와 편하게 지내는 방법을 한 장으로 만들어요.',
    accent: '#7D5BA6',
    softBg: '#F4EFFA'
  },
  {
    id: 'happiness',
    order: '05',
    title: '행복 포트폴리오',
    path: '#/happiness',
    duration: '10~15분',
    modeLabel: '현재 vs 희망',
    tagline: '지금과 바라는 일상의 차이를 비교해요.',
    accent: '#C48A2C',
    softBg: '#FCF6E8'
  },
  {
    id: 'cards',
    order: '06',
    title: '인생 질문 카드',
    path: '#/cards',
    duration: '10~20분',
    modeLabel: '24장 질문 덱',
    tagline: '원하는 깊이의 질문을 한 장씩 뽑아 나눠요.',
    accent: '#B8546C',
    softBg: '#FBF0F3'
  }
];

export const FACILITATOR_TIMELINE = [
  { step: '오프닝 안내', minutes: '3분', detail: '진행 방식과 자유로운 나눔·패스 원칙 안내' },
  { step: '01 밸런스 게임', minutes: '7분', detail: '‘다 같이 같은 질문’으로 가볍게 아이스브레이킹' },
  {
    step: '02 에니어그램 검사 (또는 송구영신 나눔)',
    minutes: '15분',
    detail: '81문항 검사 후 대표 유형 확인 및 송구영신 나눔 카드와 함께 대화하기'
  },
  { step: '03 가치관 탐색', minutes: '10분', detail: '15개 가치에서 5→3→1 터치 선택으로 핵심 가치 좁히기' },
  { step: '04 나의 사용설명서', minutes: '10분', detail: '내가 고른 항목만 공개하며 배려 방법 공유' },
  { step: '05 행복 포트폴리오', minutes: '10분', detail: '현재와 희망의 차이를 보며 이번 주 한 걸음 정하기' },
  { step: '06 인생 질문 카드', minutes: '5분', detail: '마무리 축복 질문(C08 등) 한 장 뽑아 기도하며 정리' }
];
