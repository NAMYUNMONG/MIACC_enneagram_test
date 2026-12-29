import React from 'react';
import type { EnneagramTypeId } from '../lib/types';

interface TypeSymbolSvgProps {
  type: EnneagramTypeId;
  color: string;
  size?: number;
  label?: string;
}

export const TypeSymbolSvg: React.FC<TypeSymbolSvgProps> = ({
  type,
  color,
  size = 76,
  label
}) => {
  const ariaLabel = label ?? `${type}번 유형 고유 상징 일러스트`;

  return (
    <svg
      viewBox="0 0 80 80"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
      className="type-symbol-svg"
    >
      <rect x="4" y="4" width="72" height="72" rx="22" fill={`${color}16`} stroke={`${color}40`} strokeWidth="1.5" />

      {type === 1 && (
        /* 1번 개혁가: 균형 잡힌 수직 추와 저울 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="40" y1="18" x2="40" y2="60" />
          <line x1="22" y1="30" x2="58" y2="30" />
          <path d="M22 30 L17 44 A6 6 0 0 0 27 44 Z" fill={`${color}26`} />
          <path d="M58 30 L53 44 A6 6 0 0 0 63 44 Z" fill={`${color}26`} />
          <line x1="30" y1="60" x2="50" y2="60" />
          <circle cx="40" cy="22" r="3" fill={color} />
        </g>
      )}

      {type === 2 && (
        /* 2번 조력가: 서로 맞닿아 꽃피는 따뜻한 마음 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M40 58 C24 47 18 37 18 29 C18 22 23.5 18 29.5 18 C34 18 37.8 20.8 40 24.5 C42.2 20.8 46 18 50.5 18 C56.5 18 62 22 62 29 C62 37 56 47 40 58 Z"
            fill={`${color}22`}
          />
          <circle cx="40" cy="36" r="6" fill={color} opacity="0.85" />
          <path d="M29 44 Q40 51 51 44" />
        </g>
      )}

      {type === 3 && (
        /* 3번 성취가: 상승하는 정상과 빛나는 별 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="18,58 35,28 46,44 53,34 64,58" fill={`${color}22`} />
          <polygon
            points="40,14 42.5,20.5 49,21.2 44,25.6 45.4,32 40,28.5 34.6,32 36,25.6 31,21.2 37.5,20.5"
            fill={color}
            stroke="none"
          />
        </g>
      )}

      {type === 4 && (
        /* 4번 예술가: 초승달과 고유한 다이아몬드 물방울 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M48 20 A18 18 0 1 0 56 52 A14 14 0 1 1 48 20 Z"
            fill={`${color}25`}
          />
          <polygon points="53,28 60,38 53,48 46,38" fill={color} stroke="none" opacity="0.88" />
          <circle cx="28" cy="25" r="2.2" fill={color} stroke="none" />
        </g>
      )}

      {type === 5 && (
        /* 5번 탐구가: 깊이 들여다보는 동심원 렌즈와 프리즘 */
        <g stroke={color} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="20" fill={`${color}18`} />
          <polygon points="40,23 55,49 25,49" fill={`${color}25`} />
          <circle cx="40" cy="41" r="6" fill={color} />
          <line x1="40" y1="15" x2="40" y2="20" />
          <line x1="40" y1="60" x2="40" y2="65" />
          <line x1="15" y1="40" x2="20" y2="40" />
          <line x1="60" y1="40" x2="65" y2="40" />
        </g>
      )}

      {type === 6 && (
        /* 6번 충성가: 단단한 방패와 신뢰의 등대 별 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M40 16 L59 23 V39 C59 51 50.5 59 40 63 C29.5 59 21 51 21 39 V23 Z"
            fill={`${color}22`}
          />
          <path d="M31 40 L37.5 46.5 L50 33" strokeWidth="3" />
        </g>
      )}

      {type === 7 && (
        /* 7번 열정가: 사방으로 뻗어 나가는 태양과 나침반 빛살 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="10" fill={`${color}30`} />
          <circle cx="40" cy="40" r="4.5" fill={color} stroke="none" />
          <line x1="40" y1="16" x2="40" y2="25" />
          <line x1="40" y1="55" x2="40" y2="64" />
          <line x1="16" y1="40" x2="25" y2="40" />
          <line x1="55" y1="40" x2="64" y2="40" />
          <line x1="23" y1="23" x2="29.5" y2="29.5" />
          <line x1="50.5" y1="50.5" x2="57" y2="57" />
          <line x1="57" y1="23" x2="50.5" y2="29.5" />
          <line x1="29.5" y1="50.5" x2="23" y2="57" />
        </g>
      )}

      {type === 8 && (
        /* 8번 도전자: 견고한 육각 요새와 중심 기둥 */
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="40,16 61,28 61,52 40,64 19,52 19,28" fill={`${color}20`} />
          <polygon points="40,26 52,33 52,47 40,54 28,47 28,33" fill={`${color}35`} />
          <circle cx="40" cy="40" r="4.5" fill={color} stroke="none" />
        </g>
      )}

      {type === 9 && (
        /* 9번 평화주의자: 고요히 어우러지는 동심 물결과 평화의 호 */
        <g stroke={color} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="33" cy="40" r="14" fill={`${color}1A`} />
          <circle cx="47" cy="40" r="14" fill={`${color}1A`} />
          <circle cx="40" cy="40" r="5" fill={color} stroke="none" />
          <path d="M22 57 Q40 65 58 57" />
        </g>
      )}
    </svg>
  );
};
