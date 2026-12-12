// Benda dan makhluk rajut untuk dunia Natal. Tiap fungsi mengembalikan Group yang siap ditaruh.

import * as THREE from 'three';
import { Loft, knitBall, plush, placed, fuse } from './common.js';

export const RED = 0xc8232c;
export const GREEN = 0x2f8a4a;
export const GOLD = 0xf0b92a;
export const SNOW = 0xf7f9fc;
export const CANDY = [0xd9352c, 0xf5c518, 0x3fa35c, 0x4c9fd8, 0xf08ab0, 0xf8f4ea];

// Warna polos yang sama memakai satu material, supaya bagian-bagiannya bisa disatukan (lihat yarn/fuse.js).
// Yang punya pengaturan sendiri dibuat baru, karena sebagian diubah saat menyala.
const solids = new Map();
const solid = (color, extra = null) => {
  if (extra) return new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
  if (!solids.has(color)) solids.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
  return solids.get(color);
};
const gold = new THREE.MeshPhysicalMaterial({ color: GOLD, roughness: 0.28, metalness: 0.8 });
const coal = new THREE.MeshPhysicalMaterial({ color: 0x14121a, roughness: 0.2, clearcoat: 1 });
export const glowMaterial = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

const ball = (r, color, extra = {}) => knitBall(r, { color, w: r * 0.28, h: r * 0.24, depth: r * 0.16, quality: 'low', darken: 0.75, ...extra });
const add = (parent, child, x = 0, y = 0, z = 0) => {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
};
const bead = (parent, r, material, x, y, z) => add(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), material), x, y, z);

/** Batang lurus atau melengkung lewat tiga titik atau lebih. */
function rod(parent, points, radius, paint, extra = {}) {
  const stations = points.map((p, i) => ({ p, rx: Array.isArray(radius) ? radius[i] : radius }));
  const r = Math.max(...stations.map((s) => s.rx));
  return plush(parent, new Loft(stations, { capStart: 0.5, capEnd: 0.8, side: extra.side ?? [0, 0, 1] }), typeof paint === 'function' ? paint : () => paint, { w: r * 0.8, h: r * 0.66, depth: r * 0.4, ...extra });
}

/** Kotak empuk: pusat alas di titik asal. */
function box(parent, [width, height, depth], paint, extra = {}) {
  const s = (y) => ({ p: [0, y, 0], rx: width / 2, ry: depth / 2 });
  return plush(parent, new Loft([s(0), s(height / 2), s(height)], { side: [1, 0, 0], square: 6, capStart: 0.08, capEnd: 0.08 }), typeof paint === 'function' ? paint : () => paint, { w: 0.07, h: 0.06, depth: 0.04, ...extra });
}

export function buildPine(size, rand, { snow = 0.55 } = {}) {
  const tree = new THREE.Group();
  rod(tree, [[0, 0, 0], [0, 0.2, 0], [0, 0.45, 0]], 0.13, 0x6b4426, { side: [1, 0, 0] });
  [[0.3, 0.86, 0.8], [0.85, 0.66, 0.75], [1.35, 0.46, 0.8]].forEach(([y, r, h]) => {
    // Ujung dahan tertutup salju, makin ke atas makin hijau.
    const paint = ({ s }) => (s < 0.2 || rand() < snow * 0.35 ? SNOW : rand() > 0.5 ? 0x2c6b45 : 0x3a7f52);
    plush(tree, new Loft([
      { p: [0, y, 0], rx: r },
      { p: [0, y + h * 0.5, 0], rx: r * 0.55 },
      { p: [0, y + h, 0], rx: r * 0.08 },
    ], { capStart: 0.12, capEnd: 0.6, side: [1, 0, 0] }), paint, { stitch: 'tuft', flip: true, w: 0.2, h: 0.155, depth: 0.13 });
  });
  tree.scale.setScalar(size);
  return tree;
}

