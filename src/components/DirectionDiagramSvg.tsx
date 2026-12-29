import React from 'react';
import type { EnneagramTypeId } from '../lib/types';

interface DirectionDiagramSvgProps {
  baseType: EnneagramTypeId;
  baseName: string;
  baseColor: string;
  growthTo: EnneagramTypeId;
  growthName: string;
  growthColor: string;
  stressTo: EnneagramTypeId;
  stressName: string;
  stressColor: string;
}

export const DirectionDiagramSvg: React.FC<DirectionDiagramSvgProps> = ({
  baseType,
  baseName,
  baseColor,
  growthTo,
  growthName,
  growthColor,
  stressTo,
  stressName,
  stressColor
}) => {
  return (
    <svg
      viewBox="0 0 560 150"
      width="100%"
      role="img"
      aria-label={`${baseType}번 ${baseName}에서 성장 방향 ${growthTo}번 ${growthName}, 스트레스 방향 ${stressTo}번 ${stressName}으로 연결되는 도식`}
      className="direction-diagram-svg"
    >
      <defs>
        <marker id="arrowStress" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={stressColor} />
        </marker>
        <marker id="arrowGrowth" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={growthColor} />
        </marker>
      </defs>

      {/* 스트레스 방향 연결선 (중앙 -> 왼쪽) */}
      <line
        x1="230"
        y1="74"
        x2="132"
        y2="74"
        stroke={stressColor}
        strokeWidth="2.5"
        strokeDasharray="6 4"
        markerEnd="url(#arrowStress)"
      />
      <text x="182" y="58" textAnchor="middle" fontSize="12" fontWeight="600" fill={stressColor} fontFamily="Pretendard Variable, Pretendard, sans-serif">
        스트레스 방향
      </text>

      {/* 성장 방향 연결선 (중앙 -> 오른쪽) */}
      <line
        x1="330"
        y1="74"
        x2="428"
        y2="74"
        stroke={growthColor}
        strokeWidth="2.5"
        markerEnd="url(#arrowGrowth)"
      />
      <text x="378" y="58" textAnchor="middle" fontSize="12" fontWeight="600" fill={growthColor} fontFamily="Pretendard Variable, Pretendard, sans-serif">
        성장 방향
      </text>

      {/* 왼쪽: 스트레스 노드 */}
      <g>
        <rect x="20" y="34" width="106" height="80" rx="16" fill="#FFFFFF" stroke={stressColor} strokeWidth="2" />
        <text x="73" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill={stressColor} fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {stressTo}번
        </text>
        <text x="73" y="92" textAnchor="middle" fontSize="13" fontWeight="600" fill="#212B36" fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {stressName}
        </text>
      </g>

      {/* 중앙: 기본 유형 노드 */}
      <g>
        <rect x="228" y="26" width="104" height="96" rx="18" fill={baseColor} />
        <text x="280" y="54" textAnchor="middle" fontSize="11" fontWeight="600" fill="#FFFFFF" opacity="0.9" fontFamily="Pretendard Variable, Pretendard, sans-serif">
          기본 유형
        </text>
        <text x="280" y="82" textAnchor="middle" fontSize="22" fontWeight="800" fill="#FFFFFF" fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {baseType}번
        </text>
        <text x="280" y="104" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {baseName}
        </text>
      </g>

      {/* 오른쪽: 성장 노드 */}
      <g>
        <rect x="434" y="34" width="106" height="80" rx="16" fill="#FFFFFF" stroke={growthColor} strokeWidth="2" />
        <text x="487" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill={growthColor} fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {growthTo}번
        </text>
        <text x="487" y="92" textAnchor="middle" fontSize="13" fontWeight="600" fill="#212B36" fontFamily="Pretendard Variable, Pretendard, sans-serif">
          {growthName}
        </text>
      </g>
    </svg>
  );
};
