import React from 'react';
import type { ActivitySlug } from '../catalog';
import { ActivityIcon } from './ActivityIcons';

interface ActivityIntroBannerProps {
  slug: ActivitySlug;
  order: string;
  title: string;
  accent: string;
  duration: string;
  description: string;
  storageAvailable: boolean;
  extraNotice?: string;
}

export const ActivityIntroBanner: React.FC<ActivityIntroBannerProps> = ({
  slug,
  order,
  title,
  accent,
  duration,
  description,
  storageAvailable,
  extraNotice
}) => {
  return (
    <section className="card act-intro-card" style={{ borderTop: `4px solid ${accent}` }}>
      <div className="act-intro-head">
        <ActivityIcon slug={slug} color={accent} size={48} />
        <div>
          <span className="act-order-pill" style={{ color: accent, backgroundColor: `${accent}16` }}>
            PROGRAM {order} · {duration}
          </span>
          <h1 className="act-title">{title}</h1>
        </div>
      </div>

      <p className="act-intro-desc">{description}</p>
      <p className="act-safe-rule">
        참여자 간 공유는 자유이며, 말하기 어려운 질문은 언제든 건너뛸 수 있습니다. 결과는 다른
        사람에게 자동으로 전달되지 않습니다.
      </p>

      {!storageAvailable && (
        <div className="notice-banner notice-warn" role="status">
          브라우저 저장 공간이 제한되어 있어 현재 탭이 열려 있는 동안만 진행 내용이 유지됩니다.
        </div>
      )}

      {extraNotice && (
        <div className="notice-banner notice-info" role="status">
          {extraNotice}
        </div>
      )}
    </section>
  );
};
