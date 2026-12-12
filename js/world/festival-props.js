// Benda umum yang dipakai beberapa dunia acara: pagar, pohon, rumah, meja, awan, dan kawan-kawan.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, disc, part, plush, rod, scatter, solid, striped } from './festival.js';

export const WOOD = 0x7a4a2b;
export const DARK_WOOD = 0x5a3320;
export const LEAF = 0x4f9a3f;
export const shade = (color, k) => new THREE.Color(color).multiplyScalar(k).getHex();

/** Atap limasan: lebar di bawah, menyempit ke bubungan. */
export function hipRoof(parent, [width, depth, height], y, color, { ridge = 0.6, gauge = 0.14, lip = CREAM } = {}) {
  const dark = shade(color, 0.74);
  const half = (k) => ({ p: [0, y + height * k, 0], rx: (width / 2) * (1 - (1 - ridge) * k), ry: (depth / 2) * (1 - 0.94 * k) });
  return plush(parent, [half(0), half(0.5), half(1)], ({ row, col }) => (row < 1 ? lip : (col + row) % 2 ? color : dark), { square: 5, capStart: 0.05, capEnd: 0.08, gauge, rows: 12, sides: 16 });
}

/** Pagar kayu pendek sepanjang sumbu x. */
export function buildFence(length, color = 0xf6efe0, { height = 0.42, gap = 0.3 } = {}) {
  const group = new THREE.Group();
  const count = Math.round(length / gap);
  for (let i = 0; i <= count; i++) {
    const x = -length / 2 + (i * length) / count;
    rod(group, [[x, 0, 0], [x, height * 0.5, 0], [x, height, 0]], [0.05, 0.05, 0.028], color, { side: [1, 0, 0], gauge: 0.065, sides: 6, rows: 4 });
  }
  [0.35, 0.72].forEach((k) => rod(group, [[-length / 2, height * k, 0.05], [0, height * k, 0.05], [length / 2, height * k, 0.05]], 0.028, shade(color, 0.92), { side: [0, 1, 0], gauge: 0.06, sides: 6, rows: 4 }));
  return bake(group, [], { shadow: false });
}

/** Pohon rindang bertajuk bola-bola. userData.crown bisa digoyang. */
export function buildTree(height = 2.4, colors = [0x4f8f45, 0x5fa24f, 0x74b45c], { trunk = WOOD, stitch = 'curl', fruit = null } = {}) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0.04, height * 0.3, 0], [0, height * 0.62, 0]], [0.17, 0.11, 0.1], trunk, { side: [1, 0, 0], gauge: 0.1 });
  const crown = part(group, 0, height * 0.55, 0);
  const paint = ({ rand }) => colors[Math.floor(rand() * colors.length)];
  [[0, 0.5, 0, 0.5], [-0.42, 0.2, 0.08, 0.4], [0.42, 0.22, -0.02, 0.42], [0.05, 0.16, 0.36, 0.36], [0, 0.2, -0.36, 0.36]].forEach(([x, y, z, r], i) => {
    const k = height / 2.4;
    add(crown, ball(r * k, paint, { ry: r * 0.82 * k, rz: r * k, gauge: 0.15 * k, stitch, scatter: stitch !== 'v', depth: 0.12 * k, seed: 20 + i, rows: 8, sides: 10 }), x * k, y * k, z * k);
    if (fruit) [0.6, 2.2, 4].forEach((a) => bead(crown, 0.07 * k, fruit, [x * k + Math.cos(a) * r * k, y * k - 0.05, z * k + Math.abs(Math.sin(a)) * r * k]));
  });
  bake(group, [crown]);
  group.userData = { crown };
  return group;
}

/** Pohon kelapa. userData: crown dan nut (kelapa yang bisa jatuh). */
export function buildPalm(height = 2.6) {
  const group = new THREE.Group();
  const lean = height * 0.12;
  rod(group, [[0, 0, 0], [lean * 0.3, height * 0.5, 0], [lean, height, 0]], [0.15, 0.1, 0.085], ({ row }) => (row % 3 ? 0x8a6242 : 0x6d4a30), { side: [1, 0, 0], gauge: 0.1, rows: 8 });
  const crown = part(group, lean, height, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const [x, z] = [Math.cos(a), Math.sin(a)];
    rod(crown, [[0, 0.02, 0], [x * 0.5, 0.2 - (i % 2) * 0.1, z * 0.5], [x * 0.98, -0.28 - (i % 2) * 0.12, z * 0.98]], [0.05, 0.1, 0.02], i % 2 ? 0x4f9a3f : 0x3f8536, { side: [0, 1, 0], gauge: 0.1, stitch: 'tuft', rows: 5, sides: 6 });
  }
  [0.5, 2.6].forEach((a) => add(crown, ball(0.1, 0x7d9a3a, { gauge: 0.06 }), Math.cos(a) * 0.14, -0.1, Math.sin(a) * 0.14));
  const nut = part(crown, -0.06, -0.12, 0.16);
  add(nut, ball(0.11, 0x8a5c34, { gauge: 0.06 }));
  bake(group, [crown, nut]);
  group.userData = { crown, nut };
  return group;
}

