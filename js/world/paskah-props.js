// Benda rajut untuk Padang Paskah. Tiap fungsi mengembalikan Group yang siap ditaruh,
// dan bagian yang bergerak disimpan di userData.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, copyOf, disc, eyes, pad, part, plush, rod, solid, striped, textBoard } from './festival.js';
import { WOOD, LEAF, buildTable, buildTree, hipRoof, plate, shade } from './festival-props.js';

const WHITE = 0xfdf8f0;
const PINK = 0xf6a9bd;
export const PASTEL = [0xf6a9bd, 0x8fd0e0, 0xf7d36a, 0xb9a2e0, 0x9fd68a, 0xf7b27a];

/** Motif telur: garis, zigzag, titik, dan kotak-kotak. */
const EGG_PAINT = [
  (a, b) => ({ row }) => (Math.floor(row / 2) % 2 ? a : b),
  (a, b) => ({ row, col }) => ([2, 3, 6, 7].includes((row + (col % 4 < 2 ? col % 2 : 1 - (col % 2))) % 8) ? b : a),
  (a, b) => ({ row, col }) => (row % 3 === 1 && (col + (row % 6 < 3 ? 1 : 0)) % 3 === 0 ? b : a),
  (a, b) => ({ row, col }) => ((row + col) % 2 ? a : b),
];
export const eggPaint = (style, a, b) => EGG_PAINT[style % 4](a, b);

/** Telur hias. Alasnya di titik asal. */
export function buildEgg(size = 0.3, style = 0, a = PASTEL[0], b = WHITE, gauge = 0.17) {
  const group = new THREE.Group();
  const s = size;
  plush(group, [{ p: [0, s * 0.18, 0], rx: s * 0.24 }, { p: [0, s * 0.42, 0], rx: s * 0.36 }, { p: [0, s * 0.72, 0], rx: s * 0.27 }, { p: [0, s * 0.92, 0], rx: s * 0.1 }], eggPaint(style, a, b), { side: [1, 0, 0], gauge: gauge * s, capStart: 0.75, capEnd: 0.8, rows: 14, sides: 14, darken: 0.85 });
  return group;
}

/** Gapura bunga. */
export function buildFlowerArch() {
  const group = new THREE.Group();
  const points = Array.from({ length: 21 }, (_, i) => {
    const a = (i / 20) * Math.PI;
    return [Math.cos(a) * 1.75, Math.sin(a) ** 0.8 * 2.85, 0];
  });
  rod(group, points.filter((_, i) => i % 2 === 0), 0.13, ({ rand }) => (rand() > 0.5 ? 0x5fa24f : 0x77b85c), { side: [0, 0, 1], gauge: 0.11, rows: 26, stitch: 'curl', scatter: true, depth: 0.09 });
  const flowers = PASTEL.map((color) => {
    const flower = new THREE.Group();
    for (let k = 0; k < 5; k++) bead(flower, 0.075, color, [Math.cos(k * 1.257) * 0.09, Math.sin(k * 1.257) * 0.09, 0], 'matte').scale.z = 0.4;
    bead(flower, 0.055, 0xffe08a, [0, 0, 0.03], 'matte');
    return flower;
  });
  points.forEach(([x, y], i) => [0, 1].forEach((k) => {
    const flower = add(group, copyOf(flowers[(i * 2 + k) % 6]), x + Math.sin(i * 7 + k) * 0.09, y + Math.cos(i * 5 + k * 2) * 0.09, k ? 0.16 : 0.11);
    flower.scale.setScalar(0.85 + ((i + k) % 4) * 0.16);
  }));
  add(group, textBoard(['Selamat', 'Paskah'], { width: 1.8, height: 0.62, back: '#fdf8f0', ink: '#4d8a3c', size: 0.64 }), 0, 2.2, 0.1);
  [-0.7, 0.7].forEach((x) => solid(group, new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), WOOD, [x, 2.62, 0.08]));
  const egg = part(group, 0, 2.95, 0.05);
  add(egg, buildEgg(0.6, 1, PASTEL[0], WHITE));
  bake(group, [egg]);
  group.userData = { egg };
  return group;
}

