import { describe, expect, it } from 'vitest';
import { townConfig } from '@/config/game';
import { dongName, hasLandmark, slotOrder, tierFor, unitAddress, unitName } from './buildings';

/** 앞에서 n명이 들어왔을 때 동마다 사는 사람 수 */
const occupancy = (n: number) => {
  const c = Array(townConfig.lotsPerDistrict).fill(0);
  for (const s of slotOrder().slice(0, n)) c[s.lot]++;
  return c;
};

describe('마을 건물 (동·호수)', () => {
  it('정원만큼 칸이 있고 같은 동·호수가 두 번 나오지 않는다', () => {
    const slots = slotOrder();
    expect(slots).toHaveLength(townConfig.residentsPerDistrict);
    expect(new Set(slots.map((s) => `${s.lot}.${s.unit}`)).size).toBe(slots.length);
    expect(slots.every((s) => s.lot >= 0 && s.lot < townConfig.lotsPerDistrict && s.unit >= 0)).toBe(true);
  });

  it('처음 8명은 동마다 한 명씩, 다음은 앞 동부터 빌라가 된다', () => {
    expect(occupancy(8).map(tierFor)).toEqual(Array(8).fill('house'));
    expect(occupancy(3).map(tierFor)).toEqual(['house', 'house', 'house', null, null, null, null, null]);
    // 9번째 사람: 101동이 빌라
    expect(occupancy(9).map(tierFor)).toEqual(['villa', ...Array(7).fill('house')]);
    expect(occupancy(32).map(tierFor)).toEqual(Array(8).fill('villa'));
  });

  it('33번째부터 앞 동부터 아파트가 올라가고, 정원이 차면 모든 동이 아파트다', () => {
    expect(occupancy(33).map(tierFor)).toEqual(['apartment', ...Array(7).fill('villa')]);
    expect(occupancy(townConfig.residentsPerDistrict).map(tierFor)).toEqual(Array(8).fill('apartment'));
    expect(occupancy(townConfig.residentsPerDistrict).reduce((a, b) => a + b, 0)).toBe(townConfig.residentsPerDistrict);
  });

  it('사람이 빠지면 건물이 내려앉는다', () => {
    expect(tierFor(0)).toBeNull();
    expect(tierFor(1)).toBe('house');
    expect(tierFor(4)).toBe('villa');
    expect(tierFor(5)).toBe('apartment');
  });

  it('동·호수 이름', () => {
    expect(dongName(0)).toBe('101동');
    expect(unitName(0)).toBe('101호');
    expect(unitName(1)).toBe('102호');
    expect(unitName(4)).toBe('301호');
    expect(unitAddress(3, 5)).toBe('104동 302호');
    expect(hasLandmark(99)).toBe(false);
    expect(hasLandmark(100)).toBe(true);
  });
});