/** Pohon Natal utama: dahan, bola hias, lampu berkelip, dan bintang. */
export function buildChristmasTree(rand) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 0.3, 0], [0, 0.6, 0]], 0.2, 0x6b4426, { side: [1, 0, 0] });
  const tiers = [[0.38, 1.3, 1.1], [1.1, 1.06, 1.0], [1.78, 0.8, 0.95], [2.4, 0.54, 0.9]];
  tiers.forEach(([y, r, h]) => {
    plush(group, new Loft([
      { p: [0, y, 0], rx: r },
      { p: [0, y + h * 0.5, 0], rx: r * 0.58 },
      { p: [0, y + h, 0], rx: r * 0.12 },
    ], { capStart: 0.1, capEnd: 0.6, side: [1, 0, 0] }), () => (rand() > 0.92 ? SNOW : rand() > 0.5 ? 0x2a7040 : 0x378650), { stitch: 'tuft', flip: true, w: 0.17, h: 0.14, depth: 0.12 });
  });
  const surface = (k) => {
    const [y, r, h] = tiers[k % tiers.length];
    const u = 0.06 + rand() * 0.5;
    const a = rand() * Math.PI * 2;
    const radius = r * (1 - u * 0.84) + 0.05;
    return [Math.cos(a) * radius, y + h * u, Math.sin(a) * radius];
  };
  for (let i = 0; i < 26; i++) {
    const [x, y, z] = surface(i);
    group.add(placed(ball(0.07 + rand() * 0.025, CANDY[i % CANDY.length]), x, y, z));
  }
  // Pita emas melingkar dari bawah ke atas
  const garland = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const a = u * Math.PI * 2 * 4;
    const r = 1.28 * (1 - u) + 0.14;
    garland.push(new THREE.Vector3(Math.cos(a) * r, 0.55 + u * 2.45, Math.sin(a) * r));
  }
  const ribbon = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garland), 220, 0.026, 6), gold);
  group.add(ribbon);

  const count = 90;
  const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 8, 6), glowMaterial(0xffffff), count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    m.makeTranslation(...surface(i));
    lights.setMatrixAt(i, m);
    lights.setColorAt(i, new THREE.Color(0xffffff));
  }
  group.add(lights);

  const star = new THREE.Group();
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.13 : 0.3;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const starMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), solid(0xf7c92e, { emissive: 0xe09b12, emissiveIntensity: 0.9, roughness: 0.4 }));
  starMesh.position.z = -0.035;
  star.add(starMesh);
  add(group, star, 0, 3.5, 0);
  group.userData = { lights, star, starMaterial: starMesh.material };
  return group;
}

export function buildGift(size, color, ribbon) {
  const group = new THREE.Group();
  const stripe = size * 0.11;
  const paint = ({ p }) => (Math.abs(p.x) < stripe || Math.abs(p.z) < stripe ? ribbon : color);
  box(group, [size, size * 0.78, size], paint, { w: size * 0.1, h: size * 0.085, depth: size * 0.05 });
  const lid = new THREE.Group();
  add(group, lid, 0, size * 0.78, 0);
  box(lid, [size * 1.1, size * 0.16, size * 1.1], paint, { w: size * 0.1, h: size * 0.08, depth: size * 0.05 });
  [-1, 1].forEach((sign) => {
    const loop = ball(size * 0.15, ribbon, { ry: size * 0.09 });
    loop.rotation.z = sign * 0.5;
    add(lid, loop, sign * size * 0.15, size * 0.24, 0);
  });
  group.userData.lid = lid;
  return group;
}

export function buildSnowman() {
  const group = new THREE.Group();
  const snow = { stitch: 'curl', scatter: true };
  group.add(placed(ball(0.42, SNOW, { ...snow, w: 0.085, h: 0.07, depth: 0.07 }), 0, 0.36, 0));
  group.add(placed(ball(0.31, SNOW, { ...snow, w: 0.075, h: 0.062, depth: 0.06 }), 0, 0.88, 0));
  [0.78, 0.9, 1.02].forEach((y) => bead(group, 0.026, coal, 0, y, 0.335 - Math.abs(y - 0.9) * 0.2));
  const wool = ({ row }) => (Math.floor(row / 2) % 2 ? RED : SNOW);
  plush(group, new Loft([
    { p: [0, 1.08, 0], rx: 0.2 }, { p: [0, 1.13, 0], rx: 0.225 }, { p: [0, 1.18, 0], rx: 0.2 },
  ], { capStart: 0, capEnd: 0, side: [1, 0, 0] }), wool, { w: 0.045, h: 0.03, depth: 0.03 });
  rod(group, [[0.13, 1.1, 0.19], [0.16, 0.96, 0.27], [0.17, 0.82, 0.31]], 0.045, wool, { side: [1, 0, 0] });
  const arms = [-1, 1].map((sign) => {
    const arm = add(group, new THREE.Group(), sign * 0.27, 0.95, 0.02);
    rod(arm, [[0, 0, 0], [sign * 0.18, 0.08, 0.02], [sign * 0.36, 0.2, 0.04]], 0.02, 0x5e3a1c);
    rod(arm, [[sign * 0.27, 0.14, 0.03], [sign * 0.33, 0.13, 0.05], [sign * 0.39, 0.12, 0.07]], 0.013, 0x5e3a1c);
    return arm;
  });
  const head = add(group, new THREE.Group(), 0, 1.36, 0);
  head.add(ball(0.23, SNOW, { ...snow, w: 0.06, h: 0.05, depth: 0.045 }));
  [-1, 1].forEach((sign) => {
    bead(head, 0.03, coal, sign * 0.08, 0.05, 0.215);
    head.add(placed(ball(0.032, 0xf0a0a8, { ry: 0.02 }), sign * 0.13, -0.035, 0.19));
  });
  for (let i = -2; i <= 2; i++) bead(head, 0.013, coal, i * 0.036, -0.1 + i * i * 0.009, 0.222 - Math.abs(i) * 0.006);
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 10), solid(0xf0832a));
  carrot.rotation.x = Math.PI / 2;
  add(head, carrot, 0, 0, 0.31);
  const hat = add(head, new THREE.Group(), 0, 0.17, -0.01);
  hat.rotation.z = -0.14;
  const felt = ({ row }) => (row < 3 ? RED : 0x25222b);
  plush(hat, new Loft([{ p: [0, 0, 0], rx: 0.22 }, { p: [0, 0.015, 0], rx: 0.225 }, { p: [0, 0.03, 0], rx: 0.22 }], { capStart: 0.1, capEnd: 0.1, side: [1, 0, 0] }), () => 0x25222b);
  plush(hat, new Loft([{ p: [0, 0.03, 0], rx: 0.14 }, { p: [0, 0.14, 0], rx: 0.145 }, { p: [0, 0.24, 0], rx: 0.15 }], { capStart: 0, capEnd: 0.12, side: [1, 0, 0] }), felt);
  group.userData = { head, hat, arms };
  return group;
}

