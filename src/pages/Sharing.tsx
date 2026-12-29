import React, { useEffect, useMemo, useRef, useState } from 'react';
import typesData from '../data/types.json';
import { ENNEAGRAM_ENABLED } from '../lib/featureFlags';
import { calculateScores, validateAnswers } from '../lib/score';
import type { EnneagramTypeId, PersistedSession, TypeProfile } from '../lib/types';
import { SubPageHeader } from '../components/SubPageHeader';
import { TypeSymbolSvg } from '../components/TypeSymbolSvg';

const TYPE_PROFILES = typesData as TypeProfile[];
const TYPE_MAP = Object.fromEntries(
  TYPE_PROFILES.map((p) => [p.id, p])
) as Record<EnneagramTypeId, TypeProfile>;

interface SharingGroup {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  accent: string;
  questions: string[];
}

const SONGGU_YEONGSHIN_GROUPS: SharingGroup[] = [
  {
    id: 'songgu',
    badge: '送舊 · 2026년을 보내며',
    title: '감사와 쉼표로 돌아보는 올해',
    subtitle: '묵은해를 따뜻하게 정리하며 마음의 짐을 내려놓는 질문입니다.',
    accent: '#496FAE',
    questions: [
      '내 2026년을 한 단어(또는 노래 제목)로 요약한다면 무엇이고, 그 이유는 무엇인가요?',
      '돌아보니 ‘이때 참 지켜주셨다’ 싶었던 감사한 순간이나 나를 버티게 해준 것은 무엇이었나요?',
      '올해까지만 하고 2026년에 두고 가고 싶은 걱정·미련·습관 한 가지가 있다면 무엇인가요?'
    ]
  },
  {
    id: 'yeongsin',
    badge: '迎新 · 2027년을 맞으며',
    title: '소망과 설렘으로 여는 새해',
    subtitle: '거창한 계획보다 마음을 설레게 하는 새해의 방향을 나눠 보세요.',
    accent: '#529D89',
    questions: [
      '2027년에 꼭 해보고 싶은 나만의 ‘소소한 버킷리스트’ 1~2가지는 무엇인가요?',
      '2027년을 채우고 싶은 ‘한 단어(키워드)’는 무엇인가요?',
      '내년 이맘때의 나에게 미리 건네고 싶은 응원 한 문장은 무엇인가요?'
    ]
  },
  {
    id: 'youth2027',
    badge: '공동체 · 2027년 청년부',
    title: '함께 꿈꾸는 2027년 청년부 활동과 기도',
    subtitle: '새해 우리 청년부가 함께 만들어 가고 싶은 모습과 기도를 나눕니다.',
    accent: '#D9829B',
    questions: [
      '2027년에 우리 청년부가 꼭 함께 해봤으면 하는 주요 활동(수련회, 소모임, 봉사, 말씀·찬양 모임, 친교·야외활동 등)이 있다면 무엇인가요?',
      '내년 우리 청년부가 서로에게 어떤 분위기, 어떤 공동체가 되면 좋을까요?',
      '옆 사람에게 ‘올해 수고했어’ 한 마디를 전하고, 2027년 기도제목 1가지를 나누어 함께 기도해 보세요.'
    ]
  }
];

const ALL_SONGGU_QUESTIONS = SONGGU_YEONGSHIN_GROUPS.flatMap((g) =>
  g.questions.map((text) => ({ badge: g.badge, accent: g.accent, text }))
);

interface SharingProps {
  session: PersistedSession | null;
  onGoMain: () => void;
}