/** Gereja kecil di bukit, dengan lonceng yang berayun. userData: bell, windows. */
export function buildChurch() {
  const group = new THREE.Group();
  const wall = ({ row }) => (row < 1 ? 0xd8d2c4 : WHITE);
  box(group, [1.9, 1.15, 2.1], wall, { at: [0, 0, 0], gauge: 0.16, rows: 8 });
  hipRoof(group, [2.2, 2.5, 0.85], 1.1, 0x5f87a8, { ridge: 0.08, gauge: 0.15 });
  // Menara lonceng di depan
  box(group, [0.86, 1.75, 0.8], wall, { at: [0, 0, 1.05], gauge: 0.14, rows: 10 });
  [[-0.34, 0.72], [0.34, 0.72], [-0.34, 1.38], [0.34, 1.38]].forEach(([x, z]) => rod(group, [[x, 1.72, z], [x, 2.0, z], [x, 2.3, z]], 0.06, WHITE, { side: [1, 0, 0], gauge: 0.08 }));
  plush(group, [{ p: [0, 2.3, 1.05], rx: 0.56, ry: 0.52 }, { p: [0, 2.7, 1.05], rx: 0.3, ry: 0.28 }, { p: [0, 3.2, 1.05], rx: 0.04, ry: 0.04 }], ({ row, col }) => ((row + col) % 2 ? 0x5f87a8 : 0x50779a), { side: [1, 0, 0], square: 3, gauge: 0.12, capStart: 0.05, capEnd: 0.5 });
  solid(group, new THREE.BoxGeometry(0.035, 0.36, 0.035), GOLD, [0, 3.36, 1.05], 'metal');
  solid(group, new THREE.BoxGeometry(0.22, 0.035, 0.035), GOLD, [0, 3.42, 1.05], 'metal');
  const bell = part(group, 0, 2.28, 1.05);
  solid(bell, new THREE.CylinderGeometry(0.07, 0.19, 0.28, 16), GOLD, [0, -0.2, 0], 'metal');
  solid(bell, new THREE.TorusGeometry(0.185, 0.022, 6, 18).rotateX(Math.PI / 2), GOLD, [0, -0.33, 0], 'metal');
  bead(bell, 0.045, 0x8a6a2a, [0, -0.36, 0], 'metal');
  // Pintu lengkung dan jendela warna-warni
  const arch = (w, h) => new THREE.ShapeGeometry(new THREE.Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h * 0.62).absarc(0, h * 0.62, w / 2, 0, Math.PI).lineTo(-w / 2, 0), 8);
  solid(group, arch(0.56, 0.9), WOOD, [0, 0.02, 1.53]);
  solid(group, arch(0.44, 0.8), 0xa8683c, [0, 0.02, 1.545]);
  bead(group, 0.025, GOLD, [0.13, 0.36, 1.56], 'metal');
  const windows = [];
  const pane = (w, h, x, y, z, yaw, color) => {
    const glass = new THREE.Mesh(arch(w, h), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    glass.userData.keep = true;
    add(group, glass, x, y, z, yaw);
    windows.push(glass);
  };
  pane(0.26, 0.42, 0, 1.12, 1.53, 0, 0xf7d36a);
  [-0.55, 0.05].forEach((z, i) => [-1, 1].forEach((k) => pane(0.3, 0.56, k * 1.01, 0.4, z, (k * Math.PI) / 2, PASTEL[(i * 2 + (k > 0)) % 6])));
  bake(group, [bell]);
  group.userData = { bell, windows };
  return group;
}

/** Kincir angin desa. userData.blades */
export function buildWindmill() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.85 }, { p: [0, 1.2, 0], rx: 0.66 }, { p: [0, 2.2, 0], rx: 0.52 }], ({ row }) => (row % 9 === 0 ? PINK : WHITE), { side: [1, 0, 0], gauge: 0.17, capStart: 0.02, capEnd: 0.05, rows: 12, sides: 14 });
  plush(group, [{ p: [0, 2.2, 0], rx: 0.66 }, { p: [0, 2.5, 0], rx: 0.42 }, { p: [0, 2.9, 0], rx: 0.05 }], ({ row, col }) => ((row + col) % 2 ? 0xd9644a : 0xc4553a), { side: [1, 0, 0], gauge: 0.13, capStart: 0.05, capEnd: 0.6 });
  solid(group, new THREE.BoxGeometry(0.44, 0.8, 0.06), WOOD, [0, 0.4, 0.87]).rotation.x = -0.16;
  bead(group, 0.03, GOLD, [0.14, 0.42, 0.92], 'metal');
  [[0, 1.35, 0.66]].forEach((p) => solid(group, new THREE.CylinderGeometry(0.17, 0.17, 0.04, 16).rotateX(Math.PI / 2), 0x8fd0e0, p, 'gloss'));
  const blades = part(group, 0, 2.1, 0.72);
  bead(blades, 0.11, GOLD, [0, 0, 0.06], 'metal');
  for (let i = 0; i < 4; i++) {
    const arm = add(blades, new THREE.Group(), 0, 0, 0);
    arm.rotation.z = (i * Math.PI) / 2 + 0.4;
    solid(arm, new THREE.BoxGeometry(0.05, 1.5, 0.04), WOOD, [0, 0.75, 0]);
    plush(arm, [{ p: [0.17, 0.35, 0], rx: 0.15, ry: 0.02 }, { p: [0.18, 0.9, 0], rx: 0.17, ry: 0.02 }, { p: [0.18, 1.48, 0], rx: 0.17, ry: 0.02 }], striped(PASTEL[i], WHITE), { side: [1, 0, 0], square: 4, gauge: 0.085, capStart: 0.05, capEnd: 0.05, rows: 6 });
  }
  bake(group, [blades]);
  group.userData = { blades };
  return group;
}