export function buildReindeer({ red = false } = {}) {
  const group = new THREE.Group();
  const fur = 0x9a6436;
  const cream = 0xe8d2ae;
  rod(group, [[0, 0.64, -0.32], [0, 0.66, 0], [0, 0.68, 0.3]], [0.17, 0.185, 0.18], ({ n }) => (n.y < -0.55 ? cream : fur), { side: [1, 0, 0], w: 0.055, h: 0.046, depth: 0.04, capStart: 0.9 });
  rod(group, [[0, 0.74, 0.32], [0, 0.92, 0.42], [0, 1.08, 0.46]], [0.13, 0.1, 0.095], ({ n }) => (n.z > 0.5 ? cream : fur), { side: [1, 0, 0], w: 0.05, h: 0.042 });
  group.add(placed(ball(0.07, cream, { stitch: 'curl', scatter: true }), 0, 0.74, -0.5));
  const legs = [[-0.1, 0.24], [0.1, 0.24], [-0.1, -0.28], [0.1, -0.28]].map(([x, z]) => {
    const leg = add(group, new THREE.Group(), x, 0.58, z);
    rod(leg, [[0, 0, 0], [0, -0.28, 0], [0, -0.53, 0]], [0.065, 0.046, 0.05], ({ p }) => (p.y < -0.46 ? 0x2d1e14 : fur), { side: [1, 0, 0], w: 0.04, h: 0.034 });
    return leg;
  });
  const head = add(group, new THREE.Group(), 0, 1.14, 0.48);
  rod(head, [[0, 0.02, -0.06], [0, 0, 0.09], [0, -0.05, 0.25]], [0.125, 0.12, 0.082], ({ p }) => (p.z > 0.17 ? cream : fur), { side: [1, 0, 0], w: 0.045, h: 0.038, capStart: 0.8 });
  const noseMaterial = red ? solid(0xff3b30, { emissive: 0xff2418, emissiveIntensity: 1.1, roughness: 0.3 }) : coal;
  bead(head, red ? 0.06 : 0.04, noseMaterial, 0, -0.02, 0.325);
  [-1, 1].forEach((sign) => {
    bead(head, 0.026, coal, sign * 0.088, 0.055, 0.1);
    rod(head, [[sign * 0.1, 0.07, -0.04], [sign * 0.17, 0.1, -0.05], [sign * 0.22, 0.1, -0.05]], [0.03, 0.036, 0.014], fur);
    const horn = 0x6b4322;
    rod(head, [[sign * 0.05, 0.11, -0.04], [sign * 0.14, 0.26, -0.08], [sign * 0.15, 0.44, -0.06]], 0.02, horn);
    rod(head, [[sign * 0.11, 0.21, -0.07], [sign * 0.2, 0.27, -0.02], [sign * 0.25, 0.36, 0]], 0.015, horn);
    rod(head, [[sign * 0.145, 0.33, -0.07], [sign * 0.21, 0.39, -0.07], [sign * 0.24, 0.47, -0.07]], 0.013, horn);
  });
  // Tali kekang merah dengan kerincing emas
  plush(group, new Loft([{ p: [0, 0.8, 0.31], rx: 0.15 }, { p: [0, 0.82, 0.34], rx: 0.158 }, { p: [0, 0.85, 0.36], rx: 0.145 }], { capStart: 0, capEnd: 0, side: [1, 0, 0] }), () => RED, { w: 0.04, h: 0.026, depth: 0.02 });
  for (let i = -2; i <= 2; i++) bead(group, 0.026, gold, Math.sin(i * 0.5) * 0.16, 0.78 + (1 - Math.cos(i * 0.5)) * 0.05, 0.33 + Math.cos(i * 0.5) * 0.145);
  group.userData = { head, legs, noseMaterial };
  return group;
}

