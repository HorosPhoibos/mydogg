// Benda rajut untuk Lapangan 17 Agustus. Tiap fungsi mengembalikan Group yang siap ditaruh,
// dan bagian yang bergerak disimpan di userData. Bendera selalu merah di atas, putih di bawah.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, copyOf, disc, eyes, garland, pad, part, plush, rod, solid, striped, textBoard } from './festival.js';
import { WOOD, DARK_WOOD, buildTable, plate, pole } from './festival-props.js';

export const RED = 0xd8222f;
export const WHITE = 0xfdfaf2;
const BLACK = 0x24222a;

/** Bendera dari beberapa helai yang saling menyambung supaya bisa berkibar. userData.strips */
export function buildFlag(width = 1.5, height = 1) {
  const group = new THREE.Group();
  const strips = [];
  const count = 5;
  const w = width / count;
  let parent = group;
  for (let i = 0; i < count; i++) {
    const strip = part(parent, i ? w : 0, 0, 0);
    box(strip, [w * 1.06, height, 0.05], ({ p }) => (p.y > -height / 2 ? RED : WHITE), { at: [w / 2, -height, 0], gauge: Math.min(0.1, height * 0.14), rows: 8, darken: 0.9 });
    strips.push(strip);
    parent = strip;
  }
  bake(group, strips);
  group.userData = { strips };
  return group;
}

/** Gapura bambu dengan papan tulisan. */
export function buildGate(age) {
  const group = new THREE.Group();
  [-1, 1].forEach((k) => {
    [-0.14, 0.14].forEach((dx) => pole(group, [k * 1.75 + dx, 0], 2.75 + (dx * k > 0 ? 0.25 : 0), [RED, WHITE], 0.085));
    [0.5, 1.3, 2.1].forEach((y) => rod(group, [[k * 1.75 - 0.24, y, 0.02], [k * 1.75, y, 0.09], [k * 1.75 + 0.24, y, 0.02]], 0.05, GOLD, { gauge: 0.06, rows: 5 }));
  });
  rod(group, [[-2.1, 2.5, 0], [0, 2.95, 0], [2.1, 2.5, 0]], 0.1, ({ row }) => (Math.floor(row / 2) % 2 ? RED : WHITE), { gauge: 0.1, side: [0, 1, 0], rows: 24 });
  add(group, textBoard(['Dirgahayu Indonesia', `HUT RI ke-${age}`], { width: 2.7, height: 0.66, back: '#c8202c', ink: '#fffaf0', size: 0.6 }), 0, 2.36, 0.1);
  [-0.9, 0.9].forEach((x) => solid(group, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), WOOD, [x, 2.72, 0.05]));
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.13 : 0.31;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const top = part(group, 0, 3.32, 0);
  solid(top, new THREE.ExtrudeGeometry(star, { depth: 0.06, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), GOLD, [0, 0, -0.03], 'metal');
  bake(group, [top]);
  group.userData = { star: top };
  return group;
}

/** Tiang bendera di atas undakan. userData: flag (naik turun pada y), top, low. */
export function buildFlagPole(height = 4.9) {
  const group = new THREE.Group();
  box(group, [1.7, 0.2, 1.7], CREAM, { gauge: 0.16, rows: 3 });
  box(group, [1.1, 0.2, 1.1], ({ row }) => (row < 2 ? RED : CREAM), { at: [0, 0.2, 0], gauge: 0.13, rows: 3 });
  rod(group, [[0, 0.36, 0], [0, height / 2, 0], [0, height, 0]], 0.06, WHITE, { side: [1, 0, 0], gauge: 0.1 });
  bead(group, 0.11, GOLD, [0, height + 0.06, 0], 'metal');
  solid(group, new THREE.CylinderGeometry(0.008, 0.008, height - 0.8, 4), 0xe8e0d0, [0.1, height / 2 + 0.36, 0.02]);
  const flag = buildFlag(1.65, 1.05);
  add(group, flag, 0.1, height - 0.08, 0);
  bake(group, [], { whole: [flag] });
  group.userData = { flag, top: height - 0.08, low: 1.75 };
  return group;
}

