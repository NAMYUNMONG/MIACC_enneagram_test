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
  createInitialBibleState,
  getBibleProgress,
  getBibleResultRows,
  isValidBibleState,
  recordBibleAnswer,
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
  const [persistToDevice, setPersistToDevice] = useState<boolean>(
    initialLoad.current.persistedInLocalStorage
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveActivityState('bible', state, persistToDevice);
  }, [state, persistToDevice]);

  const currentSit = BIBLE_SITUATIONS[state.currentIndex];
  const currentAns = state.answers[currentSit.id];
  const progress = useMemo(() => getBibleProgress(state), [state]);
  const resultRows = useMemo(() => getBibleResultRows(state), [state]);
  const exportRows = useMemo(
    () => resultRows.filter((r) => state.selectedForExport.includes(r.situation.id)),
    [resultRows, state.selectedForExport]
  );

  const handleSelectOption = (key: BibleOptionKey) => {
    setState((prev) => recordBibleAnswer(prev, currentSit.id, key));
  };

  const handlePass = () => {
    setState((prev) => recordBibleAnswer(prev, currentSit.id, 'PASS'));
  };

  const handleNext = () => {
    if (state.currentIndex + 1 < BIBLE_SITUATIONS.length) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      setState((prev) => ({ ...prev, step: 'result' }));
    }
  };

  const handlePrev = () => {
    if (state.currentIndex > 0) {
      setState((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleToggleExport = (id: string) => {
    setState((prev) => {
      const exists = prev.selectedForExport.includes(id);
      return {
        ...prev,
        selectedForExport: exists
          ? prev.selectedForExport.filter((x) => x !== id)
          : [...prev.selectedForExport, id]
      };
    });
  };

  const handleRestart = () => {
    const ok = window.confirm('성경 인물 현대생활 시뮬레이션 기록을 초기화할까요?');
    if (!ok) return;
    clearActivityState('bible');
    setState(createInitialBibleState());
  };

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="01 · 성경 인물 현대생활" />

      <div className="sub-back-bar">
        <button type="button" className="btn-text" onClick={onGoTalk}>
          ← 4가지 게임 선택으로 돌아가기
        </button>
      </div>

      <ActivityIntroBanner
        slug="talk"
        order="01-4"
        title="성경 인물 현대생활 시뮬레이션"
        accent={ACCENT}
        duration="5~10분"
        description="8가지 성경 속 장면에 현대 일상을 더한 상상 게임입니다. 가장 먼저 하고 싶은 행동 1가지를 고르고 서로의 역할을 나눠 보세요."
        storageAvailable={storageAvailable}
        persistToDevice={persistToDevice}
        onTogglePersist={setPersistToDevice}
        extraNotice={BIBLE_IMAGINATION_NOTICE}
      />

      {state.step === 'play' ? (
        <section className="card">
          <div className="balance-num-picker" aria-label="상황 바로 이동">
            {BIBLE_SITUATIONS.map((sit, idx) => {
              const ans = state.answers[sit.id];
              const isCur = idx === state.currentIndex;
              return (
                <button
                  key={sit.id}
                  type="button"
                  className={`num-chip${isCur ? ' current' : ''}${ans && ans !== 'PASS' ? ' done' : ''}${ans === 'PASS' ? ' passed' : ''}`}
                  style={
                    isCur
                      ? { backgroundColor: sit.accent, borderColor: sit.accent, color: '#fff' }
                      : undefined
                  }
                  onClick={() => setState((prev) => ({ ...prev, currentIndex: idx }))}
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
            <span>응답 {progress.chosenCount}개</span>
          </div>

          <BibleSceneStage situation={currentSit} />

          <h2 className="funnel-heading mt-12">{currentSit.prompt}</h2>

          <div
            className="choice-vertical-stack"
            role="radiogroup"
            aria-label={`${currentSit.id} 선택지`}
          >
            {BIBLE_OPTION_KEYS.map((key) => {
              const selected = currentAns === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`choice-pill-btn${selected ? ' selected' : ''}`}
                  style={
                    selected
                      ? { borderColor: currentSit.accent, backgroundColor: `${currentSit.accent}14` }
                      : undefined
                  }
                  onClick={() => handleSelectOption(key)}
                >
                  <span
                    className="choice-key-badge"
                    style={
                      selected ? { backgroundColor: currentSit.accent, color: '#fff' } : undefined
                    }
                  >
                    {key}
                  </span>
                  <span className="choice-pill-text">{currentSit.options[key]}</span>
                </button>
              );
            })}
          </div>

          {currentAns && currentAns !== 'PASS' && (
            <div className="spoken-followup-box" role="status" aria-live="polite">
              <strong>
                내 선택: {currentAns} · {currentSit.options[currentAns]}
              </strong>
              <p>후속 질문 · {currentSit.followUpQuestion}</p>
            </div>
          )}

          {currentAns === 'PASS' && (
            <div className="notice-banner notice-info" role="status">
              이 상황은 패스했습니다. 결과 목록에서 제외되며 언제든 다시 고를 수 있어요.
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
              {state.currentIndex + 1 === BIBLE_SITUATIONS.length ? '내 역할 결과 보기' : '다음 상황'}
            </button>
          </div>

          {progress.chosenCount > 0 && state.currentIndex + 1 < BIBLE_SITUATIONS.length && (
            <div className="mid-finish-wrap">
              <button
                type="button"
                className="btn-text"
                onClick={() => setState((prev) => ({ ...prev, step: 'result' }))}
              >
                지금까지 고른 {progress.chosenCount}개로 중간 종료하기 →
              </button>
            </div>
          )}
        </section>
      ) : resultRows.length === 0 ? (
        <section className="card notice-select-card">
          <h2>선택한 역할이 없습니다</h2>
          <p className="section-sub">
            모든 상황을 패스했거나 아직 고른 역할이 없습니다. 원하는 상황을 하나 이상 선택해
            보세요.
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
              취향과 생각 나누기
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>결과 카드에 담을 역할 선택</h2>
            <p className="section-sub">내가 체크한 역할만 아래 카드와 PNG 이미지에 담깁니다.</p>
            <div className="export-select-list">
              {resultRows.map((row) => {
                const checked = state.selectedForExport.includes(row.situation.id);
                return (
                  <label key={row.situation.id} className="check-label export-check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleExport(row.situation.id)}
                    />
                    <span>
                      <strong>
                        {row.situation.id} {row.situation.shortLabel}
                      </strong>{' '}
                      · {row.chosenText}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <div
            ref={captureRef}
            className="card export-result-sheet"
            style={{ borderTop: `6px solid ${ACCENT}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>성경 인물 현대생활 · 내가 고른 역할</h2>
              <p className="sheet-meta">선택한 상황 {exportRows.length}개</p>
            </div>

            {exportRows.length === 0 ? (
              <p className="muted-text">위 목록에서 카드에 담을 역할을 하나 이상 선택해 주세요.</p>
            ) : (
              <ul className="talk-export-list">
                {exportRows.map((row) => (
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

          <ActivityResultFooter
            programTitle="성경 인물 현대생활 시뮬레이션"
            programHashPath="#/bible"
            exportFilename="miacc-2026-bible-modern-sim.png"
            captureRef={captureRef}
            sharingQuestions={BIBLE_SHARING_QUESTIONS}
            disableExport={exportRows.length === 0}
            onGoMain={onGoMain}
            onGoNext={onGoNext}
            nextProgramLabel={nextProgramLabel}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'play' }))}
            editLabel="상황으로 돌아가기"
          />
        </>
      )}
    </main>
  );
};
