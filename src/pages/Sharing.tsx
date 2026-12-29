import React, { useEffect, useMemo, useRef, useState } from 'react';
import typesData from '../data/types.json';
import { calculateScores, validateAnswers } from '../lib/score';
import type { EnneagramTypeId, PersistedSession, TypeProfile } from '../lib/types';
import { SubPageHeader } from '../components/SubPageHeader';
import { TypeSymbolSvg } from '../components/TypeSymbolSvg';

const TYPE_PROFILES = typesData as TypeProfile[];
const TYPE_MAP = Object.fromEntries(
  TYPE_PROFILES.map((p) => [p.id, p])
) as Record<EnneagramTypeId, TypeProfile>;

const COMMON_SHARING_QUESTIONS = [
  '검사 결과에서 내 평소 모습과 가장 닮았다고 느낀 부분과, 의외였던 부분은 무엇인가요?',
  '올해 유독 지치거나 스트레스를 받았을 때 나타났던 나의 패턴은 어떤 모습이었나요?',
  '내년에 공동체와 일상 속에서 더 살려보고 싶은 나의 강점 한 가지는 무엇인가요?'
];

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

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const activeProfile = TYPE_MAP[selectedType];

  const toggleCheck = (typeId: EnneagramTypeId, idx: number) => {
    const key = `${typeId}_${idx}`;
    setCheckedByType((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <main className="page-container wide-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="나눔 페이지" />

      <section className="card sharing-hero-card">
        <div className="hero-badge">모임 나눔 가이드 · 나를 위한 성장 가이드</div>
        <h1 ref={headingRef} tabIndex={-1} className="result-main-title">
          유형별 성찰 질문과 실천 나눔
        </h1>
        <p className="section-sub">
          아래에서 1~9번 유형을 선택하면 각 유형의 실천 체크리스트와 자기성찰 질문을 확인할 수
          있습니다. 서로의 결과를 보며 편안하게 이야기를 나누어 보세요.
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

      <section className="card" role="tabpanel" aria-label={`${activeProfile.id}번 ${activeProfile.name} 나눔 내용`}>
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

      <section className="card">
        <h2>함께 나누기 좋은 공통 질문</h2>
        <p className="section-sub">
          유형과 관계없이 모임원 모두가 돌아가며 답해 볼 수 있는 연말 회고 질문입니다.
        </p>
        <ol className="reflection-list">
          {COMMON_SHARING_QUESTIONS.map((q, idx) => (
            <li key={idx}>{q}</li>
          ))}
        </ol>
      </section>
    </main>
  );
};
