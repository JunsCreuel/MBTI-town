'use client';

// 자라는 마을: 집터마다 그 동에 사는 사람 수에 맞는 건물을 세운다 (src/shared/buildings.ts).
// 0명 = 울타리 친 빈 집터, 1명 = 단독주택(모델), 2~4명 = 빌라, 5명~ = 아파트.
// 빌라·아파트는 상자와 창문 그림으로 코드에서 만들고, 지붕·포인트 줄은 그 MBTI 색으로 칠한다.
// MBTI 마을마다 큰길 끝에 랜드마크 부지가 있고, 정원이 다 차면 그 마을 타워가 선다.
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { townConfig } from '@/config/game';
import { tokens } from '@/design/tokens';
import { dongName, hasLandmark, tierFor, unitAddress, type BuildingTier } from '@/shared/buildings';
import { DISTRICT, DISTRICTS, type District } from '@/shared/districts';
import { groundHeightAt, type Lot, type PropPlacement } from '@/shared/townMap';
import type { HouseView } from '@/server/scene/service';
import { HOUSE_KEY, LOT_KEY, tagTexture } from './assets';
import { lotKey, useTown } from './context';
import { buildGroup, HOUSE_TAG_FORWARD, HOUSE_TAG_Y, InstancedProps, type PropGroup } from './Props';

const S = tokens.scene;

// ───────── 크기 (칸) ─────────
const VILLA = { w: 2.6, d: 2.2, floor: 1.0, floors: 2 } as const;
const APT = { w: 2.4, d: 2.6, floor: 0.7, floors: 8, base: 0.35 } as const;
const VILLA_H = VILLA.floor * VILLA.floors;
const APT_TOP = APT.base + APT.floor * APT.floors;
/** 건물 이름표 높이 (지붕 위) */
const TAG_Y: Record<BuildingTier, number> = { house: HOUSE_TAG_Y, villa: VILLA_H + 0.75, apartment: APT_TOP + 0.95 };
/** 랜드마크 크기 (층마다 폭·높이) */
const TOWER_TIERS: [number, number][] = [
  [2.8, 2.4],
  [2.2, 4.2],
  [1.65, 3.6],
  [1.15, 2.1],
];

// ───────── 겉면 그림 (창문·층 띠). 마을 색은 지붕·포인트 줄이 따로 입는다 ─────────

interface Region {
  u: number;
  v: number;
  w: number;
  h: number;
}

const ATLAS = 512;

/** 캔버스 사각형 → 텍스처 좌표 (캔버스는 위가 0, 텍스처는 아래가 0) */
const region = (x: number, y: number, w: number, h: number): Region => ({ u: x / ATLAS, v: 1 - (y + h) / ATLAS, w: w / ATLAS, h: h / ATLAS });

/** 창문 줄을 그린다. gap = 가운데를 비울 폭 (포인트 줄 자리) */
function drawFacade(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
  floors: number,
  opts: { wall: string; door?: boolean; gap?: number },
) {
  g.fillStyle = opts.wall;
  g.fillRect(x, y, w, h);
  const fh = h / floors;
  const gap = opts.gap ?? 0;
  const fw = (w - gap) / cols;
  for (let f = 0; f < floors; f++) {
    const fy = y + f * fh;
    g.fillStyle = S.buildingFloorLine;
    g.fillRect(x, fy + fh - fh * 0.08, w, fh * 0.08);
    for (let i = 0; i < cols; i++) {
      const fx = x + i * fw + (gap && i >= cols / 2 ? gap : 0);
      if (opts.door && f === floors - 1 && i === Math.floor(cols / 2)) {
        g.fillStyle = S.buildingDoor;
        g.fillRect(fx + fw * 0.24, fy + fh * 0.18, fw * 0.52, fh * 0.74);
        continue;
      }
      g.fillStyle = S.buildingTrim;
      g.fillRect(fx + fw * 0.14, fy + fh * 0.16, fw * 0.72, fh * 0.6);
      const gr = g.createLinearGradient(0, fy + fh * 0.2, 0, fy + fh * 0.72);
      gr.addColorStop(0, S.buildingGlass);
      gr.addColorStop(1, S.buildingGlassDeep);
      g.fillStyle = gr;
      g.fillRect(fx + fw * 0.2, fy + fh * 0.21, fw * 0.6, fh * 0.5);
    }
  }
}

