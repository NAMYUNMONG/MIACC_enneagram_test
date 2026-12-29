import React from 'react';
import type { ActivitySlug } from '../catalog';

interface ActivityIconProps {
  slug: ActivitySlug;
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
      <rect x="2" y="2" width="44" height="44" rx="14" fill={`${color}16`} />

      {slug === 'talk' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M11 16.5C11 13.5 13.5 11.5 17 11.5H27C30.5 11.5 33 13.5 33 16.5V22.5C33 25.5 30.5 27.5 27 27.5H20L14 31.5V27.5C12.2 26.8 11 25 11 22.5V16.5Z"
            fill={`${color}22`}
          />
          <path
            d="M23 28V30C23 32.5 25 34.5 28 34.5H32.5L37 37.5V34.2C38.2 33.4 39 32 39 30V24.5C39 22.5 37.7 21 35.8 20.4"
            fill="#FFFFFF"
          />
          <circle cx="18.5" cy="19.5" r="1.2" fill={color} stroke="none" />
          <circle cx="22.5" cy="19.5" r="1.2" fill={color} stroke="none" />
          <circle cx="26.5" cy="19.5" r="1.2" fill={color} stroke="none" />
        </g>
      )}

      {slug === 'enneagram' && (
        <g stroke={color} strokeWidth="1.9" fill="none" strokeLinejoin="round">
          <circle cx="24" cy="24" r="13" />
          <polygon points="24,11 35,30 13,30" />
          <circle cx="24" cy="24" r="2.5" fill={color} stroke="none" />
        </g>
      )}

      {slug === 'manual' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="13" y="11" width="22" height="26" rx="4" fill={`${color}1A`} />
          <line x1="18" y1="18" x2="30" y2="18" />
          <line x1="18" y1="24" x2="30" y2="24" />
          <line x1="18" y1="30" x2="25" y2="30" />
        </g>
      )}

      {slug === 'portfolio' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="24,10 35,19 24,36 13,19" fill={`${color}20`} />
          <line x1="13" y1="19" x2="35" y2="19" />
          <polyline points="18.5,19 24,10 29.5,19" />
          <circle cx="24" cy="25.5" r="2" fill={color} stroke="none" />
        </g>
      )}

      {slug === 'sharing' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M24 35.5C24 35.5 13 28.8 13 20.4C13 16.6 15.8 14 19.2 14C21.4 14 23.1 15.2 24 16.9C24.9 15.2 26.6 14 28.8 14C32.2 14 35 16.6 35 20.4C35 28.8 24 35.5 24 35.5Z"
            fill={`${color}22`}
          />
          <path d="M24 10.5V12.5" />
          <path d="M34.5 12L33 13.5" />
          <path d="M13.5 12L15 13.5" />
        </g>
      )}
    </svg>
  );
};
