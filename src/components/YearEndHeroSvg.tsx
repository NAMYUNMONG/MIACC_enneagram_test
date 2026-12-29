import React from 'react';

export const YearEndHeroSvg: React.FC = () => {
  return (
    <svg
      viewBox="0 0 280 156"
      width="240"
      height="134"
      role="img"
      aria-label="2026년 송년행사를 상징하는 따뜻한 별빛과 십자가 엠블럼"
      className="yearend-hero-svg"
    >
      <defs>
        <radialGradient id="warmGlow" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#F5E4C8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#EBD2AA" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="archGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C89B5B" />
          <stop offset="100%" stopColor="#8E6634" />
        </linearGradient>
      </defs>

      {/* 은은한 따뜻한 후광 */}
      <circle cx="140" cy="76" r="68" fill="url(#warmGlow)" />

      {/* 바깥쪽 섬세한 아치 & 궤도 */}
      <circle
        cx="140"
        cy="76"
        r="54"
        fill="none"
        stroke="#C89B5B"
        strokeWidth="1"
        strokeDasharray="3 5"
        opacity="0.7"
      />
      <circle
        cx="140"
        cy="76"
        r="40"
        fill="none"
        stroke="#24354C"
        strokeWidth="1"
        opacity="0.22"
      />

      {/* 좌우 장식 별빛 */}
      <circle cx="64" cy="54" r="2.2" fill="#C89B5B" opacity="0.85" />
      <circle cx="216" cy="54" r="2.2" fill="#C89B5B" opacity="0.85" />
      <circle cx="50" cy="92" r="1.6" fill="#24354C" opacity="0.35" />
      <circle cx="230" cy="92" r="1.6" fill="#24354C" opacity="0.35" />
      <path d="M74 104 L76 109 L81 111 L76 113 L74 118 L72 113 L67 111 L72 109 Z" fill="#C89B5B" opacity="0.75" />
      <path d="M206 36 L207.5 40 L211.5 41.5 L207.5 43 L206 47 L204.5 43 L200.5 41.5 L204.5 40 Z" fill="#C89B5B" opacity="0.75" />

      {/* 중앙 별빛 + 절제된 십자가 모티프 */}
      <g stroke="url(#archGold)" strokeWidth="2.2" strokeLinecap="round">
        <line x1="140" y1="34" x2="140" y2="112" />
        <line x1="112" y1="64" x2="168" y2="64" />
      </g>
      <g stroke="#C89B5B" strokeWidth="1.2" strokeLinecap="round" opacity="0.65">
        <line x1="126" y1="50" x2="154" y2="78" />
        <line x1="154" y1="50" x2="126" y2="78" />
      </g>
      <circle cx="140" cy="64" r="4.5" fill="#24354C" />
      <circle cx="140" cy="64" r="2" fill="#FAF6EE" />

      {/* 하단 2026 → 2027 타임라인 아크 */}
      <line x1="68" y1="136" x2="116" y2="136" stroke="#C89B5B" strokeWidth="1" opacity="0.55" />
      <line x1="164" y1="136" x2="212" y2="136" stroke="#C89B5B" strokeWidth="1" opacity="0.55" />
      <text
        x="140"
        y="140"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2.2"
        fill="#24354C"
        fontFamily="Pretendard Variable, Pretendard, sans-serif"
      >
        2026 · 2027
      </text>
    </svg>
  );
};