/** Kelinci rajut. userData: body, head, ears, paw. */
export function buildBunny(size = 1, fur = WHITE, { vest = null } = {}) {
  const group = new THREE.Group();
  const s = size;
  const g = (k) => k * s;
  const body = part(group);
  plush(body, [{ p: [0, g(0.06), 0], rx: g(0.22) }, { p: [0, g(0.26), 0], rx: g(0.24), ry: g(0.22) }, { p: [0, g(0.5), g(0.02)], rx: g(0.15) }], ({ n, p }) => (vest && p.y > g(0.2) && n.z < 0.86 ? vest : n.z > 0.75 ? 0xfbe3e8 : fur), { side: [1, 0, 0], gauge: g(0.07), capStart: 0.6, capEnd: 0.4 });
  [-1, 1].forEach((k) => {
    add(body, ball(g(0.1), fur, { ry: g(0.065), rz: g(0.17), gauge: g(0.055) }), k * g(0.13), g(0.065), g(0.16));
    bead(body, g(0.035), PINK, [k * g(0.13), g(0.06), g(0.325)], 'matte');
  });
  add(body, ball(g(0.09), WHITE, { gauge: g(0.05), stitch: 'curl', scatter: true, depth: g(0.05) }), 0, g(0.16), g(-0.23));
  rod(body, [[g(0.17), g(0.42), g(0.04)], [g(0.22), g(0.32), g(0.14)], [g(0.14), g(0.28), g(0.22)]], g(0.055), fur, { gauge: g(0.05) });
  const paw = part(body, g(-0.17), g(0.42), g(0.04));
  rod(paw, [[0, 0, 0], [g(-0.06), g(-0.1), g(0.08)], [g(0.02), g(-0.14), g(0.18)]], g(0.055), fur, { gauge: g(0.05) });
  const head = part(body, 0, g(0.62), g(0.04));
  add(head, ball(g(0.19), fur, { ry: g(0.17), gauge: g(0.065) }), 0, g(0.04), 0);
  [-1, 1].forEach((k) => add(head, ball(g(0.065), WHITE, { ry: g(0.05), gauge: g(0.035) }), k * g(0.045), g(-0.02), g(0.165)));
  bead(head, g(0.024), 0xe0708c, [0, g(0.025), g(0.215)]);
  eyes(head, g(0.085), g(0.085), g(0.155), g(0.024));
  [-0.018, 0.018].forEach((x) => solid(head, new THREE.BoxGeometry(g(0.032), g(0.045), g(0.01)), 0xffffff, [g(x), g(-0.07), g(0.2)]));
  const ears = [-1, 1].map((k) => {
    const ear = part(head, k * g(0.08), g(0.18), 0);
    plush(ear, [{ p: [0, 0, 0], rx: g(0.045), ry: g(0.03) }, { p: [k * g(0.03), g(0.2), 0], rx: g(0.065), ry: g(0.03) }, { p: [k * g(0.05), g(0.38), 0], rx: g(0.025), ry: g(0.02) }], ({ n }) => (n.z > 0.55 ? PINK : fur), { side: [1, 0, 0], gauge: g(0.05), capEnd: 0.8, rows: 7, sides: 8 });
    return ear;
  });
  bake(group, [body, head, paw, ...ears]);
  group.userData = { body, head, ears, paw };
  return group;
}

