import React, { useEffect, useMemo, useRef, useState } from 'react';
import typesData from '../data/types.json';
import wingsData from '../data/wings.json';
import centersData from '../data/centers.json';
import directionsData from '../data/directions.json';
import type {
  AnswersMap,
  CenterProfile,
  DirectionPair,
  EnneagramTypeId,
  TypeProfile,
  WingProfile
} from '../lib/types';
import {
  DIRECTION_MAP,
  calculateScores,
  evaluateWing
} from '../lib/score';
import {
  generateResponseId,
  getPilotConfig,
  submitPilotResponse
} from '../lib/collection';
import { TypeSymbolSvg } from '../components/TypeSymbolSvg';
import { ResultRadarChart } from '../components/ResultRadarChart';
import { DirectionDiagramSvg } from '../components/DirectionDiagramSvg';
import { ResultImageExporter } from '../components/ResultImageExporter';

const TYPE_PROFILES_LIST = typesData as TypeProfile[];
const TYPE_PROFILES = Object.fromEntries(
  TYPE_PROFILES_LIST.map((p) => [p.id, p])
) as Record<EnneagramTypeId, TypeProfile>;
const WINGS = wingsData as Record<string, WingProfile>;
const CENTERS = centersData as CenterProfile[];
const DIRECTIONS = directionsData as Record<string, DirectionPair>;

const SECTION_LINKS = [
  { id: 'sec-01', label: '01 대표 유형' },
  { id: 'sec-02', label: '02 성격 분포' },
  { id: 'sec-03', label: '03 내면 동기' },
  { id: 'sec-04', label: '04 날개 성향' },
  { id: 'sec-05', label: '05 힘의 중심' },
  { id: 'sec-06', label: '06 강점·주의' },
  { id: 'sec-07', label: '07 인간관계' },
  { id: 'sec-08', label: '08 성장·스트레스' },
  { id: 'sec-09', label: '09 성장 가이드' }
];

const RELATIONSHIP_LABELS: Array<{
  key: keyof TypeProfile['relationships'];
  title: string;
}> = [
  { key: 'dailyCommunication', title: '평소 소통 방식' },
  { key: 'conflict', title: '갈등 상황에서의 모습' },
  { key: 'workAndCommunity', title: '업무와 공동체에서' },
  { key: 'closeRelationships', title: '가까운 관계에서' },
  { key: 'howOthersCanHelp', title: '주변 사람이 도울 수 있는 방법' }
];

interface ResultProps {
  answers: AnswersMap;
  order: string[];
  activeSeconds: number;
  onRestartNew: () => void;
  onClearRecord: () => void;
}

