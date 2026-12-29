import React, { useEffect, useState } from 'react';
import { toBlob } from 'html-to-image';
import type { EnneagramTypeId } from '../lib/types';

export interface ExportSectionMeta {
  id: string;
  fileSlug: string;
  title: string;
}

export const EXPORT_SECTIONS: ExportSectionMeta[] = [
  { id: 'sec-01', fileSlug: '01-대표유형', title: '01 · 나의 대표 성격유형' },
  { id: 'sec-02', fileSlug: '02-성격분포', title: '02 · 나의 성격 분포' },
  { id: 'sec-03', fileSlug: '03-내면동기', title: '03 · 나의 내면적 동기' },
  { id: 'sec-04', fileSlug: '04-날개성향', title: '04 · 나의 날개 성향' },
  { id: 'sec-05', fileSlug: '05-힘의중심', title: '05 · 나의 힘의 중심' },
  { id: 'sec-06', fileSlug: '06-강점주의', title: '06 · 나의 강점과 주의할 점' },
  { id: 'sec-07', fileSlug: '07-인간관계', title: '07 · 나의 인간관계' },
  { id: 'sec-08', fileSlug: '08-성장스트레스', title: '08 · 성장과 스트레스 방향' }
];

interface GeneratedImage {
  label: string;
  filename: string;
  objectUrl: string;
}

interface ResultImageExporterProps {
  typeId: EnneagramTypeId;
  fullReportRef: React.RefObject<HTMLDivElement | null>;
  onCaptureModeChange: (capturing: boolean) => void;
}

function waitNextFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

const exportFilter = (node: HTMLElement) => {
  if (node instanceof HTMLElement && node.dataset?.exportHide === 'true') {
    return false;
  }
  return true;
};

export const ResultImageExporter: React.FC<ResultImageExporterProps> = ({
  typeId,
  fullReportRef,
  onCaptureModeChange
}) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const [busyText, setBusyText] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [images, setImages] = useState<GeneratedImage[]>([]);

  const revokeAll = (list: GeneratedImage[]) => {
    list.forEach((img) => URL.revokeObjectURL(img.objectUrl));
  };

  useEffect(() => {
    return () => {
      revokeAll(images);
    };
  }, [images]);

  const clearImages = () => {
    revokeAll(images);
    setImages([]);
  };

  const handleExportSingle = async () => {
    if (!fullReportRef.current || busyText) return;
    setBusyText('전체 결과 이미지(01~08) 생성 중...');
    setStatusMsg('');
    clearImages();

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      onCaptureModeChange(true);
      await waitNextFrames();

      const blob = await toBlob(fullReportRef.current, {
        cacheBust: true,
        pixelRatio: 1.5,
        backgroundColor: '#F8F9F7',
        filter: exportFilter
      });

      if (!blob) {
        throw new Error('empty blob');
      }

      const objectUrl = URL.createObjectURL(blob);
      const filename = `enneagram-type${typeId}-전체결과.png`;
      setImages([{ label: '01~08 전체 결과 (1장)', filename, objectUrl }]);

      try {
        triggerDownload(objectUrl, filename);
        setStatusMsg(
          '01~08 전체 결과가 1장의 PNG 이미지로 저장되었습니다. 자동 저장이 되지 않으면 아래 미리보기 이미지를 길게 눌러 저장해 주세요.'
        );
      } catch {
        setStatusMsg('아래 미리보기 이미지를 길게 눌러 기기에 저장해 주세요.');
      }
    } catch {
      setStatusMsg(
        '전체 이미지 생성 중 브라우저 메모리 제한이 발생했습니다. ‘섹션별 8장으로 저장’을 이용해 주세요.'
      );
    } finally {
      onCaptureModeChange(false);
      setBusyText('');
    }
  };

  const handleExportEight = async () => {
    if (busyText) return;
    setBusyText('섹션별 이미지 준비 중...');
    setStatusMsg('');
    clearImages();

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      onCaptureModeChange(true);
      await waitNextFrames();

      const generated: GeneratedImage[] = [];

      for (let i = 0; i < EXPORT_SECTIONS.length; i++) {
        const meta = EXPORT_SECTIONS[i];
        const el = document.getElementById(meta.id);
        if (!el) continue;

        setBusyText(`섹션 이미지 생성 중 (${i + 1} / ${EXPORT_SECTIONS.length})...`);
        const blob = await toBlob(el, {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor: '#FFFFFF',
          filter: exportFilter
        });

        if (!blob) continue;
        const objectUrl = URL.createObjectURL(blob);
        const filename = `enneagram-type${typeId}-${meta.fileSlug}.png`;
        generated.push({ label: meta.title, filename, objectUrl });
      }

      setImages(generated);

      for (const img of generated) {
        try {
          triggerDownload(img.objectUrl, img.filename);
          await delay(220);
        } catch {
          // 모바일 인앱 브라우저 등에서 다중 다운로드 차단 시 미리보기로 저장 가능
        }
      }

      setStatusMsg(
        `총 ${generated.length}장의 섹션별 PNG 이미지가 생성되었습니다. 모바일에서 자동 저장이 제한되면 아래 목록에서 원하는 이미지를 눌러 저장해 주세요.`
      );
    } catch {
      setStatusMsg('이미지 생성 중 일시적인 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      onCaptureModeChange(false);
      setBusyText('');
    }
  };

  return (
    <div className="export-controller" data-export-hide="true">
      <button
        type="button"
        className="btn btn-primary"
        aria-expanded={panelOpen}
        onClick={() => setPanelOpen((prev) => !prev)}
        disabled={Boolean(busyText)}
      >
        {busyText || (panelOpen ? '결과 이미지 저장 닫기' : '결과 이미지 저장 (PNG)')}
      </button>

      {panelOpen && (
        <div className="export-options-panel">
          <p className="export-options-desc">
            01 대표 유형부터 08 성장과 스트레스 방향까지 전체 결과를 이미지로 저장할 방식을 선택해
            주세요. (저장 시 07 인간관계 항목도 모두 펼쳐져 포함됩니다.)
          </p>
          <div className="export-mode-grid">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={Boolean(busyText)}
              onClick={handleExportSingle}
            >
              이어진 1장으로 저장 (01~08 전체)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={Boolean(busyText)}
              onClick={handleExportEight}
            >
              섹션별 8장으로 저장 (01~08 개별)
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <p className="inline-status" role="status">
          {statusMsg}
        </p>
      )}

      {images.length > 0 && (
        <div className="preview-gallery-box">
          <div className="preview-header">
            <span>생성된 결과 이미지 ({images.length}장)</span>
            <button type="button" className="btn-text" onClick={clearImages}>
              미리보기 닫기
            </button>
          </div>
          <div className={`preview-gallery-grid${images.length === 1 ? ' single' : ''}`}>
            {images.map((img) => (
              <figure key={img.filename} className="preview-card-item">
                <figcaption className="preview-card-cap">
                  <span>{img.label}</span>
                  <a href={img.objectUrl} download={img.filename} className="btn-text">
                    저장
                  </a>
                </figcaption>
                <img src={img.objectUrl} alt={img.label} className="preview-img" />
              </figure>
            ))}
          </div>
          <p className="preview-tip">
            모바일에서는 이미지를 길게 눌러 ‘사진에 저장’ 또는 ‘이미지 다운로드’를 선택하실 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
};
