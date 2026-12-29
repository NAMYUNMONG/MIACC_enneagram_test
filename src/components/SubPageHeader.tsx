import React from 'react';

interface SubPageHeaderProps {
  onGoMain: () => void;
  title?: string;
}

export const SubPageHeader: React.FC<SubPageHeaderProps> = ({ onGoMain, title }) => {
  return (
    <div className="subpage-topbar" data-export-hide="true">
      <button type="button" className="btn-back-main" onClick={onGoMain}>
        <span aria-hidden="true">←</span> 메인으로
      </button>
      {title && <span className="subpage-topbar-title">{title}</span>}
    </div>
  );
};