/** Sarang jerami dengan telur yang menetas. userData: shell (tutup), chick, wings. */
export function buildNest(color, style) {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0.02, 0], rx: 0.3 }, { p: [0, 0.1, 0], rx: 0.36 }, { p: [0, 0.18, 0], rx: 0.32 }], ({ rand }) => (rand() > 0.5 ? 0xe3c06a : 0xcfa549), { side: [1, 0, 0], gauge: 0.08, stitch: 'tuft', capEnd: 0.02, rows: 5 });
  const half = (parent, from, to) => {
    const paint = eggPaint(style, color, WHITE);
    const stations = [0.1, 0.3, 0.52, 0.72, 0.9].map((u) => ({ p: [0, u * 0.62, 0], rx: Math.sin(Math.min(1, u * 1.06) * Math.PI) ** 0.62 * 0.21 })).slice(from, to);
    plush(parent, stations, paint, { side: [1, 0, 0], gauge: 0.06, capStart: from ? 0.02 : 0.8, capEnd: to < 5 ? 0.02 : 0.9, rows: 7, sides: 12, darken: 0.85 });
  };
  const egg = part(group, 0, 0.06, 0);
  half(egg, 0, 3);
  const chick = part(egg, 0, 0.16, 0);
  add(chick, ball(0.15, 0xf9d648, { ry: 0.14, gauge: 0.055 }));
  eyes(chick, 0.055, 0.05, 0.135, 0.018);
  solid(chick, new THREE.ConeGeometry(0.028, 0.07, 6).rotateX(Math.PI / 2), 0xf28a2c, [0, 0.02, 0.17]);
  [0, 1, 2].forEach((k) => rod(chick, [[0, 0.13, 0], [(k - 1) * 0.02, 0.17, 0], [(k - 1) * 0.045, 0.2, 0]], 0.01, 0xf9d648, { gauge: 0.025, sides: 5, rows: 3 }));
  const wings = [-1, 1].map((k) => {
    const wing = part(chick, k * 0.14, 0, 0);
    add(wing, ball(0.06, 0xf2c230, { rz: 0.085, gauge: 0.04 }), k * 0.01, -0.01, 0).scale.x = 0.5;
    return wing;
  });
  const shell = part(egg, 0, 0.32, 0);
  const cap = part(shell, 0, -0.32, 0);
  half(cap, 2, 5);
  // Tepi pecahan bergerigi
  for (let i = 0; i < 9; i++) solid(egg, new THREE.ConeGeometry(0.045, 0.07, 3), color, [Math.cos(i * 0.698) * 0.2, 0.335, Math.sin(i * 0.698) * 0.2]);
  bake(group, [egg, chick, shell, ...wings]);
  group.userData = { egg, chick, shell, wings };
  return group;
}

/** Meja melukis telur. userData: easel (telur besar yang dilukis), eggs, pots. */
export function buildPaintTable() {
  const group = new THREE.Group();
  const H = 0.56;
  group.add(buildTable(2.2, 1.0, H, ({ p }) => (Math.floor(p.x / 0.22 + 50) % 2 ? 0xbfe3ef : WHITE)));
  const Y = H + 0.02;
  // Telur besar di dudukan: empat motif, yang tampak satu
  disc(group, 0.17, 0.08, WOOD, [0, Y + 0.04, 0], 'matte', 0.13);
  const easel = part(group, 0, Y + 0.06, 0);
  const eggs = [[0, 0, 1], [1, 2, 3], [2, 4, 0], [3, 5, 2]].map(([style, a, b], i) => {
    const egg = part(easel);
    add(egg, buildEgg(0.62, style, PASTEL[a], i % 2 ? WHITE : PASTEL[b], 0.11));
    bake(egg);
    egg.visible = i === 0;
    return egg;
  });
  const pots = part(group, 0.68, Y, 0.1);
  PASTEL.slice(0, 5).forEach((color, i) => {
    const [x, z] = [(i % 3) * 0.2 - 0.2, i < 3 ? 0.16 : -0.1];
    disc(pots, 0.075, 0.12, WHITE, [x, 0.065, z], 'gloss', 0.085);
    disc(pots, 0.07, 0.015, color, [x, 0.126, z], 'gloss');
  });
  disc(pots, 0.06, 0.18, 0xc9975a, [0.25, 0.09, -0.16]);
  [-0.03, 0.02, 0.05].forEach((x, i) => {
    solid(pots, new THREE.CylinderGeometry(0.008, 0.008, 0.28, 5), WOOD, [0.25 + x, 0.24, -0.16 + x]).rotation.z = -x * 5;
    bead(pots, 0.02, PASTEL[i], [0.25 + x * 2.2, 0.38, -0.16 + x], 'matte');
  });
  // Karton berisi telur jadi
  box(group, [0.62, 0.08, 0.34], 0xa8b0b8, { at: [-0.68, Y, 0.08], gauge: 0.07, rows: 3 });
  for (let i = 0; i < 6; i++) add(group, buildEgg(0.2, i, PASTEL[i], WHITE, 0.2), -0.88 + (i % 3) * 0.2, Y + 0.05, i < 3 ? 0.16 : 0);
  bake(group, [easel, pots], { whole: eggs });
  group.userData = { easel, eggs, pots };
  return group;
}

