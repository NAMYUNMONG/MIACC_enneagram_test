import type { AnswersMap, EnneagramTypeId } from './types';
import { TEST_VERSION } from './score';

export interface PilotCollectionConfig {
  enabled: boolean;
  endpointUrl: string;
  operatorName: string;
  purpose: string;
  retentionPeriod: string;
  contactEmail: string;
}

export interface PilotSubmissionPayload {
  responseId: string;
  version: string;
  consent: true;
  answers: AnswersMap;
  order: string[];
  activeSeconds: number;
  typeScores: Record<EnneagramTypeId, number>;
  resonanceRating?: 1 | 2 | 3 | 4 | 5;
  retestCode?: string;
}

export interface PilotSubmissionResult {
  ok: boolean;
  skipped?: boolean;
  errorMessage?: string;
}

/**
 * 기본 배포는 외부 응답 전송이 없는 개인용 모드입니다.
 * 운영자·수집 목적·보관 기간·문의처와 승인된 서버 엔드포인트가
 * 모두 환경변수로 설정된 경우에만 파일럿 수집 UI를 활성화합니다.
 */
export function getPilotConfig(
  env: Record<string, string | undefined> = import.meta.env as Record<string, string | undefined>
): PilotCollectionConfig {
  const endpointUrl = (env.VITE_PILOT_ENDPOINT || '').trim();
  const operatorName = (env.VITE_PILOT_OPERATOR || '').trim();
  const purpose = (env.VITE_PILOT_PURPOSE || '').trim();
  const retentionPeriod = (env.VITE_PILOT_RETENTION || '').trim();
  const contactEmail = (env.VITE_PILOT_CONTACT || '').trim();

  const enabled = Boolean(
    endpointUrl && operatorName && purpose && retentionPeriod && contactEmail
  );

  return {
    enabled,
    endpointUrl,
    operatorName,
    purpose,
    retentionPeriod,
    contactEmail
  };
}

export function generateResponseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `resp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function submitPilotResponse(
  params: {
    consent: boolean;
    responseId: string;
    answers: AnswersMap;
    order: string[];
    activeSeconds: number;
    typeScores: Record<EnneagramTypeId, number>;
    resonanceRating?: 1 | 2 | 3 | 4 | 5;
    retestCode?: string;
  },
  config: PilotCollectionConfig = getPilotConfig(),
  fetchImpl: typeof fetch = fetch
): Promise<PilotSubmissionResult> {
  // 비활성 상태이거나 미동의 시 네트워크 요청 0건 보장
  if (!config.enabled || !params.consent) {
    return { ok: false, skipped: true };
  }

  const payload: PilotSubmissionPayload = {
    responseId: params.responseId,
    version: TEST_VERSION,
    consent: true,
    answers: params.answers,
    order: params.order,
    activeSeconds: params.activeSeconds,
    typeScores: params.typeScores,
    ...(params.resonanceRating ? { resonanceRating: params.resonanceRating } : {}),
    ...(params.retestCode?.trim() ? { retestCode: params.retestCode.trim() } : {})
  };

  try {
    const res = await fetchImpl(config.endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      return {
        ok: false,
        errorMessage: `서버 응답 오류 (${res.status})`
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      errorMessage:
        err instanceof Error ? err.message : '네트워크 연결 오류로 전송에 실패했습니다.'
    };
  }
}