/** Boneka warga kecil untuk lomba. arms: 'up' | 'front' | 'hug' */
export function buildDoll({ skin = 0xc4926a, shirt = RED, pants = 0x3d5a80, hair = BLACK, arms = 'front', band = null, sack = false, pony = false } = {}) {
  const group = new THREE.Group();
  if (sack) {
    plush(group, [{ p: [0, 0, 0], rx: 0.17 }, { p: [0, 0.2, 0], rx: 0.21 }, { p: [0, 0.46, 0], rx: 0.18 }], ({ row, col }) => (row === 3 ? RED : (row + col) % 2 ? 0xcfae72 : 0xb99557), { side: [1, 0, 0], gauge: 0.07, capEnd: 0.02 });
  } else {
    [-1, 1].forEach((k) => {
      rod(group, [[k * 0.075, 0.04, 0], [k * 0.075, 0.18, 0], [k * 0.07, 0.36, 0]], 0.065, ({ row }) => (row < 2 ? skin : pants), { side: [1, 0, 0], gauge: 0.065, rows: 5, sides: 8 });
      bead(group, 0.065, 0x5a3a2a, [k * 0.075, 0.04, 0.035], 'matte');
    });
  }
  plush(group, [{ p: [0, 0.34, 0], rx: 0.15, ry: 0.12 }, { p: [0, 0.5, 0], rx: 0.15, ry: 0.12 }, { p: [0, 0.66, 0], rx: 0.09, ry: 0.08 }], typeof shirt === 'function' ? shirt : () => shirt, { side: [1, 0, 0], gauge: 0.07, rows: 7 });
  const reach = { up: [[0.2, 0.74, 0.04], [0.2, 0.92, 0.06]], front: [[0.2, 0.46, 0.1], [0.12, 0.42, 0.22]], hug: [[0.22, 0.6, 0.1], [0.08, 0.66, 0.26]] }[arms];
  [-1, 1].forEach((k) => rod(group, [[k * 0.13, 0.6, 0], ...reach.map(([x, y, z]) => [k * x, y, z])], 0.045, ({ row }) => (row < 3 && typeof shirt !== 'function' ? shirt : skin), { gauge: 0.055, rows: 6, sides: 7 }));
  const head = part(group, 0, 0.84, 0.02);
  add(head, ball(0.19, skin, { ry: 0.18, gauge: 0.07 }));
  plush(head, [{ p: [0, 0.03, -0.035], rx: 0.2 }, { p: [0, 0.12, -0.02], rx: 0.18 }, { p: [0, 0.2, 0], rx: 0.1 }], hair, { side: [1, 0, 0], gauge: 0.06, stitch: 'tuft', rows: 5, capEnd: 0.8 });
  if (pony) [-1, 1].forEach((k) => add(head, ball(0.07, hair, { ry: 0.1, gauge: 0.05 }), k * 0.21, 0.0, -0.05));
  if (band) {
    solid(head, new THREE.CylinderGeometry(0.205, 0.207, 0.035, 18, 1, true), RED, [0, 0.085, -0.005]);
    solid(head, new THREE.CylinderGeometry(0.205, 0.207, 0.035, 18, 1, true), WHITE, [0, 0.052, -0.005]);
  }
  eyes(head, 0.07, 0.0, 0.175, 0.023);
  solid(head, new THREE.TorusGeometry(0.04, 0.009, 5, 10, Math.PI), 0x7a2a2a, [0, -0.06, 0.175]).rotation.z = Math.PI;
  return bake(group, [], { shadow: true });
}

/** Boneka anjing kecil untuk lomba. */
export function buildPup(color, muzzle = CREAM, { band = true } = {}) {
  const group = new THREE.Group();
  [[-0.1, 0.14], [0.1, 0.14], [-0.1, -0.16], [0.1, -0.16]].forEach(([x, z]) => rod(group, [[x, 0.02, z], [x, 0.12, z], [x, 0.22, z]], 0.055, color, { side: [1, 0, 0], gauge: 0.06, rows: 4, sides: 7 }));
  add(group, ball(0.18, color, { ry: 0.16, rz: 0.27, gauge: 0.075 }), 0, 0.32, 0);
  add(group, ball(0.18, color, { ry: 0.17, gauge: 0.07 }), 0, 0.55, 0.2);
  add(group, ball(0.085, muzzle, { ry: 0.07, gauge: 0.045 }), 0, 0.5, 0.36);
  bead(group, 0.032, BLACK, [0, 0.54, 0.435]);
  eyes(group, 0.075, 0.59, 0.36, 0.024);
  [-1, 1].forEach((k) => rod(group, [[k * 0.13, 0.66, 0.18], [k * 0.21, 0.58, 0.18], [k * 0.21, 0.46, 0.2]], [0.04, 0.06, 0.035], color, { gauge: 0.05, rows: 5, sides: 7 }));
  rod(group, [[0, 0.4, -0.24], [0, 0.54, -0.34], [0.03, 0.64, -0.3]], [0.045, 0.04, 0.025], color, { gauge: 0.05, rows: 5, sides: 7 });
  if (band) {
    solid(group, new THREE.TorusGeometry(0.14, 0.03, 6, 18).rotateX(Math.PI / 2), RED, [0, 0.43, 0.14]);
    solid(group, new THREE.ConeGeometry(0.07, 0.1, 4).rotateX(Math.PI), WHITE, [0, 0.36, 0.28]);
  }
  return group;
}