/** Kebun wortel: petak tanah, wortel yang bisa dicabut, kubis, dan ulat. */
export function buildGarden() {
  const group = new THREE.Group();
  box(group, [2.5, 0.16, 1.7], ({ row, rand }) => (rand() > 0.5 ? 0x7a4e33 : 0x6b4229), { gauge: 0.16, rows: 3 });
  [-0.5, 0, 0.5].forEach((z) => rod(group, [[-1.1, 0.15, z], [0, 0.17, z], [1.1, 0.15, z]], 0.13, ({ rand }) => (rand() > 0.5 ? 0x8a5a3c : 0x774a30), { side: [0, 1, 0], gauge: 0.13 }));
  const stock = new THREE.Group();
  plush(stock, [{ p: [0, -0.34, 0], rx: 0.02 }, { p: [0, -0.12, 0], rx: 0.07 }, { p: [0, 0.04, 0], rx: 0.085 }], ({ row }) => (row % 3 ? 0xf28a2c : 0xe0761c), { side: [1, 0, 0], gauge: 0.06, capStart: 0.8, capEnd: 0.3, rows: 6, sides: 8 });
  [0, 1, 2, 3].forEach((i) => rod(stock, [[0, 0.05, 0], [Math.cos(i * 1.6) * 0.05, 0.18, Math.sin(i * 1.6) * 0.05], [Math.cos(i * 1.6) * 0.13, 0.3, Math.sin(i * 1.6) * 0.13]], [0.015, 0.035, 0.01], i % 2 ? 0x5fa24f : 0x77b85c, { gauge: 0.05, stitch: 'tuft', rows: 3, sides: 5 }));
  bake(stock, [], { shadow: false });
  const carrots = [];
  [-0.5, 0].forEach((z) => [-0.95, -0.48, 0, 0.48, 0.95].forEach((x) => {
    const carrot = part(group, x, 0.24, z);
    carrot.add(copyOf(stock));
    carrots.push(carrot);
  }));
  [-0.85, -0.2, 0.85].forEach((x) => {
    add(group, ball(0.2, ({ rand }) => (rand() > 0.5 ? 0x9fd68a : 0x86c272), { ry: 0.16, gauge: 0.1, stitch: 'curl', scatter: true, depth: 0.08 }), x, 0.3, 0.5);
  });
  // Ulat di atas kubis, nanti jadi kupu-kupu
  const worm = part(group, -0.2, 0.5, 0.5);
  [0, 1, 2, 3].forEach((i) => bead(worm, 0.05, i % 2 ? 0xd3e86a : 0x8fc24a, [-0.12 + i * 0.075, i % 2 ? 0.03 : 0, 0], 'matte'));
  eyes(worm, 0.02, 0.03, 0.045, 0.01);
  worm.children.slice(-4).forEach((eye) => (eye.position.x += 0.12));
  pad(worm, [0.4, 0.24, 0.3], [0, 0.03, 0]);
  const butterfly = buildButterfly(PASTEL[3], PASTEL[0]);
  add(group, butterfly, -0.2, 0.55, 0.5);
  butterfly.visible = false;
  bake(group, [worm, butterfly, ...carrots]);
  group.userData = { carrots, worm, butterfly };
  return group;
}

/** Kupu-kupu. userData.wings */
export function buildButterfly(color, spot) {
  const group = new THREE.Group();
  solid(group, new THREE.CapsuleGeometry(0.018, 0.12, 3, 6).rotateX(Math.PI / 2), 0x3a2a30);
  const wings = [-1, 1].map((k) => {
    const wing = part(group, k * 0.012, 0, 0);
    [[0.1, 0.05, 0.1], [0.08, -0.06, 0.075]].forEach(([x, z, r]) => {
      solid(wing, new THREE.SphereGeometry(r, 10, 6).scale(1, 0.1, 0.85), color, [k * x, 0, z]);
      solid(wing, new THREE.SphereGeometry(r * 0.45, 8, 6).scale(1, 0.3, 0.85), spot, [k * x * 1.15, 0.002, z]);
    });
    return wing;
  });
  bake(group, wings, { shadow: false });
  group.userData = { wings };
  return group;
}

