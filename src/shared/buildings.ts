// 마을이 자라는 규칙: MBTI 마을마다 집터 8곳(101동~108동)에 주민이 호수로 들어가고,
// 한 동에 사는 사람 수에 따라 건물이 단독주택 → 빌라 → 아파트로 올라간다.
// 정원(100명)이 다 차면 그 마을 끝에 랜드마크 타워가 선다.
// 서버(호수 배정)·마을 화면(건물 모양)·릴스 도구가 같이 쓴다.
import { townConfig } from '../config/game';

export type BuildingTier = 'house' | 'villa' | 'apartment';

export interface Slot {
  /** 동 번호 (0부터 = 101동) */
  lot: number;
  /** 동 안의 호수 번호 (0부터 = 101호) */
  unit: number;
}

/**
 * 입주 순서대로 늘어선 칸 (정원만큼).
 * 1~8번째: 8개 동에 한 명씩 (단독주택)
 * 9~32번째: 앞 동부터 세 명씩 더 (4세대 빌라)
 * 33번째~: 앞 동부터 아파트로 (앞 동에 하나씩 더 들어가 정원에서 모두 아파트가 되게 나눈다)
 */
export function slotOrder(lots = townConfig.lotsPerDistrict, capacity = townConfig.residentsPerDistrict): Slot[] {
  const out: Slot[] = [];
  for (let k = 0; k < lots && out.length < capacity; k++) out.push({ lot: k, unit: 0 });
  const villaExtra = townConfig.villaUnits - 1;
  for (let lot = 0; lot < lots; lot++) for (let u = 1; u <= villaExtra && out.length < capacity; u++) out.push({ lot, unit: u });
  const rest = Math.max(0, capacity - out.length);
  const base = Math.floor(rest / lots);
  const extra = rest % lots;
  for (let lot = 0; lot < lots; lot++) {
    const n = base + (lot < extra ? 1 : 0);
    for (let i = 0; i < n; i++) out.push({ lot, unit: townConfig.villaUnits + i });
  }
  return out;
}

/** 한 동에 사는 사람 수 → 건물 모양 (0명이면 빈 집터) */
export function tierFor(residents: number): BuildingTier | null {
  if (residents <= 0) return null;
  if (residents === 1) return 'house';
  if (residents <= townConfig.villaUnits) return 'villa';
  return 'apartment';
}

/** 동 이름 (집터 0 → "101동") */
export const dongName = (lot: number) => `${101 + lot}동`;

/** 호수 이름 (한 층에 두 집: 0 → "101호", 1 → "102호", 2 → "201호") */
export const unitName = (unit: number) => `${Math.floor(unit / 2) + 1}0${(unit % 2) + 1}호`;

/** 동·호수 주소 ("101동 302호") */
export const unitAddress = (lot: number, unit: number) => `${dongName(lot)} ${unitName(unit)}`;

/** 그 마을에 랜드마크가 서는지 (정원을 다 채웠을 때) */
export const hasLandmark = (residents: number) => residents >= townConfig.residentsPerDistrict;