/** Panjat pinang dengan hadiah di puncak. userData: climbers, prizes, ring. */
export function buildPinang() {
  const group = new THREE.Group();
  const H = 4.3;
  rod(group, [[0, 0, 0], [0, H / 2, 0], [0, H, 0]], [0.15, 0.12, 0.09], ({ row }) => (row % 5 ? 0x8a6242 : 0x6d4a30), { side: [1, 0, 0], gauge: 0.12, rows: 18 });
  plush(group, [{ p: [0, 0, 0], rx: 0.6 }, { p: [0, 0.08, 0], rx: 0.5 }, { p: [0, 0.14, 0], rx: 0.2 }], 0x7a5236, { side: [1, 0, 0], gauge: 0.12, rows: 4 });
  const ring = part(group, 0, H - 0.15, 0);
  solid(ring, new THREE.TorusGeometry(0.72, 0.035, 6, 28).rotateX(Math.PI / 2), 0xc9a05a);
  [0, 1].forEach((i) => solid(ring, new THREE.CylinderGeometry(0.025, 0.025, 1.44, 6).rotateZ(Math.PI / 2).rotateY((i * Math.PI) / 2 + 0.4), 0xc9a05a));
  const small = add(ring, buildFlag(0.5, 0.32), 0.02, 0.78, 0);
  solid(ring, new THREE.CylinderGeometry(0.014, 0.014, 0.7, 5), WHITE, [0, 0.45, 0]);
  const prizes = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    const prize = part(ring, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
    solid(prize, new THREE.CylinderGeometry(0.005, 0.005, 0.2, 4), CREAM, [0, -0.1, 0]);
    const at = [0, -0.33, 0];
    if (i % 4 === 0) {
      box(prize, [0.26, 0.22, 0.2], [0x8fd0e0, 0xf7d36a][(i / 4) % 2], { at: [0, -0.42, 0], gauge: 0.06, rows: 4 });
      solid(prize, new THREE.BoxGeometry(0.05, 0.24, 0.22), RED, [0, -0.31, 0]);
    } else if (i % 4 === 1) {
      disc(prize, 0.14, 0.05, 0xc4c8cc, at, 'metal').rotation.x = 1.4;
      rod(prize, [[0.1, -0.42, 0], [0.16, -0.5, 0], [0.22, -0.58, 0]], 0.02, BLACK, { gauge: 0.04, rows: 3, sides: 5 });
    } else if (i % 4 === 2) {
      add(prize, ball(0.13, striped(0xf2f2ee, 0x5d8fd9), { gauge: 0.05 }), ...at);
    } else {
      plush(prize, [{ p: [0, -0.46, 0], rx: 0.13, ry: 0.04 }, { p: [0, -0.3, 0], rx: 0.11, ry: 0.04 }, { p: [0, -0.2, 0], rx: 0.17, ry: 0.04 }], i > 4 ? 0x3fa35c : 0xf28a2c, { side: [1, 0, 0], gauge: 0.06, rows: 5 });
    }
    return prize;
  });
  const climbers = [[RED, 0x3d5a80, 0xc4926a], [0xf2b52c, 0x4a3a56, 0xa9744c], [0x3fa35c, 0x5a4a3a, 0xd2a27d]].map(([shirt, pants, skin], i) => {
    const climber = part(group, 0, 0.1 + i * 0.86, 0);
    climber.rotation.y = [1.15, -1.15, 1][i];
    add(climber, buildDoll({ shirt, pants, skin, arms: 'hug', band: i === 2 }), 0, 0, -0.29);
    return climber;
  });
  // Mereka memeluk tiang bergantian dari kiri dan kanan supaya semua kelihatan dari lapangan.
  bake(group, [ring, small, ...small.userData.strips, ...climbers]);
  group.userData = { ring, prizes, climbers, flag: small };
  return group;
}

/** Tali kerupuk di antara dua tiang. userData.crackers */
export function buildKerupuk(width = 2.7) {
  const group = new THREE.Group();
  [-1, 1].forEach((k) => pole(group, [(k * width) / 2, 0], 1.95, [RED, WHITE], 0.06));
  solid(group, new THREE.CylinderGeometry(0.014, 0.014, width, 5).rotateZ(Math.PI / 2), WOOD, [0, 1.82, 0]);
  const stock = part(group);
  solid(stock, new THREE.CylinderGeometry(0.005, 0.005, 0.5, 4), CREAM, [0, -0.25, 0]);
  const cracker = part(stock, 0, -0.64, 0);
  plush(cracker, [{ p: [0, -0.14, 0], rx: 0.06, ry: 0.02 }, { p: [0, 0, 0], rx: 0.16, ry: 0.03 }, { p: [0, 0.14, 0], rx: 0.06, ry: 0.02 }], ({ rand }) => (rand() > 0.5 ? 0xfdf3dc : 0xf3e0b8), { side: [1, 0, 0], gauge: 0.06, stitch: 'curl', scatter: true, depth: 0.05, capStart: 0.7, capEnd: 0.7 });
  bake(stock, [cracker], { shadow: false });
  group.remove(stock);
  const crackers = [-0.95, -0.32, 0.32, 0.95].map((x) => {
    const line = part(group, x, 1.82, 0);
    line.add(copyOf(stock));
    return line;
  });
  bake(group, [], { whole: crackers });
  group.userData = { crackers };
  return group;
}

/** Tim tarik tambang: tiga anjing lawan tiga warga. userData: rope, dogs, people. */
export function buildTug() {
  const group = new THREE.Group();
  const rope = part(group, 0, 0.42, 0);
  rod(rope, [[-2.35, 0, 0], [0, -0.03, 0], [2.35, 0, 0]], 0.04, ({ col, row }) => ((col + row) % 2 ? 0xd9b77a : 0xb98f50), { gauge: 0.06, side: [0, 1, 0], rows: 40, sides: 6 });
  rod(rope, [[0, 0.06, 0.02], [0.02, -0.1, 0.05], [0, -0.28, 0.04]], [0.06, 0.05, 0.06], RED, { gauge: 0.05, rows: 5, sides: 6 });
  const team = (make) => [0.85, 1.5, 2.15].map((d, i) => {
    const pivot = part(group);
    make(pivot, d, i);
    return pivot;
  });
  // Anjing menggigit tali menghadap ke tengah
  const dogs = team((pivot, d, i) => {
    pivot.position.x = -d - 0.1;
    add(pivot, buildPup([0xf2ebe0, 0x9a5a34, 0xd9a05a][i], [0xffffff, 0x7a4628, CREAM][i]), -0.32, 0, 0.0, Math.PI / 2 - 0.12);
  });
  const people = team((pivot, d, i) => {
    pivot.position.x = d + 0.1;
    add(pivot, buildDoll({ shirt: [0x5d8fd9, 0xf2b52c, 0xb9609a][i], pants: [0x4a3a56, 0x3d5a80, 0x5a4a3a][i], skin: [0xc4926a, 0xd2a27d, 0xa9744c][i], arms: 'front', band: true, pony: i === 1 }), 0.16, 0, 0, -Math.PI / 2 + 0.12);
  });
  bake(group, [rope, ...dogs, ...people]);
  pad(group, [5.2, 1, 0.8]);
  group.userData = { rope, dogs, people };
  return group;
}