export function buildSleigh() {
  const group = new THREE.Group();
  const red = ({ row }) => (row < 2 ? GOLD : RED);
  plush(group, new Loft([
    { p: [0, 0.3, -0.5], rx: 0.4, ry: 0.12 }, { p: [0, 0.28, 0.05], rx: 0.4, ry: 0.1 }, { p: [0, 0.34, 0.55], rx: 0.36, ry: 0.12 },
  ], { side: [1, 0, 0], square: 5, capStart: 0.2, capEnd: 0.3 }), () => RED, { w: 0.07, h: 0.06, depth: 0.04 });
  // Sandaran, sisi, dan moncong depan yang melengkung
  plush(group, new Loft([
    { p: [0, 0.34, -0.5], rx: 0.4, ry: 0.07 }, { p: [0, 0.62, -0.6], rx: 0.41, ry: 0.07 }, { p: [0, 0.94, -0.64], rx: 0.36, ry: 0.06 },
  ], { side: [1, 0, 0], square: 4, capStart: 0.2, capEnd: 0.6 }), ({ s }) => (s > 0.86 ? GOLD : RED), { w: 0.07, h: 0.06, depth: 0.04 });
  [-1, 1].forEach((sign) => {
    plush(group, new Loft([
      { p: [sign * 0.4, 0.5, -0.54], rx: 0.05, ry: 0.2 }, { p: [sign * 0.41, 0.46, -0.1], rx: 0.05, ry: 0.15 }, { p: [sign * 0.39, 0.5, 0.36], rx: 0.05, ry: 0.13 }, { p: [sign * 0.35, 0.6, 0.6], rx: 0.045, ry: 0.1 },
    ], { side: [1, 0, 0], capStart: 0.4, capEnd: 0.8 }), red, { w: 0.06, h: 0.05, depth: 0.035 });
    const curve = new THREE.CatmullRomCurve3([[-0.75, 0.16], [-0.6, 0.06], [0, 0.04], [0.6, 0.05], [0.92, 0.16], [0.98, 0.36], [0.84, 0.44]].map(([z, y]) => new THREE.Vector3(sign * 0.32, y, z)));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.026, 8), gold));
    [-0.35, 0.35].forEach((z) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), gold);
      add(group, strut, sign * 0.32, 0.14, z);
    });
  });
  plush(group, new Loft([
    { p: [0, 0.4, 0.56], rx: 0.34, ry: 0.06 }, { p: [0, 0.56, 0.68], rx: 0.34, ry: 0.06 }, { p: [0, 0.74, 0.66], rx: 0.3, ry: 0.05 },
  ], { side: [1, 0, 0], square: 4, capStart: 0.2, capEnd: 0.6 }), ({ s }) => (s > 0.82 ? GOLD : RED), { w: 0.07, h: 0.06, depth: 0.04 });
  // Karung dan kado di belakang
  group.add(placed(ball(0.27, 0x8d5a34, { w: 0.07, h: 0.06, depth: 0.04 }), 0.12, 0.96, -0.5));
  [[-0.2, 0.86, -0.46, 0.22, GREEN, GOLD, 0.3], [0.28, 1.16, -0.5, 0.16, 0x4c9fd8, SNOW, 0.8]].forEach(([x, y, z, size, color, ribbon, turn]) => {
    const gift = buildGift(size, color, ribbon);
    gift.rotation.y = turn;
    add(group, gift, x, y, z);
  });
  return group;
}

