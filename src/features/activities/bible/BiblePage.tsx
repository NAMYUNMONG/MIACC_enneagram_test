import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  BIBLE_IMAGINATION_NOTICE,
  BIBLE_OPTION_KEYS,
  BIBLE_SHARING_QUESTIONS,
  BIBLE_SITUATIONS,
  type BibleOptionKey,
  type BibleSituation
} from './data';
import {
  addBibleParticipants,
  createInitialBibleState,
  formatBiblePersonSummaryText,
  getBiblePersonSummaries,
  getBibleProgress,
  getBibleResultRows,
  getBibleSituationAssignmentRows,
  getKnownBibleParticipants,
  isValidBibleState,
  parseRoleNames,
  recordBibleAnswer,
  removeBibleParticipant,
  setBibleRoleAssignment,
  toggleBibleParticipantOnRole,
  type BibleState
} from './logic';

const ACCENT = '#496FAE';

interface BiblePageProps {
  onGoMain: () => void;
  onGoTalk: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
}

const BibleSceneStage: React.FC<{ situation: BibleSituation }> = ({ situation }) => {
  if (situation.sceneKind === 'chat') {
    return (
      <div className="bible-messenger-box" aria-label="가상 메신저 대화 연출">
        <div className="messenger-topbar">
          <span className="messenger-room-name">{situation.sceneHeader}</span>
          <span className="messenger-fictional-tag">{situation.sceneBadge}</span>
        </div>
        <div className="messenger-body">
          {situation.scenePreviewLines.map((line, idx) => (
            <div key={idx} className="messenger-row">
              <div className="messenger-avatar" aria-hidden="true">
                {(line.sender ?? '방').slice(0, 1)}
              </div>
              <div className="messenger-bubble-col">
                {line.sender && <span className="messenger-sender">{line.sender}</span>}
                <div className="messenger-bubble-line">
                  <span className="messenger-bubble">{line.text}</span>
                  {line.time && <span className="messenger-time">{line.time}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (situation.sceneKind === 'live') {
    return (
      <div className="bible-live-box" aria-label="가상 라이브 방송 연출">
        <div className="live-topbar">
          <span className="live-pill">LIVE</span>
          <span className="live-title">{situation.sceneHeader}</span>
          <span className="live-fictional-tag">{situation.sceneBadge}</span>
        </div>
        <div className="live-chat-feed">
          {situation.scenePreviewLines.map((line, idx) => (
            <p key={idx} className="live-chat-line">
              <strong>{line.sender}</strong> {line.text}
            </p>
          ))}
        </div>
      </div>
    );
  }

  if (situation.sceneKind === 'video') {
    return (
      <div className="bible-video-box" aria-label="가상 영상 카드 연출">
        <div className="video-screen-mock">
          <span className="video-play-icon" aria-hidden="true">
            ▶
          </span>
          <div>
            <strong>{situation.sceneHeader}</strong>
            <p>{situation.scenePreviewLines[0]?.text}</p>
          </div>
        </div>
        <span className="scene-fictional-caption">{situation.sceneBadge}</span>
      </div>
    );
  }

  return (
    <div
      className="bible-scene-card"
      style={{ borderLeftColor: situation.accent, backgroundColor: `${situation.accent}0E` }}
    >
      <div className="bible-scene-head">
        <strong style={{ color: situation.accent }}>{situation.sceneHeader}</strong>
        <span className="scene-fictional-caption">{situation.sceneBadge}</span>
      </div>
      <p className="bible-scene-body">{situation.scenePreviewLines[0]?.text}</p>
    </div>
  );
};

export const BiblePage: React.FC<BiblePageProps> = ({
  onGoMain,
  onGoTalk,
  onGoNext,
  nextProgramLabel
}) => {
  const initialLoad = useRef(loadActivityState<BibleState>('bible', isValidBibleState));
  const [state, setState] = useState<BibleState>(
    () => initialLoad.current.data ?? createInitialBibleState()
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const [participantInput, setParticipantInput] = useState('');
  const [focusedOption, setFocusedOption] = useState<BibleOptionKey | null>(null);
  const [resultViewMode, setResultViewMode] = useState<'person' | 'situation'>('person');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveActivityState('bible', state, true);
  }, [state]);

  const currentSit = BIBLE_SITUATIONS[state.currentIndex];
  const currentAns = state.answers[currentSit.id];
  const currentAssignments = useMemo(
    () => state.roleAssignments?.[currentSit.id] ?? {},
    [state.roleAssignments, currentSit.id]
  );

  const progress = useMemo(() => getBibleProgress(state), [state]);
  const resultRows = useMemo(() => getBibleResultRows(state), [state]);
  const knownParticipants = useMemo(() => getKnownBibleParticipants(state), [state]);
  const personSummaries = useMemo(() => getBiblePersonSummaries(state), [state]);
  const situationAssignmentRows = useMemo(
    () => getBibleSituationAssignmentRows(state),
    [state]
  );

  // 현재 상황에서 이미 배정된 이름 집합 (빠른 선택 시 참고 표시용)
  const assignedInCurrentSit = useMemo(() => {
    const names = new Set<string>();
    for (const key of BIBLE_OPTION_KEYS) {
      for (const n of parseRoleNames(currentAssignments[key] ?? '')) {
        names.add(n);
      }
    }
    return names;
  }, [currentAssignments]);

  const hasAnyResult = personSummaries.length > 0 || resultRows.length > 0;
  const activeSituationCount = Math.max(progress.assignedSituationCount, progress.chosenCount);

  const handleSelectOption = (key: BibleOptionKey) => {
    setFocusedOption(key);
    setState((prev) => recordBibleAnswer(prev, currentSit.id, key));
  };

  const handleChangeRoleName = (key: BibleOptionKey, value: string) => {
    setState((prev) => setBibleRoleAssignment(prev, currentSit.id, key, value));
  };

  const handleToggleQuickName = (key: BibleOptionKey, name: string) => {
    setState((prev) => toggleBibleParticipantOnRole(prev, currentSit.id, key, name));
  };

  const handleAddParticipants = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantInput.trim()) return;
    setState((prev) => addBibleParticipants(prev, participantInput));
    setParticipantInput('');
  };

  const handlePass = () => {
    setState((prev) => recordBibleAnswer(prev, currentSit.id, 'PASS'));
  };

  const handleNext = () => {
    setFocusedOption(null);
    if (state.currentIndex + 1 < BIBLE_SITUATIONS.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handlePrev = () => {
    setFocusedOption(null);
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleRestart = () => {
    const ok = window.confirm('성경 인물 현대생활 시뮬레이션 기록을 초기화할까요?');
    if (!ok) return;
    clearActivityState('bible');
    setState(createInitialBibleState());
    setFocusedOption(null);
    setParticipantInput('');
    setCopyFeedback(null);
  };

  const handleCopySummary = async () => {
    const text = formatBiblePersonSummaryText(personSummaries);
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback('한 장 정리 텍스트를 복사했습니다.');
    } catch {
      setCopyFeedback('복사를 지원하지 않는 환경입니다. 화면에서 직접 선택해 복사해 주세요.');
    }
    window.setTimeout(() => setCopyFeedback(null), 2600);
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 성경 패러디! 오늘의 캐스팅" />

      <div className="sub-back-bar">
        <button type="button" className="btn-text" onClick={onGoTalk}>
          ← 4종 미니게임 선택으로 돌아가기
        </button>
      </div>

      <ActivityIntroBanner
        slug="bible"
        order="04-4"
        title="성경 패러디! 오늘의 캐스팅"
        accent={ACCENT}
        duration="5~10분"
        description="8가지 성경 속 장면에 현대 일상을 더한 상상 게임입니다. 각 역할마다 맡은 사람 이름을 적어 두면 08번까지 마친 뒤 사람별 한 장 정리로 모아 볼 수 있어요."
        storageAvailable={storageAvailable}
        extraNotice={BIBLE_IMAGINATION_NOTICE}
      />

      {state.step === 'play' ? (
        <section className="card">
          {/* 참여자 이름 미리 등록 (선택 · 01~08에서 원터치 입력용) */}
          <div className="bible-roster-box">
            <form className="bible-roster-form" onSubmit={handleAddParticipants}>
              <label className="bible-roster-label" htmlFor="bible-participant-input">
                참여자 이름 등록 (선택 · 등록하면 역할마다 눌러서 바로 입력돼요)
              </label>
              <div className="bible-roster-input-row">
                <input
                  id="bible-participant-input"
                  type="text"
                  className="bible-role-input"
                  value={participantInput}
                  onChange={(e) => setParticipantInput(e.target.value)}
                  placeholder="예: 민수, 지영, 현우 (쉼표로 한 번에 추가)"
                />
                <button type="submit" className="pill-btn">
                  추가
                </button>
              </div>
            </form>
            {(state.participants ?? []).length > 0 && (
              <div className="bible-roster-chips" aria-label="등록된 참여자 목록">
                {(state.participants ?? []).map((name) => (
                  <span key={name} className="bible-roster-chip">
                    {name}
                    <button
                      type="button"
                      className="bible-roster-chip-del"
                      aria-label={`${name} 삭제`}
                      onClick={() => setState((prev) => removeBibleParticipant(prev, name))}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="balance-num-picker" aria-label="상황 바로 이동">
            {BIBLE_SITUATIONS.map((sit, idx) => {
              const ans = state.answers[sit.id];
              const sitAssign = state.roleAssignments?.[sit.id];
              const hasAssigned = Boolean(
                sitAssign &&
                  BIBLE_OPTION_KEYS.some((k) => parseRoleNames(sitAssign[k] ?? '').length > 0)
              );
              const isCur = idx === state.currentIndex;
              return (
                <button
                  key={sit.id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${(ans && ans !== 'PASS') || hasAssigned ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                  style={
                    isCur
                      ? { backgroundColor: sit.accent, borderColor: sit.accent, color: '#fff' }
                      : undefined
                  }
                  onClick={() => {
                    setFocusedOption(null);
                    setState((prev) => ({ ...prev, currentIndex: idx }));
                  }}
                >
                  {sit.id} {sit.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="act-progress-meta">
            <strong style={{ color: currentSit.accent }}>
              {currentSit.id} · {state.currentIndex + 1} / {BIBLE_SITUATIONS.length}
            </strong>
            <span>
              {progress.assignedRoleCount > 0
                ? `이름 기록 ${progress.assignedSituationCount} / ${BIBLE_SITUATIONS.length}상황`
                : `응답 ${progress.chosenCount}개`}
            </span>
          </div>

          <BibleSceneStage situation={currentSit} />

          <h2 className="funnel-heading mt-12">{currentSit.prompt}</h2>
          <p className="bible-role-hint">
            각 역할을 맡은 사람 이름을 적어 주세요. (한 역할에 여러 명이면 쉼표로 구분)
          </p>

          <div
            className="choice-vertical-stack"
            role="list"
            aria-label={`${currentSit.id} 역할 및 담당자 입력`}
          >
            {BIBLE_OPTION_KEYS.map((key) => {
              const selected = currentAns === key;
              const rawName = currentAssignments[key] ?? '';
              const assignedNames = parseRoleNames(rawName);
              const isFilled = assignedNames.length > 0;
              const showQuickChips =
                knownParticipants.length > 0 && (focusedOption === key || selected);

              return (
                <div
                  key={key}
                  role="listitem"
                  className={`bible-role-card${selected || isFilled ? ' active' : ''}`}
                  style={
                    selected || isFilled
                      ? {
                          borderColor: currentSit.accent,
                          backgroundColor: `${currentSit.accent}0C`
                        }
                      : undefined
                  }
                >
                  <button
                    type="button"
                    className="bible-role-select-btn"
                    aria-pressed={selected}
                    onClick={() => handleSelectOption(key)}
                  >
                    <span
                      className="choice-key-badge"
                      style={
                        selected || isFilled
                          ? { backgroundColor: currentSit.accent, color: '#fff' }
                          : undefined
                      }
                    >
                      {key}
                    </span>
                    <span className="choice-pill-text">{currentSit.options[key]}</span>
                  </button>

                  <div className="bible-role-input-wrap">
                    <input
                      type="text"
                      className="bible-role-input"
                      value={rawName}
                      onFocus={() => setFocusedOption(key)}
                      onChange={(e) => handleChangeRoleName(key, e.target.value)}
                      placeholder="맡은 사람 이름 입력"
                      aria-label={`${currentSit.shortLabel} ${key} ${currentSit.options[key]} 맡은 사람 이름`}
                    />
                    {rawName && (
                      <button
                        type="button"
                        className="bible-role-clear-btn"
                        aria-label={`${currentSit.options[key]} 이름 지우기`}
                        onClick={() => handleChangeRoleName(key, '')}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {showQuickChips && (
                    <div
                      className="bible-quick-pick-row"
                      aria-label={`${currentSit.options[key]} 빠른 이름 선택`}
                    >
                      {knownParticipants.map((name) => {
                        const isPickedHere = assignedNames.includes(name);
                        const isPickedElsewhere = !isPickedHere && assignedInCurrentSit.has(name);
                        return (
                          <button
                            key={name}
                            type="button"
                            className={`bible-quick-chip${isPickedHere ? ' picked' : ''}${isPickedElsewhere ? ' used' : ''}`}
                            style={
                              isPickedHere
                                ? {
                                    backgroundColor: currentSit.accent,
                                    borderColor: currentSit.accent,
                                    color: '#fff'
                                  }
                                : undefined
                            }
                            onClick={() => handleToggleQuickName(key, name)}
                          >
                            {isPickedHere ? `✓ ${name}` : `+ ${name}`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {currentAns && currentAns !== 'PASS' && (
            <div className="spoken-followup-box" role="status" aria-live="polite">
              <strong>
                선택한 역할: {currentAns} · {currentSit.options[currentAns]}
              </strong>
              <p>후속 질문 · {currentSit.followUpQuestion}</p>
            </div>
          )}

          {currentAns === 'PASS' && (
            <div className="notice-banner notice-info" role="status">
              이 상황은 패스했습니다. 결과 목록에서 제외되며 언제든 다시 적거나 고를 수 있어요.
            </div>
          )}

          <div className="manual-aux-row">
            <button
              type="button"
              className={`pill-btn${currentAns === 'PASS' ? ' active' : ''}`}
              aria-pressed={currentAns === 'PASS'}
              onClick={handlePass}
            >
              {currentAns === 'PASS' ? '✓ 이 상황 패스됨' : '이 상황 패스'}
            </button>
            <button type="button" className="pill-btn" onClick={onGoTalk}>
              다른 게임 선택
            </button>
          </div>

          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={state.currentIndex === 0}
              onClick={handlePrev}
            >
              이전 상황
            </button>
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              {state.currentIndex + 1 === BIBLE_SITUATIONS.length
                ? '한 장으로 역할 정리 보기'
                : '다음 상황'}
            </button>
          </div>

          {hasAnyResult && state.currentIndex + 1 < BIBLE_SITUATIONS.length && (
            <div className="mid-finish-wrap">
              <button
                type="button"
                className="btn-text"
                onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
              >
                지금까지 기록한 {activeSituationCount}개 상황 한 장 정리 보기 →
              </button>
            </div>
          )}
        </section>
      ) : !hasAnyResult ? (
        <section className="card notice-select-card">
          <h2>기록된 역할이 없습니다</h2>
          <p className="section-sub">
            각 상황에서 역할을 맡은 사람 이름을 적거나 원하는 역할을 하나 이상 선택해 보세요.
          </p>
          <div className="funnel-nav-row mt-16">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setState((prev) => ({ ...prev, step: 'play', currentIndex: 0 }))}
            >
              상황으로 돌아가기
            </button>
            <button type="button" className="btn btn-secondary" onClick={onGoTalk}>
              텐션 업! 4종 미니게임
            </button>
          </div>
        </section>
      ) : (
        <>
          {personSummaries.length > 0 && (
            <div className="bible-result-tabs" role="tablist" aria-label="정리 보기 방식">
              <button
                type="button"
                role="tab"
                aria-selected={resultViewMode === 'person'}
                className={`pill-btn${resultViewMode === 'person' ? ' active' : ''}`}
                onClick={() => setResultViewMode('person')}
              >
                사람별 한 장 정리 ({personSummaries.length}명)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={resultViewMode === 'situation'}
                className={`pill-btn${resultViewMode === 'situation' ? ' active' : ''}`}
                onClick={() => setResultViewMode('situation')}
              >
                상황별 정리 ({situationAssignmentRows.length}개)
              </button>
            </div>
          )}

          <div
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${ACCENT}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>
                {personSummaries.length > 0
                  ? '오늘의 캐스팅 · 역할 한 장 정리'
                  : '오늘의 캐스팅 · 내가 고른 역할'}
              </h2>
              <p className="sheet-meta">
                {personSummaries.length > 0
                  ? `참여자 ${personSummaries.length}명 · 기록한 상황 ${situationAssignmentRows.length} / ${BIBLE_SITUATIONS.length}`
                  : `선택한 상황 ${resultRows.length}개`}
              </p>
            </div>

            {personSummaries.length > 0 ? (
              resultViewMode === 'person' ? (
                <ul className="bible-onesheet-list" aria-label="참여자별 역할 한 장 정리">
                  {personSummaries.map((person, pIdx) => {
                    const personPalette = [
                      '#34568B',
                      '#2F7D6D',
                      '#C48A2C',
                      '#7D5BA6',
                      '#B8546C',
                      '#D97742',
                      '#496FAE',
                      '#5B6FD6'
                    ];
                    const personColor = personPalette[pIdx % personPalette.length];
                    return (
                      <li
                        key={person.name}
                        className="bible-onesheet-card"
                        style={{ borderLeftColor: personColor }}
                      >
                        <div className="bible-onesheet-head">
                          <div className="bible-onesheet-person">
                            <span
                              className="bible-onesheet-avatar"
                              style={{ backgroundColor: personColor }}
                              aria-hidden="true"
                            >
                              {person.name.slice(0, 1)}
                            </span>
                            <strong className="bible-onesheet-name">{person.name} 역할</strong>
                          </div>
                          <span className="bible-onesheet-count">{person.items.length}개</span>
                        </div>
                        <ul className="bible-onesheet-items">
                          {person.items.map((item) => (
                            <li
                              key={`${item.situation.id}-${item.optionKey}`}
                              className="bible-onesheet-item"
                            >
                              <span
                                className="bible-onesheet-scene-badge"
                                style={{
                                  backgroundColor: `${item.situation.accent}16`,
                                  color: item.situation.accent
                                }}
                              >
                                {item.situation.shortLabel}
                              </span>
                              <span className="bible-onesheet-role-text">{item.optionText}</span>
                            </li>
                          ))}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="talk-export-list" aria-label="상황별 역할 배정 정리">
                  {situationAssignmentRows.map((row) => (
                    <li
                      key={row.situation.id}
                      className="talk-export-item bible-sit-summary-card"
                      style={{ borderLeftColor: row.situation.accent }}
                    >
                      <div className="talk-export-meta">
                        <span className="talk-export-num" style={{ color: row.situation.accent }}>
                          {row.situation.id} · {row.situation.shortLabel}
                        </span>
                      </div>
                      <ul className="bible-sit-role-sublist">
                        {row.roles.map((r) => (
                          <li key={r.optionKey} className="bible-sit-role-line">
                            <span className="bible-sit-role-names">{r.names.join(', ')}</span>
                            <span className="bible-sit-role-label">{r.optionText}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <ul className="talk-export-list">
                {resultRows.map((row) => (
                  <li key={row.situation.id} className="talk-export-item">
                    <div className="talk-export-meta">
                      <span className="talk-export-num" style={{ color: row.situation.accent }}>
                        {row.situation.id} · {row.situation.shortLabel}
                      </span>
                    </div>
                    <p className="talk-export-answer">{row.chosenText}</p>
                  </li>
                ))}
              </ul>
            )}

            <p className="sheet-footer-note">
              함께하면 재미있을 조합은? · 신앙이나 지식을 평가하지 않는 상상 대화 카드입니다.
            </p>
          </div>

          {personSummaries.length > 0 && (
            <div className="bible-copy-row">
              <button type="button" className="btn btn-secondary" onClick={handleCopySummary}>
                한 장 정리 텍스트 복사
              </button>
              {copyFeedback && (
                <span className="bible-copy-feedback" role="status">
                  {copyFeedback}
                </span>
              )}
            </div>
          )}

          <ActivityResultFooter
            programTitle="성경 패러디! 오늘의 캐스팅"
            programHashPath="#/bible"
            sharingQuestions={BIBLE_SHARING_QUESTIONS}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'play' }))}
            editLabel="상황으로 돌아가기"
          />
        </>
      )}

      {state.step === 'play' && (
        <div className="page-bottom-reset">
          <button type="button" className="btn btn-danger-ghost" onClick={handleRestart}>
            기록 초기화 (처음부터 다시)
          </button>
        </div>
      )}
    </main>
  );
};