const spokes = (parent, r, x, y, z) => {
  const wheel = part(parent, x, y, z);
  solid(wheel, new THREE.TorusGeometry(r, r * 0.11, 6, 24).rotateY(Math.PI / 2), BLACK);
  for (let i = 0; i < 4; i++) solid(wheel, new THREE.CylinderGeometry(0.009, 0.009, r * 1.9, 4).rotateX((i * Math.PI) / 4), 0xd8d4cc);
  bead(wheel, r * 0.16, GOLD, [0, 0, 0], 'metal');
  return wheel;
};

/** Becak hias. Depannya ke arah z+. userData: wheels, canopy. */
export function buildBecak() {
  const group = new THREE.Group();
  const blue = 0x2f78b5;
  // Bangku penumpang
  box(group, [0.98, 0.16, 0.62], ({ row }) => (row === 1 ? GOLD : RED), { at: [0, 0.36, 0.5], gauge: 0.08, rows: 3 });
  box(group, [0.86, 0.14, 0.46], WHITE, { at: [0, 0.52, 0.5], gauge: 0.08, rows: 3 });
  box(group, [0.94, 0.62, 0.12], ({ row, col }) => ((row + col) % 4 ? RED : GOLD), { at: [0, 0.54, 0.2], gauge: 0.08, rows: 6 });
  [-1, 1].forEach((k) => box(group, [0.08, 0.34, 0.6], blue, { at: [k * 0.5, 0.48, 0.5], gauge: 0.08, rows: 4 }));
  box(group, [0.8, 0.07, 0.3], blue, { at: [0, 0.24, 0.95], gauge: 0.08, rows: 2 });
  const canopy = part(group, 0, 1.16, 0.2);
  plush(canopy, [{ p: [0, 0, 0], rx: 0.52, ry: 0.06 }, { p: [0, 0.4, 0.14], rx: 0.54, ry: 0.07 }, { p: [0, 0.52, 0.5], rx: 0.54, ry: 0.06 }, { p: [0, 0.48, 0.78], rx: 0.52, ry: 0.03 }], ({ row }) => (Math.floor(row / 2) % 2 ? RED : WHITE), { side: [1, 0, 0], square: 4, gauge: 0.09, rows: 12 });
  for (let i = 0; i < 7; i++) bead(canopy, 0.04, i % 2 ? WHITE : GOLD, [-0.48 + i * 0.16, 0.43, 0.8], 'matte');
  // Rangka, sadel, dan roda belakang
  rod(group, [[0, 0.4, 0.2], [0, 0.42, -0.3], [0, 0.4, -0.85]], 0.045, blue, { gauge: 0.07, side: [1, 0, 0], sides: 7 });
  rod(group, [[0, 0.4, -0.5], [0, 0.7, -0.56], [0, 0.98, -0.6]], 0.035, blue, { gauge: 0.06, side: [1, 0, 0], sides: 6 });
  add(group, ball(0.13, BLACK, { ry: 0.06, rz: 0.17, gauge: 0.05 }), 0, 1.02, -0.6);
  rod(group, [[-0.42, 1.02, 0.02], [0, 1.0, 0.06], [0.42, 1.02, 0.02]], 0.03, 0xc9c5bd, { gauge: 0.05 });
  [-1, 1].forEach((k) => add(group, copyOfFlag(), k * 0.5, 1.02, 0.02));
  const wheels = [spokes(group, 0.36, -0.62, 0.39, 0.5), spokes(group, 0.36, 0.62, 0.39, 0.5), spokes(group, 0.36, 0, 0.39, -0.85)];
  bake(group, [canopy, ...wheels]);
  group.userData = { wheels, canopy };
  return group;
}

/** Bendera kertas kecil bertangkai. */
let paper = null;
export function copyOfFlag() {
  if (!paper) {
    paper = new THREE.Group();
    solid(paper, new THREE.CylinderGeometry(0.008, 0.008, 0.5, 5), CREAM, [0, 0.25, 0]);
    solid(paper, new THREE.BoxGeometry(0.26, 0.085, 0.012), RED, [0.13, 0.45, 0]);
    solid(paper, new THREE.BoxGeometry(0.26, 0.085, 0.012), WHITE, [0.13, 0.365, 0]);
    bake(paper, [], { shadow: false });
  }
  return copyOf(paper);
}