export function buildGingerHouse() {
  const group = new THREE.Group();
  const ginger = ({ row, col }) => (row % 9 === 0 ? 0xf8f4ea : (row + col) % 7 === 0 ? 0xb06c34 : 0xa4612c);
  box(group, [2.3, 1.3, 1.8], ginger, { w: 0.11, h: 0.095, depth: 0.06 });
  plush(group, new Loft([
    { p: [0, 1.28, 0], rx: 1.15, ry: 0.88 }, { p: [0, 1.75, 0], rx: 0.62, ry: 0.88 }, { p: [0, 2.2, 0], rx: 0.08, ry: 0.88 },
  ], { side: [1, 0, 0], square: 6, capStart: 0.05, capEnd: 0.1 }), ginger, { w: 0.11, h: 0.095, depth: 0.06 });
  [-1, 1].forEach((sign) => {
    // Atap berlapis gula dengan permen warna-warni
    const slope = [sign * 0.78, -0.62, 0];
    const mid = [sign * 0.68, 1.78, 0];
    const at = (z) => ({ p: [mid[0], mid[1], z], rx: 0.86, ry: 0.08 });
    plush(group, new Loft([at(-1.06), at(0), at(1.06)], { side: slope, square: 5, capStart: 0.1, capEnd: 0.1 }),
      ({ row, col }) => (row % 4 === 2 && col % 5 === 2 ? CANDY[(row + col) % 5] : SNOW), { w: 0.115, h: 0.1, depth: 0.07 });
    // Tiang permen
    rod(group, [[sign * 1.1, 0, 1.02], [sign * 1.1, 0.65, 1.02], [sign * 1.1, 1.3, 1.02]], 0.075, ({ row, col }) => ((row + col) % 6 < 3 ? RED : SNOW), { side: [1, 0, 0] });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), glowMaterial(0xffd27a));
    add(group, pane, sign * 0.7, 0.78, 0.955);
    const frame = ({ row }) => (row % 4 < 2 ? SNOW : 0xf2c9cf);
    [[-0.23, 0, 0, 0.23], [0.23, 0, 0, 0.23], [0, -0.23, 0.23, 0], [0, 0.23, 0.23, 0], [0, 0, 0.2, 0]].forEach(([x, y, dx, dy]) => {
      rod(group, [[sign * 0.7 + x - dx, 0.78 + y - dy, 0.97], [sign * 0.7 + x, 0.78 + y, 0.975], [sign * 0.7 + x + dx, 0.78 + y + dy, 0.97]], 0.03, frame, { side: [0, 0, 1] });
    });
  });
  // Pintu yang bisa dibuka
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.86), glowMaterial(0x8a4312));
  add(group, dark, 0, 0.46, 0.945);
  const door = add(group, new THREE.Group(), -0.28, 0.03, 0.96);
  plush(door, new Loft([
    { p: [0.28, 0, 0], rx: 0.27, ry: 0.045 }, { p: [0.28, 0.45, 0], rx: 0.27, ry: 0.045 }, { p: [0.28, 0.82, 0], rx: 0.22, ry: 0.045 },
  ], { side: [1, 0, 0], square: 4, capStart: 0.1, capEnd: 0.5 }), ({ row }) => (row % 6 === 0 ? SNOW : RED), { w: 0.06, h: 0.052, depth: 0.03 });
  bead(door, 0.032, gold, 0.46, 0.42, 0.07);
  // Cerobong, lonceng, dan permen di atas pintu
  add(group, new THREE.Group(), 0.66, 1.72, -0.35);
  const chimney = group.children[group.children.length - 1];
  box(chimney, [0.34, 0.72, 0.34], ({ row }) => (row > 6 ? SNOW : row % 3 ? 0x9b3d2e : 0xb85442));
  for (let i = -2; i <= 2; i++) group.add(placed(ball(0.07, CANDY[i + 2]), i * 0.24, 1.36 - Math.abs(i) * 0.05, 0.98));
  group.add(placed(ball(0.15, GREEN, { stitch: 'curl', scatter: true }), 0, 1.7, 0.92));
  bead(group, 0.05, gold, 0, 1.7, 1.08);
  group.userData = { door };
  return group;
}

export function buildPenguin(scarf) {
  const group = new THREE.Group();
  const coat = ({ n }) => (n.z > 0.45 ? SNOW : 0x2a3040);
  group.add(placed(knitBall(0.17, { paint: coat, w: 0.042, h: 0.036, depth: 0.024, quality: 'low', ry: 0.21 }), 0, 0.24, 0));
  const head = add(group, new THREE.Group(), 0, 0.5, 0.01);
  head.add(knitBall(0.125, { paint: ({ n }) => (n.z > 0.55 && n.y < 0.5 ? SNOW : 0x2a3040), w: 0.034, h: 0.029, depth: 0.02, quality: 'low' }));
  [-1, 1].forEach((sign) => bead(head, 0.018, coal, sign * 0.045, 0.025, 0.12));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 8), solid(0xf0932a));
  beak.rotation.x = Math.PI / 2;
  add(head, beak, 0, -0.012, 0.155);
  plush(group, new Loft([{ p: [0, 0.38, 0], rx: 0.115 }, { p: [0, 0.41, 0], rx: 0.128 }, { p: [0, 0.44, 0], rx: 0.115 }], { capStart: 0, capEnd: 0, side: [1, 0, 0] }), ({ row }) => (row % 2 ? scarf : SNOW), { w: 0.03, h: 0.02, depth: 0.018 });
  const wings = [-1, 1].map((sign) => {
    const wing = add(group, new THREE.Group(), sign * 0.155, 0.34, 0);
    rod(wing, [[0, 0, 0], [sign * 0.05, -0.09, 0], [sign * 0.07, -0.19, 0]], [0.034, 0.04, 0.018], 0x2a3040);
    group.add(placed(ball(0.055, 0xf0932a, { ry: 0.03 }), sign * 0.075, 0.03, 0.06));
    return wing;
  });
  group.userData = { head, wings };
  return group;
}