/** Anak domba. userData: head, legs. */
export function buildLamb(face = 0x4a3a36) {
  const group = new THREE.Group();
  add(group, ball(0.27, ({ rand }) => (rand() > 0.5 ? WHITE : 0xf3ebdd), { ry: 0.23, rz: 0.33, gauge: 0.1, stitch: 'curl', scatter: true, depth: 0.08 }), 0, 0.42, 0);
  const head = part(group, 0, 0.56, 0.32);
  add(head, ball(0.13, face, { ry: 0.13, rz: 0.15, gauge: 0.055 }), 0, 0, 0.05);
  add(head, ball(0.12, WHITE, { ry: 0.08, gauge: 0.06, stitch: 'curl', scatter: true, depth: 0.05 }), 0, 0.11, 0);
  eyes(head, 0.06, 0.03, 0.165, 0.02);
  [-1, 1].forEach((k) => rod(head, [[k * 0.1, 0.05, 0], [k * 0.19, 0.04, 0], [k * 0.25, -0.02, 0]], [0.035, 0.04, 0.015], face, { gauge: 0.04 }));
  const legs = [[-0.13, 0.18], [0.13, 0.18], [-0.13, -0.18], [0.13, -0.18]].map(([x, z]) => {
    const leg = part(group, x, 0.26, z);
    rod(leg, [[0, 0, 0], [0, -0.13, 0], [0, -0.25, 0]], 0.045, face, { side: [1, 0, 0], gauge: 0.05, rows: 4, sides: 6 });
    return leg;
  });
  add(group, ball(0.07, WHITE, { gauge: 0.05, stitch: 'curl', scatter: true }), 0, 0.46, -0.33);
  bake(group, [head, ...legs]);
  group.userData = { head, legs };
  return group;
}

/** Rumah jamur dengan tikus kecil di pintunya. userData: leaf, mouse. */
export function buildMushroom() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.44 }, { p: [0, 0.4, 0], rx: 0.36 }, { p: [0, 0.8, 0], rx: 0.42 }], 0xf8ecd2, { side: [1, 0, 0], gauge: 0.12, capStart: 0.02, capEnd: 0.1 });
  plush(group, [{ p: [0, 0.72, 0], rx: 0.82 }, { p: [0, 0.95, 0], rx: 0.78 }, { p: [0, 1.25, 0], rx: 0.46 }], ({ rand }) => (rand() > 0.97 ? WHITE : 0xe0525f), { side: [1, 0, 0], gauge: 0.13, capStart: 0.15, capEnd: 0.5 });
  [[0.5, 1.06, 0.48], [-0.46, 1.1, 0.5], [0.02, 1.3, 0.42], [0.72, 0.95, 0], [-0.7, 1.0, 0.05]].forEach(([x, y, z], i) => bead(group, 0.12 - (i % 2) * 0.03, WHITE, [x, y, z], 'matte').scale.setScalar(0.9));
  solid(group, new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18).rotateX(Math.PI / 2), 0x3a2418, [0, 0.3, 0.45]);
  solid(group, new THREE.BoxGeometry(0.34, 0.3, 0.02), 0x3a2418, [0, 0.15, 0.45]);
  const mouse = part(group, 0, 0.16, 0.36);
  add(mouse, ball(0.11, 0xb0a8a4, { ry: 0.12, gauge: 0.05 }));
  [-1, 1].forEach((k) => bead(mouse, 0.055, PINK, [k * 0.085, 0.12, 0], 'matte').scale.z = 0.4);
  eyes(mouse, 0.04, 0.04, 0.095, 0.014);
  bead(mouse, 0.018, 0xe0708c, [0, 0.005, 0.12]);
  const leaf = part(group, -0.17, 0, 0.48);
  solid(leaf, new THREE.BoxGeometry(0.34, 0.32, 0.03), 0x5fa24f, [0.17, 0.16, 0]);
  solid(leaf, new THREE.CylinderGeometry(0.17, 0.17, 0.03, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0x5fa24f, [0.17, 0.31, 0]);
  bead(leaf, 0.022, GOLD, [0.28, 0.2, 0.025], 'metal');
  rod(group, [[0.42, 1.2, -0.2], [0.44, 1.42, -0.2], [0.44, 1.56, -0.2]], 0.07, 0xc4553a, { side: [1, 0, 0], gauge: 0.07 });
  bake(group, [leaf, mouse]);
  group.userData = { leaf, mouse };
  return group;
}

