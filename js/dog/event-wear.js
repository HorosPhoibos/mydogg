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

/** Kotak-kotak sarung: garis tebal dan tipis yang bersilangan. */
export const sarong = (base, band, line) => ({ row, col }) => {
  const r = row % 8;
  const c = col % 8;
  if (r < 2 && c < 2) return line;
  if (r < 2 || c < 2) return band;
  return r === 5 || c === 5 ? line : base;
};
/** Anyaman janur: hijau muda dan kuning berselang-seling miring. */
export const woven = (light = 0xe6d766, dark = 0x8fae3c) => ({ row, col }) => ((Math.floor(row / 2) + Math.floor(col / 2)) % 2 ? light : dark);

/** Hati kecil berselang-seling. down untuk rok, yang dirajut dari pinggang ke bawah. */
export const hearts = (base, color, down = false) => ({ row, col }) => {
  const r = down ? 7 - (row % 8) : row % 8;
  const c = (col + (row % 16 < 8 ? 5 : 0)) % 10;
  const d = Math.abs(c - 3);
  if (r === 1) return d === 0 ? color : base;
  if (r === 2) return d <= 1 ? color : base;
  if (r === 3) return d <= 2 ? color : base;
  return r === 4 && (d === 1 || d === 2) ? color : base;
};

/** Telur hias: pita zigzag pastel yang berganti warna. */
export const eggStripes = ({ row, col }) => {
  const colors = [0xf6a9bd, 0x8fd0e0, 0xf7d36a, 0xb9a2e0, 0x9fd68a];
  const zig = [0, 1, 2, 1][col % 4];
  const line = Math.floor((row + zig) / 4);
  return (row + zig) % 4 === 0 ? 0xfdf8f0 : colors[line % 5];
};

/** Merah di atas, putih di bawah, mengikuti arah badan. */
export const redWhite = ({ n }) => (n.y > 0.05 ? 0xd8222f : 0xfdfaf2);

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
  { id: 'rompiLebaran', label: 'Rompi Lebaran' },
  { id: 'sarungan', label: 'Baju kotak sarung' },
  { id: 'ketupatan', label: 'Baju anyam ketupat' },
  { id: 'telur', label: 'Baju telur hias' },
  { id: 'kelinci', label: 'Baju kelinci' },
  { id: 'musimSemi', label: 'Gaun musim semi' },
  { id: 'merahPutih', label: 'Baju merah putih' },
  { id: 'kausLomba', label: 'Kaus lomba' },
  { id: 'karung', label: 'Karung goni' },
  { id: 'sweterHati', label: 'Sweter hati' },
  { id: 'gaunHati', label: 'Gaun hati' },
  { id: 'cupid', label: 'Baju cupid' },
];

export const EVENT_STYLES = {
  cheongsam: { main: 0xc8232c, trim: GOLD, hem: GOLD, paint: goldFlowers(0xc8232c) },
  barongsai: {
    main: 0xf08a1c, trim: CREAM, hem: CREAM, ruffle: CREAM,
    paint: ({ row, col }) => (row % 6 === 0 ? CREAM : row % 6 === 3 && col % 3 === 0 ? 0xd9352c : row % 6 === 1 ? GOLD : null),
  },
  naga: { main: 0x2f9a5c, trim: GOLD, hem: 0xd9352c, ruffle: 0xd9352c, paint: scales(0x2f9a5c, 0x1f7444, GOLD) },
  rompiLebaran: { main: 0x1f7a5c, trim: GOLD, hem: GOLD, paint: goldFlowers(0x1f7a5c, 0xe9cf7c, GOLD) },
  sarungan: { main: 0x2b5f8f, trim: CREAM, hem: CREAM, paint: sarong(0x2b5f8f, 0x8c2f45, CREAM) },
  telur: { main: 0xf6a9bd, trim: 0xfdf8f0, hem: 0xfdf8f0, paint: eggStripes },
  kelinci: { main: 0xfdf3f0, trim: 0xf6a9bd, hem: 0xf6a9bd, ruffle: 0xfdf8f0, paint: ({ n }) => (n.y < -0.4 ? 0xfbd3dd : null) },
  musimSemi: { main: 0x8fd0e0, trim: 0xf7d36a, hem: 0xf7d36a, ruffle: 0x9fd68a, paint: goldFlowers(0x8fd0e0, 0xfdf8f0, 0xf7d36a) },
  merahPutih: { main: 0xd8222f, trim: GOLD, hem: 0xfdfaf2, paint: redWhite },
  kausLomba: { main: 0xfdfaf2, trim: 0xd8222f, hem: 0xd8222f, paint: ({ row }) => (Math.floor(row / 3) % 2 ? 0xd8222f : null) },
  karung: { main: 0xc9a56a, trim: 0x9a7a44, hem: 0xe0c48e, paint: ({ row, col }) => (row % 7 === 3 ? 0xd8222f : (row + col) % 2 ? 0xb8935a : null) },
  sweterHati: { main: 0xf8f0e4, trim: 0xd9415a, hem: 0xd9415a, paint: hearts(0xf8f0e4, 0xd9415a) },
  gaunHati: { main: 0xf4a3b8, trim: 0xfdf8f0, hem: 0xd9415a, ruffle: 0xfdf8f0, paint: hearts(0xf4a3b8, 0xd9415a) },
  cupid: { main: 0xfdf8f0, trim: GOLD, hem: GOLD, ruffle: 0xfbdbe2 },
  ketupatan: { main: 0xe6d766, trim: 0x5f8f34, hem: 0x5f8f34, ruffle: 0x8fae3c, paint: woven() },
};