export function buildCandyCane(height) {
  const group = new THREE.Group();
  const k = height;
  rod(group, [[0, 0, 0], [0, k * 0.4, 0], [0, k * 0.72, 0], [0.06 * k, k * 0.92, 0], [0.2 * k, k * 0.98, 0], [0.32 * k, k * 0.88, 0], [0.34 * k, k * 0.74, 0]], 0.065 * k,
    ({ row, col }) => ((row + Math.floor(col / 2)) % 6 < 3 ? RED : SNOW), { w: 0.055 * k, h: 0.046 * k, coreRows: 40 });
  return group;
}

export function buildLamp() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 0.8, 0], [0, 1.62, 0]], [0.06, 0.038, 0.038], 0x27483f, { side: [1, 0, 0], w: 0.04, h: 0.034 });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.26, 6), glowMaterial(0xffdc8f));
  add(group, glass, 0, 1.77, 0);
  plush(group, new Loft([{ p: [0, 1.9, 0], rx: 0.2 }, { p: [0, 1.97, 0], rx: 0.13 }, { p: [0, 2.05, 0], rx: 0.03 }], { capStart: 0.1, capEnd: 0.8, side: [1, 0, 0] }), () => SNOW);
  group.add(placed(ball(0.07, RED, { ry: 0.05 }), -0.07, 1.36, 0.05), placed(ball(0.07, RED, { ry: 0.05 }), 0.07, 1.36, 0.05));
  group.userData = { glass, lit: true };
  return group;
}

export function buildIgloo() {
  const group = new THREE.Group();
  const brick = ({ row, col }) => (row % 4 === 0 || (col + (Math.floor(row / 4) % 2) * 3) % 6 === 0 ? 0xbcd7ee : 0xf3f8fd);
  const dome = knitBall(1.05, { paint: brick, w: 0.1, h: 0.085, depth: 0.05, quality: 'low', darken: 0.85 });
  dome.rotation.x = -Math.PI / 2;
  group.add(dome);
  plush(group, new Loft([{ p: [0, 0.12, 0.8], rx: 0.46 }, { p: [0, 0.12, 1.1], rx: 0.46 }, { p: [0, 0.12, 1.36], rx: 0.46 }], { capStart: 0, capEnd: 0.06, side: [1, 0, 0] }), brick, { w: 0.09, h: 0.075, depth: 0.045 });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.33, 24), new THREE.MeshBasicMaterial({ color: 0x1c3350 }));
  add(group, hole, 0, 0.14, 1.415);
  // Anak beruang kutub yang tinggal di dalam
  const bear = new THREE.Group();
  bear.add(ball(0.2, 0xfdfbf5, { stitch: 'curl', scatter: true }));
  bear.add(placed(ball(0.085, 0xf1e8d8, { ry: 0.065 }), 0, -0.04, 0.18));
  bead(bear, 0.026, coal, 0, -0.015, 0.265);
  [-1, 1].forEach((sign) => {
    bead(bear, 0.022, coal, sign * 0.075, 0.05, 0.185);
    bear.add(placed(ball(0.06, 0xfdfbf5), sign * 0.14, 0.16, 0));
  });
  add(group, bear, 0, 0.15, 1.2);
  bear.visible = false;
  group.userData = { bear };
  return group;
}

export function buildCampfire() {
  const group = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    group.add(placed(ball(0.085, i % 2 ? 0x8b93a3 : 0xa7aebb, { ry: 0.065 }), Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4));
  }
  [0, 1.05, 2.1].forEach((a) => rod(group, [[Math.cos(a) * -0.28, 0.07, Math.sin(a) * -0.28], [0, 0.12, 0], [Math.cos(a) * 0.28, 0.07, Math.sin(a) * 0.28]], 0.05, ({ row }) => (row % 4 ? 0x6b4022 : 0x84532e), { side: [0, 1, 0] }));
  const flames = [[0, 0.3, 0, 0.17, 0.5, 0xff8a1f], [0.08, 0.24, 0.07, 0.11, 0.36, 0xffc23a], [-0.09, 0.23, 0.04, 0.1, 0.32, 0xff5a24], [0, 0.22, 0.1, 0.08, 0.26, 0xfff0a0]].map(([x, y, z, r, h, color]) => {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), glowMaterial(color));
    return add(group, flame, x, y, z);
  });
  // Batang kayu untuk duduk dan marshmallow
  [[-0.98, 0.15, 1.5], [0.98, 0.15, 1.65]].forEach(([x, z, yaw]) => {
    const log = add(group, new THREE.Group(), x, 0.13, z);
    log.rotation.y = yaw;
    rod(log, [[-0.42, 0, 0], [0, 0, 0], [0.42, 0, 0]], 0.13, ({ row, n }) => (n.y > 0.5 ? SNOW : row % 5 ? 0x7a4a28 : 0x5f3718), { side: [0, 1, 0], w: 0.07, h: 0.06 });
  });
  const stick = add(group, new THREE.Group(), 0, 0, 0);
  rod(stick, [[0.5, 0.06, 0.34], [0.32, 0.34, 0.24], [0.14, 0.62, 0.13]], 0.013, 0x6b4022);
  const marshmallow = placed(ball(0.06, 0xfdf6ea, { ry: 0.05 }), 0.12, 0.64, 0.12);
  stick.add(marshmallow);
  group.userData = { flames, marshmallow };
  return group;
}