/** Semak bulat, boleh berbunga. */
export function buildBush(r = 0.36, color = LEAF, bloom = null) {
  const group = new THREE.Group();
  const dark = shade(color, 0.85);
  [[0, 0.7, 0, 1], [-0.8, 0.5, 0.1, 0.72], [0.8, 0.52, 0, 0.76]].forEach(([x, y, z, k], i) => add(group, ball(r * k, ({ rand }) => (bloom && rand() > 0.86 ? bloom : rand() > 0.5 ? color : dark), { gauge: 0.1, stitch: 'curl', scatter: true, depth: 0.08, seed: 3 + i, rows: 7, sides: 9 }), x * r, y * r, z * r));
  return bake(group, [], { shadow: false });
}

/** Hamparan bunga rajut kecil sekali gambar. spots: [{x, z, size, color}] */
export function buildBlooms(spots) {
  const group = new THREE.Group();
  const petals = scatter('curl', spots.flatMap((s) => [0, 1, 2, 3, 4].map((k) => ({ ...s, x: s.x + Math.cos(k * 1.257) * 0.05 * (s.size ?? 1), z: s.z + Math.sin(k * 1.257) * 0.05 * (s.size ?? 1), y: (s.y ?? 0) + 0.12, spin: k, flip: 1.57 }))), (s) => 0.07 * (s.size ?? 1), (s) => s.color);
  const hearts = scatter('curl', spots.map((s) => ({ ...s, y: (s.y ?? 0) + 0.135, spin: 0, flip: 1.57 })), (s) => 0.045 * (s.size ?? 1), (s) => s.heart ?? 0xffd95a);
  const leaves = scatter('tuft', spots.map((s) => ({ ...s, y: s.y ?? 0, spin: s.x * 9, flip: 0 })), (s) => 0.1 * (s.size ?? 1), () => 0x3f8a3a);
  [petals, hearts, leaves].forEach((mesh) => {
    mesh.raycast = () => {};
    group.add(mesh);
  });
  return group;
}

/** Meja panjang bertaplak. Permukaannya di y = height. */
export function buildTable(width, depth, height, cloth, { edge = CREAM, leg = WOOD } = {}) {
  const group = new THREE.Group();
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => rod(group, [[sx * (width / 2 - 0.12), 0, sz * (depth / 2 - 0.1)], [sx * (width / 2 - 0.12), height / 2, sz * (depth / 2 - 0.1)], [sx * (width / 2 - 0.12), height, sz * (depth / 2 - 0.1)]], 0.05, leg, { side: [1, 0, 0], gauge: 0.07 })));
  const paint = typeof cloth === 'function' ? cloth : () => cloth;
  plush(group, [
    { p: [0, height - 0.16, 0], rx: width / 2 + 0.03, ry: depth / 2 + 0.03 }, { p: [0, height - 0.06, 0], rx: width / 2 + 0.02, ry: depth / 2 + 0.02 }, { p: [0, height, 0], rx: width / 2, ry: depth / 2 },
  ], (ctx) => (ctx.row < 1 ? edge : paint(ctx)), { square: 5, capStart: 0, capEnd: 0.03, gauge: 0.1, rows: 8, sides: 16 });
  // Permukaan rata supaya piring tidak tenggelam di jahitan
  solid(group, new THREE.BoxGeometry(width * 0.96, 0.012, depth * 0.94), paint({ row: 3, col: 2, p: new THREE.Vector3(), n: new THREE.Vector3(0, 1, 0), a: 0, rand: () => 0.5 }), [0, height + 0.015, 0]);
  return group;
}

/** Piring dengan bibir berwarna. */
export function plate(parent, r, [x, y, z], color = 0xffffff, rim = GOLD) {
  disc(parent, r, 0.018, rim, [x, y + 0.012, z], 'gloss');
  disc(parent, r * 0.88, 0.02, color, [x, y + 0.016, z], 'gloss');
}

/** Awan empuk. */
export function buildCloud(size = 1, color = 0xffffff, under = 0xe6eef6) {
  const group = new THREE.Group();
  [[0, 0.1, 0.42], [-0.42, 0, 0.3], [0.42, 0.02, 0.33], [-0.78, -0.06, 0.19], [0.78, -0.05, 0.2]].forEach(([x, y, r], i) => add(group, ball(r * size, ({ n }) => (n.y < -0.3 ? under : color), { ry: r * 0.8 * size, rz: r * 0.8 * size, gauge: 0.17 * size, darken: 0.96, seed: i, rows: 8, sides: 10 }), x * size, y * size, 0));
  return bake(group, [], { shadow: false });
}

/** Tiang berulir dengan kepala emas. */
export function pole(parent, [x, z], height, colors, radius = 0.055) {
  rod(parent, [[x, 0, z], [x, height / 2, z], [x, height, z]], radius, striped(...colors), { side: [1, 0, 0], gauge: 0.07, rows: 6 });
  bead(parent, radius * 1.5, GOLD, [x, height + 0.05, z], 'metal');
}

