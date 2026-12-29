import React from 'react';

const TYPE_COLORS: Record<number, string> = {
  1: '#496FAE',
  2: '#D9829B',
  3: '#E59B45',
  4: '#9874BD',
  5: '#42647D',
  6: '#C9A243',
  7: '#F17F5B',
  8: '#BB5050',
  9: '#529D89'
};

function getNodePos(typeNum: number, cx: number, cy: number, r: number) {
  // 9번을 12시(-90도)에 두고 시계 방향으로 40도씩 배치
  const indexFromTop = typeNum === 9 ? 0 : typeNum;
  const angleDeg = -90 + indexFromTop * 40;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

export const EnneagramHeroSvg: React.FC = () => {
  const cx = 130;
  const cy = 130;
  const r = 96;

  const pos = (n: number) => getNodePos(n, cx, cy, r);
  const triPoints = [9, 3, 6].map((n) => `${pos(n).x.toFixed(1)},${pos(n).y.toFixed(1)}`).join(' ');
  const hexPoints = [1, 4, 2, 8, 5, 7]
    .map((n) => `${pos(n).x.toFixed(1)},${pos(n).y.toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox="0 0 260 260"
      width="200"
      height="200"
      role="img"
      aria-label="9개 성격유형이 원형으로 연결된 에니어그램 도형"
      className="hero-svg"
    >
      <defs>
        <radialGradient id="enneaBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F3EE" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r + 14} fill="url(#enneaBg)" stroke="#E3E7E0" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD2DC" strokeWidth="1.75" />

      {/* 내부 정삼각형 (9-3-6) */}
      <polygon
        points={triPoints}
        fill="none"
        stroke="#8B97A8"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.7"
      />

      {/* 내부 헥사드 (1-4-2-8-5-7-1) */}
      <polygon
        points={hexPoints}
        fill="none"
        stroke="#A4AFBE"
        strokeWidth="1.35"
        strokeLinejoin="round"
        opacity="0.75"
      />

      {/* 9개 유형 노드 */}
      {[9, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const { x, y } = pos(n);
        return (
          <g key={n}>
            <circle cx={x} cy={y} r="14" fill="#FFFFFF" stroke={TYPE_COLORS[n]} strokeWidth="2.5" />
            <text
              x={x}
              y={y + 4.5}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={TYPE_COLORS[n]}
              fontFamily="Pretendard Variable, Pretendard, sans-serif"
            >
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
