import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import type { TypeProfile } from '../lib/types';
import { TypeSymbolSvg } from './TypeSymbolSvg';

interface ShareCardExportProps {
  profile: TypeProfile;
  rawScore: number;
  averageText: string;
  isTie: boolean;
  tieSummaryText?: string;
}

export const ShareCardExport: React.FC<ShareCardExportProps> = ({
  profile,
  rawScore,
  averageText,
  isTie,
  tieSummaryText
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const handleSaveImage = async () => {
    if (!cardRef.current || exporting) return;
    setExporting(true);
    setStatusMsg('');

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#F8F9F7'
      });

      setPreviewUrl(dataUrl);

      // 다운로드 시도 (모바일 인앱 브라우저 등에서 막힐 경우 미리보기로 저장 가능)
      try {
        const link = document.createElement('a');
        link.download = `enneagram-type-${profile.id}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setStatusMsg('결과 카드 이미지가 생성되었습니다. 자동 저장이 되지 않으면 아래 이미지를 길게 눌러 저장해 주세요.');
      } catch {
        setStatusMsg('아래 결과 카드 이미지를 길게 눌러 기기에 저장해 주세요.');
      }
    } catch {
      setStatusMsg('이미지 생성 중 일시적인 오류가 발생했습니다. 화면 캡처를 이용해 주세요.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="share-export-wrap">
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleSaveImage}
        disabled={exporting}
      >
        {exporting ? '결과 이미지 생성 중...' : '결과 이미지 저장 (PNG)'}
      </button>

      {statusMsg && (
        <p className="inline-status" role="status">
          {statusMsg}
        </p>
      )}

      {previewUrl && (
        <div className="preview-modal-inline">
          <div className="preview-header">
            <span>생성된 결과 카드 미리보기</span>
            <button
              type="button"
              className="btn-text"
              onClick={() => setPreviewUrl(null)}
            >
              닫기
            </button>
          </div>
          <img
            src={previewUrl}
            alt={`${profile.id}번 ${profile.name} 결과 카드 이미지`}
            className="preview-img"
          />
          <p className="preview-tip">
            모바일에서는 이미지를 길게 눌러 ‘사진에 저장’ 또는 ‘이미지 다운로드’를 선택해 주세요.
          </p>
        </div>
      )}

      {/* PNG 캡처 전용 카드 (화면 밖 안전 영역) */}
      <div className="offscreen-capture-stage" aria-hidden="true">
        <div
          ref={cardRef}
          className="export-card"
          style={{ borderTop: `8px solid ${profile.color}` }}
        >
          <div className="export-badge">에니어그램 성격유형검사 · 1차 파일럿 V1.0</div>
          <div className="export-symbol">
            <TypeSymbolSvg type={profile.id} color={profile.color} size={88} />
          </div>
          <div className="export-type-num" style={{ color: profile.color }}>
            {profile.id}번 유형 · {profile.subtitle}
          </div>
          <div className="export-type-name">{profile.name}</div>
          <div className="export-score">
            {rawScore} / 45점 (평균 {averageText} / 5.00)
          </div>
          {isTie && tieSummaryText && (
            <div className="export-tie-note">{tieSummaryText}</div>
          )}
          <p className="export-tagline">“{profile.tagline}”</p>
          <div className="export-keywords">
            {profile.keywords.map((kw) => (
              <span
                key={kw}
                className="export-kw"
                style={{ backgroundColor: `${profile.color}18`, color: profile.color }}
              >
                #{kw}
              </span>
            ))}
          </div>
          <div className="export-footer">
            자기이해를 위한 1차 파일럿 참고 결과입니다.
          </div>
        </div>
      </div>
    </div>
  );
};
