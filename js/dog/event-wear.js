// Baju, kalung, dan topi hari raya. Semuanya ada di lemari sepanjang tahun.
// wardrobe.js dan accessories.js memasukkan daftar di bawah ke lemari; warga, Mama, dan Bapak
// memakai topi yang sama lewat buildHat.

import * as THREE from 'three';
import { Loft, knitBall } from '../yarn/loft.js';

const GOLD = 0xf0b92a;
const CREAM = 0xf8f4ea;

// ---------- Motif rajut yang dipakai bersama anjing dan orang ----------

/** Bunga emas kecil berselang-seling di atas warna dasar. */
export const goldFlowers = (base, petal = GOLD, heart = 0xfff0b0) => ({ row, col }) => {
  const r = row % 8;
  const c = (col + (row % 16 < 8 ? 4 : 0)) % 8;
  if ((r === 1 || r === 3) && c === 2) return petal;
  if (r === 2 && (c === 1 || c === 3)) return petal;
  return r === 2 && c === 2 ? heart : base;
};
/** Sisik: baris melengkung dengan tepi emas. */
export const scales = (base, dark, edge) => ({ row, col }) => {
  const r = row % 4;
  if (r === 0) return (col + (row % 8 < 4 ? 0 : 1)) % 2 ? edge : dark;
  return r === 2 && (col + (row % 8 < 4 ? 1 : 0)) % 2 ? dark : base;
};

const metal = (color = GOLD) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0.75 });
const plain = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
const mesh = (parent, geometry, material, x = 0, y = 0, z = 0) => {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
};
/** Lembaran rajut tipis yang menggantung: pusat atas di titik asal. */
const sheet = (width, height, thick = 0.008) => new Loft(
  [0, 0.5, 1].map((u) => ({ p: [0, -height * u, 0], rx: width / 2, ry: thick })),
  { side: [1, 0, 0], square: 5, capStart: 0.2, capEnd: 0.2 },
);

// ---------- Baju anjing ----------

export const EVENT_OUTFITS = [
  { id: 'cheongsam', label: 'Cheongsam merah' },
  { id: 'barongsai', label: 'Baju barongsai' },
  { id: 'naga', label: 'Baju naga' },
];

export const EVENT_STYLES = {
  cheongsam: { main: 0xc8232c, trim: GOLD, hem: GOLD, paint: goldFlowers(0xc8232c) },
  barongsai: {
    main: 0xf08a1c, trim: CREAM, hem: CREAM, ruffle: CREAM,
    paint: ({ row, col }) => (row % 6 === 0 ? CREAM : row % 6 === 3 && col % 3 === 0 ? 0xd9352c : row % 6 === 1 ? GOLD : null),
  },
  naga: { main: 0x2f9a5c, trim: GOLD, hem: 0xd9352c, ruffle: 0xd9352c, paint: scales(0x2f9a5c, 0x1f7444, GOLD) },
};

// ---------- Kalung anjing ----------

export const EVENT_NECKWEAR = [
  { id: 'angpao', label: 'Kalung angpao' },
  { id: 'koin', label: 'Koin keberuntungan' },
];

/**
 * Tiap pembuat menerima { group, piece, collar, front, quality }:
 * collar(tebal) bentuk gelang leher, front titik depan leher tempat hiasan menggantung.
 */
export const EVENT_NECK = {
  angpao({ group, piece, collar, front }) {
    piece(group, collar(0.018), ({ row }) => (row % 4 < 2 ? GOLD : 0xb71f2a), { w: 0.022, h: 0.016, depth: 0.016 });
    const envelope = new THREE.Group();
    envelope.position.copy(front).add(new THREE.Vector3(0, -0.012, 0.016));
    group.add(envelope);
    piece(envelope, sheet(0.1, 0.12, 0.01), ({ p }) => (p.y > -0.034 ? 0xe0414a : 0xc8232c), { w: 0.018, h: 0.016, depth: 0.01 });
    mesh(envelope, new THREE.CylinderGeometry(0.02, 0.02, 0.01, 20), metal(), 0, -0.05, 0.018).rotation.x = Math.PI / 2;
  },
  koin({ group, piece, collar, front }) {
    piece(group, collar(0.016), 0xb71f2a, { stitch: 'bar', w: 0.022, h: 0.015, depth: 0.016 });
    const shape = new THREE.Shape().absarc(0, 0, 0.05, 0, Math.PI * 2);
    const hole = new THREE.Path().moveTo(-0.015, -0.015).lineTo(-0.015, 0.015).lineTo(0.015, 0.015).lineTo(0.015, -0.015);
    shape.holes.push(hole);
    mesh(group, new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1, curveSegments: 20 }), metal()).position.copy(front).add(new THREE.Vector3(0, -0.06, 0.01));
  },
};

