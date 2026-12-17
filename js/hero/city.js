// Kota Benang: dunia Pasukan Tapak. Kota rajut di senja ungu, dengan benang-benang yang tertarik ke langit
// menuju Menara Benang milik Profesor Meong. Di sini anjing-anjing memakai baju hero dan bertarung (battle.js).
// Pintu masuknya rumah anjing bercahaya di Taman.

import * as THREE from 'three';
import { GOLD, CREAM, add, ball, bake, bead, box, createFestival, eyes, noise, oneOf, part, rod, solid, swell, textBoard } from '../world/festival.js';
import { buildBush } from '../world/festival-props.js';

export const HERO_CITY = { width: 20, depth: 14 };

/**
 * Tempat bertarung. Di layar lebar (laptop) menyamping: pahlawan di kiri, musuh di kanan.
 * Di layar tegak (HP) depan-belakang: pahlawan di depan membelakangi kamera, musuh di seberang jalan.
 * face: arah hadap pahlawan, toward: arah dari musuh ke pahlawan (untuk tempat berhenti saat menyerang).
 */
export const ARENAS = {
  wide: {
    heroes: [{ x: -1.9, z: 0.5 }, { x: -1.35, z: 1.25 }, { x: -2.05, z: 2.0 }, { x: -1.4, z: 2.75 }],
    foes: [{ x: 1.5, z: 0.8 }, { x: 2.15, z: 1.75 }, { x: 1.45, z: 2.6 }],
    boss: { x: 1.9, z: 1.6 },
    mama: { x: -3.3, z: 0.6, yaw: 1.1 }, bapak: { x: -3.45, z: 1.75, yaw: 1.3 },
    hostage: { x: 3.0, z: 1.05 },
    face: Math.PI / 2, toward: [-1, 0],
    camera: { target: [-0.4, 0.3, 1.6], height: 4.2, span: 3.6 },
  },
  tall: {
    heroes: [{ x: -1.05, z: 2.55 }, { x: -0.35, z: 2.95 }, { x: 0.35, z: 2.95 }, { x: 1.05, z: 2.55 }],
    foes: [{ x: -0.85, z: 0.35 }, { x: 0, z: 0.05 }, { x: 0.85, z: 0.35 }],
    boss: { x: 0, z: 0.1 },
    mama: { x: -1.85, z: 1.35, yaw: 1.3 }, bapak: { x: 1.85, z: 1.35, yaw: -1.3 },
    hostage: { x: 0.2, z: -1.35 },
    face: Math.PI, toward: [0, 1],
    camera: { target: [0, 0.2, 1.45], height: 4.6, span: 1.6 },
  },
};
export const ARENA = ARENAS.wide;

function floorPaint(x, z) {
  // Jalan aspal dengan garis kuning putus-putus, trotoar di kiri dan kanannya.
  if (z > -1.6 && z < 4.4) {
    if (Math.abs(z - 1.4) < 0.07 && Math.floor((x + 20) / 0.9) % 2 === 0) return GOLD;
    if (x > 4.6 && x < 5.8 && Math.floor((z + 20) / 0.35) % 2 === 0) return CREAM;
    return noise(x * 2, z * 2) > 0.3 ? 0x4a4658 : 0x3d3a4c;
  }
  if (z > -2.4 && z <= -1.6 || z >= 4.4 && z < 5.2) return Math.floor((x + 20) / 0.6) % 2 ? 0xb9a9c9 : 0xa898ba;
  return noise(x * 1.3, z * 1.3) > 0.2 ? 0x6a5a86 : 0x5e5078;
}

/** Gedung rajut berjendela. Sebagian jendela menyala. */
function buildTower(width, height, main, seed) {
  const group = new THREE.Group();
  const paint = ({ p }) => {
    const fx = (((p.x + 10) % 0.42) + 0.42) % 0.42 / 0.42;
    const fy = (p.y % 0.5) / 0.5;
    if (p.y > 0.35 && p.y < height - 0.2 && fx > 0.25 && fx < 0.75 && fy > 0.3 && fy < 0.78) {
      return noise(Math.floor(p.x / 0.42) + seed, Math.floor(p.y / 0.5) * 3) > 0.1 ? 0xffd97a : 0x2a2440;
    }
    return main;
  };
  box(group, [width, height, 1.2], paint, { gauge: 0.11 });
  box(group, [width + 0.12, 0.14, 1.32], 0x2a2440, { at: [0, height, 0], gauge: 0.08 });
  return bake(group);
}