// ---------- Kalung anjing ----------

export const EVENT_NECKWEAR = [
  { id: 'angpao', label: 'Kalung angpao' },
  { id: 'koin', label: 'Koin keberuntungan' },
  { id: 'bandanaSarung', label: 'Bandana sarung' },
  { id: 'ketupat', label: 'Kalung ketupat' },
  { id: 'hati', label: 'Liontin hati' },
  { id: 'bandanaMerdeka', label: 'Bandana merah putih' },
  { id: 'medali', label: 'Medali juara' },
  { id: 'telurHias', label: 'Liontin telur' },
  { id: 'daisy', label: 'Kalung daisy' },
  { id: 'mawar', label: 'Kalung mawar' },
];

/** Bandana segitiga dengan motif apa saja. */
const bandana = (paint) => ({ group, piece, collar, front }) => {
  piece(group, collar(0.018), paint, { w: 0.022, h: 0.016, depth: 0.014 });
  const flap = new THREE.Group();
  flap.position.copy(front);
  group.add(flap);
  piece(flap, new Loft(
    [{ p: [0, 0.012, 0], rx: 0.1, ry: 0.012 }, { p: [0, -0.055, 0.012], rx: 0.062, ry: 0.012 }, { p: [0, -0.115, 0.018], rx: 0.014, ry: 0.012 }],
    { capStart: 0.2, capEnd: 1, side: [1, 0, 0] },
  ), paint, { w: 0.02, h: 0.018, depth: 0.012, flip: true });
};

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
  hati({ group, piece, collar, front }) {
    piece(group, collar(0.016), 0xfdf8f0, { stitch: 'bar', w: 0.022, h: 0.015, depth: 0.016 });
    const charm = new THREE.Group();
    charm.position.copy(front).add(new THREE.Vector3(0, -0.06, 0.014));
    group.add(charm);
    [-1, 1].forEach((k) => piece(charm, new Loft([{ p: [0, -0.045, 0], rx: 0.006 }, { p: [k * 0.012, -0.016, 0], rx: 0.02 }, { p: [k * 0.023, 0.012, 0], rx: 0.025 }, { p: [k * 0.021, 0.026, 0], rx: 0.02 }], { side: [0, 0, 1], capStart: 0.8, capEnd: 0.8 }), 0xd9304c, { w: 0.016, h: 0.014, depth: 0.01 }));
  },
  bandanaMerdeka: bandana(({ p }) => (p.y > -0.045 ? 0xd8222f : 0xfdfaf2)),
  medali({ group, piece, collar, front }) {
    piece(group, collar(0.016), ({ row }) => (row % 2 ? 0xd8222f : 0xfdfaf2), { stitch: 'bar', w: 0.022, h: 0.015, depth: 0.016 });
    const charm = new THREE.Group();
    charm.position.copy(front).add(new THREE.Vector3(0, -0.02, 0.014));
    group.add(charm);
    [-1, 1].forEach((k) => (mesh(charm, new THREE.BoxGeometry(0.022, 0.07, 0.006), plain(k > 0 ? 0xd8222f : 0xfdfaf2), k * 0.014, -0.02, 0).rotation.z = k * 0.35));
    mesh(charm, new THREE.CylinderGeometry(0.045, 0.045, 0.014, 24).rotateX(Math.PI / 2), metal(), 0, -0.085, 0.004);
    mesh(charm, new THREE.TorusGeometry(0.036, 0.004, 6, 24), metal(0xfff0b0), 0, -0.085, 0.012);
    const one = new THREE.Group();
    one.position.set(0, -0.085, 0.013);
    charm.add(one);
    mesh(one, new THREE.BoxGeometry(0.009, 0.038, 0.004), plain(0x8a5a1a));
    mesh(one, new THREE.BoxGeometry(0.014, 0.007, 0.004), plain(0x8a5a1a), -0.007, 0.012, 0).rotation.z = 0.7;
  },
  telurHias({ group, piece, collar, front }) {
    piece(group, collar(0.016), 0x9fd68a, { stitch: 'bar', w: 0.022, h: 0.015, depth: 0.016 });
    const charm = new THREE.Group();
    charm.position.copy(front).add(new THREE.Vector3(0, -0.1, 0.014));
    group.add(charm);
    piece(charm, new Loft([{ p: [0, 0.012, 0], rx: 0.03, ry: 0.024 }, { p: [0, 0.036, 0], rx: 0.042, ry: 0.032 }, { p: [0, 0.074, 0], rx: 0.026, ry: 0.022 }], { side: [1, 0, 0], capStart: 0.7, capEnd: 0.8 }), ({ row }) => [0xf6a9bd, 0xfdf8f0, 0xf7d36a, 0xfdf8f0][row % 4], { w: 0.016, h: 0.013, depth: 0.01 });
  },
  daisy({ group, piece, collar, front }) {
    piece(group, collar(0.016), 0x77b85c, { stitch: 'tuft', w: 0.024, h: 0.016, depth: 0.016 });
    [[-0.08, 0xf6a9bd], [0, 0xfdf8f0], [0.08, 0xf7d36a]].forEach(([x, color]) => {
      const flower = new THREE.Group();
      flower.position.copy(front).add(new THREE.Vector3(x, Math.abs(x) * 0.35 - 0.018, 0.016 - Math.abs(x) * 0.25));
      group.add(flower);
      for (let k = 0; k < 6; k++) mesh(flower, new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1, 0.5), plain(color), Math.cos(k * 1.047) * 0.02, Math.sin(k * 1.047) * 0.02, 0);
      mesh(flower, new THREE.SphereGeometry(0.012, 8, 6), plain(0xf2a12c), 0, 0, 0.006);
    });
  },
  mawar({ group, piece, collar, front, quality }) {
    piece(group, collar(0.018), 0x4f8f45, { stitch: 'tuft', w: 0.026, h: 0.018, depth: 0.018 });
    [[0, 0xd9304c, 0.038], [-0.07, 0xf4a3b8, 0.03], [0.07, 0xf4a3b8, 0.03]].forEach(([x, color, r]) => {
      const rose = knitBall(r, { stitch: 'curl', color, w: 0.022, h: 0.018, depth: 0.018, scatter: true, quality });
      rose.position.copy(front).add(new THREE.Vector3(x, Math.abs(x) * 0.35 - 0.012, 0.016 - Math.abs(x) * 0.25));
      group.add(rose);
    });
  },
  bandanaSarung: bandana(sarong(0x23614f, 0xd9a441, CREAM)),
  ketupat({ group, piece, collar, front }) {
    piece(group, collar(0.016), 0x5f8f34, { stitch: 'bar', w: 0.022, h: 0.015, depth: 0.016 });
    const charm = new THREE.Group();
    charm.position.copy(front).add(new THREE.Vector3(0, -0.014, 0.016));
    group.add(charm);
    // Belah ketupat: melebar di tengah, runcing di atas dan bawah, dengan dua helai janur
    piece(charm, new Loft([{ p: [0, 0, 0], rx: 0.012, ry: 0.008 }, { p: [0, -0.055, 0.004], rx: 0.062, ry: 0.02 }, { p: [0, -0.11, 0], rx: 0.012, ry: 0.008 }], { side: [1, 0, 0], square: 2, capStart: 0.4, capEnd: 0.4 }), woven(), { w: 0.016, h: 0.014, depth: 0.01 });
    [-1, 1].forEach((sign) => piece(charm, new Loft([{ p: [sign * 0.004, -0.112, 0], rx: 0.006, ry: 0.004 }, { p: [sign * 0.016, -0.14, 0], rx: 0.009, ry: 0.004 }, { p: [sign * 0.03, -0.17, 0], rx: 0.003, ry: 0.003 }], { side: [1, 0, 0], capStart: 0.4, capEnd: 0.8 }), 0x8fae3c, { w: 0.014, h: 0.012, depth: 0.008 }));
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

export const EVENT_BACKWEAR = [
  { id: 'mudik', label: 'Buntelan mudik' },
  { id: 'balonHati', label: 'Balon hati' },
  { id: 'benderaKecil', label: 'Bendera kecil' },
  { id: 'keranjangTelur', label: 'Keranjang telur' },
];

/** Tiap pembuat menerima { group, piece, top, length, width, quality }; top tinggi punggung. */
export const EVENT_BACK = {
  benderaKecil({ group, piece, top, length, width }) {
    const z = length * 0.05;
    piece(group, new Loft([-1, 0, 1].map((k) => ({ p: [k * width * 0.9, top + 0.012 - Math.abs(k) * 0.03, z], rx: 0.02, ry: 0.012 })), { side: [0, 0, 1] }), 0xfdfaf2, { w: 0.02, h: 0.016 });
    [-1, 1].forEach((k) => {
      const stick = new THREE.Group();
      stick.position.set(k * 0.03, top, z);
      stick.rotation.z = -k * 0.32;
      group.add(stick);
      mesh(stick, new THREE.CylinderGeometry(0.005, 0.005, 0.34, 6), plain(CREAM), 0, 0.17, 0);
      mesh(stick, new THREE.SphereGeometry(0.011, 8, 6), metal(), 0, 0.345, 0);
      piece(stick, new Loft([{ p: [k * 0.075, 0.21, 0], rx: 0.07, ry: 0.006 }, { p: [k * 0.075, 0.265, 0.006], rx: 0.072, ry: 0.006 }, { p: [k * 0.075, 0.325, 0], rx: 0.07, ry: 0.006 }], { side: [1, 0, 0], square: 4, capStart: 0.05, capEnd: 0.05 }), ({ p }) => (p.y > 0.267 ? 0xd8222f : 0xfdfaf2), { w: 0.018, h: 0.014, depth: 0.008, darken: 0.9 });
    });
  },
  keranjangTelur({ group, piece, top, length }) {
    const z = length * 0.04;
    piece(group, new Loft([{ p: [0, top + 0.005, z], rx: 0.07 }, { p: [0, top + 0.05, z], rx: 0.09 }, { p: [0, top + 0.095, z], rx: 0.1 }], { side: [1, 0, 0], capStart: 0.05, capEnd: 0.02 }), ({ row, col }) => ((row + col) % 2 ? 0xd9a95f : 0xb98743), { w: 0.022, h: 0.018 });
    [[-0.04, 0.03, 0xf6a9bd], [0.04, 0.02, 0x8fd0e0], [0, -0.045, 0xf7d36a]].forEach(([x, dz, color]) => piece(group, new Loft([{ p: [x, top + 0.09, z + dz], rx: 0.03 }, { p: [x, top + 0.115, z + dz], rx: 0.036 }, { p: [x, top + 0.145, z + dz], rx: 0.022 }], { side: [1, 0, 0], capStart: 0.6, capEnd: 0.8 }), ({ row }) => (row % 3 ? color : 0xfdf8f0), { w: 0.018, h: 0.015, depth: 0.01 }));
  },
  balonHati({ group, piece, top, length, width }) {
    piece(group, new Loft([-1, 0, 1].map((k) => ({ p: [k * width * 0.9, top + 0.012 - Math.abs(k) * 0.03, length * 0.05], rx: 0.02, ry: 0.012 })), { side: [0, 0, 1] }), 0xfdf8f0, { w: 0.02, h: 0.016 });
    mesh(group, new THREE.CylinderGeometry(0.0025, 0.0025, 0.36, 5), plain(0xfdf8f0), 0, top + 0.18, length * 0.05);
    const balloon = new THREE.Group();
    balloon.position.set(0, top + 0.45, length * 0.05);
    group.add(balloon);
    [-1, 1].forEach((k) => piece(balloon, new Loft([{ p: [0, -0.1, 0], rx: 0.008 }, { p: [k * 0.026, -0.036, 0], rx: 0.042 }, { p: [k * 0.05, 0.024, 0], rx: 0.054 }, { p: [k * 0.046, 0.056, 0], rx: 0.044 }], { side: [0, 0, 1], capStart: 0.8, capEnd: 0.8 }), 0xd9304c, { w: 0.026, h: 0.022, darken: 0.85 }));
  },
  mudik({ group, piece, top, length, width }) {
    // Tikar gulung melintang, buntelan sarung di atasnya, dan tali pengikat
    piece(group, new Loft([-1, 0, 1].map((k) => ({ p: [k * width * 1.05, top + 0.045, length * 0.02], rx: 0.045 })), { side: [0, 1, 0], capStart: 0.2, capEnd: 0.2 }), ({ row }) => (row % 4 === 0 ? 0xc8232c : 0xe3c98a), { w: 0.022, h: 0.02 });
    piece(group, new Loft([{ p: [0, top + 0.075, length * 0.02], rx: 0.075, ry: 0.07 }, { p: [0, top + 0.13, length * 0.02], rx: 0.088, ry: 0.08 }, { p: [0, top + 0.18, length * 0.02], rx: 0.03, ry: 0.03 }], { side: [1, 0, 0], capStart: 0.3, capEnd: 0.3 }), sarong(0x2b5f8f, 0x8c2f45, CREAM), { w: 0.022, h: 0.019 });
    [-1, 1].forEach((sign) => piece(group, new Loft([{ p: [0, top + 0.185, length * 0.02], rx: 0.016 }, { p: [sign * 0.035, top + 0.21, length * 0.02], rx: 0.024, ry: 0.012 }, { p: [sign * 0.065, top + 0.225, length * 0.02], rx: 0.006 }], { side: [0, 1, 0], capStart: 0.5, capEnd: 0.8 }), 0x8c2f45, { w: 0.016, h: 0.014 }));
  },
};

// ---------- Topi untuk anjing, Mama, dan Bapak ----------

export const EVENT_HEADWEAR = [
  { id: 'imlekCap', label: 'Topi Imlek' },
  { id: 'barong', label: 'Kepala barongsai' },
  { id: 'topiKetupat', label: 'Topi ketupat' },
  { id: 'bando', label: 'Bando bintang' },
  { id: 'bandoHati', label: 'Bando hati' },
  { id: 'ikatMerdeka', label: 'Ikat kepala merah putih' },
  { id: 'topiKertas', label: 'Topi kertas merah putih' },
  { id: 'caping', label: 'Caping' },
  { id: 'telingaKelinci', label: 'Telinga kelinci' },
  { id: 'topiAnakAyam', label: 'Topi anak ayam' },
  { id: 'mahkotaDaisy', label: 'Mahkota daisy' },
  { id: 'mahkotaMawar', label: 'Mahkota mawar' },
  { id: 'blangkon', label: 'Blangkon' },
];
/** Penutup kepala yang hanya ada di lemari Mama dan Bapak. */
export const PEOPLE_HEADWEAR = [
  { id: 'peci', label: 'Peci hitam' },
  { id: 'kerudung', label: 'Kerudung' },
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
  topiKetupat({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.62 * fit, -hz * 0.06);
    group.rotation.set(-0.1, 0, 0.12);
    const s = r * 1.15;
    piece(new Loft([{ p: [0, -0.01, 0], rx: s * 0.75, ry: s * 0.6 }, { p: [0, s * 0.42, 0], rx: s * 0.92, ry: s * 0.6 }, { p: [0, s * 1.2, 0], rx: s * 0.1, ry: s * 0.1 }], { side: [1, 0, 0], square: 2, capStart: 0.1, capEnd: 0.5 }), woven());
    [-1, 1].forEach((sign) => piece(new Loft([{ p: [0, s * 1.2, 0], rx: 0.012 }, { p: [sign * 0.05, s * 1.5, 0], rx: 0.018, ry: 0.006 }, { p: [sign * 0.12, s * 1.45, 0], rx: 0.004 }], { side: [0, 0, 1], capStart: 0.5, capEnd: 0.8 }), 0x8fae3c, { w: 0.018, h: 0.016 }));
  },
  ikatMerdeka({ group, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.44 * fit, -hz * 0.04);
    group.rotation.x = -0.12;
    mesh(group, new THREE.CylinderGeometry(r * 1.1, r * 1.13, 0.026, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8222f, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.026, 0);
    mesh(group, new THREE.CylinderGeometry(r * 1.13, r * 1.15, 0.026, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xfdfaf2, roughness: 0.9, side: THREE.DoubleSide }), 0, 0, 0);
    const knot = new THREE.Group();
    knot.position.set(r * 0.86, 0.013, r * 0.76);
    knot.rotation.y = 0.85;
    group.add(knot);
    mesh(knot, new THREE.SphereGeometry(0.022, 10, 8), plain(0xd8222f));
    [[0.5, 0xd8222f], [-0.35, 0xfdfaf2]].forEach(([a, color]) => {
      const tail = mesh(knot, new THREE.SphereGeometry(0.03, 10, 6).scale(1.5, 0.55, 0.25).translate(0.045, 0, 0), plain(color));
      tail.rotation.z = a;
    });
  },
  topiKertas({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.66 * fit, -hz * 0.06);
    group.rotation.x = -0.12;
    piece(new Loft([{ p: [0, 0, 0], rx: r * 0.78 }, { p: [0, 0.09, 0], rx: r * 0.44 }, { p: [0, 0.2, 0], rx: 0.008 }], { side: [1, 0, 0], capStart: 0.05, capEnd: 0.5 }), ({ p }) => (p.y > 0.085 ? 0xd8222f : 0xfdfaf2));
    mesh(group, new THREE.TorusGeometry(r * 0.8, 0.012, 6, 28).rotateX(Math.PI / 2), plain(GOLD), 0, 0.004, 0);
    [0, 1, 2, 3, 4].forEach((i) => (mesh(group, new THREE.SphereGeometry(0.014, 8, 6).scale(0.6, 2, 0.6), plain(i % 2 ? 0xfdfaf2 : GOLD), Math.cos(i * 1.26) * 0.02, 0.22, Math.sin(i * 1.26) * 0.02).rotation.z = -Math.cos(i * 1.26) * 0.8));
  },
  caping({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.6 * fit, -hz * 0.06);
    group.rotation.x = -0.12;
    piece(new Loft([{ p: [0, 0, 0], rx: r * 1.75 }, { p: [0, 0.055, 0], rx: r * 0.98 }, { p: [0, 0.135, 0], rx: 0.012 }], { side: [1, 0, 0], capStart: 0.05, capEnd: 0.5 }), ({ row }) => (row % 3 === 0 ? 0xc49a4e : 0xe3bf7a), { stitch: 'bar' });
    mesh(group, new THREE.TorusGeometry(r * 1.74, 0.01, 6, 32).rotateX(Math.PI / 2), plain(0xa8803c), 0, 0.002, 0);
  },
  telingaKelinci({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.02);
    mesh(group, new THREE.TorusGeometry(r * 1.06, 0.01, 6, 28, Math.PI), plain(0xf6a9bd));
    [-0.42, 0.42].forEach((a, i) => {
      const ear = new THREE.Group();
      ear.position.set(Math.sin(a) * r * 1.06, Math.cos(a) * r * 1.06, 0);
      ear.rotation.z = -a * 0.5;
      group.add(ear);
      const bend = i ? 0.07 : 0.0;
      piece(new Loft([{ p: [0, 0, 0], rx: 0.022, ry: 0.013 }, { p: [0, 0.08, 0], rx: 0.036, ry: 0.015 }, { p: [bend * 0.3, 0.15, 0], rx: 0.032, ry: 0.014 }, { p: [bend, 0.2 - bend * 0.3, bend * 0.4], rx: 0.012, ry: 0.01 }], { side: [1, 0, 0], capStart: 0.2, capEnd: 0.8 }), ({ n, p }) => (n.z > 0.6 && Math.abs(p.x - bend * 0.3) < 0.02 ? 0xf6a9bd : 0xfdf8f0), { w: 0.02, h: 0.017, depth: 0.012 }, ear);
    });
  },
  topiAnakAyam({ group, piece, hy, hz, r, fit, quality }) {
    group.position.set(0, hy * 0.58 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    piece(bowl(r * 1.0, 0.1), 0xf9d648, { stitch: 'v' });
    [-1, 1].forEach((sign) => {
      mesh(group, new THREE.SphereGeometry(0.016, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x14121a, roughness: 0.15, clearcoat: 1 }), sign * 0.05, 0.06, r * 0.92);
      bump(group, quality, 0.035, 0xf2c230, sign * r * 0.98, 0.05, 0, { ry: 0.02 }).rotation.z = sign * -0.7;
      piece(new Loft([{ p: [0, 0.13, 0], rx: 0.012 }, { p: [sign * 0.015, 0.165, 0], rx: 0.012 }, { p: [sign * 0.04, 0.19, 0], rx: 0.004 }], { side: [0, 0, 1], capStart: 0.4, capEnd: 0.8 }), 0xf9d648, { w: 0.014, h: 0.012 });
    });
    mesh(group, new THREE.ConeGeometry(0.022, 0.05, 8).rotateX(Math.PI / 2), plain(0xf28a2c), 0, 0.035, r * 1.06);
  },
  mahkotaDaisy({ group, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.62 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    mesh(group, new THREE.TorusGeometry(r * 1.02, 0.012, 6, 30).rotateX(Math.PI / 2), plain(0x77b85c));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const flower = new THREE.Group();
      flower.position.set(Math.sin(a) * r * 1.06, 0.006, Math.cos(a) * r * 1.02);
      flower.rotation.y = a;
      group.add(flower);
      const color = [0xfdf8f0, 0xf6a9bd, 0xf7d36a][i % 3];
      for (let k = 0; k < 6; k++) mesh(flower, new THREE.SphereGeometry(0.015, 8, 6).scale(1, 1, 0.5), plain(color), Math.cos(k * 1.047) * 0.022, Math.sin(k * 1.047) * 0.022, 0);
      mesh(flower, new THREE.SphereGeometry(0.013, 8, 6), plain(0xf2a12c), 0, 0, 0.006);
    }
  },
  bandoHati({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.02);
    mesh(group, new THREE.TorusGeometry(r * 1.06, 0.009, 6, 28, Math.PI), plain(0xfdf8f0));
    [-0.5, 0.5].forEach((a) => {
      const [x, y] = [Math.sin(a) * r * 1.06, Math.cos(a) * r * 1.06];
      const heart = new THREE.Group();
      heart.position.set(x * 1.12, y + 0.05, 0);
      heart.rotation.z = -a * 0.6;
      group.add(heart);
      [-1, 1].forEach((k) => piece(new Loft([{ p: [0, -0.05, 0], rx: 0.006 }, { p: [k * 0.013, -0.018, 0], rx: 0.02 }, { p: [k * 0.026, 0.012, 0], rx: 0.028 }, { p: [k * 0.024, 0.03, 0], rx: 0.022 }], { side: [0, 0, 1], capStart: 0.8, capEnd: 0.8 }), 0xd9304c, { w: 0.018, h: 0.015, depth: 0.012 }, heart));
    });
  },
  mahkotaMawar({ group, hy, hz, r, fit, quality }) {
    group.position.set(0, hy * 0.62 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const size = 0.034 + (i % 3) * 0.005;
      bump(group, quality, size, [0xd9304c, 0xf4a3b8, 0xfdf8f0][i % 3], Math.sin(a) * r * 1.0, 0.02, Math.cos(a) * r * 0.96, { stitch: 'curl', scatter: true, w: 0.022, h: 0.018, depth: 0.018 });
      mesh(group, new THREE.SphereGeometry(0.018, 8, 6).scale(1, 0.4, 1.4), plain(0x4f8f45), Math.sin(a + 0.28) * r * 1.06, -0.004, Math.cos(a + 0.28) * r * 1.02).rotation.y = a;
    }
  },
  bando({ group, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.02);
    mesh(group, new THREE.TorusGeometry(r * 1.06, 0.009, 6, 28, Math.PI), plain(0x1f7a5c));
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const k = i % 2 ? 0.017 : 0.038;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
    }
    const star = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 });
    [-0.55, 0.55].forEach((a) => {
      const [x, y] = [Math.sin(a) * r * 1.06, Math.cos(a) * r * 1.06];
      mesh(group, new THREE.CylinderGeometry(0.003, 0.003, 0.08, 5), plain(GOLD), x * 1.16, y + 0.035, 0).rotation.z = -a * 0.6;
      mesh(group, star, metal(), x * 1.4, y + 0.09, -0.004);
    });
  },
  peci({ group, piece, hy, hz, r, fit }) {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.1);
    group.rotation.x = -0.12;
    piece(new Loft([{ p: [0, 0, 0], rx: r * 1.02, ry: r * 1.08 }, { p: [0, r * 0.3, 0], rx: r * 0.98, ry: r * 1.04 }, { p: [0, r * 0.62, 0], rx: r * 0.9, ry: r * 0.98 }], { side: [1, 0, 0], capStart: 0, capEnd: 0.12 }), 0x1d1a22);
  },
  /** Kerudung: tudung yang terbuka di wajah, lalu kain yang jatuh menutup bahu dan dada. */
  kerudung({ group, piece, hx, hy, hz, color = 0x2f8f7c }) {
    const trim = 0xf3e3b4;
    const face = hz * 0.62;
    piece(new Loft([
      { p: [0, 0.01, -hz * 1.22], rx: hx * 0.7, ry: hy * 0.72 }, { p: [0, 0.018, -hz * 0.6], rx: hx * 1.2, ry: hy * 1.2 },
      { p: [0, 0.014, 0], rx: hx * 1.24, ry: hy * 1.24 }, { p: [0, 0, face], rx: hx * 0.9, ry: hy * 0.93 },
    ], { side: [1, 0, 0], capStart: 0.6, capEnd: 0 }), ({ row, rows }) => (row >= rows - 1 ? trim : color), { w: 0.026, h: 0.022 });
    piece(new Loft([
      { p: [0, -hy * 0.82, 0.004], rx: hx * 0.78, ry: hz * 0.86 }, { p: [0, -hy * 1.2, 0.006], rx: hx * 1.0, ry: hz * 0.92 },
      { p: [0, -hy * 1.62, 0.004], rx: hx * 1.26, ry: hz * 0.98 }, { p: [0, -hy * 2.1, 0.01], rx: hx * 1.34, ry: hz * 1.04 },
    ], { side: [1, 0, 0], capStart: 0.3, capEnd: 0, bump: (s, a) => Math.sin(a * 7) * 0.03 * s }), ({ row, rows }) => (row >= rows - 1 ? trim : color), { w: 0.026, h: 0.022, flip: true });
  },
  /** Blangkon batik dengan mondolan (tonjolan) di belakang. */
  blangkon({ group, piece, hy, hz, r, fit, quality }) {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.08);
    group.rotation.x = -0.12;
    const batik = ({ row, col }) => ((row + col) % 8 === 0 ? 0xc9a06a : row % 4 === 0 ? 0x2a1a12 : col % 6 < 3 ? 0x6b4226 : 0x7d5232);
    piece(new Loft([{ p: [0, 0, 0], rx: r * 1.04, ry: r * 1.1 }, { p: [0, r * 0.32, 0], rx: r * 1.0, ry: r * 1.06 }, { p: [0, r * 0.62, 0], rx: r * 0.84, ry: r * 0.9 }], { side: [1, 0, 0], capStart: 0, capEnd: 0.5 }), batik);
    bump(group, quality, r * 0.3, 0x3a2418, 0, r * 0.22, -r * 1.02);
  },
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
