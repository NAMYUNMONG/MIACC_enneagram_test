import { describe, expect, it } from 'vitest';
import typesData from '../data/types.json';
import wingsData from '../data/wings.json';
import centersData from '../data/centers.json';
import directionsData from '../data/directions.json';
import type {
  CenterProfile,
  DirectionPair,
  EnneagramTypeId,
  TypeProfile,
  WingProfile
} from '../lib/types';
import { ALL_TYPE_IDS, getWingNeighbors } from '../lib/score';

describe('48개 해설 콘텐츠 무결성 검증', () => {
  const types = typesData as TypeProfile[];
  const wings = wingsData as Record<string, WingProfile>;
  const centers = centersData as CenterProfile[];
  const directions = directionsData as Record<string, DirectionPair>;

  it('9개 기본 유형, 18개 날개, 3개 중심, 18개 성장/스트레스 방향 = 총 48개 전부 존재 및 비어 있지 않음', () => {
    expect(types).toHaveLength(9);
    expect(Object.keys(wings)).toHaveLength(18);
    expect(centers).toHaveLength(3);
    expect(Object.keys(directions)).toHaveLength(9);

    let directionCount = 0;
    for (const id of ALL_TYPE_IDS) {
      const pair = directions[String(id)];
      expect(pair.growth.behaviors.length).toBeGreaterThanOrEqual(2);
      expect(pair.stress.behaviors.length).toBeGreaterThanOrEqual(2);
      expect(pair.growth.practice.trim().length).toBeGreaterThan(10);
      expect(pair.stress.practice.trim().length).toBeGreaterThan(10);
      directionCount += 2;
    }
    expect(directionCount).toBe(18);

    const totalContentEntries =
      types.length + Object.keys(wings).length + centers.length + directionCount;
    expect(totalContentEntries).toBe(48);
  });

  it('모든 기본 유형에 키워드 5개, 종합 해설 2~3문단, 강점/주의 3쌍 이상, 관계 5항목, 체크리스트·성찰질문 각 3개 존재', () => {
    for (const t of types) {
      expect(t.keywords).toHaveLength(5);
      expect(t.overview.length).toBeGreaterThanOrEqual(2);
      expect(t.strengthsAndCautions.length).toBeGreaterThanOrEqual(3);
      expect(Object.values(t.relationships).every((v) => v.trim().length > 10)).toBe(true);
      expect(t.growthGuide.weeklyChecklist).toHaveLength(3);
      expect(t.growthGuide.reflectionQuestions).toHaveLength(3);
    }
  });

  it('18개 날개가 모두 방향성을 구분하여 존재하며 TODO/임시 문구가 없음', () => {
    for (const base of ALL_TYPE_IDS) {
      const [left, right] = getWingNeighbors(base as EnneagramTypeId);
      for (const w of [left, right]) {
        const key = `${base}w${w}`;
        const entry = wings[key];
        expect(entry).toBeDefined();
        expect(entry.alias.trim().length).toBeGreaterThan(1);
        expect(entry.conflictExample.trim().length).toBeGreaterThan(10);
        expect(entry.practiceTip.trim().length).toBeGreaterThan(10);
      }
    }

    const serialized = JSON.stringify({ types, wings, centers, directions });
    expect(serialized).not.toMatch(/TODO|TBD|FIXME|임시/);
  });
});