/** Odong-odong: tiga tunggangan anjing di bawah atap. userData: rides, roof. */
export function buildOdong() {
  const group = new THREE.Group();
  box(group, [2.9, 0.26, 1.3], ({ row }) => (row === 1 ? GOLD : 0x2f78b5), { gauge: 0.13, rows: 3 });
  [-1.3, 1.3].forEach((x) => [-0.5, 0.5].forEach((z) => pole(group, [x, z], 2.1, [RED, WHITE], 0.05)));
  const roof = part(group, 0, 2.08, 0);
  plush(roof, [{ p: [0, 0, 0], rx: 1.6, ry: 0.82 }, { p: [0, 0.14, 0], rx: 1.5, ry: 0.74 }, { p: [0, 0.42, 0], rx: 0.6, ry: 0.22 }], ({ p }) => (Math.floor(p.x / 0.3 + 50) % 2 ? RED : WHITE), { side: [1, 0, 0], square: 4, gauge: 0.12, sides: 18, rows: 8 });
  for (let i = 0; i < 11; i++) bead(roof, 0.06, [GOLD, 0x8fd0e0, 0xf6a9bd][i % 3], [-1.5 + i * 0.3, -0.03, 0.82], 'glow');
  add(group, textBoard('Odong-odong', { width: 1.5, height: 0.3, back: '#f2b52c', ink: '#a3222a', size: 0.7 }), 0, 0.13, 0.69);
  const rides = [0xf2ebe0, 0x9a5a34, 0xe08a3c].map((color, i) => {
    const ride = part(group, -0.88 + i * 0.88, 0.5, 0.05);
    rod(ride, [[0, -0.3, 0], [0, 0, 0], [0, 0.2, 0]], 0.04, GOLD, { gauge: 0.06, side: [1, 0, 0], rows: 4, sides: 6 });
    add(ride, buildPup(color, [0xffffff, 0x7a4628, CREAM][i], { band: false }), 0, 0.1, 0).scale.setScalar(1.12);
    add(ride, ball(0.2, [RED, 0x3fa35c, 0x5d8fd9][i], { ry: 0.05, rz: 0.15, gauge: 0.06 }), 0, 0.64, -0.06);
    rod(ride, [[-0.2, 0.9, 0.2], [0, 0.92, 0.2], [0.2, 0.9, 0.2]], 0.025, GOLD, { gauge: 0.04, rows: 5, sides: 6 });
    return ride;
  });
  bake(group, [roof, ...rides]);
  group.userData = { rides, roof };
  return group;
}

/** Warung bambu. userData: es, gorengan, kaleng, sachets. */
export function buildWarung() {
  const group = new THREE.Group();
  const bamboo = ({ col }) => (col % 2 ? 0xd9b46a : 0xc49a4e);
  box(group, [2.5, 0.82, 0.8], bamboo, { at: [0, 0, 0.35], gauge: 0.12, rows: 6 });
  solid(group, new THREE.BoxGeometry(2.62, 0.05, 0.92), WOOD, [0, 0.86, 0.35]);
  [[-1.24, -0.75], [1.24, -0.75], [-1.24, 0.72], [1.24, 0.72]].forEach(([x, z]) => rod(group, [[x, 0, z], [x, 1.1, z], [x, 2.15, z]], 0.06, 0xb98f50, { side: [1, 0, 0], gauge: 0.08, rows: 6, sides: 7 }));
  box(group, [2.5, 1.3, 0.08], bamboo, { at: [0, 0.2, -0.8], gauge: 0.14, rows: 7 });
  // Atap miring
  plush(group, [{ p: [0, 1.95, 1.15], rx: 1.55, ry: 0.06 }, { p: [0, 2.28, 0.1], rx: 1.55, ry: 0.07 }, { p: [0, 2.5, -1.0], rx: 1.55, ry: 0.06 }], ({ p }) => (Math.floor(p.x / 0.32 + 50) % 2 ? RED : WHITE), { side: [1, 0, 0], square: 5, gauge: 0.13, rows: 9, sides: 18 });
  add(group, textBoard('Warung Bu Yati', { width: 1.9, height: 0.36, back: '#fdfaf2', ink: '#c8202c', size: 0.66 }), 0, 1.84, 1.2);
  // Jajanan gantung
  const sachets = part(group, 0, 1.72, 0.62);
  for (let i = 0; i < 12; i++) {
    const color = [0xf2b52c, 0x3fa35c, 0xd8222f, 0x5d8fd9][Math.floor(i / 3)];
    solid(sachets, new THREE.BoxGeometry(0.13, 0.11, 0.025), color, [-1.0 + Math.floor(i / 3) * 0.2, -0.08 - (i % 3) * 0.13, 0]);
  }
  add(sachets, ball(0.1, 0xf2d23c, { ry: 0.15, gauge: 0.05 }), 0.55, -0.16, 0);
  [0, 1, 2, 3].forEach((i) => rod(sachets, [[0.86, 0, 0], [0.86 + (i - 1.5) * 0.06, -0.16, 0.03], [0.86 + (i - 1.5) * 0.1, -0.3, 0.07]], [0.02, 0.04, 0.018], 0xf7d94a, { gauge: 0.05, rows: 4, sides: 6 }));
  const es = part(group, -0.72, 0.89, 0.42);
  disc(es, 0.2, 0.02, WHITE, [0, 0.01, 0], 'gloss');
  disc(es, 0.2, 0.2, 0xbfe3ef, [0, 0.12, 0], 'gloss', 0.1).rotation.x = Math.PI;
  add(es, ball(0.17, ({ rand }) => [0xf6a9bd, 0xffffff, 0x9fd68a][Math.floor(rand() * 3)], { ry: 0.15, gauge: 0.05, stitch: 'curl', scatter: true }), 0, 0.26, 0);
  [[-0.08, 0.36, 0.08, RED], [0.09, 0.34, 0.07, 0x3fa35c], [0.02, 0.41, 0, 0x6b3a2a]].forEach(([x, y, z, color]) => bead(es, 0.035, color, [x, y, z], 'gloss'));
  solid(es, new THREE.CylinderGeometry(0.01, 0.01, 0.34, 5), 0xd8d4cc, [0.14, 0.36, -0.04], 'metal').rotation.z = -0.5;
  const gorengan = part(group, 0.05, 0.89, 0.42);
  plate(gorengan, 0.3, [0, 0.0, 0], WHITE, RED);
  for (let i = 0; i < 7; i++) rod(gorengan, [[Math.cos(i * 0.9) * 0.14 - 0.06, 0.08 + (i > 4 ? 0.07 : 0), Math.sin(i * 0.9) * 0.12], [Math.cos(i * 0.9) * 0.14, 0.1 + (i > 4 ? 0.07 : 0), Math.sin(i * 0.9) * 0.12], [Math.cos(i * 0.9) * 0.14 + 0.07, 0.08 + (i > 4 ? 0.07 : 0), Math.sin(i * 0.9) * 0.12]], 0.045, i % 2 ? 0xd9923c : 0xc97a2c, { gauge: 0.045, rows: 4, sides: 6, stitch: 'curl' });
  const kaleng = part(group, 0.82, 0.89, 0.38);
  box(kaleng, [0.4, 0.46, 0.34], ({ row }) => (row === 4 ? WHITE : 0x3f9ac4), { gauge: 0.07, rows: 6 });
  disc(kaleng, 0.13, 0.03, 0xfdf3dc, [0, 0.26, 0.2], 'matte').rotation.x = Math.PI / 2;
  const lid = part(kaleng, 0, 0.48, -0.15);
  solid(lid, new THREE.BoxGeometry(0.42, 0.05, 0.36), RED, [0, 0.02, 0.15]);
  bead(lid, 0.035, GOLD, [0, 0.06, 0.15], 'metal');
  bake(group, [es, gorengan, kaleng, lid, sachets]);
  group.userData = { es, gorengan, kaleng, lid, sachets };
  return group;
}