function atlasTexture(draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = ATLAS;
  const g = c.getContext('2d')!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** 상자 (바닥이 0). 면마다 그림의 다른 칸을 붙인다: 옆면, 위, 앞·뒤 */
function atlasBox(w: number, h: number, d: number, side: Region, top: Region, front: Region): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // BoxGeometry 면 순서: +x, -x, +y, -y, +z(앞), -z(뒤), 면마다 꼭짓점 4개
  const faces = [side, side, top, top, front, front];
  for (let f = 0; f < 6; f++) {
    const r = faces[f];
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, r.u + uv.getX(i) * r.w, r.v + uv.getY(i) * r.h);
    }
  }
  g.translate(0, h / 2, 0);
  return g;
}

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);

type Part = PropGroup['parts'][number];
const IDENTITY = new THREE.Matrix4();
const part = (geometry: THREE.BufferGeometry, material: THREE.Material, tint = false): Part => ({ geometry, material, local: IDENTITY, tint });

interface Kit {
  villa: Part[];
  apartment: Part[];
  site: Part[];
  /** 랜드마크 층 벽 (창문) */
  towerWall: THREE.Material;
  trim: THREE.Material;
}

let kit: Kit | null = null;

/** 건물 부품 (한 번만 만들고 같이 쓴다) */
function buildingKit(): Kit {
  if (kit) return kit;
  const plain = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const tintMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
  const roof = plain(S.buildingRoof);
  const base = plain(S.buildingBase);
  const tank = plain(S.buildingTank);
  const trim = plain(S.buildingTrim);

  // 빌라: 앞(3칸 × 2층, 문), 옆(2칸 × 2층), 위
  const vFront = { x: 0, y: 0, w: 320, h: 256 };
  const vSide = { x: 320, y: 0, w: 192, h: 256 };
  const vTop = { x: 0, y: 320, w: 64, h: 64 };
  const villaTex = atlasTexture((g) => {
    drawFacade(g, vFront.x, vFront.y, vFront.w, vFront.h, 3, VILLA.floors, { wall: S.buildingWall, door: true });
    drawFacade(g, vSide.x, vSide.y, vSide.w, vSide.h, 2, VILLA.floors, { wall: S.buildingWallSide });
    g.fillStyle = S.buildingRoof;
    g.fillRect(vTop.x, vTop.y, vTop.w, vTop.h);
  });
  const villaMat = new THREE.MeshStandardMaterial({ map: villaTex, roughness: 0.9 });
  const vr = (r: typeof vFront) => region(r.x, r.y, r.w, r.h);
  const villa: Part[] = [
    part(atlasBox(VILLA.w, VILLA_H, VILLA.d, vr(vSide), vr(vTop), vr(vFront)), villaMat),
    part(box(VILLA.w + 0.3, 0.18, VILLA.d + 0.3, 0, VILLA_H), tintMat, true),
    part(box(0.8, 0.4, 0.7, 0.55, VILLA_H + 0.18, -0.35), roof),
    part(box(1.0, 0.08, 0.45, 0, 0.92, VILLA.d / 2 + 0.22), tintMat, true),
  ];

  // 아파트: 앞(가운데 포인트 줄 양쪽으로 한 칸씩 × 8층), 옆(2칸 × 8층), 위
  const aFront = { x: 0, y: 0, w: 200, h: 512 };
  const aSide = { x: 210, y: 0, w: 220, h: 512 };
  const aTop = { x: 440, y: 0, w: 64, h: 64 };
  const aptTex = atlasTexture((g) => {
    drawFacade(g, aFront.x, aFront.y, aFront.w, aFront.h, 2, APT.floors, { wall: S.buildingWall, gap: 30 });
    drawFacade(g, aSide.x, aSide.y, aSide.w, aSide.h, 2, APT.floors, { wall: S.buildingWallSide });
    g.fillStyle = S.buildingRoof;
    g.fillRect(aTop.x, aTop.y, aTop.w, aTop.h);
  });
  const aptMat = new THREE.MeshStandardMaterial({ map: aptTex, roughness: 0.9 });
  const ar = (r: typeof aFront) => region(r.x, r.y, r.w, r.h);
  const bodyH = APT.floor * APT.floors;
  const apartment: Part[] = [
    part(box(APT.w + 0.16, APT.base, APT.d + 0.16), base),
    part(atlasBox(APT.w, bodyH, APT.d, ar(aSide), ar(aTop), ar(aFront)).translate(0, APT.base, 0), aptMat),
    part(box(0.34, bodyH, 0.06, 0, APT.base, APT.d / 2 + 0.03), tintMat, true),
    part(box(APT.w + 0.22, 0.22, APT.d + 0.22, 0, APT_TOP), tintMat, true),
    part(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 10).translate(-0.6, APT_TOP + 0.47, 0), tank),
    part(box(0.8, 0.55, 0.8, 0.55, APT_TOP + 0.22, 0), roof),
  ];

  // 랜드마크 부지: 돌 바닥 + 마을 색 말뚝 네 개
  const site: Part[] = [
    part(box(3.2, 0.16, 3.2), base),
    ...[
      [-1.4, -1.4],
      [1.4, -1.4],
      [-1.4, 1.4],
      [1.4, 1.4],
    ].map(([x, z]) => part(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 8).translate(x, 0.5, z), tintMat, true)),
  ];

  // 랜드마크 층 벽: 3칸 창문
  const towerTex = atlasTexture((g) => drawFacade(g, 0, 0, ATLAS, ATLAS, 3, 6, { wall: S.buildingWall }));
  const towerWall = new THREE.MeshStandardMaterial({ map: towerTex, roughness: 0.6 });

  kit = { villa, apartment, site, towerWall, trim };
  return kit;
}