/** Keranjang besar untuk telur yang sudah ditemukan. userData: eggs, gold. */
export function buildHuntBasket(count) {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.36 }, { p: [0, 0.2, 0], rx: 0.44 }, { p: [0, 0.4, 0], rx: 0.5 }], ({ row, col }) => ((row + col) % 2 ? 0xd9a95f : 0xb98743), { side: [1, 0, 0], gauge: 0.085, capStart: 0.05, capEnd: 0.02 });
  rod(group, [[-0.48, 0.36, 0], [-0.42, 0.86, 0], [0, 1.08, 0], [0.42, 0.86, 0], [0.48, 0.36, 0]], 0.045, ({ row }) => (row % 4 < 2 ? PINK : WHITE), { gauge: 0.06, side: [0, 0, 1], rows: 14 });
  [-1, 1].forEach((k) => rod(group, [[0, 1.08, 0.04], [k * 0.12, 1.2, 0.04], [k * 0.24, 1.1, 0.04]], [0.03, 0.07, 0.03], PINK, { gauge: 0.05 }));
  disc(group, 0.42, 0.04, 0x9fd68a, [0, 0.38, 0]);
  const sign = add(group, textBoard(`0 dari ${count}`, { width: 0.66, height: 0.22, back: '#fdf8f0', ink: '#4d8a3c', size: 0.74 }), 0, 0.2, 0.47);
  const eggs = Array.from({ length: count }, (_, i) => {
    const egg = part(group, Math.cos(i * 2.4) * (i < 3 ? 0.1 : 0.28), 0.36 + (i < 3 ? 0.1 : 0), Math.sin(i * 2.4) * (i < 3 ? 0.1 : 0.28));
    egg.rotation.set(Math.sin(i * 3) * 0.5, i, Math.cos(i * 3) * 0.5);
    egg.visible = false;
    return egg;
  });
  const gold = part(group, 0, 0.5, 0);
  solid(gold, new THREE.SphereGeometry(0.3, 18, 14).scale(1, 1.3, 1), 0xf7c948, [0, 0.36, 0], 'metal');
  for (let i = 0; i < 8; i++) bead(gold, 0.035, 0xffffff, [Math.cos(i * 0.785) * 0.3, 0.36, Math.sin(i * 0.785) * 0.3], 'glow');
  gold.visible = false;
  bake(group, [...eggs, gold]);
  group.userData = { eggs, gold, sign };
  return group;
}

/** Pelangi rajut: lima busur dalam satu gambar. */
export function buildRainbow(radius = 6.2) {
  const group = new THREE.Group();
  [0xe8596a, 0xf7a04a, 0xf7d94a, 0x7cc46a, 0x5aa6dc, 0x9a7cd0].forEach((color, i) => {
    const r = radius - i * 0.34;
    rod(group, Array.from({ length: 13 }, (_, k) => [Math.cos((k / 12) * Math.PI) * r, Math.sin((k / 12) * Math.PI) * r * 0.86, 0]), 0.18, color, { gauge: 0.24, side: [0, 0, 1], rows: 34, sides: 7, capStart: 0.1, capEnd: 0.1, darken: 0.95 });
  });
  return bake(group, [], { shadow: false });
}

/** Matahari tersenyum berkacamata. userData: rays, glasses. */
export function buildSun() {
  const group = new THREE.Group();
  add(group, ball(0.85, 0xffd84a, { gauge: 0.16, darken: 0.97, rows: 16, sides: 16 }));
  const rays = part(group);
  for (let i = 0; i < 12; i++) rod(rays, [[Math.cos(i * 0.5236) * 1.0, Math.sin(i * 0.5236) * 1.0, 0], [Math.cos(i * 0.5236) * 1.18, Math.sin(i * 0.5236) * 1.18, 0], [Math.cos(i * 0.5236) * 1.36, Math.sin(i * 0.5236) * 1.36, 0]], [0.12, 0.1, 0.03], i % 2 ? 0xffb03a : 0xffe27a, { gauge: 0.11, side: [0, 0, 1], rows: 3, sides: 6 });
  eyes(group, 0.27, 0.12, 0.8, 0.08);
  [-1, 1].forEach((k) => bead(group, 0.11, 0xf7a04a, [k * 0.46, -0.12, 0.7], 'matte').scale.z = 0.4);
  solid(group, new THREE.TorusGeometry(0.2, 0.03, 6, 16, Math.PI), 0x9a4a2a, [0, -0.12, 0.84]).rotation.z = Math.PI;
  const glasses = part(group, 0, 1.1, 0.86);
  [-1, 1].forEach((k) => solid(glasses, new THREE.SphereGeometry(0.21, 14, 8).scale(1, 0.8, 0.3), 0x1d1a24, [k * 0.27, 0, 0], 'gloss'));
  solid(glasses, new THREE.BoxGeometry(0.2, 0.05, 0.04), 0x1d1a24, [0, 0.05, 0.02], 'gloss');
  bake(group, [rays, glasses], { shadow: false });
  group.userData = { rays, glasses };
  return group;
}

