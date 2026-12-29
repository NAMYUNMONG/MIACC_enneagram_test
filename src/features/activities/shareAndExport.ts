export function buildProgramShareUrl(hashPath: string): string {
  const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
  return `${window.location.origin}${window.location.pathname}${normalized}`;
}

export interface ShareLinkOutcome {
  status: 'shared' | 'copied' | 'manual';
  url: string;
  message: string;
}

export async function shareProgramStartLink(
  title: string,
  hashPath: string
): Promise<ShareLinkOutcome> {
  const url = buildProgramShareUrl(hashPath);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `${title} · 미아중앙감리교회 청년부 2026년 송년행사`,
        text: `${title} 프로그램에 함께 참여해 보세요.`,
        url
      });
      return {
        status: 'shared',
        url,
        message: '프로그램 시작 링크를 공유했습니다. (개인 결과는 포함되지 않습니다)'
      };
    } catch {
      // 사용자 취소 또는 공유 실패 시 복사로 폴백
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return {
        status: 'copied',
        url,
        message: '프로그램 시작 주소가 복사되었습니다. (개인 결과는 포함되지 않습니다)'
      };
    } catch {
      // 수동 복사로 폴백
    }
  }

  return {
    status: 'manual',
    url,
    message: '아래 프로그램 주소를 직접 선택해 복사해 주세요.'
  };
}