export const Sharing: React.FC<SharingProps> = ({ session, onGoMain }) => {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const detectedTypes = useMemo<EnneagramTypeId[]>(() => {
    if (!session || !validateAnswers(session.answers).valid) return [];
    try {
      return calculateScores(session.answers).highestTypes;
    } catch {
      return [];
    }
  }, [session]);

  const [selectedType, setSelectedType] = useState<EnneagramTypeId>(
    detectedTypes[0] ?? 1
  );
  const [checkedByType, setCheckedByType] = useState<Record<string, boolean>>({});
  const [pickedCardIdx, setPickedCardIdx] = useState<number | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const activeProfile = TYPE_MAP[selectedType];

  const toggleCheck = (typeId: EnneagramTypeId, idx: number) => {
    const key = `${typeId}_${idx}`;
    setCheckedByType((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDrawRandomQuestion = () => {
    const total = ALL_SONGGU_QUESTIONS.length;
    let next = Math.floor(Math.random() * total);
    if (total > 1 && next === pickedCardIdx) {
      next = (next + 1) % total;
    }
    setPickedCardIdx(next);
  };

  const pickedCard =
    pickedCardIdx !== null ? ALL_SONGGU_QUESTIONS[pickedCardIdx] : null;

  return (
    <main className="page-container wide-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="05 · 송구영신 나눔" />

      {/* 파트 1: 송구영신 나눔 질문 카드 */}
      <section className="card songgu-section-card">
        <div className="songgu-head-row">
          <div>
            <div className="hero-badge">PROGRAM 05 · 송구영신(送舊迎新) 나눔</div>
            <h1 ref={headingRef} tabIndex={-1} className="result-main-title">
              2026년을 보내고, 2027년을 맞이하며
            </h1>
            <p className="section-sub">
              한 해를 감사로 마무리하고, 새해의 소망과 2027년 청년부 활동을 함께 그려 보는
              나눔 질문입니다. 나누고 싶은 만큼만 이야기해 주세요. 답하기 어려운 질문은 지나가도
              괜찮아요.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-random-draw"
            onClick={handleDrawRandomQuestion}
          >
            질문 카드 랜덤 뽑기
          </button>
        </div>

        {pickedCard && (
          <div
            className="random-picked-card"
            style={{ borderLeftColor: pickedCard.accent }}
            role="status"
            aria-live="polite"
          >
            <span className="random-picked-badge" style={{ color: pickedCard.accent }}>
              뽑힌 질문 · {pickedCard.badge}
            </span>
            <p className="random-picked-text">“{pickedCard.text}”</p>
          </div>
        )}

        <div className="songgu-cards-grid">
          {SONGGU_YEONGSHIN_GROUPS.map((group) => (
            <article
              key={group.id}
              className="songgu-card"
              style={{ borderTop: `4px solid ${group.accent}` }}
            >
              <span
                className="songgu-card-badge"
                style={{ backgroundColor: `${group.accent}18`, color: group.accent }}
              >
                {group.badge}
              </span>
              <h2>{group.title}</h2>
              <p className="songgu-card-sub">{group.subtitle}</p>
              <ol className="songgu-question-list">
                {group.questions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      {/* 파트 2: 에니어그램 유형별 성찰 질문 & 성장 가이드 (비활성 시 숨김) */}
      {ENNEAGRAM_ENABLED && (
        <>
          <section className="card sharing-hero-card">
            <div className="hero-badge">에니어그램 나눔 · 유형별 성장 가이드</div>
            <h2>유형별 실천 체크리스트와 자기성찰 질문</h2>
            <p className="section-sub">
              아래에서 1~9번 유형을 선택하면 각 유형의 실천 체크리스트, 자기성찰 질문, 서로의
              사용설명서를 보며 이야기를 나눌 수 있습니다.
            </p>

            {detectedTypes.length > 0 && (
              <div className="notice-banner notice-info">
                이 기기에서 완료한 검사 최고점 유형:{' '}
                <strong>
                  {detectedTypes.map((t) => `${t}번 ${TYPE_MAP[t].name}`).join(', ')}
                </strong>
              </div>
            )}

            <div className="type-selector-pills" role="tablist" aria-label="1~9번 유형 선택">
              {TYPE_PROFILES.map((p) => {
                const isSelected = p.id === selectedType;
                const isMine = detectedTypes.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`type-pill-btn${isSelected ? ' active' : ''}`}
                    style={
                      isSelected
                        ? { backgroundColor: p.color, borderColor: p.color, color: '#FFFFFF' }
                        : undefined
                    }
                    onClick={() => setSelectedType(p.id)}
                  >
                    <span>
                      {p.id}번 {p.name}
                    </span>
                    {isMine && <small className="mine-dot">내 유형</small>}
                  </button>
                );
              })}
            </div>
          </section>

          <section
            className="card"
            role="tabpanel"
            aria-label={`${activeProfile.id}번 ${activeProfile.name} 나눔 내용`}
          >
            <div className="sharing-type-head">
              <TypeSymbolSvg type={activeProfile.id} color={activeProfile.color} size={68} />
              <div>
                <p className="hero-type-kicker" style={{ color: activeProfile.color }}>
                  {activeProfile.id}번 유형 · {activeProfile.subtitle}
                </p>
                <h2>
                  {activeProfile.id}번 {activeProfile.name}의 성장 가이드
                </h2>
                <p className="muted-text">“{activeProfile.tagline}”</p>
              </div>
            </div>

            <div className="two-col-grid mt-16">
              <div className="info-panel">
                <span className="panel-label" style={{ color: activeProfile.color }}>
                  이번 주 실천 체크리스트
                </span>
                <ul className="checklist">
                  {activeProfile.growthGuide.weeklyChecklist.map((item, idx) => {
                    const key = `${activeProfile.id}_${idx}`;
                    const checked = Boolean(checkedByType[key]);
                    return (
                      <li key={idx}>
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCheck(activeProfile.id, idx)}
                          />
                          <span className={checked ? 'checked-text' : ''}>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="info-panel">
                <span className="panel-label" style={{ color: activeProfile.color }}>
                  나를 돌아보는 자기성찰 질문
                </span>
                <ol className="reflection-list">
                  {activeProfile.growthGuide.reflectionQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="info-panel mt-16">
              <span className="panel-label">주변 사람이 도울 수 있는 방법 (서로의 사용설명서)</span>
              <p>{activeProfile.relationships.howOthersCanHelp}</p>
            </div>
          </section>
        </>
      )}

      {/* 마무리 축복 제안 및 목록 복귀 */}
      <section className="card sharing-blessing-card">
        <span className="hero-badge">마무리 축복 · 선택 나눔</span>
        <h2>오늘 옆 사람에게 전하고 싶은 축복 한마디</h2>
        <p className="section-sub">
          모임을 마치며 옆 사람에게 따뜻한 격려나 2027년을 위한 짧은 축복 한마디를 건네어
          보세요. 말로 전하거나 조용히 마음으로 기도하며 마무리해도 좋습니다.
        </p>
        <div className="funnel-nav-row mt-16">
          <button type="button" className="btn btn-primary" onClick={onGoMain}>
            프로그램 목록으로 돌아가기
          </button>
        </div>
      </section>
    </main>
  );
};