/** Pohon telur: ranting berbunga dengan telur gantung. userData.eggs */
export function buildEggTree() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.22 }, { p: [0, 0.18, 0], rx: 0.3 }, { p: [0, 0.34, 0], rx: 0.32 }], striped(PASTEL[1], WHITE), { side: [1, 0, 0], gauge: 0.08, capEnd: 0.05 });
  rod(group, [[0, 0.3, 0], [0.03, 0.8, 0], [0, 1.25, 0]], [0.06, 0.045, 0.03], 0x9a6a44, { side: [1, 0, 0], gauge: 0.06 });
  const eggs = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const y = 0.75 + (i % 4) * 0.2;
    const r = 0.62 - (i % 4) * 0.09;
    const tip = [Math.cos(a) * r, y + 0.3, Math.sin(a) * r * 0.7];
    rod(group, [[0.01, y, 0], [tip[0] * 0.55, y + 0.22, tip[2] * 0.55], tip], [0.035, 0.026, 0.012], 0x9a6a44, { gauge: 0.05, rows: 5, sides: 6 });
    [0.5, 0.75, 1].forEach((k) => bead(group, 0.045, k === 0.75 ? 0x9fd68a : 0xfbd3dd, [tip[0] * k, y + 0.04 + 0.3 * k ** 0.7, tip[2] * k + 0.03], 'matte'));
    const egg = part(group, tip[0], tip[1], tip[2]);
    solid(egg, new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), WHITE, [0, -0.05, 0]);
    add(egg, buildEgg(0.22, i, PASTEL[i % 6], WHITE, 0.18), 0, -0.31, 0);
    eggs.push(egg);
  }
  bake(group, eggs, { shadow: false });
  group.userData = { eggs };
  return group;
}

/** Lubang kelinci di gundukan rumput. */
export function buildBurrow() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.46 }, { p: [0, 0.1, 0], rx: 0.42 }, { p: [0, 0.17, 0], rx: 0.3 }], ({ rand }) => (rand() > 0.5 ? 0x8a5a3c : LEAF), { side: [1, 0, 0], gauge: 0.1, capEnd: 0.02 });
  disc(group, 0.27, 0.02, 0x3a2418, [0, 0.18, 0]);
  return bake(group, [], { shadow: false });
}

/** Layang-layang dengan ekor pita. */
export function buildKite() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, -0.6, 0], rx: 0.03, ry: 0.02 }, { p: [0, 0.1, 0], rx: 0.42, ry: 0.03 }, { p: [0, 0.5, 0], rx: 0.03, ry: 0.02 }], ({ p }) => (p.x * (p.y - 0.1) > 0 ? PASTEL[0] : PASTEL[2]), { side: [1, 0, 0], gauge: 0.09, rows: 10 });
  eyes(group, 0.12, 0.12, 0.04, 0.035);
  const tail = part(group, 0, -0.6, 0);
  [0, 1, 2, 3].forEach((i) => {
    solid(tail, new THREE.CylinderGeometry(0.006, 0.006, 0.24, 4), WHITE, [Math.sin(i) * 0.05, -0.12 - i * 0.22, 0]);
    [-1, 1].forEach((k) => bead(tail, 0.05, PASTEL[(i * 2 + 1) % 6], [Math.sin(i) * 0.05 + k * 0.05, -0.22 - i * 0.22, 0], 'matte').scale.set(1, 0.6, 0.4));
  });
  bake(group, [tail], { shadow: false });
  group.userData = { tail };
  return group;
}

/** Tulip. Kepalanya di userData.bloom tidak dipisah; seluruh batangnya yang bergoyang. */
export function buildTulip(color) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0.01, 0.18, 0], [0, 0.34, 0]], 0.022, 0x5fa24f, { side: [1, 0, 0], gauge: 0.05, sides: 5, rows: 3 });
  rod(group, [[0, 0.02, 0], [0.08, 0.16, 0.02], [0.1, 0.3, 0.02]], [0.02, 0.04, 0.008], 0x77b85c, { gauge: 0.06, sides: 5, rows: 3 });
  plush(group, [{ p: [0, 0.34, 0], rx: 0.05 }, { p: [0, 0.43, 0], rx: 0.085 }, { p: [0, 0.54, 0], rx: 0.06 }], ({ col }) => (col % 3 ? color : shade(color, 0.86)), { side: [1, 0, 0], gauge: 0.06, capStart: 0.7, capEnd: 0.1, rows: 5, sides: 7 });
  return bake(group, [], { shadow: false });
}

export { buildTree };
