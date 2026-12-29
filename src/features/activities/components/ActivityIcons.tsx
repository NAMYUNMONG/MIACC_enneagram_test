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

      {slug === 'balance' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="24" y1="12" x2="24" y2="35" />
          <line x1="12" y1="18" x2="36" y2="18" />
          <path d="M12 18 L9 27 A4 4 0 0 0 15 27 Z" fill={`${color}26`} />
          <path d="M36 18 L33 27 A4 4 0 0 0 39 27 Z" fill={`${color}26`} />
          <line x1="18" y1="35" x2="30" y2="35" />
        </g>
      )}

      {slug === 'enneagram' && (
        <g stroke={color} strokeWidth="1.9" fill="none" strokeLinejoin="round">
          <circle cx="24" cy="24" r="13" />
          <polygon points="24,11 35,30 13,30" />
          <circle cx="24" cy="24" r="2.5" fill={color} stroke="none" />
        </g>
      )}

      {slug === 'values' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="24,10 36,20 24,38 12,20" fill={`${color}22`} />
          <line x1="12" y1="20" x2="36" y2="20" />
          <polyline points="18,20 24,10 30,20" />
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

      {slug === 'happiness' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="11" y="24" width="6" height="12" rx="2" fill={`${color}28`} />
          <rect x="21" y="18" width="6" height="18" rx="2" fill={`${color}40`} />
          <rect x="31" y="12" width="6" height="24" rx="2" fill={color} />
        </g>
      )}

      {slug === 'cards' && (
        <g stroke={color} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="16" y="11" width="18" height="24" rx="4" fill={`${color}18`} />
          <rect x="13" y="14" width="18" height="24" rx="4" fill="#FFFFFF" />
          <path d="M22 22 C22 20 25 20 25 22 C25 24 22 24.5 22 26.5" />
          <circle cx="22" cy="30.5" r="1.1" fill={color} stroke="none" />
        </g>
      )}
    </svg>
  );
};