/** 코드로 만든 부품들로 소품 묶음을 만든다 (InstancedProps가 그린다: 가리면 흐려지고, 누를 수 있다) */
function kitGroup(key: string, parts: Part[], placements: PropPlacement[]): PropGroup {
  const bounds = new THREE.Box3();
  for (const p of parts) {
    p.geometry.computeBoundingBox();
    bounds.union(p.geometry.boundingBox!);
  }
  return {
    key,
    placements,
    parts,
    tall: bounds.max.y - bounds.min.y > 1.4,
    halfWidth: (bounds.max.x - bounds.min.x) / 2,
    cutaway: false,
  };
}

/** 마을마다 사는 사람 수 (지금 화면에 있는 집 기준) */
export function residentsByDistrict(houses: ReadonlyMap<string, readonly HouseView[]>): Record<District, number> {
  const c = Object.fromEntries(DISTRICTS.map((d) => [d, 0])) as Record<District, number>;
  for (const list of houses.values()) for (const h of list) c[h.district]++;
  return c;
}

/** 집터마다 건물. 집을 누르면 문 앞으로 걸어가고 집 카드가 열린다 */
export function Buildings() {
  const { map, assets, houses, onHouse } = useTown();
  const { groups, lotsByGroup, sites, towers } = useMemo(() => {
    const k = buildingKit();
    const all = Object.values(map.lots).flat();
    const byTier: Record<BuildingTier | 'empty', Lot[]> = { empty: [], house: [], villa: [], apartment: [] };
    for (const l of all) byTier[tierFor(houses.get(lotKey(l))?.length ?? 0) ?? 'empty'].push(l);
    const toPlacement = (key: string) => (l: Lot): PropPlacement => ({ key, x: l.x, z: l.z, yaw: l.yaw, district: l.district });
    const counts = residentsByDistrict(houses);
    const sites: PropPlacement[] = [];
    const towers: { district: District; x: number; z: number; yaw: number }[] = [];
    for (const d of DISTRICTS) {
      const t = map.towers[d];
      if (!t) continue;
      if (hasLandmark(counts[d])) towers.push({ district: d, ...t });
      else sites.push({ key: 'building.site', x: t.x, z: t.z, yaw: t.yaw, district: d });
    }
    return {
      groups: [
        buildGroup(HOUSE_KEY, byTier.house.map(toPlacement(HOUSE_KEY)), assets),
        buildGroup(LOT_KEY, byTier.empty.map(toPlacement(LOT_KEY)), assets),
        kitGroup('building.villa', k.villa, byTier.villa.map(toPlacement('building.villa'))),
        kitGroup('building.apartment', k.apartment, byTier.apartment.map(toPlacement('building.apartment'))),
      ],
      lotsByGroup: [byTier.house, byTier.empty, byTier.villa, byTier.apartment],
      sites: kitGroup('building.site', k.site, sites),
      towers,
    };
  }, [map, assets, houses]);

  return (
    <>
      {groups.map((g, i) =>
        g.placements.length ? <InstancedProps key={`${g.key}:${g.placements.length}`} group={g} onPick={(n) => onHouse(lotsByGroup[i][n])} /> : null,
      )}
      {sites.placements.length > 0 && <InstancedProps key={`site:${sites.placements.length}`} group={sites} />}
      {towers.map((t) => (
        <Landmark key={t.district} {...t} />
      ))}
      <BuildingTags />
    </>
  );
}

