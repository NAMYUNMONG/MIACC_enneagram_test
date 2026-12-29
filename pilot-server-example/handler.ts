/**
 * 선택적 파일럿 응답 수집 서버 API 핸들러 예시 (Node.js / Serverless Function)
 * - 서버 비밀키와 DB 연결 문자열은 반드시 서버 전용 환경변수에만 보관하세요.
 * - 브라우저 코드나 VITE_ 환경변수에 비밀키를 넣지 마세요.
 */

export interface IncomingPilotPayload {
  responseId: string;
  version: string;
  consent: boolean;
  answers: Record<string, number>;
  order: string[];
  activeSeconds: number;
  resonanceRating?: number;
  retestCode?: string;
}

export function validateAndRecalculate(payload: IncomingPilotPayload) {
  if (!payload || payload.consent !== true) {
    throw new Error('동의 여부가 확인되지 않았습니다.');
  }
  if (payload.version !== '1.0') {
    throw new Error('지원하지 않는 검사 버전입니다.');
  }
  if (!payload.responseId || typeof payload.responseId !== 'string') {
    throw new Error('응답 ID가 누락되었습니다.');
  }
  if (!payload.answers || Object.keys(payload.answers).length !== 81) {
    throw new Error('81문항 전체 응답이 필요합니다.');
  }

  const recalculated: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0
  };

  for (let i = 1; i <= 81; i++) {
    const id = `Q${String(i).padStart(3, '0')}`;
    const v = payload.answers[id];
    if (!Number.isInteger(v) || v < 1 || v > 5) {
      throw new Error(`유효하지 않은 문항 응답: ${id}`);
    }
    const type = Math.floor((i - 1) / 9) + 1;
    recalculated[type] += v;
  }

  return {
    responseId: payload.responseId,
    version: payload.version,
    consent: true,
    answers: payload.answers,
    order: payload.order,
    activeSeconds: Math.max(0, Math.floor(payload.activeSeconds || 0)),
    typeScores: recalculated,
    resonanceRating: payload.resonanceRating ?? null,
    retestCode: payload.retestCode ? String(payload.retestCode).slice(0, 32) : null
  };
}