/** Meja tumpeng merah putih dan piala. userData: tumpeng, cups. */
export function buildFeast() {
  const group = new THREE.Group();
  const H = 0.6;
  group.add(buildTable(1.9, 0.95, H, ({ row }) => (Math.floor(row / 2) % 2 ? RED : WHITE)));
  const Y = H + 0.02;
  const tumpeng = part(group, -0.42, Y, 0);
  disc(tumpeng, 0.42, 0.04, 0xc9a05a, [0, 0.03, 0]);
  disc(tumpeng, 0.38, 0.03, 0x4f9a3f, [0, 0.06, 0]);
  plush(tumpeng, [{ p: [0, 0.06, 0], rx: 0.24 }, { p: [0, 0.32, 0], rx: 0.14 }, { p: [0, 0.58, 0], rx: 0.02 }], ({ p }) => (p.y > 0.31 ? RED : WHITE), { side: [1, 0, 0], gauge: 0.06, rows: 9, capEnd: 0.8 });
  for (let i = 0; i < 9; i++) bead(tumpeng, 0.05, [0xf2c230, 0x8a4a2a, 0x3fa35c][i % 3], [Math.cos(i * 0.7) * 0.31, 0.1, Math.sin(i * 0.7) * 0.31], 'matte');
  add(tumpeng, copyOfFlag(), 0, 0.54, 0).scale.setScalar(0.6);
  const cups = [[0.28, 0.75, 0xc8ccd2], [0.55, 1, GOLD], [0.79, 0.65, 0xc07a42]].map(([x, s, color]) => {
    const cup = part(group, x, Y, 0);
    cup.scale.setScalar(s);
    solid(cup, new THREE.BoxGeometry(0.2, 0.09, 0.2), DARK_WOOD, [0, 0.045, 0]);
    solid(cup, new THREE.CylinderGeometry(0.03, 0.06, 0.14, 10), color, [0, 0.16, 0], 'metal');
    solid(cup, new THREE.CylinderGeometry(0.15, 0.06, 0.24, 18), color, [0, 0.35, 0], 'metal');
    [-1, 1].forEach((k) => solid(cup, new THREE.TorusGeometry(0.075, 0.016, 6, 14), color, [k * 0.16, 0.36, 0], 'metal'));
    bead(cup, 0.04, RED, [0, 0.36, 0.12], 'gloss');
    return cup;
  });
  bake(group, [tumpeng, ...cups]);
  group.userData = { tumpeng, cups };
  return group;
}

/** Panggung suara: pengeras, mikrofon. userData: speakers */
export function buildSound() {
  const group = new THREE.Group();
  const speakers = [-0.62, 0.62].map((x) => {
    const speaker = part(group, x, 0, 0);
    box(speaker, [0.62, 1.25, 0.5], 0x35323e, { gauge: 0.1, rows: 8 });
    [[0.38, 0.22], [0.9, 0.16]].forEach(([y, r]) => {
      disc(speaker, r, 0.05, 0x8a8794, [0, y, 0.27], 'matte').rotation.x = Math.PI / 2;
      disc(speaker, r * 0.72, 0.06, 0x1d1b24, [0, y, 0.275], 'gloss').rotation.x = Math.PI / 2;
      bead(speaker, r * 0.3, RED, [0, y, 0.29]);
    });
    return speaker;
  });
  bake(group, speakers);
  group.userData = { speakers };
  return group;
}

/** Monas kecil di kejauhan. userData.flame */
export function buildMonas() {
  const group = new THREE.Group();
  box(group, [2.3, 0.26, 2.3], 0xe8e2d4, { gauge: 0.18, rows: 3 });
  rod(group, [[0, 0.2, 0], [0, 0.5, 0], [0, 0.8, 0]], 0.36, WHITE, { side: [1, 0, 0], gauge: 0.12, square: 4, rows: 4 });
  plush(group, [{ p: [0, 0.72, 0], rx: 0.4 }, { p: [0, 0.95, 0], rx: 0.72 }, { p: [0, 1.2, 0], rx: 0.98 }], ({ row }) => (row > 4 ? 0xe8e2d4 : WHITE), { side: [1, 0, 0], square: 5, gauge: 0.13, rows: 7, capEnd: 0.02, sides: 16 });
  plush(group, [{ p: [0, 1.15, 0], rx: 0.28 }, { p: [0, 2.6, 0], rx: 0.19 }, { p: [0, 4.2, 0], rx: 0.12 }], WHITE, { side: [1, 0, 0], square: 4, gauge: 0.13, rows: 18 });
  plush(group, [{ p: [0, 4.15, 0], rx: 0.2 }, { p: [0, 4.28, 0], rx: 0.3 }, { p: [0, 4.36, 0], rx: 0.28 }], 0xe8e2d4, { side: [1, 0, 0], square: 4, gauge: 0.1, rows: 3 });
  const flame = part(group, 0, 4.36, 0);
  plush(flame, [{ p: [0, 0, 0], rx: 0.2 }, { p: [0.02, 0.2, 0], rx: 0.25 }, { p: [-0.02, 0.45, 0], rx: 0.14 }, { p: [0.03, 0.66, 0], rx: 0.02 }], ({ rand }) => (rand() > 0.5 ? 0xf7c032 : 0xffd75e), { side: [1, 0, 0], gauge: 0.09, rows: 7, capEnd: 0.9, darken: 0.95 });
  bake(group, [flame]);
  group.userData = { flame };
  return group;
}