export const Result: React.FC<ResultProps> = ({
  answers,
  order,
  activeSeconds,
  onRestartNew,
  onClearRecord
}) => {
  const result = useMemo(() => calculateScores(answers), [answers]);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const fullReportRef = useRef<HTMLDivElement | null>(null);

  // 단독 최고점이면 자동 선택, 공동 최고점이면 사용자가 선택하기 전까지 null 유지 (번호순 강제 선택 금지)
  const [selectedType, setSelectedType] = useState<EnneagramTypeId | null>(
    result.isTie ? null : result.highestTypes[0]
  );

  // 02 분포 섹션 정렬 기준 ('number' = 1~9 순서, 'score' = 고득점순)
  const [distSort, setDistSort] = useState<'number' | 'score'>('number');
  // 02 분포 섹션에서 클릭해 열람하는 유형 설명
  const [inspectedDistType, setInspectedDistType] = useState<EnneagramTypeId | null>(null);
  // 04 날개 섹션에서 선택해 열람하는 날개 키
  const [selectedWingTab, setSelectedWingTab] = useState<EnneagramTypeId | null>(null);
  // 07 인간관계 아코디언 상태
  const [openRelKey, setOpenRelKey] = useState<string>('dailyCommunication');
  // 09 이번 주 실천 체크리스트
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  // 이미지 캡처 모드 (true일 때 07 아코디언 전체 펼침 등 인쇄 최적화)
  const [isCapturing, setIsCapturing] = useState<boolean>(false);

  // 선택적 파일럿 수집 (기본 배포에서는 비활성)
  const pilotConfig = useMemo(() => getPilotConfig(), []);
  const [pilotConsent, setPilotConsent] = useState(false);
  const [resonanceRating, setResonanceRating] = useState<1 | 2 | 3 | 4 | 5 | undefined>(undefined);
  const [retestCode, setRetestCode] = useState('');
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const responseIdRef = useRef<string>(generateResponseId());

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const scoresByType = useMemo(() => {
    const map = {} as Record<EnneagramTypeId, number>;
    result.typeScores.forEach((s) => {
      map[s.type] = s.raw;
    });
    return map;
  }, [result]);

  const displayedDistScores = useMemo(() => {
    if (distSort === 'score') {
      return result.typeScores.slice().sort((a, b) => b.raw - a.raw || a.type - b.type);
    }
    return result.typeScores;
  }, [result.typeScores, distSort]);

  const activeProfile = selectedType ? TYPE_PROFILES[selectedType] : null;
  const activeScoreSummary = selectedType
    ? result.typeScores.find((s) => s.type === selectedType) ?? null
    : null;

  const wingEval = useMemo(() => {
    if (!selectedType) return null;
    return evaluateWing(selectedType, scoresByType);
  }, [selectedType, scoresByType]);

  // 기본 유형 전환 시 날개 탭과 체크리스트 초기화
  useEffect(() => {
    if (wingEval) {
      setSelectedWingTab(wingEval.candidateWing ?? wingEval.neighbors[0]);
    } else {
      setSelectedWingTab(null);
    }
    setCheckedItems({});
  }, [selectedType, wingEval]);

  const handleRestartClick = () => {
    const ok = window.confirm(
      '새로 검사를 시작하면 현재 저장된 응답과 결과가 교체됩니다. 진행하시겠습니까?'
    );
    if (!ok) return;
    onRestartNew();
  };

  const handleClearClick = () => {
    const ok = window.confirm('이 기기에 저장된 검사 기록을 모두 삭제하고 시작 화면으로 이동할까요?');
    if (!ok) return;
    onClearRecord();
  };

  const handlePilotSubmit = async () => {
    if (!pilotConfig.enabled || !pilotConsent || submitState === 'sending') return;
    setSubmitState('sending');
    setSubmitError('');
    const res = await submitPilotResponse(
      {
        consent: pilotConsent,
        responseId: responseIdRef.current,
        answers,
        order,
        activeSeconds,
        typeScores: scoresByType,
        resonanceRating,
        retestCode
      },
      pilotConfig
    );

    if (res.ok) {
      setSubmitState('sent');
    } else {
      setSubmitState('error');
      setSubmitError(res.errorMessage || '전송에 실패했습니다.');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="page-container wide-container" id="main-content">
      {/* 상단 섹션 이동 메뉴 */}
      <nav className="result-toc" aria-label="결과 섹션 목차">
        <div className="toc-scroll">
          {SECTION_LINKS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="toc-btn"
              onClick={() => scrollToSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 01~09 전체 결과 래퍼 (이어진 1장 PNG 캡처 대상) */}
      <div
        ref={fullReportRef}
        className={`full-report-capture${isCapturing ? ' capturing' : ''}`}
      >
        {/* 01 나의 대표 성격유형 */}
        <section id="sec-01" className="card result-section">
          <div className="section-num">01 · 나의 대표 성격유형</div>

          {result.isTie ? (
            <div className="tie-hero-block">
              <h1 ref={headingRef} tabIndex={-1} className="result-main-title">
                공동 최고점 유형이 {result.highestTypes.length}개 나타났습니다
              </h1>
              <p className="section-lead">
                이번 응답에서 아래 유형들이 모두 <strong>{result.highestRaw} / 45점</strong>으로
                동일한 최고점을 기록했습니다. 임의로 하나를 정하지 않았으니, 평소 내면 동기와
                더 가깝게 느껴지는 유형을 선택해 상세 해설을 살펴보세요.
              </p>
              <div className="tie-selector-grid">
                {result.highestTypes.map((t) => {
                  const p = TYPE_PROFILES[t];
                  const isPicked = selectedType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`tie-choice-card${isPicked ? ' active' : ''}`}
                      style={{
                        borderColor: isPicked ? p.color : undefined,
                        boxShadow: isPicked ? `0 0 0 2px ${p.color}33` : undefined
                      }}
                      onClick={() => setSelectedType(t)}
                    >
                      <TypeSymbolSvg type={t} color={p.color} size={56} />
                      <div className="tie-choice-info">
                        <span className="tie-choice-num" style={{ color: p.color }}>
                          {t}번 · {p.subtitle}
                        </span>
                        <strong>{p.name}</strong>
                        <span className="tie-choice-score">
                          {result.highestRaw} / 45점 (평균 {(result.highestRaw / 9).toFixed(2)})
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            activeProfile &&
            activeScoreSummary && (
              <div className="single-hero-block">
                <div className="hero-type-top">
                  <TypeSymbolSvg
                    type={activeProfile.id}
                    color={activeProfile.color}
                    size={84}
                  />
                  <div>
                    <p className="hero-type-kicker" style={{ color: activeProfile.color }}>
                      이번 응답에서 가장 두드러진 성향 · {activeProfile.id}번 유형
                    </p>
                    <h1 ref={headingRef} tabIndex={-1} className="result-main-title">
                      {activeProfile.id}번 {activeProfile.name}
                      <span className="title-sub"> ({activeProfile.subtitle})</span>
                    </h1>
                    <p className="hero-score-line">
                      원점수 <strong>{activeScoreSummary.raw} / 45점</strong> · 평균{' '}
                      <strong>{activeScoreSummary.averageText} / 5.00</strong>
                    </p>
                  </div>
                </div>
              </div>
            )
          )}

          {result.isCloseScore && !result.isTie && (
            <div className="notice-banner notice-info">
              상위 유형 간 점수 차이가 크지 않습니다. 점수 순위를 단정적으로 해석하기보다, 아래
              분포표에서 점수가 가까운 다른 유형의 설명도 함께 읽어 보시는 것을 권합니다.
            </div>
          )}

          {activeProfile && activeScoreSummary && (
            <div className="hero-detail-body">
              <p
                className="type-tagline"
                style={{ borderLeftColor: activeProfile.color }}
              >
                “{activeProfile.tagline}”
              </p>

              <div className="keyword-row" aria-label="대표 키워드 5개">
                {activeProfile.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="keyword-chip"
                    style={{
                      backgroundColor: `${activeProfile.color}16`,
                      color: activeProfile.color
                    }}
                  >
                    #{kw}
                  </span>
                ))}
              </div>

              <div className="overview-paragraphs">
                {activeProfile.overview.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="hero-save-wrap" data-export-hide="true">
                <ResultImageExporter
                  typeId={activeProfile.id}
                  fullReportRef={fullReportRef}
                  onCaptureModeChange={setIsCapturing}
                />
              </div>
            </div>
          )}
        </section>

        {/* 02 나의 성격 분포 */}
        <section id="sec-02" className="card result-section">
          <div className="section-num">02 · 나의 성격 분포</div>
          <div className="section-head-with-toggle">
            <div>
              <h2>1번~9번 유형별 점수 분포</h2>
              <p className="section-sub">
                방사형 그래프는 1~9번 고정 순서로 표시되며, 아래 막대 목록은 1~9 순서와 고득점순을
                자유롭게 전환할 수 있습니다. 각 유형을 누르면 핵심 설명이 열립니다.
              </p>
            </div>
            <div
              className="sort-toggle-group"
              role="group"
              aria-label="성격 분포 정렬 방식"
              data-export-hide="true"
            >
              <button
                type="button"
                className={`sort-toggle-btn${distSort === 'number' ? ' active' : ''}`}
                aria-pressed={distSort === 'number'}
                onClick={() => setDistSort('number')}
              >
                1~9 순서
              </button>
              <button
                type="button"
                className={`sort-toggle-btn${distSort === 'score' ? ' active' : ''}`}
                aria-pressed={distSort === 'score'}
                onClick={() => setDistSort('score')}
              >
                고득점순
              </button>
            </div>
          </div>

          <div className="distribution-layout">
            <ResultRadarChart
              typeScores={result.typeScores}
              typeProfiles={TYPE_PROFILES}
              accentColor={activeProfile?.color ?? '#496FAE'}
            />

            <div className="dist-bars-list">
              {displayedDistScores.map((s) => {
                const p = TYPE_PROFILES[s.type];
                const pct = Math.round((s.raw / 45) * 100);
                const isOpen = inspectedDistType === s.type;
                return (
                  <div key={s.type} className="dist-item-wrap">
                    <button
                      type="button"
                      className={`dist-bar-btn${s.isHighest ? ' highest' : ''}`}
                      aria-expanded={isOpen}
                      onClick={() =>
                        setInspectedDistType((prev) => (prev === s.type ? null : s.type))
                      }
                    >
                      <div className="dist-bar-top">
                        <span className="dist-type-label">
                          <strong>
                            {s.type}번 {p.name}
                          </strong>
                          {s.isHighest && (
                            <span
                              className="highest-tag"
                              style={{ backgroundColor: p.color }}
                            >
                              최고점
                            </span>
                          )}
                        </span>
                        <span className="dist-score-text">
                          {s.raw} / 45점 <small>(평균 {s.averageText} / 5)</small>
                        </span>
                      </div>
                      <div className="bar-track" aria-hidden="true">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: s.isHighest ? p.color : '#9AA6B5'
                          }}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="dist-inline-desc">
                        <p>
                          <strong>{p.id}번 {p.name} ({p.subtitle})</strong> — {p.tagline}
                        </p>
                        <p className="muted-text">{p.overview[0]}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 공동 최고점 미선택 시 안내 */}
        {!activeProfile && (
          <section className="card notice-select-card">
            <h2>상세 해설을 확인할 유형을 먼저 선택해 주세요</h2>
            <p>
              위 <strong>01 나의 대표 성격유형</strong>에서 공동 최고점 유형 중 하나를 선택하시면
              03번~09번 상세 해설이 해당 유형 기준으로 표시됩니다. 언제든 다른 공동 최고점 유형으로
              전환해 비교하실 수 있습니다.
            </p>
          </section>
        )}

        {activeProfile && wingEval && (
          <>
            {/* 03 나의 내면적 동기 */}
            <section id="sec-03" className="card result-section">
              <div className="section-num">03 · 나의 내면적 동기</div>
              <h2>
                {activeProfile.id}번 {activeProfile.name}의 핵심 욕구와 두려움
              </h2>
              <p className="section-sub">
                아래 내용은 에니어그램 이론에서 설명하는 일반적인 내면 동기이며, 개인의 실제
                동기를 단정하지 않습니다. 평소 나의 마음과 맞닿는 부분이 있는지 살펴보세요.
              </p>

              <div className="two-col-grid">
                <div className="info-panel">
                  <span className="panel-label" style={{ color: activeProfile.color }}>
                    핵심 욕구
                  </span>
                  <p>{activeProfile.motivation.coreDesire}</p>
                </div>
                <div className="info-panel">
                  <span className="panel-label" style={{ color: activeProfile.color }}>
                    핵심 두려움
                  </span>
                  <p>{activeProfile.motivation.coreFear}</p>
                </div>
              </div>

              <div className="info-panel mt-16">
                <span className="panel-label">일상에서 반복되기 쉬운 행동 예시</span>
                <ul className="bullet-list">
                  {activeProfile.motivation.repeatedBehaviors.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {(result.motivationItemScores[activeProfile.id].desire <= 3 ||
                result.motivationItemScores[activeProfile.id].fear <= 3) && (
                <div className="notice-banner notice-info mt-16">
                  <strong>함께 돌아볼 성찰 질문:</strong> 욕구나 두려움 관련 문항 응답이 아주
                  높지 않더라도 전체 경향 점수는 그대로 유지됩니다. 아래 질문으로 내면의 동기를
                  천천히 살펴보세요.
                  <br />
                  “{activeProfile.motivation.reflectionPrompt}”
                </div>
              )}
            </section>

            {/* 04 나의 날개 성향 */}
            <section id="sec-04" className="card result-section">
              <div className="section-num">04 · 나의 날개 성향</div>
              <h2>인접한 두 유형과의 조합 비교</h2>
              <p className="section-sub">
                날개는 기본 유형({activeProfile.id}번) 바로 양옆의{' '}
                {wingEval.neighbors[0]}번과 {wingEval.neighbors[1]}번에만 해당합니다.
                {wingEval.isTied
                  ? ' 두 인접 유형의 점수가 같으므로 양쪽 날개 설명을 동등하게 살펴보세요.'
                  : ` 점수가 더 높은 ${activeProfile.id}w${wingEval.candidateWing}을 점수로 추정한 날개 후보로 표시했습니다.`}
              </p>

              <div className="wing-tab-grid" role="tablist" aria-label="날개 성향 비교">
                {wingEval.neighbors.map((wType) => {
                  const wKey = `${activeProfile.id}w${wType}`;
                  const wInfo = WINGS[wKey];
                  const isCandidate = wingEval.candidateWing === wType;
                  const isActive = selectedWingTab === wType;

                  return (
                    <button
                      key={wKey}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`wing-tab-card${isActive ? ' active' : ''}`}
                      style={{
                        borderColor: isActive ? activeProfile.color : undefined
                      }}
                      onClick={() => setSelectedWingTab(wType)}
                    >
                      <div className="wing-tab-top">
                        <strong>
                          {wKey} · {wInfo.alias}
                        </strong>
                        {isCandidate && (
                          <span
                            className="candidate-pill"
                            style={{ backgroundColor: activeProfile.color }}
                          >
                            점수로 추정한 날개 후보
                          </span>
                        )}
                        {wingEval.isTied && (
                          <span className="candidate-pill neutral">동점</span>
                        )}
                      </div>
                      <span className="wing-tab-score">
                        인접 {wType}번({TYPE_PROFILES[wType].name}) 원점수:{' '}
                        {wingEval.scores[wType]} / 45점
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedWingTab && (() => {
                const wKey = `${activeProfile.id}w${selectedWingTab}`;
                const wInfo = WINGS[wKey];
                return (
                  <div className="wing-detail-box" role="tabpanel">
                    <h3>
                      {wInfo.key} · {wInfo.alias}
                    </h3>
                    <div className="two-col-grid">
                      <div className="info-panel">
                        <span className="panel-label">기본 동기</span>
                        <p>{wInfo.coreDrive}</p>
                      </div>
                      <div className="info-panel">
                        <span className="panel-label">보조 특성 ({wInfo.wingType}번 날개)</span>
                        <p>{wInfo.secondaryTrait}</p>
                      </div>
                      <div className="info-panel">
                        <span className="panel-label">자주 생기는 갈등 사례</span>
                        <p>{wInfo.conflictExample}</p>
                      </div>
                      <div className="info-panel">
                        <span className="panel-label">균형을 위한 실천 제안</span>
                        <p>{wInfo.practiceTip}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* 05 나의 힘의 중심 */}
            <section id="sec-05" className="card result-section">
              <div className="section-num">05 · 나의 힘의 중심</div>
              <h2>장 · 가슴 · 머리 3가지 중심 비교</h2>
              <p className="section-sub">
                장(8+9+1), 가슴(2+3+4), 머리(5+6+7) 유형 점수의 합계(27~135점)입니다. 기본
                유형의 소속 중심과 합산 최고 중심이 다르게 나타날 수도 있으며, 두 경향을 함께
                참고해 보세요.
              </p>

              <div className="centers-grid">
                {CENTERS.map((centerInfo) => {
                  const cScore = result.centers.find((c) => c.id === centerInfo.id)!;
                  const pct = Math.round((cScore.raw / 135) * 100);
                  const isBaseCenter = activeProfile.center === centerInfo.id;

                  return (
                    <article
                      key={centerInfo.id}
                      className={`center-card${cScore.isHighest ? ' highest' : ''}`}
                    >
                      <div className="center-card-head">
                        <div>
                          <h3>
                            {centerInfo.name}{' '}
                            <small>({centerInfo.types.join('·')}번)</small>
                          </h3>
                          <p className="center-sub">{centerInfo.subtitle}</p>
                        </div>
                        <div className="center-badges">
                          {cScore.isHighest && <span className="mini-badge">합산 최고</span>}
                          {isBaseCenter && (
                            <span className="mini-badge outline">기본 유형 소속</span>
                          )}
                        </div>
                      </div>

                      <div className="center-score-row">
                        <span>{cScore.raw} / 135점</span>
                      </div>
                      <div className="bar-track" aria-hidden="true">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: cScore.isHighest
                              ? activeProfile.color
                              : '#8E9BAA'
                          }}
                        />
                      </div>

                      <p className="center-desc">{centerInfo.summary}</p>
                      <p className="center-meta">
                        <strong>의사결정 예시:</strong> {centerInfo.decisionExample}
                      </p>
                      <p className="center-meta">
                        <strong>균형 잡는 방법:</strong> {centerInfo.balanceTip}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 06 나의 강점과 주의할 점 */}
            <section id="sec-06" className="card result-section">
              <div className="section-num">06 · 나의 강점과 주의할 점</div>
              <h2>같은 성향의 빛과 그림자</h2>
              <p className="section-sub">
                강점은 지나치게 과해질 때 어려움으로 바뀌기도 합니다. 하나의 성향을 양면으로 함께
                이해해 보세요.
              </p>

              <div className="pair-cards-grid">
                {activeProfile.strengthsAndCautions.map((pair, idx) => (
                  <article key={idx} className="pair-card">
                    <h3 style={{ color: activeProfile.color }}>{pair.trait}</h3>
                    <div className="pair-row">
                      <span className="pair-tag strength">강점으로 쓰일 때</span>
                      <p>{pair.strength}</p>
                    </div>
                    <div className="pair-row">
                      <span className="pair-tag caution">과해질 때 주의할 점</span>
                      <p>{pair.caution}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 07 나의 인간관계 */}
            <section id="sec-07" className="card result-section">
              <div className="section-num">07 · 나의 인간관계</div>
              <h2>소통과 관계에서의 특징</h2>
              <p className="section-sub">
                각 항목을 눌러 평소 관계 패턴과 주변 사람이 도울 수 있는 방법을 확인해 보세요.
              </p>

              <div className="accordion-list">
                {RELATIONSHIP_LABELS.map((item) => {
                  const isOpen = isCapturing || openRelKey === item.key;
                  return (
                    <div key={item.key} className="accordion-item">
                      <button
                        type="button"
                        className={`accordion-trigger${isOpen ? ' open' : ''}`}
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenRelKey((prev) => (prev === item.key ? '' : item.key))
                        }
                      >
                        <span>{item.title}</span>
                        <span
                          className="accordion-icon"
                          aria-hidden="true"
                          data-export-hide="true"
                        >
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="accordion-body">
                          <p>{activeProfile.relationships[item.key]}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 08 성장과 스트레스 방향 */}
            <section id="sec-08" className="card result-section">
              <div className="section-num">08 · 성장과 스트레스 방향</div>
              <h2>균형을 잃을 때와 되찾을 때의 흐름</h2>
              <p className="section-sub">
                전통적인 에니어그램 해석에 따른 참고 정보입니다. 연결된 유형의 점수로 현재의 성장
                수준이나 스트레스 상태를 판정하지는 않습니다.
              </p>

              {(() => {
                const mapping = DIRECTION_MAP[activeProfile.id];
                const dirPair = DIRECTIONS[String(activeProfile.id)];
                const growthProfile = TYPE_PROFILES[mapping.growthTo];
                const stressProfile = TYPE_PROFILES[mapping.stressTo];

                return (
                  <>
                    <div className="diagram-wrap">
                      <DirectionDiagramSvg
                        baseType={activeProfile.id}
                        baseName={activeProfile.name}
                        baseColor={activeProfile.color}
                        growthTo={growthProfile.id}
                        growthName={growthProfile.name}
                        growthColor={growthProfile.color}
                        stressTo={stressProfile.id}
                        stressName={stressProfile.name}
                        stressColor={stressProfile.color}
                      />
                    </div>

                    <div className="two-col-grid">
                      <article className="direction-card growth">
                        <span className="panel-label" style={{ color: growthProfile.color }}>
                          성장 방향 → {growthProfile.id}번 {growthProfile.name} ({dirPair.growth.theme})
                        </span>
                        <p>{dirPair.growth.summary}</p>
                        <ul className="bullet-list">
                          {dirPair.growth.behaviors.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                        <div className="practice-callout">
                          <strong>실천 제안:</strong> {dirPair.growth.practice}
                        </div>
                      </article>

                      <article className="direction-card stress">
                        <span className="panel-label" style={{ color: stressProfile.color }}>
                          스트레스 방향 → {stressProfile.id}번 {stressProfile.name} ({dirPair.stress.theme})
                        </span>
                        <p>{dirPair.stress.summary}</p>
                        <ul className="bullet-list">
                          {dirPair.stress.behaviors.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                        <div className="practice-callout">
                          <strong>균형 회복 방법:</strong> {dirPair.stress.practice}
                        </div>
                      </article>
                    </div>
                  </>
                );
              })()}
            </section>

            {/* 09 나를 위한 성장 가이드 */}
            <section id="sec-09" className="card result-section">
              <div className="section-num">09 · 나를 위한 성장 가이드</div>
              <h2>이번 주 실천과 자기성찰</h2>

              <div className="two-col-grid">
                <div className="info-panel">
                  <span className="panel-label">이번 주 실천 체크리스트</span>
                  <ul className="checklist">
                    {activeProfile.growthGuide.weeklyChecklist.map((item, idx) => (
                      <li key={idx}>
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={Boolean(checkedItems[idx])}
                            onChange={() =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [idx]: !prev[idx]
                              }))
                            }
                          />
                          <span className={checkedItems[idx] ? 'checked-text' : ''}>
                            {item}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="info-panel">
                  <span className="panel-label">나를 돌아보는 자기성찰 질문</span>
                  <ol className="reflection-list">
                    {activeProfile.growthGuide.reflectionQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="bottom-actions-stack" data-export-hide="true">
                <ResultImageExporter
                  typeId={activeProfile.id}
                  fullReportRef={fullReportRef}
                  onCaptureModeChange={setIsCapturing}
                />
                <div className="bottom-secondary-row">
                  <button type="button" className="btn btn-secondary" onClick={handleRestartClick}>
                    다시 검사하기
                  </button>
                  <button type="button" className="btn btn-danger-ghost" onClick={handleClearClick}>
                    이 기기의 기록 삭제
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      {/* 선택적 파일럿 데이터 수집 (기본 배포에서는 비활성) */}
      {pilotConfig.enabled && (
        <section className="card pilot-collect-card" aria-label="파일럿 연구 응답 제출">
          <h2>파일럿 검사 개선을 위한 익명 응답 참여 (선택)</h2>
          <p className="section-sub">
            동의하지 않으셔도 모든 결과를 제한 없이 이용하실 수 있습니다.
          </p>
          <dl className="pilot-meta-list">
            <dt>운영자</dt>
            <dd>{pilotConfig.operatorName}</dd>
            <dt>수집 목적</dt>
            <dd>{pilotConfig.purpose}</dd>
            <dt>수집 항목</dt>
            <dd>난수 응답 ID, 검사 버전, Q001~Q081 응답, 출제 순서, 활동 시간, 유형별 점수 (이름·연락처 미수집)</dd>
            <dt>보관 기간</dt>
            <dd>{pilotConfig.retentionPeriod}</dd>
            <dt>삭제 문의</dt>
            <dd>{pilotConfig.contactEmail}</dd>
          </dl>

          <label className="check-label">
            <input
              type="checkbox"
              checked={pilotConsent}
              onChange={(e) => setPilotConsent(e.target.checked)}
            />
            <span>위 안내를 확인했으며, 익명 응답 제출에 자발적으로 동의합니다. (선택)</span>
          </label>

          {pilotConsent && (
            <div className="pilot-optional-fields">
              <label>
                결과 공감도 (선택, 1~5)
                <select
                  value={resonanceRating ?? ''}
                  onChange={(e) =>
                    setResonanceRating(
                      e.target.value ? (Number(e.target.value) as 1 | 2 | 3 | 4 | 5) : undefined
                    )
                  }
                >
                  <option value="">선택 안 함</option>
                  <option value="5">5 - 매우 공감됨</option>
                  <option value="4">4 - 대체로 공감됨</option>
                  <option value="3">3 - 보통</option>
                  <option value="2">2 - 별로 공감되지 않음</option>
                  <option value="1">1 - 전혀 공감되지 않음</option>
                </select>
              </label>
              <label>
                임의 재검사 연결 코드 (선택)
                <input
                  type="text"
                  maxLength={32}
                  value={retestCode}
                  placeholder="예: 본인만 아는 짧은 별명"
                  onChange={(e) => setRetestCode(e.target.value)}
                />
              </label>
            </div>
          )}

          <div className="pilot-submit-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!pilotConsent || submitState === 'sending' || submitState === 'sent'}
              onClick={handlePilotSubmit}
            >
              {submitState === 'sending'
                ? '전송 중...'
                : submitState === 'sent'
                ? '익명 응답이 전송되었습니다'
                : submitState === 'error'
                ? '전송 재시도'
                : '익명 응답 제출하기'}
            </button>
            {submitState === 'error' && (
              <p className="inline-error" role="alert">
                {submitError} (결과 열람에는 영향이 없습니다.)
              </p>
            )}
          </div>
        </section>
      )}

      {/* 파일럿 안내 및 참고 문헌 */}
      <footer className="card result-footer-card">
        <p className="pilot-disclaimer">
          이 검사는 자기이해를 위한 1차 파일럿입니다. 점수는 이번에 응답한 경향을 보여 줍니다.
          날개와 성장·스트레스 방향은 전통적인 에니어그램 해석에 따른 참고 정보입니다.
        </p>
        <div className="references-block">
          <h3>참고 문헌 및 출처</h3>
          <ul>
            <li>
              체계적 문헌고찰:{' '}
              <a
                href="https://doi.org/10.1002/jclp.23097"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hook 등 (2021), Journal of Clinical Psychology
              </a>
            </li>
            <li>
              전통 이론 참고:{' '}
              <a
                href="https://www.enneagraminstitute.com/how-the-enneagram-system-works/"
                target="_blank"
                rel="noopener noreferrer"
              >
                The Enneagram Institute
              </a>
            </li>
            <li>
              오픈소스 척도 개발 배경:{' '}
              <a
                href="https://openpsychometrics.org/tests/OEPS/development/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Enneagram of Personality Scales (OEPS)
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </main>
  );
};