/** 그 마을 MBTI가 적힌 꼭대기 간판 그림 */
function signTexture(district: District): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = tokens.district[district];
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = S.buildingTrim;
  g.font = `900 170px ${tokens.font.base}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(DISTRICT[district].short, 256, 136);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 정원을 채운 마을의 랜드마크 타워 (층마다 좁아지고, 꼭대기에 MBTI 간판·첨탑·별) */
function Landmark({ district, x, z, yaw }: { district: District; x: number; z: number; yaw: number }) {
  const { map } = useTown();
  const k = buildingKit();
  const parts = useMemo(() => {
    const color = new THREE.Color(tokens.district[district]);
    const light = color.clone().lerp(new THREE.Color(S.buildingTrim), 0.5);
    const tinted = new THREE.MeshStandardMaterial({ map: (k.towerWall as THREE.MeshStandardMaterial).map, color: light, roughness: 0.5, metalness: 0.15 });
    const sign = signTexture(district);
    const signMat = new THREE.MeshStandardMaterial({ map: sign, emissive: S.buildingTrim, emissiveMap: sign, emissiveIntensity: 0.3 });
    const star = new THREE.MeshStandardMaterial({ color: S.towerStar, emissive: S.towerStar, emissiveIntensity: 0.8 });
    let y = 0;
    const meshes: { geometry: THREE.BufferGeometry; material: THREE.Material | THREE.Material[]; y: number }[] = [];
    TOWER_TIERS.forEach(([w, h], i) => {
      meshes.push({ geometry: new THREE.BoxGeometry(w, h, w), material: i % 2 ? tinted : k.towerWall, y: y + h / 2 });
      meshes.push({ geometry: new THREE.BoxGeometry(w + 0.25, 0.16, w + 0.25), material: k.trim, y: y + h + 0.08 });
      y += h + 0.16;
    });
    meshes.push({ geometry: new THREE.BoxGeometry(1.7, 0.85, 1.7), material: [signMat, signMat, k.trim, k.trim, signMat, signMat], y: y + 0.42 });
    meshes.push({ geometry: new THREE.ConeGeometry(0.22, 2.0, 8), material: k.trim, y: y + 0.85 + 1.0 });
    meshes.push({ geometry: new THREE.SphereGeometry(0.2, 12, 12), material: star, y: y + 0.85 + 2.1 });
    return { meshes, dispose: [tinted, signMat, star, sign] };
  }, [district, k]);
  useEffect(
    () => () => {
      for (const m of parts.meshes) m.geometry.dispose();
      for (const d of parts.dispose) d.dispose();
    },
    [parts],
  );
  return (
    <group position={[x, groundHeightAt(map, x, z), z]} rotation={[0, yaw, 0]}>
      {parts.meshes.map((m, i) => (
        <mesh key={i} geometry={m.geometry} material={m.material} position={[0, m.y, 0]} castShadow receiveShadow />
      ))}
    </group>
  );
}

/** 건물·랜드마크 부지 위 이름표. 가까운 것만 보인다 */
function BuildingTags() {
  const { map, houses, input } = useTown();
  const tags = useMemo(() => {
    const out: { key: string; x: number; z: number; tag: ReturnType<typeof tagTexture>; pos: readonly [number, number, number]; far: number }[] = [];
    for (const l of Object.values(map.lots).flat()) {
      const list = houses.get(lotKey(l)) ?? [];
      const tier = tierFor(list.length);
      if (!tier) continue;
      const mine = list.find((h) => h.mine);
      const color = tokens.district[l.district];
      let tag: ReturnType<typeof tagTexture> | null = null;
      if (mine) tag = tagTexture('내 집', color, true, `${DISTRICT[l.district].short} ${unitAddress(l.index, mine.unit)}`);
      else if (tier === 'house') {
        const h = list[0];
        if (h.name) tag = tagTexture(`${h.name}의 집`, h.friend ? tokens.color.accent : color, false, h.insta ? '입주 대기' : '');
      } else tag = tagTexture(`${DISTRICT[l.district].short} ${dongName(l.index)}`, color, false, `${list.length}세대`);
      if (!tag) continue;
      const forward = tier === 'house' ? HOUSE_TAG_FORWARD : 0;
      const x = l.x + Math.sin(l.yaw) * forward;
      const z = l.z + Math.cos(l.yaw) * forward;
      out.push({ key: lotKey(l), x: l.x, z: l.z, tag, pos: [x, groundHeightAt(map, l.x, l.z) + TAG_Y[tier], z], far: mine ? 1.6 : tier === 'apartment' ? 1.5 : 1 });
    }
    const counts = residentsByDistrict(houses);
    for (const d of DISTRICTS) {
      const t = map.towers[d];
      if (!t) continue;
      const done = hasLandmark(counts[d]);
      const tag = tagTexture(done ? `${DISTRICT[d].short} 랜드마크` : `${DISTRICT[d].short} 랜드마크 부지`, tokens.district[d], false, done ? '완공!' : `${counts[d]} / ${townConfig.residentsPerDistrict}명이면 완공`);
      const top = done ? TOWER_TIERS.reduce((a, [, h]) => a + h + 0.16, 0) + 3.6 : 1.5;
      out.push({ key: `${d}.tower`, x: t.x, z: t.z, tag, pos: [t.x, groundHeightAt(map, t.x, t.z) + top, t.z], far: done ? 3 : 1.4 });
    }
    return out;
  }, [map, houses]);
  const refs = useRef<(THREE.Sprite | null)[]>([]);

  useFrame(() => {
    const walking = input.view === 'walk';
    tags.forEach((t, i) => {
      const s = refs.current[i];
      if (!s) return;
      const d = Math.hypot(t.x - input.self.x, t.z - input.self.z);
      s.visible = walking && d < townConfig.nameplateDistance * t.far;
    });
  });

  return (
    <>
      {tags.map((t, i) => (
        <sprite
          key={t.key}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={t.pos}
          scale={[0.34 * t.tag.rel * t.tag.aspect, 0.34 * t.tag.rel, 1]}
          renderOrder={900}
          visible={false}
        >
          <spriteMaterial map={t.tag.texture} depthTest={false} depthWrite={false} transparent />
        </sprite>
      ))}
    </>
  );
}
