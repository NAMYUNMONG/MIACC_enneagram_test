import { describe, expect, it, vi } from 'vitest';
import { getPilotConfig, submitPilotResponse } from '../lib/collection';
import type { AnswersMap, EnneagramTypeId } from '../lib/types';

describe('선택적 파일럿 데이터 수집 안전성', () => {
  const dummyParams = {
    responseId: '00000000-0000-0000-0000-000000000001',
    answers: { Q001: 3 } as AnswersMap,
    order: ['Q001'],
    activeSeconds: 60,
    typeScores: { 1: 27, 2: 27, 3: 27, 4: 27, 5: 27, 6: 27, 7: 27, 8: 27, 9: 27 } as Record<
      EnneagramTypeId,
      number
    >
  };

  it('기본 설정(비활성) 및 미동의 시 응답 전송 0건 보장', async () => {
    const fetchMock = vi.fn();
    const disabledConfig = getPilotConfig({});
    expect(disabledConfig.enabled).toBe(false);

    const r1 = await submitPilotResponse(
      { ...dummyParams, consent: true },
      disabledConfig,
      fetchMock as unknown as typeof fetch
    );
    expect(r1.skipped).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();

    const enabledConfig = getPilotConfig({
      VITE_PILOT_ENDPOINT: 'https://example.invalid/api',
      VITE_PILOT_OPERATOR: '테스트 운영자',
      VITE_PILOT_PURPOSE: '문항 신뢰도 분석',
      VITE_PILOT_RETENTION: '6개월',
      VITE_PILOT_CONTACT: 'pilot@example.invalid'
    });
    expect(enabledConfig.enabled).toBe(true);

    const r2 = await submitPilotResponse(
      { ...dummyParams, consent: false },
      enabledConfig,
      fetchMock as unknown as typeof fetch
    );
    expect(r2.skipped).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('전송 실패 시 예외를 던지지 않고 실패 상태 반환(결과 열람 차단 안 함)', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('network down'));
    const enabledConfig = getPilotConfig({
      VITE_PILOT_ENDPOINT: 'https://example.invalid/api',
      VITE_PILOT_OPERATOR: '테스트 운영자',
      VITE_PILOT_PURPOSE: '문항 신뢰도 분석',
      VITE_PILOT_RETENTION: '6개월',
      VITE_PILOT_CONTACT: 'pilot@example.invalid'
    });

    const res = await submitPilotResponse(
      { ...dummyParams, consent: true },
      enabledConfig,
      fetchMock as unknown as typeof fetch
    );
    expect(res.ok).toBe(false);
    expect(res.errorMessage).toContain('network down');
  });
});
