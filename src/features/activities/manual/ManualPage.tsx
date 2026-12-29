import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SubPageHeader } from '../../../components/SubPageHeader';
import { ACTIVITY_CATALOG } from '../catalog';
import { ActivityIntroBanner } from '../components/ActivityIntroBanner';
import { ActivityResultFooter } from '../components/ActivityResultFooter';
import { clearActivityState, loadActivityState, saveActivityState } from '../storage';
import {
  ANSWER_MAX_LENGTH,
  MANUAL_QUESTIONS,
  MANUAL_SHARING_QUESTIONS,
  NICKNAME_MAX_LENGTH
} from './data';
import {
  clampText,
  countChars,
  createInitialManualState,
  getDisplayTitle,
  getNonEmptyEntries,
  getSelectedCardEntries,
  isValidManualState,
  type ManualState
} from './logic';

const META = ACTIVITY_CATALOG.find((c) => c.id === 'manual')!;

interface ManualPageProps {
  onGoMain: () => void;
}

export const ManualPage: React.FC<ManualPageProps> = ({ onGoMain }) => {
  const initialLoad = useRef(loadActivityState<ManualState>('manual', isValidManualState));
  const [state, setState] = useState<ManualState>(
    () => initialLoad.current.data ?? createInitialManualState()
  );
  const [storageAvailable] = useState(initialLoad.current.storageAvailable);
  const captureRef = useRef<HTMLDivElement | null>(null);

  // 사용설명서 자유 입력은 기본 메모리 저장, '이 기기에 저장' 동의 시에만 localStorage 지속 저장
  useEffect(() => {
    if (state.persistConsent) {
      saveActivityState('manual', state);
    }
  }, [state]);

  const nonEmptyEntries = useMemo(() => getNonEmptyEntries(state.answers), [state.answers]);
  const selectedEntries = useMemo(
    () => getSelectedCardEntries(state.answers, state.selectedIds),
    [state.answers, state.selectedIds]
  );

  const handleTogglePersist = (checked: boolean) => {
    if (!checked) {
      clearActivityState('manual');
    }
    setState((prev) => ({ ...prev, persistConsent: checked }));
  };

  const handleOpenPreview = () => {
    if (nonEmptyEntries.length === 0) return;
    setState((prev) => {
      // 미리보기 진입 시 기존 선택이 없으면 작성된 항목을 기본 선택 상태로 두고 사용자가 직접 조정 가능
      const validIds = new Set(nonEmptyEntries.map((e) => e.question.id));
      const kept = prev.selectedIds.filter((id) => validIds.has(id));
      return {
        ...prev,
        selectedIds: kept.length > 0 ? kept : Array.from(validIds),
        step: 'preview'
      };
    });
  };

  const handleToggleCardItem = (id: string) => {
    setState((prev) => {
      const exists = prev.selectedIds.includes(id);
      return {
        ...prev,
        selectedIds: exists
          ? prev.selectedIds.filter((x) => x !== id)
          : [...prev.selectedIds, id]
      };
    });
  };

  const handleRestart = () => {
    const ok = window.confirm('작성한 사용설명서 내용을 모두 지우고 처음부터 다시 작성할까요?');
    if (!ok) return;
    clearActivityState('manual');
    setState(createInitialManualState());
  };

  const cardTitle = getDisplayTitle(state.nickname);

  return (
    <main className="page-container narrow-container" id="main-content">
      <SubPageHeader onGoMain={onGoMain} title="04 · 나의 사용설명서" />

      <ActivityIntroBanner
        slug="manual"
        order={META.order}
        title={META.title}
        accent={META.accent}
        duration={META.duration}
        description="나와 편하게 지내는 방법을 8가지 항목으로 적어 한 장의 카드로 만들어 보세요. 한 항목만 적어도 미리보기가 가능하며, 카드에 담을 항목은 본인이 직접 고를 수 있습니다."
        storageAvailable={storageAvailable}
        extraNotice={
          state.persistConsent
            ? '현재 이 기기에 임시 저장이 켜져 있습니다. 공용 기기라면 마친 뒤 ‘다시 하기’로 내용을 지워 주세요.'
            : '자유 입력 내용은 개인정보 보호를 위해 기본적으로 저장되지 않으며, 페이지를 나가면 사라집니다. 이어쓰기가 필요할 때만 아래 ‘이 기기에 저장’을 선택해 주세요.'
        }
      />

      {state.step === 'edit' ? (
        <section className="card">
          <div className="manual-field-group">
            <div className="manual-label-row">
              <label htmlFor="manual-nickname">별명 (선택)</label>
              <span className="char-counter">
                {countChars(state.nickname)} / {NICKNAME_MAX_LENGTH}
              </span>
            </div>
            <input
              id="manual-nickname"
              type="text"
              className="manual-input"
              placeholder="비워 두면 ‘나의 사용설명서’로 표시됩니다"
              value={state.nickname}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  nickname: clampText(e.target.value, NICKNAME_MAX_LENGTH)
                }))
              }
            />
          </div>

          <div className="manual-questions-stack">
            {MANUAL_QUESTIONS.map((q) => {
              const val = state.answers[q.id] ?? '';
              return (
                <div key={q.id} className="manual-field-group">
                  <div className="manual-label-row">
                    <label htmlFor={`manual-${q.id}`}>
                      <strong style={{ color: META.accent }}>{q.label}</strong> · {q.prompt}
                    </label>
                    <span className="char-counter">
                      {countChars(val)} / {ANSWER_MAX_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id={`manual-${q.id}`}
                    rows={2}
                    className="manual-textarea"
                    placeholder={q.placeholder}
                    value={val}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        answers: {
                          ...prev.answers,
                          [q.id]: clampText(e.target.value, ANSWER_MAX_LENGTH)
                        }
                      }))
                    }
                  />
                </div>
              );
            })}
          </div>

          <div className="manual-persist-box">
            <label className="check-label">
              <input
                type="checkbox"
                checked={state.persistConsent}
                onChange={(e) => handleTogglePersist(e.target.checked)}
              />
              <span>이 기기에 저장 (새로고침해도 작성 내용 유지 · 공용 기기 비권장)</span>
            </label>
          </div>

          <div className="mt-16">
            <button
              type="button"
              className="btn btn-primary"
              disabled={nonEmptyEntries.length === 0}
              onClick={handleOpenPreview}
            >
              {nonEmptyEntries.length > 0
                ? `사용설명서 미리보기 (${nonEmptyEntries.length}개 항목 작성됨)`
                : '한 항목 이상 입력하면 미리보기를 열 수 있어요'}
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>카드에 담을 항목 선택</h2>
            <p className="section-sub">
              내가 선택한 항목만 아래 설명서 카드와 저장 이미지에 표시됩니다.
            </p>
            <div className="export-select-list">
              {nonEmptyEntries.map((entry) => {
                const checked = state.selectedIds.includes(entry.question.id);
                return (
                  <label key={entry.question.id} className="check-label export-check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleCardItem(entry.question.id)}
                    />
                    <span>
                      <strong>{entry.question.label}</strong> · {entry.text}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <div
            ref={captureRef}
            className="card export-result-sheet manual-sheet"
            style={{ borderTop: `6px solid ${META.accent}` }}
          >
            <div className="sheet-header">
              <span className="sheet-kicker">미아중앙감리교회 청년부 · 2026년 송년행사</span>
              <h2>{cardTitle}</h2>
              <p className="sheet-meta">나와 편하게 지내는 방법 · 선택 항목 {selectedEntries.length}개</p>
            </div>

            {selectedEntries.length === 0 ? (
              <p className="muted-text">위 목록에서 카드에 담을 항목을 하나 이상 선택해 주세요.</p>
            ) : (
              <dl className="manual-spec-list">
                {selectedEntries.map((entry) => (
                  <div key={entry.question.id} className="manual-spec-item">
                    <dt style={{ color: META.accent }}>{entry.question.label}</dt>
                    <dd>{entry.text}</dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="sheet-footer-note">
              서로의 다름을 이해하고 따뜻하게 배려하기 위한 나만의 사용설명서입니다.
            </p>
          </div>

          <ActivityResultFooter
            programTitle={META.title}
            programHashPath={META.path}
            exportFilename="miacc-2026-my-manual.png"
            captureRef={captureRef}
            sharingQuestions={MANUAL_SHARING_QUESTIONS}
            disableExport={selectedEntries.length === 0}
            onGoMain={onGoMain}
            onRestart={handleRestart}
            onEdit={() => setState((prev) => ({ ...prev, step: 'edit' }))}
          />
        </>
      )}
    </main>
  );
};