/** Menara Benang: gulungan benang raksasa bertelinga kucing, sarang Profesor Meong. */
function buildYarnTower() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 2.5, 0], [0, 5, 0]], [0.9, 0.75, 0.6], ({ row }) => (row % 3 ? 0x7a3fa8 : 0x5a2a80), { side: [1, 0, 0], gauge: 0.18, rows: 14 });
  const spool = part(group, 0, 6.2, 0);
  add(spool, ball(1.5, ({ row, col }) => ((row + col) % 4 < 2 ? 0xd94a8c : 0xb83a76), { gauge: 0.2, stitch: 'curl' }));
  [-1, 1].forEach((k) => solid(spool, new THREE.ConeGeometry(0.5, 0.9, 4), 0x5a2a80, [k * 0.85, 1.45, 0]).rotation.z = -k * 0.35);
  // Mata kucing yang menyala
  [-1, 1].forEach((k) => solid(spool, new THREE.SphereGeometry(0.22, 14, 10), 0xf5e04a, [k * 0.5, 0.3, 1.35], 'glow').scale.set(1, 0.55, 0.4));
  bake(group, [spool]);
  group.userData = { spool };
  return group;
}

/** Rumah anjing portal: atap biru, pintu berisi pusaran cahaya. userData: swirl */
export function buildPortal(label = 'Kota Benang') {
  const group = new THREE.Group();
  box(group, [1.25, 0.9, 1.05], ({ row }) => (row % 4 === 0 ? 0x3a2f6a : 0x4c3f8a), { gauge: 0.08 });
  [-1, 1].forEach((side) => {
    const slope = part(group, 0, 1.18, side * 0.3);
    slope.rotation.x = side * 0.62;
    box(slope, [1.45, 0.07, 0.8], ({ row }) => (row % 2 ? 0x1f6fd0 : 0x2f8fe8), { at: [0, -0.04, 0], gauge: 0.08, rows: 3 });
  });
  const swirl = part(group, 0, 0.42, 0.535);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: 0x8fe8ff, toneMapped: false }));
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.26, 32, 1, 0, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: 0xff7ad9, toneMapped: false, side: THREE.DoubleSide }));
  inner.position.z = 0.005;
  swirl.add(ring, inner);
  const board = textBoard([label], { width: 1.2, height: 0.28, back: '#2a2050', ink: '#8fe8ff', size: 0.5 });
  add(group, board, 0, 1.55, 0.42);
  // Bintang kecil di puncak atap
  bead(group, 0.07, GOLD, [0, 1.48, 0], 'glow');
  bake(group, [swirl]);
  group.userData = { swirl, inner };
  return group;
}

