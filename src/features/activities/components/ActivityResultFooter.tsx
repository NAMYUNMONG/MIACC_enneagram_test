import React from 'react';

interface ActivityResultFooterProps {
  programTitle?: string;
  programHashPath?: string;
  sharingQuestions?: string[];
  onGoMain: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
  onRestart: () => void;
  onEdit?: () => void;
  editLabel?: string;
}

export const ActivityResultFooter: React.FC<ActivityResultFooterProps> = ({
  sharingQuestions,
  onGoMain,
  onGoNext,
  nextProgramLabel,
  onRestart,
  onEdit,
  editLabel = '되돌아가 수정하기'
}) => {
  return (
    <div className="act-footer-stack">
      {sharingQuestions && sharingQuestions.length > 0 && (
        <section className="card act-sharing-card">
          <h2>모임에서 나눠 볼 질문</h2>
          <ol className="reflection-list">
            {sharingQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="card act-actions-card">
        {onGoNext && nextProgramLabel && (
          <div className="act-next-program-row">
            <button type="button" className="btn btn-primary" onClick={onGoNext}>
              다음 프로그램: {nextProgramLabel} →
            </button>
          </div>
        )}

        <div className="act-action-secondary-row">
          {onEdit && (
            <button type="button" className="btn btn-secondary" onClick={onEdit}>
              {editLabel}
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={onGoMain}>
            프로그램 목록
          </button>
          <button type="button" className="btn btn-danger-ghost" onClick={onRestart}>
            다시 하기
          </button>
        </div>

        <p className="act-privacy-micro">
          결과는 이 기기에만 남으며 다른 사람에게 자동 전달되지 않습니다.
        </p>
      </section>
    </div>
  );
};