/** Umbul-umbul: bendera panjang di tiang melengkung. userData.cloth */
export function buildUmbul(color) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 1.9, 0], [0.1, 3.0, 0], [0.5, 3.45, 0]], 0.04, 0xc9a05a, { side: [0, 0, 1], gauge: 0.08, rows: 9, sides: 6 });
  const cloth = part(group, 0.03, 0, 0);
  plush(cloth, [{ p: [0.06, 0.7, 0], rx: 0.03, ry: 0.02 }, { p: [0.23, 1.3, 0], rx: 0.2, ry: 0.025 }, { p: [0.24, 2.6, 0], rx: 0.2, ry: 0.025 }, { p: [0.3, 3.15, 0], rx: 0.14, ry: 0.02 }], ({ row, col }) => (col % 5 === 0 ? GOLD : Math.floor(row / 3) % 2 ? color : WHITE), { side: [1, 0, 0], gauge: 0.1, rows: 16, sides: 12, darken: 0.9 });
  bake(group, [cloth]);
  group.userData = { cloth };
  return group;
}

/** Untaian bendera kecil merah putih. */
export function buildBunting(from, to, count = 9) {
  const group = new THREE.Group();
  garland(group, from, to, { sag: 0.45, count, color: CREAM, make: (i) => {
    const flag = new THREE.Group();
    const tri = new THREE.Shape().moveTo(-0.14, 0).lineTo(0.14, 0).lineTo(0, -0.32).closePath();
    const geometry = new THREE.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false });
    solid(flag, geometry, i % 2 ? WHITE : RED, [0, -0.01, -0.006]);
    return flag;
  } });
  return bake(group, [], { shadow: false });
}

/** Pensil dalam botol. userData: pen, bottle. */
export function buildBottle() {
  const group = new THREE.Group();
  [-0.5, 0.5].forEach((x) => pole(group, [x, 0], 1.45, [RED, WHITE], 0.045));
  solid(group, new THREE.CylinderGeometry(0.014, 0.014, 1, 5).rotateZ(Math.PI / 2), WOOD, [0, 1.38, 0]);
  const bottle = part(group, 0, 0, 0);
  solid(bottle, new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.16, 0.05], [0.16, 0.3], [0.07, 0.42], [0.065, 0.54], [0.08, 0.55]].map(([x, y]) => new THREE.Vector2(x, y)), 18), 0x3fa38c, [0, 0, 0], 'gloss');
  const pen = part(group, 0, 1.38, 0);
  solid(pen, new THREE.CylinderGeometry(0.005, 0.005, 0.5, 4), CREAM, [0, -0.25, 0]);
  solid(pen, new THREE.CylinderGeometry(0.03, 0.03, 0.26, 6), 0xf2b52c, [0, -0.62, 0]);
  solid(pen, new THREE.ConeGeometry(0.03, 0.07, 6).rotateX(Math.PI), 0xf3d9b0, [0, -0.785, 0]);
  bead(pen, 0.033, 0xf6a9bd, [0, -0.48, 0], 'matte');
  bake(group, [bottle, pen]);
  group.userData = { bottle, pen };
  return group;
}

/** Genderang drum band. userData.sticks */
export function buildSnare() {
  const group = new THREE.Group();
  [0, 1, 2].forEach((i) => rod(group, [[Math.cos(i * 2.09) * 0.34, 0, Math.sin(i * 2.09) * 0.34], [Math.cos(i * 2.09) * 0.22, 0.26, Math.sin(i * 2.09) * 0.22], [Math.cos(i * 2.09) * 0.16, 0.5, Math.sin(i * 2.09) * 0.16]], 0.03, 0xc9c5bd, { gauge: 0.05, side: [1, 0, 0], rows: 4, sides: 6 }));
  plush(group, [{ p: [0, 0.46, 0], rx: 0.37 }, { p: [0, 0.65, 0], rx: 0.37 }, { p: [0, 0.84, 0], rx: 0.37 }], ({ p, col }) => (p.y < 0.53 || p.y > 0.77 ? GOLD : col % 4 ? RED : WHITE), { side: [1, 0, 0], gauge: 0.07, rows: 6, sides: 20, capStart: 0.02, capEnd: 0.02 });
  disc(group, 0.35, 0.03, 0xfaf6ea, [0, 0.86, 0], 'matte');
  const sticks = [-1, 1].map((k) => {
    const stick = part(group, k * 0.36, 1.0, 0.24);
    solid(stick, new THREE.CylinderGeometry(0.018, 0.014, 0.5, 6).rotateZ((k * Math.PI) / 2 - k * 0.35), 0xd9b77a, [-k * 0.16, 0, 0]);
    bead(stick, 0.032, 0xd9b77a, [-k * 0.4, -0.085, 0], 'matte');
    return stick;
  });
  bake(group, sticks);
  group.userData = { sticks };
  return group;
}