export function buildGingerman() {
  const group = new THREE.Group();
  const brown = 0xb5702f;
  const icing = new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.6 });
  const flat = { w: 0.034, h: 0.029, depth: 0.018 };
  const limb = (points, r) => {
    const g = new THREE.Group();
    plush(g, new Loft(points.map((p) => ({ p, rx: r, ry: r * 0.62 })), { side: [1, 0, 0], capStart: 0.8, capEnd: 0.9 }), ({ s }) => (s > 0.72 && s < 0.88 ? SNOW : brown), flat);
    return g;
  };
  plush(group, new Loft([{ p: [0, 0.2, 0], rx: 0.1, ry: 0.05 }, { p: [0, 0.3, 0], rx: 0.11, ry: 0.052 }, { p: [0, 0.4, 0], rx: 0.085, ry: 0.048 }], { side: [1, 0, 0], capStart: 0.6, capEnd: 0.5 }), () => brown, flat);
  const head = knitBall(0.115, { color: brown, ...flat, quality: 'low' });
  head.scale.z = 0.5;
  add(group, head, 0, 0.51, 0);
  [-1, 1].forEach((sign) => bead(group, 0.014, coal, sign * 0.04, 0.53, 0.062));
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 16, Math.PI), icing);
  smile.rotation.z = Math.PI;
  add(group, smile, 0, 0.495, 0.062);
  [0.25, 0.32, 0.39].forEach((y, i) => bead(group, 0.016, solid(CANDY[i]), 0, y, 0.056));
  const arms = [-1, 1].map((sign) => add(group, limb([[0, 0, 0], [sign * 0.07, -0.01, 0], [sign * 0.14, -0.02, 0]], 0.04), sign * 0.08, 0.37, 0));
  // Sumbu samping lengan mendatar, jadi arahnya diatur ulang.
  const legs = [-1, 1].map((sign) => add(group, limb([[0, 0, 0], [0, -0.08, 0], [0, -0.15, 0]], 0.045), sign * 0.055, 0.2, 0));
  group.userData = { arms, legs };
  return group;
}

export function buildNutcracker(coat) {
  const group = new THREE.Group();
  const up = { side: [1, 0, 0], w: 0.055, h: 0.046 };
  [-1, 1].forEach((sign) => rod(group, [[sign * 0.085, 0.05, 0], [sign * 0.085, 0.25, 0], [sign * 0.085, 0.45, 0]], 0.072, ({ p }) => (p.y < 0.2 ? 0x1d1b22 : SNOW), up));
  rod(group, [[0, 0.45, 0], [0, 0.65, 0], [0, 0.88, 0]], [0.17, 0.175, 0.16], ({ p }) => (Math.abs(p.y - 0.52) < 0.03 ? 0x1d1b22 : p.z > 0.1 && Math.abs(p.x) < 0.03 ? GOLD : coat), up);
  const arms = [-1, 1].map((sign) => {
    const arm = add(group, new THREE.Group(), sign * 0.2, 0.85, 0);
    rod(arm, [[0, 0, 0], [0, -0.17, 0], [0, -0.34, 0]], 0.055, ({ p }) => (p.y < -0.3 ? 0xf0cfae : p.y > -0.05 ? GOLD : coat), up);
    return arm;
  });
  const head = add(group, new THREE.Group(), 0, 1.05, 0);
  rod(head, [[0, -0.12, 0], [0, 0, 0], [0, 0.12, 0]], 0.13, 0xf0cfae, up);
  rod(head, [[0, 0.12, 0], [0, 0.28, 0], [0, 0.44, 0]], [0.155, 0.165, 0.155], ({ p }) => (p.y < 0.16 ? GOLD : 0x1d1b22), up);
  [-1, 1].forEach((sign) => bead(head, 0.02, coal, sign * 0.05, 0.03, 0.125));
  const jaw = add(head, new THREE.Group(), 0, -0.06, 0.1);
  jaw.add(placed(ball(0.075, SNOW, { stitch: 'curl', scatter: true, ry: 0.06 }), 0, -0.05, 0.02));
  group.userData = { arms, head, jaw };
  return group;
}

