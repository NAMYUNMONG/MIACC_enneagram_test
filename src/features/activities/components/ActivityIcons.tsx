import React from 'react';
import type { ActivitySlug } from '../catalog';

export type ActivityIconSlug =
  | ActivitySlug
  | 'enneagram-guide'
  | 'likely'
  | 'bible'
  | 'balance'
  | 'cards';

interface ActivityIconProps {
  slug: ActivityIconSlug;
  color: string;
  size?: number;
}

export const ActivityIcon: React.FC<ActivityIconProps> = ({ slug, color, size = 44 }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      className="activity-icon-svg"
    >
      {/* 부드러운 파스텔 스쿼클 배경 */}
      <rect x="2" y="2" width="44" height="44" rx="14" fill={`${color}18`} />
      <rect
        x="2.75"
        y="2.75"
        width="42.5"
        height="42.5"
        rx="13.25"
        fill="none"
        stroke={`${color}2E`}
        strokeWidth="1.2"
      />

      {/* 01 내 캐릭터 취급 설명서: 귀여운 캐릭터 ID 카드 + 별 배지 */}
      {slug === 'manual' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect
            x="10"
            y="13"
            width="28"
            height="22"
            rx="5"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          <rect x="19" y="10" width="10" height="5" rx="2.5" fill={color} />
          {/* 귀여운 미니 캐릭터 얼굴 */}
          <circle cx="18.5" cy="23.5" r="4.5" fill={`${color}28`} stroke={color} strokeWidth="1.7" />
          <circle cx="17.2" cy="23" r="0.85" fill={color} />
          <circle cx="19.8" cy="23" r="0.85" fill={color} />
          <path d="M17.3 25.1C17.8 25.8 19.2 25.8 19.7 25.1" fill="none" stroke={color} strokeWidth="1.3" />
          {/* 스펙 바 */}
          <line x1="26" y1="20.5" x2="33.5" y2="20.5" stroke={color} strokeWidth="2" />
          <line x1="26" y1="24.5" x2="32" y2="24.5" stroke={`${color}90`} strokeWidth="2" />
          <line x1="26" y1="28.5" x2="30.5" y2="28.5" stroke="#E8A948" strokeWidth="2" />
          {/* 반짝이 별 */}
          <path
            d="M36 9.5L36.9 11.6L39 12.5L36.9 13.4L36 15.5L35.1 13.4L33 12.5L35.1 11.6Z"
            fill="#E8A948"
          />
        </g>
      )}

      {/* 02 성격 DNA 분석 : 에니어그램 (귀여운 DNA 이중나선 + 골드 노드) */}
      {slug === 'enneagram' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M16 11C16 18 32 18 32 24C32 30 16 30 16 37"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
          />
          <path
            d="M32 11C32 18 16 18 16 24C16 30 32 30 32 37"
            fill="none"
            stroke="#5D87C7"
            strokeWidth="2.4"
          />
          <line x1="18.5" y1="14" x2="29.5" y2="14" stroke="#E8A948" strokeWidth="2" />
          <line x1="20.5" y1="24" x2="27.5" y2="24" stroke="#E8A948" strokeWidth="2" />
          <line x1="18.5" y1="34" x2="29.5" y2="34" stroke="#E8A948" strokeWidth="2" />
          <circle cx="16" cy="11.5" r="2.3" fill={color} />
          <circle cx="32" cy="11.5" r="2.3" fill="#E8A948" />
          <circle cx="24" cy="24" r="2.5" fill="#FFFFFF" stroke={color} strokeWidth="2" />
          <circle cx="16" cy="36.5" r="2.3" fill="#E8A948" />
          <circle cx="32" cy="36.5" r="2.3" fill={color} />
        </g>
      )}

      {/* 03 우리끼리 유형 언박싱: 톡 열리는 선물 상자 + 반짝이 */}
      {slug === 'enneagram-guide' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* 상자 본체 */}
          <rect
            x="13"
            y="22"
            width="22"
            height="15"
            rx="3.5"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          {/* 살짝 비스듬히 열린 뚜껑 */}
          <g transform="rotate(-11 14 21)">
            <rect
              x="11"
              y="16"
              width="25"
              height="6"
              rx="2.5"
              fill={`${color}26`}
              stroke={color}
              strokeWidth="2"
            />
          </g>
          {/* 리본 세로줄 */}
          <rect x="22" y="22" width="4" height="15" fill="#E8A948" />
          {/* 상자에서 튀어나오는 반짝이 & 하트 */}
          <path
            d="M25 8.5L26 11L28.5 12L26 13L25 15.5L24 13L21.5 12L24 11Z"
            fill="#E8A948"
          />
          <circle cx="33.5" cy="12" r="2" fill="#E07A5F" />
          <circle cx="17.5" cy="11.5" r="1.5" fill={color} />
        </g>
      )}

      {/* 04 텐션 업! 4종 미니게임: 귀여운 보드게임 주사위 + 스파클 */}
      {slug === 'talk' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* 살짝 기울어진 귀여운 게임패드 */}
          <path
            d="M14.5 18.5H33.5C36.8 18.5 39 21.1 39 24.4L37.8 31.2C37.4 33.4 35.4 34.8 33.2 34.3L29.8 31.5H18.2L14.8 34.3C12.6 34.8 10.6 33.4 10.2 31.2L9 24.4C9 21.1 11.2 18.5 14.5 18.5Z"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          {/* 십자키 */}
          <line x1="16.5" y1="22.5" x2="16.5" y2="27.5" stroke={color} strokeWidth="2.1" />
          <line x1="14" y1="25" x2="19" y2="25" stroke={color} strokeWidth="2.1" />
          {/* 컬러 액션 버튼 */}
          <circle cx="31.5" cy="23.2" r="1.8" fill="#E8A948" />
          <circle cx="34.2" cy="26" r="1.8" fill="#E05A6D" />
          <circle cx="28.8" cy="26" r="1.8" fill="#2F7D6D" />
          {/* 상단 반짝이 */}
          <path
            d="M24 9.5L25 12L27.5 13L25 14L24 16.5L23 14L20.5 13L23 12Z"
            fill="#E8A948"
          />
        </g>
      )}

      {/* 05 2027 갓생 버킷 보드: 귀여운 접이식 보물 지도 + 깃발 */}
      {slug === 'portfolio' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M11 16L19.5 13L28.5 16L37 13V33L28.5 36L19.5 33L11 36V16Z"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          <line x1="19.5" y1="13" x2="19.5" y2="33" stroke={`${color}55`} strokeWidth="1.6" />
          <line x1="28.5" y1="16" x2="28.5" y2="36" stroke={`${color}55`} strokeWidth="1.6" />
          {/* 점선 경로 */}
          <path
            d="M14.5 28.5C18 25 22 27 25 23.5"
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            strokeDasharray="2.5 3"
          />
          {/* 목표 깃발 */}
          <line x1="28.5" y1="24" x2="28.5" y2="14" stroke="#E06D44" strokeWidth="2" />
          <path d="M28.5 14L35 16.5L28.5 19Z" fill="#E8A948" stroke="#E06D44" strokeWidth="1.4" />
          <circle cx="14.5" cy="28.5" r="2" fill={color} />
        </g>
      )}

      {/* 06 2026 엔딩 크레딧 & 2027 예고편: 귀여운 슬레이트(클래퍼보드) + 불꽃 별 */}
      {slug === 'sharing' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect
            x="11"
            y="19"
            width="26"
            height="17"
            rx="3.5"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          {/* 위쪽 슬레이트 바 */}
          <g transform="rotate(-10 12 19)">
            <rect
              x="11"
              y="13"
              width="26"
              height="6"
              rx="2"
              fill={`${color}26`}
              stroke={color}
              strokeWidth="2"
            />
            <line x1="17" y1="13.5" x2="19.5" y2="18.5" stroke={color} strokeWidth="2" />
            <line x1="24" y1="13.5" x2="26.5" y2="18.5" stroke={color} strokeWidth="2" />
            <line x1="31" y1="13.5" x2="33.5" y2="18.5" stroke={color} strokeWidth="2" />
          </g>
          {/* 중앙 하트/재생 심볼 */}
          <polygon points="22,24 29,27.5 22,31" fill="#E8A948" stroke={color} strokeWidth="1.5" />
          {/* 반짝이 불꽃 */}
          <path
            d="M37 8.5L37.8 10.4L39.7 11.2L37.8 12L37 13.9L36.2 12L34.3 11.2L36.2 10.4Z"
            fill="#E8A948"
          />
        </g>
      )}

      {/* 04-3 3초 지목! 찐 주인공 찾기: 스포트라이트 과녁 + 별 */}
      {slug === 'likely' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="24" r="13" fill="#FFFFFF" stroke={color} strokeWidth="2" />
          <circle cx="24" cy="24" r="8" fill={`${color}1E`} stroke={color} strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3.2" fill="#E8A948" stroke={color} strokeWidth="1.6" />
          <line x1="24" y1="8.5" x2="24" y2="13" stroke={color} strokeWidth="2" />
          <line x1="24" y1="35" x2="24" y2="39.5" stroke={color} strokeWidth="2" />
          <line x1="8.5" y1="24" x2="13" y2="24" stroke={color} strokeWidth="2" />
          <line x1="35" y1="24" x2="39.5" y2="24" stroke={color} strokeWidth="2" />
        </g>
      )}

      {/* 04-4 성경 패러디! 오늘의 캐스팅: 귀여운 연극 마스크 + 별 */}
      {slug === 'bible' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* 뒤쪽 작은 가면 */}
          <path
            d="M22 14.5C22 13 23.5 12 29.5 12C35.5 12 37 13 37 14.5V22.5C37 27.5 33.5 31 29.5 31C26.8 31 24.5 29.5 23.2 27.2"
            fill={`${color}22`}
            stroke={color}
            strokeWidth="1.9"
          />
          {/* 앞쪽 웃는 가면 */}
          <path
            d="M11 18.5C11 17 12.5 16 19 16C25.5 16 27 17 27 18.5V26.5C27 32 23.5 36 19 36C14.5 36 11 32 11 26.5V18.5Z"
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="2"
          />
          {/* 웃는 눈 & 입 */}
          <path d="M14.5 23.2C15.1 22.1 16.5 22.1 17.1 23.2" fill="none" stroke={color} strokeWidth="1.7" />
          <path d="M20.9 23.2C21.5 22.1 22.9 22.1 23.5 23.2" fill="none" stroke={color} strokeWidth="1.7" />
          <path d="M15.5 28C16.8 30.2 21.2 30.2 22.5 28" fill="none" stroke="#E06D44" strokeWidth="1.9" />
          {/* 뒤쪽 가면 깜짝 눈 */}
          <circle cx="31.5" cy="19.5" r="1.2" fill={color} />
          <circle cx="31.5" cy="24.2" r="1.5" fill="none" stroke={color} strokeWidth="1.4" />
        </g>
      )}

      {/* 04-1 너라면 뭐 고를래?: 귀여운 A/B 밸런스 저울 */}
      {slug === 'balance' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* 기둥 & 받침 */}
          <line x1="24" y1="14" x2="24" y2="35" stroke={color} strokeWidth="2.2" />
          <line x1="17" y1="35" x2="31" y2="35" stroke={color} strokeWidth="2.4" />
          {/* 살짝 기울어진 저울대 */}
          <line x1="12" y1="20" x2="36" y2="16" stroke={color} strokeWidth="2.2" />
          <circle cx="24" cy="18" r="2.4" fill="#E8A948" stroke={color} strokeWidth="1.6" />
          {/* 왼쪽/오른쪽 접시 */}
          <circle cx="13.5" cy="26.5" r="4.5" fill="#FFFFFF" stroke={color} strokeWidth="1.9" />
          <circle cx="34.5" cy="22.5" r="4.5" fill={`${color}24`} stroke={color} strokeWidth="1.9" />
          <line x1="13.5" y1="20" x2="13.5" y2="22" stroke={color} strokeWidth="1.6" />
          <line x1="34.5" y1="16.5" x2="34.5" y2="18" stroke={color} strokeWidth="1.6" />
        </g>
      )}

      {/* 04-2 찐친 등극 질문 카드: 귀여운 부채꼴 질문 카드 + 하트 */}
      {slug === 'cards' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(-12 24 26)">
            <rect
              x="14"
              y="13"
              width="18"
              height="24"
              rx="4"
              fill={`${color}24`}
              stroke={color}
              strokeWidth="1.9"
            />
          </g>
          <g transform="rotate(6 24 26)">
            <rect
              x="16"
              y="12"
              width="19"
              height="25"
              rx="4"
              fill="#FFFFFF"
              stroke={color}
              strokeWidth="2"
            />
            <path
              d="M25.5 28C25.5 28 21 25 21 21.8C21 20.1 22.3 19 23.7 19C24.6 19 25.2 19.5 25.5 20.2C25.8 19.5 26.4 19 27.3 19C28.7 19 30 20.1 30 21.8C30 25 25.5 28 25.5 28Z"
              fill="#E8A948"
              stroke={color}
              strokeWidth="1.4"
            />
          </g>
        </g>
      )}
    </svg>
  );
};