/** Merpati putih. userData.wings */
export function buildDove() {
  const group = new THREE.Group();
  add(group, ball(0.1, WHITE, { ry: 0.085, rz: 0.16, gauge: 0.055 }), 0, 0.12, 0);
  add(group, ball(0.07, WHITE, { gauge: 0.045 }), 0, 0.23, 0.11);
  eyes(group, 0.035, 0.245, 0.165, 0.011);
  solid(group, new THREE.ConeGeometry(0.018, 0.05, 6).rotateX(Math.PI / 2), 0xf2a12c, [0, 0.225, 0.195]);
  plush(group, [{ p: [0, 0.12, -0.12], rx: 0.04, ry: 0.015 }, { p: [0, 0.13, -0.22], rx: 0.08, ry: 0.015 }, { p: [0, 0.14, -0.3], rx: 0.09, ry: 0.012 }], WHITE, { side: [1, 0, 0], gauge: 0.05, rows: 4, sides: 8 });
  const wings = [-1, 1].map((k) => {
    const wing = part(group, k * 0.07, 0.15, 0);
    plush(wing, [{ p: [0, 0, 0], rx: 0.08, ry: 0.02 }, { p: [k * 0.14, 0, -0.02], rx: 0.085, ry: 0.018 }, { p: [k * 0.28, 0, -0.07], rx: 0.03, ry: 0.012 }], 0xf3efe6, { side: [0, 0, 1], gauge: 0.05, rows: 5, sides: 8 });
    return wing;
  });
  bake(group, wings, { shadow: false });
  group.userData = { wings };
  return group;
}

/** Sangkar rotan terbuka untuk merpati. */
export function buildCoop() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.46 }, { p: [0, 0.14, 0], rx: 0.52 }, { p: [0, 0.26, 0], rx: 0.5 }], ({ row, col }) => ((row + col) % 2 ? 0xd9a95f : 0xb98743), { side: [1, 0, 0], gauge: 0.09, capEnd: 0.02, rows: 5 });
  disc(group, 0.44, 0.03, 0xe3c06a, [0, 0.22, 0]);
  return bake(group);
}

/** Pesawat hias dengan anjing pilot di dalamnya. userData.prop */
export function buildPlane(color, pilot) {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, -0.75], rx: 0.07 }, { p: [0, 0, -0.1], rx: 0.22 }, { p: [0, 0, 0.5], rx: 0.2 }], color, { side: [1, 0, 0], gauge: 0.1, rows: 10 });
  plush(group, [{ p: [-0.95, 0.02, 0.1], rx: 0.13, ry: 0.025 }, { p: [0, -0.02, 0.1], rx: 0.2, ry: 0.035 }, { p: [0.95, 0.02, 0.1], rx: 0.13, ry: 0.025 }], ({ p }) => (Math.abs(p.x) > 0.62 ? WHITE : color), { side: [0, 0, 1], gauge: 0.1, rows: 14, sides: 9 });
  plush(group, [{ p: [-0.34, 0.04, -0.68], rx: 0.07, ry: 0.02 }, { p: [0, 0.04, -0.68], rx: 0.1, ry: 0.02 }, { p: [0.34, 0.04, -0.68], rx: 0.07, ry: 0.02 }], WHITE, { side: [0, 0, 1], gauge: 0.08, rows: 6, sides: 8 });
  plush(group, [{ p: [0, 0.04, -0.66], rx: 0.1, ry: 0.02 }, { p: [0, 0.32, -0.76], rx: 0.06, ry: 0.02 }], WHITE, { side: [0, 0, 1], gauge: 0.08, rows: 4, sides: 8 });
  add(group, ball(0.15, pilot, { gauge: 0.06 }), 0, 0.27, 0.05);
  [-1, 1].forEach((k) => add(group, ball(0.05, pilot, { ry: 0.09, gauge: 0.04 }), k * 0.14, 0.26, 0.04));
  eyes(group, 0.055, 0.3, 0.185, 0.02);
  bead(group, 0.025, BLACK, [0, 0.25, 0.2]);
  const prop = part(group, 0, 0, 0.7);
  bead(prop, 0.06, GOLD, [0, 0, 0], 'metal');
  solid(prop, new THREE.BoxGeometry(0.66, 0.07, 0.02), DARK_WOOD, [0, 0, 0]);
  bake(group, [prop], { shadow: false });
  group.userData = { prop };
  return group;
}

/** Seikat balon merah putih. userData.balloons */
export function buildBalloons() {
  const group = new THREE.Group();
  const stock = [RED, WHITE].map((color) => ball(0.24, color, { ry: 0.28, gauge: 0.12, darken: 0.9 }));
  box(group, [0.34, 0.22, 0.34], GOLD, { gauge: 0.08, rows: 3 });
  const balloons = Array.from({ length: 7 }, (_, i) => {
    const balloon = part(group, 0, 0.2, 0);
    const a = i * 2.4;
    const r = i ? 0.34 : 0;
    const top = [Math.cos(a) * r, 1.45 + (i % 3) * 0.28, Math.sin(a) * r];
    solid(balloon, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(...top)), 1, 0.006, 4), CREAM);
    add(balloon, copyOf(stock[i % 2]), ...top);
    return balloon;
  });
  bake(group, balloons);
  group.userData = { balloons };
  return group;
}
