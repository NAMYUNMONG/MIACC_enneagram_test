import React from 'react';
import { YearEndHeroSvg } from '../components/YearEndHeroSvg';
import { ENNEAGRAM_ENABLED } from '../lib/featureFlags';
import { QUESTIONS } from '../lib/score';
import type { RouteView } from '../lib/router';
import type { PersistedSession } from '../lib/types';
import { ACTIVITY_CATALOG, type ActivitySlug } from '../features/activities/catalog';
import { ActivityIcon } from '../features/activities/components/ActivityIcons';
import { getActivityBadge, type V3ActivitySlug } from '../features/activities/storage';

interface MainProps {
  session: PersistedSession | null;
  onNavigate: (view: RouteView) => void;
  onGoResultDirect: () => void;
}

function slugToView(slug: ActivitySlug): RouteView {
  if (slug === 'enneagram') return 'home';
  return slug;
}

export const Main: React.FC<MainProps> = ({
  session,
  onNavigate,
  onGoResultDirect
}) => {
  const answeredCount = session ? Object.keys(session.answers).length : 0;
  const isEnneagramCompleted = answeredCount === QUESTIONS.length;

  return (
    <main className="page-container wide-container yearend-main" id="main-content">
      {/* 상단 송년행사 에디토리얼 히어로 */}
      <section className="yearend-hero-card">
        <div className="yearend-top-ribbon">
          <span className="church-kicker">미아중앙감리교회 청년부</span>
        </div>

        <div className="yearend-emblem-wrap">
          <YearEndHeroSvg />
        </div>

        <h1 className="yearend-title">2026 청년부 연말 플레이그라운드</h1>

        {ENNEAGRAM_ENABLED && isEnneagramCompleted && (
          <div className="portal-quick-result">
            <button type="button" className="btn btn-secondary" onClick={onGoResultDirect}>
              완료한 에니어그램 검사 결과 바로 보기
            </button>
          </div>
        )}
      </section>

      {/* 함께하는 프로그램 */}
      <section className="programs-hub-section" aria-labelledby="programs-hub-heading">
        <div className="programs-hub-head">
          <div className="yearend-divider" aria-hidden="true">
            <span>PROGRAMS</span>
          </div>
          <h2 id="programs-hub-heading">함께하는 프로그램</h2>
        </div>

        <div className="six-programs-grid">
          {ACTIVITY_CATALOG.map((item) => {
            const isEnneagram = item.id === 'enneagram';
            const disabled = isEnneagram && !ENNEAGRAM_ENABLED;

            let badgeLabel: string | null = null;
            let badgeType: 'none' | 'in-progress' | 'completed' | 'locked' = 'none';

            if (disabled) {
              badgeLabel = '준비 중';
              badgeType = 'locked';
            } else if (isEnneagram) {
              if (isEnneagramCompleted) {
                badgeLabel = '완료';
                badgeType = 'completed';
              } else if (answeredCount > 0) {
                badgeLabel = '이어하기';
                badgeType = 'in-progress';
              }
            } else if (item.id === 'talk') {
              const badges = [
                getActivityBadge('talk'),
                getActivityBadge('likely'),
                getActivityBadge('bible')
              ];
              if (badges.includes('completed')) {
                badgeLabel = '완료';
                badgeType = 'completed';
              } else if (badges.includes('in-progress')) {
                badgeLabel = '이어하기';
                badgeType = 'in-progress';
              }
            } else if (item.id === 'manual' || item.id === 'portfolio') {
              const st = getActivityBadge(item.id as V3ActivitySlug);
              if (st === 'completed') {
                badgeLabel = '완료';
                badgeType = 'completed';
              } else if (st === 'in-progress') {
                badgeLabel = '이어하기';
                badgeType = 'in-progress';
              }
            }

            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  className={`hub-program-card${disabled ? ' is-disabled' : ''}`}
                  disabled={disabled}
                  aria-disabled={disabled}
                  style={{ '--card-accent': item.accent } as React.CSSProperties}
                  onClick={() => {
                    if (disabled) return;
                    onNavigate(slugToView(item.id));
                  }}
                >
                  <div className="hub-card-top">
                    <ActivityIcon
                      slug={item.id}
                      color={disabled ? '#8B949E' : item.accent}
                      size={46}
                    />
                    <div className="hub-card-badges">
                      <span className="hub-order-num">{item.order}</span>
                      {badgeLabel && (
                        <span className={`hub-status-pill ${badgeType}`}>{badgeLabel}</span>
                      )}
                    </div>
                  </div>

                  <h3 className="hub-card-title">{item.title}</h3>
                  <p className="hub-card-desc">
                    {disabled
                      ? '현재 에니어그램 검사는 일시적으로 비활성화되어 있습니다.'
                      : item.tagline}
                  </p>

                  <div className="hub-card-meta">
                    <span>{item.duration}</span>
                    <span>·</span>
                    <span>{item.modeLabel}</span>
                  </div>
                </button>

                {isEnneagram && (
                  <button
                    type="button"
                    className={`hub-program-card${!ENNEAGRAM_ENABLED ? ' is-disabled' : ''}`}
                    disabled={!ENNEAGRAM_ENABLED}
                    aria-disabled={!ENNEAGRAM_ENABLED}
                    style={{ '--card-accent': '#496FAE' } as React.CSSProperties}
                    onClick={() => {
                      if (!ENNEAGRAM_ENABLED) return;
                      onNavigate('enneagram-guide');
                    }}
                  >
                    <div className="hub-card-top">
                      <ActivityIcon
                        slug="enneagram-guide"
                        color={!ENNEAGRAM_ENABLED ? '#8B949E' : '#496FAE'}
                        size={46}
                      />
                      <div className="hub-card-badges">
                        <span className="hub-order-num">03</span>
                        {!ENNEAGRAM_ENABLED && (
                          <span className="hub-status-pill locked">준비 중</span>
                        )}
                      </div>
                    </div>

                    <h3 className="hub-card-title">우리끼리 유형 언박싱</h3>
                    <p className="hub-card-desc">
                      {!ENNEAGRAM_ENABLED
                        ? '현재 에니어그램 나눔 파트는 일시적으로 비활성화되어 있습니다.'
                        : '1~9번 유형별 실천 체크리스트, 자기성찰 질문과 서로의 사용설명서를 함께 나눠요.'}
                    </p>

                    <div className="hub-card-meta">
                      <span>15분</span>
                      <span>·</span>
                      <span>1~9유형 나눔 · 가이드</span>
                    </div>
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      <footer className="yearend-footer">
        <p className="yearend-footer-brand">미아중앙감리교회 청년부 · 2026 Year-End Gathering</p>
        <p className="yearend-footer-note">
          본 페이지는 송년행사 진행을 위한 웹 프로그램이며 별도 개인정보나 응답을 서버로 수집하지
          않습니다.
        </p>
      </footer>
    </main>
  );
};
