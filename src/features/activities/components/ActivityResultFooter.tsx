import React, { useEffect, useState } from 'react';
import {
  downloadObjectUrl,
  renderElementToPngBlob,
  shareProgramStartLink
} from '../shareAndExport';

interface ActivityResultFooterProps {
  programTitle: string;
  programHashPath: string;
  exportFilename: string;
  captureRef: React.RefObject<HTMLElement | null>;
  sharingQuestions?: string[];
  exportButtonLabel?: string;
  disableExport?: boolean;
  onGoMain: () => void;
  onGoNext?: () => void;
  nextProgramLabel?: string;
  onRestart: () => void;
  onEdit?: () => void;
  editLabel?: string;
}

export const ActivityResultFooter: React.FC<ActivityResultFooterProps> = ({
  programTitle,
  programHashPath,
  exportFilename,
  captureRef,
  sharingQuestions,
  exportButtonLabel = '내 결과 이미지 저장 (PNG)',
  disableExport = false,
  onGoMain,
  onGoNext,
  nextProgramLabel,
  onRestart,
  onEdit,
  editLabel = '되돌아가 수정하기'
}) => {
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [shareMsg, setShareMsg] = useState('');
  const [manualUrl, setManualUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSavePng = async () => {
    if (!captureRef.current || busy || disableExport) return;
    setBusy(true);
    setStatusMsg('');
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    try {
      const blob = await renderElementToPngBlob(captureRef.current, '#FFFFFF');
      const objUrl = URL.createObjectURL(blob);
      setPreviewUrl(objUrl);

      try {
        downloadObjectUrl(objUrl, exportFilename);
        setStatusMsg(
          '결과 이미지가 저장되었습니다. 모바일에서 자동 저장되지 않으면 아래 미리보기 이미지를 길게 눌러 저장해 주세요.'
        );
      } catch {
        setStatusMsg('아래 미리보기 이미지를 길게 눌러 기기에 저장해 주세요.');
      }
    } catch {
      setStatusMsg('이미지 생성 중 일시적인 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  };

  const handleShareLink = async () => {
    setShareMsg('');
    setManualUrl(null);
    const outcome = await shareProgramStartLink(programTitle, programHashPath);
    setShareMsg(outcome.message);
    if (outcome.status === 'manual') {
      setManualUrl(outcome.url);
    }
  };

  return (
    <div className="act-footer-stack" data-export-hide="true">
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
        <div className="act-action-primary-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || disableExport}
            onClick={handleSavePng}
          >
            {busy ? '이미지 생성 중...' : exportButtonLabel}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleShareLink}>
            프로그램 시작 링크 공유
          </button>
        </div>

        <p className="act-privacy-micro">
          링크 공유는 개인 답변이 없는 프로그램 시작 주소만 전달합니다. 결과는 이 기기에만 남으며
          다른 사람에게 자동 전달되지 않습니다.
        </p>

        {statusMsg && (
          <p className="inline-status" role="status">
            {statusMsg}
          </p>
        )}

        {shareMsg && (
          <p className="inline-status" role="status">
            {shareMsg}
          </p>
        )}

        {manualUrl && (
          <input
            type="text"
            readOnly
            value={manualUrl}
            aria-label="프로그램 시작 주소 수동 복사"
            className="manual-copy-input"
            onFocus={(e) => e.currentTarget.select()}
          />
        )}

        {previewUrl && (
          <div className="preview-modal-inline">
            <div className="preview-header">
              <span>생성된 결과 이미지 미리보기</span>
              <button
                type="button"
                className="btn-text"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
              >
                닫기
              </button>
            </div>
            <img src={previewUrl} alt={`${programTitle} 결과 이미지`} className="preview-img" />
            <div className="preview-footer-row">
              <p className="preview-tip">
                모바일에서는 이미지를 길게 눌러 사진첩에 저장할 수 있습니다.
              </p>
              <a href={previewUrl} download={exportFilename} className="btn-text">
                다시 저장
              </a>
            </div>
          </div>
        )}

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
      </section>
    </div>
  );
};