/** Bentuk hati dan bintang, sebagai lempeng tebal berpusat di tengah. */
export function plateShape(kind, size = 1, depth = 0.05) {
  const shape = new THREE.Shape();
  if (kind === 'heart') {
    shape.moveTo(0, -0.5).bezierCurveTo(-0.95, 0.1, -0.5, 0.72, 0, 0.3).bezierCurveTo(0.5, 0.72, 0.95, 0.1, 0, -0.5);
  } else {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.24 : 0.55;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: depth / size, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 8 });
  return geometry.translate(0, 0, -depth / size / 2).scale(size, size, size);
}

/** Hati rajut yang empuk: dua bulatan atas menyatu ke ujung bawah. */
export function buildHeart(size = 1, color = 0xe2445c, { gauge = 0.07 } = {}) {
  const group = new THREE.Group();
  const s = size;
  [-1, 1].forEach((k) => plush(group, [
    { p: [0, -0.4 * s, 0], rx: 0.03 * s }, { p: [k * 0.1 * s, -0.16 * s, 0], rx: 0.15 * s }, { p: [k * 0.19 * s, 0.08 * s, 0], rx: 0.2 * s }, { p: [k * 0.17 * s, 0.2 * s, 0], rx: 0.17 * s },
  ], color, { side: [0, 0, 1], gauge: gauge * s, capStart: 0.8, capEnd: 0.8, rows: 9, sides: 10, darken: 0.85 }));
  return group;
}

/** Ayam rajut. userData: head, wings. */
export function buildChicken(main = 0xc8793a, { size = 1, chick = false } = {}) {
  const group = new THREE.Group();
  const s = size;
  const body = part(group, 0, 0.2 * s, 0);
  add(body, ball(0.17 * s, main, { ry: 0.15 * s, rz: 0.2 * s, gauge: 0.06 * s }));
  if (!chick) [-1, 0, 1].forEach((k) => rod(body, [[0, 0.06 * s, -0.14 * s], [k * 0.05 * s, 0.22 * s, -0.24 * s], [k * 0.1 * s, 0.26 * s, -0.34 * s]], [0.06 * s, 0.05 * s, 0.015 * s], k ? shade(main, 0.6) : 0x2f5a4a, { gauge: 0.05 * s, stitch: 'tuft' }));
  const head = part(body, 0, 0.15 * s, 0.14 * s);
  add(head, ball(0.1 * s, main, { gauge: 0.045 * s }), 0, 0.07 * s, 0);
  solid(head, new THREE.ConeGeometry(0.03 * s, 0.08 * s, 6).rotateX(Math.PI / 2), 0xf2a12c, [0, 0.06 * s, 0.12 * s]);
  if (!chick) [0, 1, 2].forEach((k) => bead(head, 0.028 * s, 0xd9352c, [0, 0.17 * s, (0.05 - k * 0.045) * s], 'matte'));
  [-1, 1].forEach((k) => bead(head, 0.016 * s, 0x14121a, [k * 0.055 * s, 0.09 * s, 0.075 * s]));
  const wings = [-1, 1].map((k) => {
    const wing = part(body, k * 0.15 * s, 0.03 * s, 0.02 * s);
    add(wing, ball(0.1 * s, shade(main, 0.82), { ry: 0.08 * s, rz: 0.14 * s, gauge: 0.05 * s }), k * 0.015 * s, -0.02 * s, -0.02 * s).scale.x = 0.45;
    return wing;
  });
  [-1, 1].forEach((k) => rod(group, [[k * 0.06 * s, 0.1 * s, 0], [k * 0.06 * s, 0.05 * s, 0], [k * 0.06 * s, 0.01 * s, 0.04 * s]], 0.014 * s, 0xf2a12c, { gauge: 0.03 * s, sides: 5 }));
  bake(group, [body, head, ...wings]);
  group.userData = { body, head, wings };
  return group;
}

/** Kotak kembang api berisi enam tabung. */
export function buildFireworkBox(colors = [0xe0303a, GOLD, 0x3fa35c, 0x9a5cc4, 0xf08ab0], crate = 0x2f5fa8) {
  const group = new THREE.Group();
  box(group, [0.78, 0.3, 0.54], ({ row }) => (row === 2 ? GOLD : crate), { gauge: 0.07 });
  for (let i = 0; i < 6; i++) {
    const color = colors[i % colors.length];
    const x = -0.24 + (i % 3) * 0.24;
    const z = i < 3 ? -0.12 : 0.12;
    rod(group, [[x, 0.28, z], [x, 0.42, z], [x, 0.56, z]], 0.075, ({ row }) => (row % 3 ? color : CREAM), { side: [1, 0, 0], gauge: 0.05, capEnd: 0.1, rows: 6 });
    solid(group, new THREE.ConeGeometry(0.085, 0.12, 12), color, [x, 0.63, z]);
  }
  return bake(group);
}