export function buildHeroCity() {
  const W = createFestival({ size: HERO_CITY, floor: floorPaint, base: 0x2a2440, fringe: 0x8a6ab8, seed: 77 });
  const { put, tap, play, every, sprinkle, rand } = W;

  // ---------- Gedung-gedung di belakang ----------
  const towers = [];
  let x = -9.4;
  while (x < 9.2) {
    const width = 1.3 + rand() * 1.2;
    const height = 2.4 + rand() * 2.8;
    const main = oneOf([0x8a5ab0, 0x5a6ab8, 0xb05a8a, 0x4a8a9a, 0x7a6a9a]);
    const tower = put(buildTower(width, height, main, towers.length * 7), [x + width / 2, -5.6 - rand() * 0.6]);
    towers.push({ tower, x: x + width / 2, height });
    x += width + 0.15;
  }
  W.obstacles.push(...towers.map((t) => ({ x: t.x, z: -5.8, r: 0.9 })));

  // ---------- Menara Benang dan benang yang tertarik ke sana ----------
  const yarn = put(buildYarnTower(), [0.5, -11]);
  every((dt, now) => (yarn.userData.spool.rotation.y = Math.sin(now * 0.4) * 0.25));
  const threadColors = [0xd94a8c, 0x8fe8ff, 0xf5c518, 0xf08ab0];
  towers.filter((_, i) => i % 2 === 0).forEach(({ x: tx, height }, i) => {
    const from = [tx, height + 0.1, -5.8];
    const to = [0.5, 6.2, -10.2];
    const mid = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 1.4, (from[2] + to[2]) / 2];
    const thread = new THREE.Group();
    rod(thread, [from, mid, to], 0.03, threadColors[i % threadColors.length], { gauge: 0.04, sides: 5, rows: 24 });
    W.group.add(bake(thread));
  });

  // ---------- Lampu jalan ----------
  [-6.5, -2.5, 1.5, 5.5].forEach((lx) => {
    const lamp = new THREE.Group();
    rod(lamp, [[0, 0, 0], [0, 1.4, 0], [0, 2.7, 0]], 0.05, 0x2a2440, { side: [1, 0, 0], gauge: 0.06 });
    solid(lamp, new THREE.SphereGeometry(0.16, 14, 10), 0xffe9a0, [0, 2.8, 0], 'glow');
    put(bake(lamp), [lx, -2.0], { r: 0.15 });
  });
  put(buildBush(0.45, 0x5a8a5a, 0xf08ab0), [-8.6, -2.2]);
  put(buildBush(0.4, 0x5a8a5a, 0x8fe8ff), [8.4, -2.1]);

  // ---------- Papan tahap: diketuk untuk mulai bertarung ----------
  const sign = new THREE.Group();
  rod(sign, [[0, 0, 0], [0, 0.8, 0], [0, 1.5, 0]], 0.05, 0x5a3a2a, { side: [1, 0, 0], gauge: 0.06 });
  add(sign, textBoard(['TAHAP 1', 'Kompleks Perumahan'], { width: 1.5, height: 0.6, back: '#d9352c', ink: '#fff3c4', size: 0.42 }), 0, 1.55, 0.06);
  const stageSign = put(bake(sign), [3.2, -1.9, -0.25], { r: 0.2 });
  const signs = [stageSign];
  // Papan tahap berikutnya: hijau lumut untuk Selokan.
  const sign2 = new THREE.Group();
  rod(sign2, [[0, 0, 0], [0, 0.8, 0], [0, 1.5, 0]], 0.05, 0x5a3a2a, { side: [1, 0, 0], gauge: 0.06 });
  add(sign2, textBoard(['TAHAP 2', 'Selokan'], { width: 1.5, height: 0.6, back: '#2f6a4a', ink: '#d8f0a0', size: 0.42 }), 0, 1.55, 0.06);
  signs.push(put(bake(sign2), [6.1, -1.9, -0.35], { r: 0.2 }));
  signs.forEach((board, i) => tap('heroStage', board, (api) => {
    play(board, 0.6, (t) => (board.rotation.z = Math.sin(t * 20) * 0.06 * (1 - t / 0.6)), () => (board.rotation.z = 0));
    api.sounds.chime();
    api.heroStage?.(i + 1);
  }));

  // ---------- Pulang ke Rumah lewat rumah anjing bercahaya ----------
  const portal = put(buildPortal('Pulang'), [-7.6, 1.6, 1.2], { r: 0.75 });
  every((dt, now) => {
    portal.userData.swirl.rotation.z = now * 2.2;
  });
  tap('heroHome', portal, (api) => {
    sprinkle(-7.6, 0.6, 1.9, [0x8fe8ff, 0xff7ad9, GOLD], 24);
    api.sounds.chime();
    api.travel('room');
  });

  W.stars(90, 0xfff3c4);
  W.drift({ colors: [0xd94a8c, 0x8fe8ff, 0xf5c518], count: 40, size: 0.035, speed: 0.18 });

  const layout = {
    kitty: { ...ARENA.heroes[0], yaw: 0.6, pose: 'stand' },
    jenges: { ...ARENA.heroes[1], yaw: 0.6, pose: 'stand' },
    gemoy: { ...ARENA.heroes[2], yaw: 0.6, pose: 'stand' },
    pompom: { ...ARENA.heroes[3], yaw: 0.6, pose: 'stand' },
    mama: { ...ARENA.mama, yaw: 0.8, pose: 'idle' },
    bapak: { ...ARENA.bapak, yaw: 0.8, pose: 'idle' },
  };
  return { ...W.finish({ stage: ARENA.center, layout, hideSpots: [] }), noGuests: true };
}