// ---------- Punggung anjing ----------

export const EVENT_BACKWEAR = [];

/** Tiap pembuat menerima { group, piece, top, length, width, quality }; top tinggi punggung. */
export const EVENT_BACK = {};

// ---------- Topi untuk anjing, Mama, dan Bapak ----------

export const EVENT_HEADWEAR = [
  { id: 'imlekCap', label: 'Topi Imlek' },
  { id: 'barong', label: 'Kepala barongsai' },
];

const bowl = (r, height) => new Loft(
  [{ p: [0, 0, 0], rx: r, ry: r * 0.96 }, { p: [0, height * 0.5, 0], rx: r * 0.97, ry: r * 0.93 }, { p: [0, height, 0], rx: r * 0.72, ry: r * 0.69 }],
  { capStart: 0, capEnd: 0.82, side: [1, 0, 0] },
);
const bump = (parent, quality, r, color, x, y, z, extra = {}) => {
  const object = knitBall(r, { color, w: r * 0.5, h: r * 0.42, depth: r * 0.3, quality, ...extra });
  object.position.set(x, y, z);
  parent.add(object);
  return object;
};

/** Tiap pembuat menerima { group, piece(loft, paint, opsi), hx, hy, hz, r, fit, quality }. group sudah di kepala. */
export const EVENT_HATS = {
  imlekCap({ group, piece, hy, hz, r, fit, quality }) {
    group.position.set(0, hy * 0.56 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    piece(bowl(r * 0.98, 0.075), ({ row, a }) => (row < 3 ? GOLD : Math.abs(Math.sin(a * 3)) < 0.12 ? GOLD : 0xc8232c));
    bump(group, quality, 0.026, 0xd9352c, 0, 0.145, 0);
    mesh(group, new THREE.CylinderGeometry(0.003, 0.003, 0.09, 5), plain(GOLD), 0.05, 0.12, 0).rotation.z = 0.9;
    const tassel = new THREE.Group();
    tassel.position.set(r * 0.62, 0.09, 0);
    group.add(tassel);
    piece(new Loft([{ p: [0, 0, 0], rx: 0.01 }, { p: [0.004, -0.05, 0], rx: 0.018 }, { p: [0.006, -0.1, 0], rx: 0.022 }], { side: [1, 0, 0], capStart: 0.6, capEnd: 0.2 }), 0xd9352c, { w: 0.016, h: 0.016 }, tassel);
  },
  barong({ group, piece, hy, hz, r, fit, quality }) {
    group.position.set(0, hy * 0.6 * fit, -hz * 0.04);
    group.rotation.x = -0.1;
    piece(bowl(r * 1.05, 0.1), ({ row, col }) => (row < 3 ? CREAM : (row + col) % 5 === 0 ? GOLD : 0xd9352c));
    // Bulu putih di tepi, dua mata besar, telinga, dan tanduk kecil
    piece(new Loft([{ p: [0, -0.012, 0], rx: r * 1.08 }, { p: [0, 0.01, 0], rx: r * 1.12 }, { p: [0, 0.03, 0], rx: r * 1.06 }], { capStart: 0, capEnd: 0, side: [1, 0, 0] }), CREAM, { stitch: 'curl', scatter: true, w: 0.03, h: 0.024, depth: 0.026 });
    [-1, 1].forEach((sign) => {
      bump(group, quality, 0.042, CREAM, sign * 0.062, 0.1, r * 0.78);
      mesh(group, new THREE.SphereGeometry(0.02, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x14121a, roughness: 0.15, clearcoat: 1 }), sign * 0.06, 0.103, r * 0.78 + 0.033);
      bump(group, quality, 0.034, GOLD, sign * r * 0.92, 0.12, 0, { ry: 0.02 }).rotation.z = sign * -0.6;
    });
    piece(new Loft([{ p: [0, 0.13, 0.02], rx: 0.026 }, { p: [0, 0.18, 0.026], rx: 0.016 }, { p: [0, 0.22, 0.05], rx: 0.005 }], { side: [1, 0, 0], capStart: 0.3, capEnd: 0.8 }), GOLD, { w: 0.018, h: 0.015 });
  },
};