export function buildMailbox() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 0.35, 0], [0, 0.7, 0]], 0.05, ({ row }) => (row % 4 < 2 ? RED : SNOW), { side: [1, 0, 0], w: 0.05, h: 0.042 });
  plush(group, new Loft([{ p: [0, 0.86, -0.24], rx: 0.17, ry: 0.17 }, { p: [0, 0.86, 0], rx: 0.17, ry: 0.17 }, { p: [0, 0.86, 0.24], rx: 0.17, ry: 0.17 }], { side: [1, 0, 0], square: 2, capStart: 0.12, capEnd: 0.12 }), ({ n }) => (n.y > 0.7 ? SNOW : RED), { w: 0.05, h: 0.042, depth: 0.028 });
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.02), solid(0x2a1216));
  add(group, slot, 0, 0.9, 0.275);
  const flag = add(group, new THREE.Group(), 0.2, 0.86, 0.05);
  rod(flag, [[0, 0, 0], [0, 0.12, 0], [0, 0.24, 0]], 0.014, GOLD);
  flag.add(placed(ball(0.05, GOLD, { ry: 0.03 }), 0, 0.26, 0));
  flag.rotation.x = -1.3;
  const letter = new THREE.Group();
  letter.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.012), solid(0xfdf8ec)));
  bead(letter, 0.024, solid(RED), 0, 0, 0.012);
  letter.visible = false;
  group.add(letter);
  group.userData = { flag, letter };
  return group;
}

/** Kereta mainan yang mengelilingi pohon. Gerbong diatur posisinya oleh dunia. */
export function buildTrain() {
  const group = new THREE.Group();
  const brass = solid(GOLD, { metalness: 0.4, roughness: 0.4 });
  const wheels = (car) => {
    [-1, 1].forEach((sx) => [-0.09, 0.09].forEach((z) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), brass);
      wheel.rotation.z = Math.PI / 2;
      add(car, wheel, sx * 0.11, 0.05, z);
    }));
  };
  const fine = { w: 0.036, h: 0.03, depth: 0.02 };
  const engine = new THREE.Group();
  wheels(engine);
  const base = add(engine, new THREE.Group(), 0, 0.06, 0);
  box(base, [0.2, 0.06, 0.34], 0x27483f, fine);
  rod(engine, [[0, 0.2, 0.0], [0, 0.2, 0.08], [0, 0.2, 0.18]], 0.075, RED, { side: [1, 0, 0], ...fine });
  const cab = add(engine, new THREE.Group(), 0, 0.1, -0.1);
  box(cab, [0.19, 0.22, 0.13], ({ p }) => (p.y > 0.17 ? SNOW : GREEN), fine);
  rod(engine, [[0, 0.26, 0.12], [0, 0.31, 0.12], [0, 0.37, 0.12]], [0.022, 0.026, 0.036], GOLD, { side: [1, 0, 0] });
  const cars = [engine, ...[0x4c9fd8, GOLD, 0xf08ab0].map((color, i) => {
    const car = new THREE.Group();
    wheels(car);
    const tub = add(car, new THREE.Group(), 0, 0.07, 0);
    box(tub, [0.2, 0.12, 0.28], color, fine);
    const gift = buildGift(0.13, CANDY[(i + 2) % 5], SNOW);
    gift.rotation.y = i;
    add(car, gift, 0, 0.18, 0);
    return car;
  })];
  cars.forEach((car) => group.add(fuse(car, null, { still: true })));
  group.userData = { cars };
  return group;
}

export function buildBunny() {
  const group = new THREE.Group();
  group.add(placed(ball(0.13, 0xfdfbf7, { stitch: 'curl', scatter: true, ry: 0.14 }), 0, 0.12, 0));
  group.add(placed(ball(0.1, 0xfdfbf7), 0, 0.3, 0.04));
  [-1, 1].forEach((sign) => {
    bead(group, 0.016, coal, sign * 0.04, 0.32, 0.13);
    rod(group, [[sign * 0.035, 0.37, 0.02], [sign * 0.05, 0.47, 0.01], [sign * 0.055, 0.56, 0]], [0.022, 0.028, 0.012], ({ n }) => (n.z > 0.5 ? 0xf3b6bf : 0xfdfbf7), { side: [1, 0, 0] });
  });
  bead(group, 0.014, solid(0xf08a9a), 0, 0.295, 0.14);
  return group;
}
