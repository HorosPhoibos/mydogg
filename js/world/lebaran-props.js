// Benda rajut untuk Kampung Lebaran. Tiap fungsi mengembalikan Group yang siap ditaruh,
// dan bagian yang bergerak disimpan di userData.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, copyOf, disc, eyes, garland, pad, part, plush, rod, solid, striped, textBoard } from './festival.js';
import { WOOD, DARK_WOOD, buildTable, hipRoof, plate, plateShape, shade } from './festival-props.js';

export const GREEN = 0x1f7a5c;
const JANUR = [0xe6d766, 0x8fae3c];
const weave = ({ row, col }) => JANUR[(Math.floor(row / 1) + Math.floor(col / 1)) % 2];
const WHITE = 0xf8f4ea;

/** Ketupat anyaman. Titik gantungnya di titik asal. */
export function buildKetupat(size = 1) {
  const group = new THREE.Group();
  const s = size;
  solid(group, new THREE.CylinderGeometry(0.005, 0.005, 0.12 * s, 4), 0x6f8a2c, [0, -0.05 * s, 0]);
  plush(group, [{ p: [0, -0.08 * s, 0], rx: 0.02 * s, ry: 0.02 * s }, { p: [0, -0.27 * s, 0], rx: 0.2 * s, ry: 0.085 * s }, { p: [0, -0.46 * s, 0], rx: 0.02 * s, ry: 0.02 * s }], weave, { gauge: 0.052 * s, square: 2, capStart: 0.3, capEnd: 0.3, sides: 12, darken: 0.8 });
  [-1, 1].forEach((k) => rod(group, [[0, -0.45 * s, 0], [k * 0.05 * s, -0.56 * s, 0], [k * 0.12 * s, -0.68 * s, 0]], [0.018 * s, 0.026 * s, 0.008 * s], JANUR[k > 0 ? 1 : 0], { side: [1, 0, 0], gauge: 0.04 * s, sides: 6, rows: 4 }));
  return group;
}

/** Bintang atau bulan sabit gantung yang menyala. */
export function buildStarLamp(color = 0xffe08a, size = 1) {
  const group = new THREE.Group();
  solid(group, new THREE.CylinderGeometry(0.004, 0.004, 0.14, 4), 0x6f5a2c, [0, -0.07, 0]);
  solid(group, plateShape('star', 0.34 * size, 0.06), color, [0, -0.31 * size, 0], 'glow');
  return group;
}

/** Deretan ketupat dan bintang di antara dua tiang bambu. */
export function buildKetupatLine(width, height = 2.7, count = 9) {
  const group = new THREE.Group();
  const poles = part(group);
  [-1, 1].forEach((k) => {
    rod(poles, [[(k * width) / 2, 0, 0], [(k * width) / 2, height / 2, 0], [(k * width) / 2, height, 0]], 0.06, ({ row }) => (row % 5 === 0 ? 0x8a7a34 : 0xb9a94e), { side: [1, 0, 0], gauge: 0.07, rows: 6 });
    rod(poles, [[(k * width) / 2, height, 0], [k * (width / 2 + 0.16), height + 0.26, 0], [k * (width / 2 + 0.44), height + 0.2, 0]], [0.03, 0.05, 0.01], JANUR[1], { gauge: 0.06, stitch: 'tuft' });
    rod(poles, [[(k * width) / 2, height, 0], [k * (width / 2 - 0.1), height + 0.28, 0], [k * (width / 2 - 0.34), height + 0.26, 0]], [0.03, 0.05, 0.01], JANUR[0], { gauge: 0.06, stitch: 'tuft' });
  });
  const line = part(group, 0, height - 0.04, 0);
  const ketupat = bake(buildKetupat(1.05), [], { shadow: false });
  const lamps = [bake(buildStarLamp(0xffe08a), [], { shadow: false }), bake(buildStarLamp(0x8fe0c0), [], { shadow: false })];
  garland(line, [-width / 2, 0, 0], [width / 2, 0, 0], { sag: 0.42, count, color: 0x6f8a2c, make: (i) => copyOf(i % 2 ? lamps[(i >> 1) % 2] : ketupat) });
  bake(group, [line]);
  group.userData = { line };
  return group;
}

/** Gapura kampung dari bambu dan janur. */
export function buildArch(title = ['Selamat', 'Idul Fitri']) {
  const group = new THREE.Group();
  const bamboo = ({ row }) => (row % 6 === 0 ? 0x8a7a34 : 0xc9b85a);
  [-1, 1].forEach((k) => {
    [-0.14, 0.14].forEach((dx) => rod(group, [[k * 1.55 + dx, 0, 0], [k * 1.55 + dx, 1.15, 0], [k * 1.55 + dx, 2.3, 0]], 0.085, bamboo, { side: [1, 0, 0], gauge: 0.1 }));
    box(group, [0.62, 0.28, 0.5], GREEN, { at: [k * 1.55, 0, 0], gauge: 0.12 });
    add(group, buildKetupat(1.15), k * 1.02, 2.02, 0.1);
    // Janur melengkung
    [0, 1, 2].forEach((i) => rod(group, [[k * 1.62, 2.2 + i * 0.1, 0], [k * (1.95 + i * 0.05), 2.62 - i * 0.12, 0.05], [k * (2.28 - i * 0.08), 2.2 - i * 0.2, 0.06]], [0.04, 0.07, 0.012], JANUR[i % 2], { gauge: 0.075, stitch: 'tuft' }));
  });
  const beam = Array.from({ length: 5 }, (_, i) => [-1.75 + i * 0.875, 2.28 + Math.sin((i / 4) * Math.PI) * 0.5, 0]);
  rod(group, beam, 0.1, bamboo, { side: [0, 0, 1], gauge: 0.1, rows: 14 });
  add(group, textBoard(title, { width: 2.1, height: 0.66, back: '#1f6a52', size: 0.62 }), 0, 2.24, 0.06);
  const star = part(group, 0, 2.98, 0);
  solid(star, plateShape('star', 0.46, 0.08), 0xffe08a, [0, 0.06, 0], 'glow');
  bake(group, [star]);
  group.userData = { star };
  return group;
}

/** Kambing rajut berpita untuk Idul Adha. userData: head, legs, tail, body. */
export function buildGoat(coat = 0xf3ece0, patch = 0x5a4234) {
  const group = new THREE.Group();
  const body = part(group, 0, 0.44, 0);
  add(body, ball(0.24, ({ rand, row }) => (row > 6 && rand() > 0.55 ? patch : coat), { ry: 0.2, rz: 0.34, gauge: 0.08, stitch: 'curl', scatter: true, depth: 0.06 }));
  const head = part(body, 0, 0.16, 0.3);
  add(head, ball(0.12, coat, { ry: 0.12, rz: 0.16, gauge: 0.05 }), 0, 0, 0.05);
  bead(head, 0.04, 0xe8a0a8, [0, -0.04, 0.2], 'matte').scale.set(1.3, 0.8, 0.6);
  eyes(head, 0.065, 0.04, 0.15, 0.02);
  // Tanduk kecil melengkung ke belakang, telinga terkulai, dan jenggot.
  [-1, 1].forEach((k) => {
    rod(head, [[k * 0.05, 0.1, 0.02], [k * 0.07, 0.19, -0.03], [k * 0.08, 0.2, -0.12]], [0.03, 0.022, 0.008], 0xc9b48a, { gauge: 0.03, sides: 6 });
    rod(head, [[k * 0.1, 0.06, 0], [k * 0.19, 0.0, 0.0], [k * 0.22, -0.07, 0.02]], [0.035, 0.04, 0.015], patch, { gauge: 0.04 });
  });
  rod(head, [[0, -0.1, 0.1], [0, -0.17, 0.11], [0, -0.23, 0.09]], [0.03, 0.025, 0.006], coat, { gauge: 0.03, stitch: 'tuft' });
  // Pita hijau dan lonceng emas di leher.
  const collar = part(body, 0, 0.1, 0.24);
  solid(collar, new THREE.TorusGeometry(0.1, 0.022, 6, 18).rotateX(Math.PI / 2.6), GREEN, [0, 0, 0]);
  bead(collar, 0.035, GOLD, [0, -0.08, 0.08], 'metal');
  const legs = [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]].map(([x, z]) => {
    const leg = part(group, x, 0.3, z);
    rod(leg, [[0, 0, 0], [0, -0.15, 0], [0, -0.29, 0]], 0.04, ({ row }) => (row > 3 ? 0x3a2e28 : coat), { side: [1, 0, 0], gauge: 0.045, rows: 5, sides: 6 });
    return leg;
  });
  const tail = part(body, 0, 0.1, -0.32);
  rod(tail, [[0, 0, 0], [0, 0.06, -0.03], [0, 0.11, -0.03]], [0.035, 0.03, 0.01], coat, { gauge: 0.03, stitch: 'tuft' });
  bake(group, [body, head, collar, tail, ...legs]);
  group.userData = { body, head, legs, tail };
  group.name = 'kambing';
  return group;
}

/** Masjid kecil: kubah hijau, bulan sabit emas, satu menara. Jendelanya bisa dinyalakan. */
export function buildMosque() {
  const group = new THREE.Group();
  const wall = ({ row }) => (row < 1 ? 0xd9e6da : WHITE);
  box(group, [4.0, 0.2, 2.4], 0xd8d2c4, { gauge: 0.2 });
  box(group, [3.2, 1.2, 1.9], wall, { at: [0, 0.2, 0], gauge: 0.16, rows: 8 });
  box(group, [3.36, 0.16, 2.06], GREEN, { at: [0, 1.4, 0], gauge: 0.14, rows: 3 });
  box(group, [1.6, 0.3, 1.5], wall, { at: [0, 1.54, 0], gauge: 0.15, rows: 4 });
  const dome = (x, y, z, r) => {
    plush(group, [
      { p: [x, y, z], rx: r * 0.92 }, { p: [x, y + r * 0.42, z], rx: r * 1.06 }, { p: [x, y + r * 0.9, z], rx: r * 0.8 }, { p: [x, y + r * 1.3, z], rx: r * 0.32 }, { p: [x, y + r * 1.62, z], rx: r * 0.05 },
    ], ({ row, a }) => (row % 5 === 0 ? 0x49a583 : Math.abs(Math.sin(a * 4)) < 0.16 ? 0x49a583 : 0x2a8c6a), { side: [1, 0, 0], gauge: Math.max(0.07, r * 0.17), capStart: 0.05, capEnd: 0.5, rows: 16, sides: 16 });
    solid(group, new THREE.CylinderGeometry(0.014, 0.014, r * 0.5, 6), GOLD, [x, y + r * 1.8, z], 'metal');
    solid(group, new THREE.TorusGeometry(r * 0.17, r * 0.045, 6, 18, Math.PI * 1.45), GOLD, [x, y + r * 2.18, z], 'metal').rotation.z = Math.PI * 0.78;
  };
  dome(0, 1.84, 0, 0.78);
  [-1.32, 1.32].forEach((x) => dome(x, 1.56, 0.6, 0.24));
  // Menara
  plush(group, [{ p: [2.35, 0, 0.2], rx: 0.34 }, { p: [2.35, 1.5, 0.2], rx: 0.27 }, { p: [2.35, 3, 0.2], rx: 0.24 }], ({ row }) => (row % 8 === 0 ? 0x2a8c6a : WHITE), { side: [1, 0, 0], gauge: 0.14, rows: 10 });
  disc(group, 0.4, 0.1, 0x2a8c6a, [2.35, 2.5, 0.2]);
  dome(2.35, 3.02, 0.2, 0.28);
  // Pintu dan jendela lengkung
  const windows = [];
  const opening = (x, y, w, h) => {
    const shape = new THREE.Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h * 0.6).quadraticCurveTo(w / 2, h * 0.86, 0, h).quadraticCurveTo(-w / 2, h * 0.86, -w / 2, h * 0.6);
    const rim = new THREE.ShapeGeometry(shape, 8);
    solid(group, rim.clone().scale(1.22, 1.12, 1), GOLD, [x, y - 0.02, 1.02]);
    const glass = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: 0x2c5a58, toneMapped: false }));
    glass.userData.keep = true;
    add(group, glass, x, y, 1.03);
    windows.push(glass);
  };
  opening(0, 0.22, 0.62, 1.0);
  [-1.15, -0.65, 0.65, 1.15].forEach((x) => opening(x, 0.5, 0.26, 0.62));
  bake(group);
  group.userData = { windows };
  return group;
}

/** Bedug di atas kuda-kuda kayu. userData: drum, stick. */
export function buildBedug() {
  const group = new THREE.Group();
  [-0.42, 0.42].forEach((z) => {
    [-1, 1].forEach((k) => rod(group, [[k * 0.48, 0, z], [k * 0.3, 0.32, z], [k * 0.12, 0.62, z]], 0.055, WOOD, { side: [0, 0, 1], gauge: 0.07 }));
    rod(group, [[-0.42, 0.36, z], [0, 0.34, z], [0.42, 0.36, z]], 0.045, WOOD, { side: [0, 1, 0], gauge: 0.07 });
  });
  const drum = part(group, 0, 0.86, 0);
  plush(drum, [{ p: [0, 0, -0.56], rx: 0.38 }, { p: [0, 0, 0], rx: 0.44 }, { p: [0, 0, 0.56], rx: 0.38 }], ({ row, rows, col }) => (row < 2 || row > rows - 3 ? (col % 2 ? GOLD : 0x8a2f2a) : 0xa35a2f), { gauge: 0.09, capStart: 0.02, capEnd: 0.02, rows: 14, sides: 18 });
  [-0.59, 0.59].forEach((z) => solid(drum, new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24).rotateX(Math.PI / 2), 0xf1dfbd, [0, 0, z]));
  solid(drum, new THREE.TorusGeometry(0.14, 0.012, 6, 24), 0x8a5a3a, [0, 0, 0.61]);
  const stick = part(group, 0.34, 0.9, 0.95);
  rod(stick, [[0, 0, 0], [-0.05, 0.05, -0.1], [-0.1, 0.1, -0.2]], 0.022, DARK_WOOD, { gauge: 0.04 });
  add(stick, ball(0.065, 0xd9413a, { gauge: 0.035 }), -0.12, 0.12, -0.24);
  bake(group, [drum, stick]);
  group.userData = { drum, stick };
  return group;
}

/** Meja hidangan Lebaran. Semua isinya bisa diketuk sendiri-sendiri lewat userData. */
export function buildFeast() {
  const group = new THREE.Group();
  const H = 0.62;
  group.add(buildTable(2.7, 1.05, H, ({ row, col }) => (row === 4 || col % 9 === 0 ? GOLD : GREEN)));
  const Y = H + 0.02;
  const opor = part(group, -0.02, Y, 0.1);
  disc(opor, 0.2, 0.15, 0x3f78b5, [0, 0.085, 0], 'gloss', 0.3);
  disc(opor, 0.275, 0.02, 0xf2cf63, [0, 0.155, 0], 'gloss');
  [[-0.1, 0.06, 0.4], [0.1, 0.03, 2.2], [0, -0.1, 4]].forEach(([x, z, yaw]) => {
    const leg = add(opor, new THREE.Group(), x, 0.2, z, yaw);
    add(leg, ball(0.085, 0xe0a24a, { ry: 0.065, rz: 0.075, gauge: 0.045 }));
    rod(leg, [[0.06, 0.01, 0], [0.12, 0.04, 0], [0.17, 0.06, 0]], 0.018, WHITE, { gauge: 0.03 });
  });
  const ketupat = part(group, -0.86, Y, 0.12);
  plate(ketupat, 0.28, [0, 0, 0]);
  [[-0.1, 0.02], [0.1, 0.05], [0, -0.09]].forEach(([x, z], i) => {
    const one = add(ketupat, buildKetupat(0.62), x, 0.12 + (i === 2 ? 0.1 : 0), z - 0.08, i * 1.2);
    one.rotation.x = 1.2;
  });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false });
  const jar = (x, z, label, cookie, kind) => {
    const item = part(group, x, Y, z);
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + layer * 0.5;
        const at = [Math.cos(a) * 0.085, 0.05 + layer * 0.075, Math.sin(a) * 0.085];
        if (kind === 'stick') solid(item, new THREE.BoxGeometry(0.1, 0.05, 0.04), cookie[(i + layer) % 2], at).rotation.y = a;
        else {
          solid(item, new THREE.SphereGeometry(0.045, 8, 6), cookie[0], at);
          bead(item, 0.015, cookie[1], [at[0] * 1.4, at[1] + 0.026, at[2] * 1.4], 'matte');
        }
      }
    }
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.15, 0.29, 18), glass);
    add(item, shell, 0, 0.15, 0);
    add(item, textBoard(label, { width: 0.25, height: 0.09, back: '#fbf3df', ink: '#8a2f2a', size: 0.7, border: false, depth: 0.01 }), 0, 0.09, 0.158);
    const lid = part(item, 0, 0.3, 0);
    disc(lid, 0.17, 0.06, 0xd9352c, [0, 0.03, 0], 'gloss', 0.16);
    bead(lid, 0.035, GOLD, [0, 0.08, 0], 'metal');
    item.userData = { lid };
    return item;
  };
  const nastar = jar(0.5, 0.2, 'Nastar', [0xf0b03c, 0x7a3f1a]);
  const kastengel = jar(0.86, 0.26, 'Kastengel', [0xe6b45a, 0xd99a3e], 'stick');
  const putri = jar(1.16, 0.06, 'Putri Salju', [0xfdfaf2, 0xf3ead8]);
  const syrup = part(group, 0.42, Y, -0.28);
  disc(syrup, 0.13, 0.3, 0xe2344a, [0, 0.16, 0], 'gloss', 0.15);
  disc(syrup, 0.155, 0.03, 0xffffff, [0, 0.32, 0], 'gloss');
  solid(syrup, new THREE.TorusGeometry(0.07, 0.016, 6, 14), 0xffffff, [0.17, 0.18, 0], 'gloss');
  [[0.36, 0.06], [0.52, -0.04]].forEach(([x, z]) => {
    disc(syrup, 0.045, 0.13, 0xf0566a, [x, 0.07, z], 'gloss', 0.055);
    bead(syrup, 0.03, 0xf7b27a, [x, 0.15, z]);
  });
  // Sambal goreng dan kerupuk
  plate(group, 0.16, [-0.5, Y, -0.26], 0xffffff, GREEN);
  add(group, ball(0.12, ({ rand }) => (rand() > 0.5 ? 0xc9432a : 0xe0762f), { ry: 0.06, gauge: 0.04, stitch: 'curl', scatter: true }), -0.5, Y + 0.05, -0.26);
  plate(group, 0.17, [-1.14, Y, -0.22], 0xffffff, GOLD);
  [0, 1, 2, 3].forEach((i) => disc(group, 0.1, 0.022, i % 2 ? 0xfbeecb : 0xf7dfae, [-1.14 + Math.sin(i * 2) * 0.05, Y + 0.05 + i * 0.026, -0.22 + Math.cos(i * 2) * 0.05]));
  const parts = { opor, ketupat, nastar, kastengel, putri, syrup };
  bake(group, [...Object.values(parts), ...[nastar, kastengel, putri].map((item) => item.userData.lid)]);
  group.userData = parts;
  return group;
}

/** Meja kecil berisi amplop THR warna-warni, dengan satu amplop yang bisa terbang. */
export function buildThr() {
  const group = new THREE.Group();
  group.add(buildTable(0.8, 0.55, 0.5, 0xd98a5a));
  const colors = [GREEN, 0xe0a92c, 0x8a6bb0, 0xd9657f, 0x3f8fb5];
  const envelope = (parent, color, position) => {
    const item = add(parent, new THREE.Group(), ...position);
    solid(item, new THREE.BoxGeometry(0.17, 0.26, 0.014), color);
    solid(item, new THREE.TorusGeometry(0.035, 0.009, 5, 14, Math.PI * 1.45), GOLD, [0, 0.02, 0.012], 'metal').rotation.z = Math.PI * 0.78;
    return item;
  };
  box(group, [0.6, 0.12, 0.34], weave, { at: [0, 0.52, 0], gauge: 0.06 });
  colors.forEach((color, i) => (envelope(group, color, [-0.22 + i * 0.11, 0.72, 0.02 - (i % 2) * 0.07]).rotation.z = (i - 2) * -0.12));
  add(group, textBoard('THR', { width: 0.46, height: 0.16, back: '#fbf3df', ink: '#1f6a52', size: 0.7 }), 0, 0.34, 0.31);
  const flyer = envelope(group, 0xe0a92c, [0, 0.7, 0.1]);
  flyer.visible = false;
  const note = part(flyer, 0, 0.06, -0.01);
  solid(note, new THREE.BoxGeometry(0.13, 0.22, 0.008), 0x8fd0a8);
  disc(note, 0.03, 0.01, WHITE, [0, 0.04, 0]).rotation.x = Math.PI / 2;
  bake(group, [flyer, note]);
  group.userData = { flyer, note };
  return group;
}

const tyre = (parent, r, x, y, z) => {
  const wheel = part(parent, x, y, z);
  solid(wheel, new THREE.TorusGeometry(r * 0.76, r * 0.27, 8, 20), 0x24222a);
  disc(wheel, r * 0.6, 0.05, 0xd8d4cc, [0, 0, 0], 'gloss').rotation.x = Math.PI / 2;
  bead(wheel, r * 0.16, GOLD, [r * 0.36, 0, 0.03], 'metal');
  return wheel;
};

/** Mobil mudik menghadap +x, atapnya penuh tas. userData: body, wheels, bags, puff. */
export function buildCar(color = 0xd9493f) {
  const group = new THREE.Group();
  const body = part(group);
  const along = (stations, paint, extra) => plush(body, stations.map(([x, y, w, h]) => ({ p: [x, y, 0], rx: w, ry: h })), paint, { side: [0, 0, 1], square: 4, capStart: 0.12, capEnd: 0.2, gauge: 0.1, rows: 12, sides: 16, ...extra });
  along([[-1.12, 0.48, 0.48, 0.22], [-0.6, 0.5, 0.52, 0.25], [0.5, 0.5, 0.52, 0.25], [1.1, 0.44, 0.48, 0.2]], ({ row }) => (row % 9 === 4 ? shade(color, 0.86) : color));
  along([[-0.94, 0.88, 0.42, 0.2], [-0.2, 0.94, 0.46, 0.24], [0.5, 0.86, 0.43, 0.18]], WHITE);
  [-1, 1].forEach((k) => {
    [[-0.56, 0.52], [0.1, 0.5]].forEach(([x, w]) => solid(body, new THREE.BoxGeometry(w, 0.26, 0.02), 0x9fd0e0, [x, 0.93, k * 0.47], 'gloss'));
    bead(body, 0.085, 0xfff0b0, [1.17, 0.5, k * 0.3], 'glow');
    solid(body, new THREE.BoxGeometry(0.05, 0.1, 0.14), 0xc22a2a, [-1.2, 0.52, k * 0.34], 'gloss');
  });
  solid(body, new THREE.BoxGeometry(0.02, 0.26, 0.74), 0x9fd0e0, [0.63, 0.88, 0], 'gloss').rotation.z = 0.28;
  box(body, [0.12, 0.12, 1.02], 0x8f8a84, { at: [1.18, 0.22, 0], gauge: 0.08 });
  add(body, textBoard('MUDIK', { width: 0.5, height: 0.16, back: '#f8f4ea', ink: '#8a2f2a', size: 0.75, border: false, depth: 0.02 }), 1.25, 0.36, 0, Math.PI / 2);
  // Barang di atap: koper, kardus, buntelan, dan sepeda kecil
  const bags = part(body, -0.22, 1.18, 0);
  box(bags, [1.1, 0.05, 0.8], 0x5a5560, { gauge: 0.09, rows: 3 });
  box(bags, [0.5, 0.26, 0.6], 0xc9975a, { at: [-0.28, 0.05, 0], gauge: 0.1 });
  solid(bags, new THREE.BoxGeometry(0.06, 0.275, 0.64), 0xe8d6a0, [-0.28, 0.18, 0]);
  box(bags, [0.4, 0.3, 0.56], 0x3f78b5, { at: [0.24, 0.05, 0], gauge: 0.09 });
  add(bags, ball(0.2, ({ row, col }) => (row % 4 < 1 || col % 4 < 1 ? CREAM : 0x8c2f45), { ry: 0.16, gauge: 0.07 }), -0.2, 0.46, 0.06);
  rod(bags, [[0.05, 0.42, -0.3], [0.2, 0.42, 0], [0.3, 0.42, 0.3]], 0.085, striped(0xe3c98a, 0xc8232c), { gauge: 0.07 });
  const top = part(bags, -0.2, 0.62, 0.06);
  [-1, 1].forEach((k) => rod(top, [[0, 0, 0], [k * 0.07, 0.07, 0], [k * 0.14, 0.04, 0]], [0.03, 0.05, 0.012], 0x8c2f45, { gauge: 0.045 }));
  const wheels = [[-0.68, 1], [0.7, 1], [-0.68, -1], [0.7, -1]].map(([x, k]) => tyre(group, 0.24, x, 0.24, k * 0.5));
  bake(group, [body, bags, ...wheels]);
  group.userData = { body, bags, wheels };
  return group;
}

/** Motor bebek menghadap +x, jok belakang penuh bawaan. userData: body, wheels. */
export function buildMotor(color = 0x2f78b5) {
  const group = new THREE.Group();
  const body = part(group, -0.46, 0.2, 0);
  const x = (v) => v + 0.46;
  const y = (v) => v - 0.2;
  rod(body, [[x(-0.5), y(0.42), 0], [x(-0.05), y(0.34), 0], [x(0.28), y(0.4), 0]], [0.12, 0.11, 0.08], color, { gauge: 0.07 });
  rod(body, [[x(0.26), y(0.36), 0], [x(0.36), y(0.62), 0], [x(0.3), y(0.86), 0]], [0.12, 0.1, 0.07], color, { gauge: 0.07, side: [0, 0, 1] });
  rod(body, [[x(0.4), y(0.5), 0], [x(0.47), y(0.36), 0], [x(0.52), y(0.2), 0]], 0.032, 0xc9c5bd, { gauge: 0.05 });
  rod(body, [[x(0.28), y(0.9), -0.24], [x(0.33), y(0.92), 0], [x(0.28), y(0.9), 0.24]], 0.026, 0x2a2830, { gauge: 0.045 });
  bead(body, 0.075, 0xfff0b0, [x(0.4), y(0.84), 0], 'glow');
  plush(body, [{ p: [x(-0.62), y(0.56), 0], rx: 0.1, ry: 0.05 }, { p: [x(-0.3), y(0.56), 0], rx: 0.12, ry: 0.055 }, { p: [x(0.02), y(0.53), 0], rx: 0.09, ry: 0.045 }], 0x2a2830, { side: [0, 0, 1], gauge: 0.06 });
  box(body, [0.36, 0.28, 0.42], 0xc9975a, { at: [x(-0.5), y(0.62), 0], gauge: 0.08 });
  solid(body, new THREE.BoxGeometry(0.37, 0.04, 0.43), 0xd9413a, [x(-0.5), y(0.77), 0]);
  add(body, ball(0.17, ({ row, col }) => (row % 4 < 1 || col % 4 < 1 ? CREAM : GREEN), { ry: 0.13, gauge: 0.06 }), x(-0.5), y(1.0), 0);
  add(body, buildKetupat(0.5), x(0.4), y(0.8), 0.17);
  const back = tyre(group, 0.2, -0.46, 0.2, 0);
  const front = tyre(body, 0.2, x(0.52), 0, 0);
  bake(group, [body, back, front]);
  group.userData = { body, wheels: [back, front] };
  return group;
}

/** Rumah kampung Nenek. userData: leaf (daun pintu), windows, cat. */
export function buildHouse() {
  const group = new THREE.Group();
  box(group, [4.0, 0.18, 2.9], 0xc9bfae, { at: [0, 0, 0.2], gauge: 0.2, rows: 3 });
  box(group, [3.2, 1.35, 1.8], ({ row }) => (row < 2 ? 0x2f8f7c : 0xfbeecb), { at: [0, 0.18, -0.2], gauge: 0.16, rows: 8 });
  hipRoof(group, [4.2, 3.0, 1.0], 1.5, 0xc4553a, { ridge: 0.55, gauge: 0.17 });
  [-1.75, 1.75].forEach((x) => rod(group, [[x, 0.18, 1.3], [x, 0.85, 1.3], [x, 1.5, 1.2]], 0.07, 0xfbeecb, { side: [1, 0, 0], gauge: 0.09 }));
  const windows = [];
  [-1.05, 1.05].forEach((x) => {
    solid(group, new THREE.BoxGeometry(0.74, 0.7, 0.05), 0x2f8f7c, [x, 0.95, 0.76]);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.56), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false }));
    glass.userData.keep = true;
    add(group, glass, x, 0.95, 0.79);
    windows.push(glass);
    solid(group, new THREE.BoxGeometry(0.03, 0.56, 0.03), 0x2f8f7c, [x, 0.95, 0.8]);
    solid(group, new THREE.BoxGeometry(0.6, 0.03, 0.03), 0x2f8f7c, [x, 0.95, 0.8]);
    [-0.16, 0.16].forEach((dx) => solid(group, new THREE.ConeGeometry(0.14, 0.2, 3), 0xd98a5a, [x + dx, 1.17, 0.81]).rotation.x = Math.PI);
  });
  solid(group, new THREE.BoxGeometry(0.78, 1.14, 0.05), 0x3a2418, [0, 0.75, 0.72]);
  solid(group, new THREE.BoxGeometry(0.6, 0.94, 0.02), 0xffcf7a, [0, 0.68, 0.755], 'glow');
  const leaf = part(group, -0.32, 0.18, 0.79);
  box(leaf, [0.62, 1.02, 0.05], ({ col }) => (col % 4 === 0 ? 0x256f61 : 0x2f8f7c), { at: [0.31, 0, 0], gauge: 0.1 });
  bead(leaf, 0.035, GOLD, [0.53, 0.5, 0.05], 'metal');
  // Sandal tamu di depan pintu
  const sandals = part(group, 0.2, 0.2, 1.42);
  [[-0.7, 0xd9413a], [-0.35, 0x3f78b5], [0, 0x8a5a3a], [0.4, 0xe0a92c], [0.75, 0xd9657f]].forEach(([x, color], i) => [-1, 1].forEach((k) => {
    const shoe = add(sandals, new THREE.Group(), x + k * 0.07, 0, (i % 2) * 0.1, k * 0.2 + (i - 2) * 0.15);
    solid(shoe, new THREE.CapsuleGeometry(0.045, 0.1, 3, 8).rotateX(Math.PI / 2).scale(1, 0.35, 1), color);
    solid(shoe, new THREE.TorusGeometry(0.035, 0.009, 4, 8, Math.PI), WHITE, [0, 0.005, 0.02]);
  }));
  pad(sandals, [2.1, 0.22, 0.5], [0, 0.05, 0.05]);
  const cat = buildCat();
  add(group, cat, 0.75, 2.5, 0);
  bake(group, [leaf, sandals, cat]);
  group.userData = { leaf, windows, sandals, cat };
  return group;
}

/** Kucing oyen rebahan. userData: head, tail. */
export function buildCat() {
  const group = new THREE.Group();
  const fur = ({ row }) => (row % 4 === 0 ? 0xc9691f : 0xf0974a);
  plush(group, [{ p: [-0.2, 0.1, 0], rx: 0.11, ry: 0.1 }, { p: [0, 0.12, 0], rx: 0.14, ry: 0.12 }, { p: [0.18, 0.11, 0], rx: 0.11, ry: 0.1 }], fur, { side: [0, 0, 1], gauge: 0.06, capStart: 0.8, capEnd: 0.8 });
  const head = part(group, 0.22, 0.24, 0.06);
  add(head, ball(0.12, fur, { ry: 0.105, gauge: 0.05 }));
  [-1, 1].forEach((k) => solid(head, new THREE.ConeGeometry(0.04, 0.08, 4), 0xf0974a, [k * 0.065, 0.11, 0]));
  eyes(head, 0.042, 0.015, 0.1, 0.016);
  add(head, ball(0.045, WHITE, { ry: 0.03, gauge: 0.025 }), 0, -0.03, 0.095);
  bead(head, 0.01, 0xd9657f, [0, -0.015, 0.138]);
  const tail = part(group, -0.28, 0.12, 0);
  rod(tail, [[0, 0, 0], [-0.14, 0.04, 0.04], [-0.2, 0.18, 0.06]], [0.035, 0.035, 0.025], fur, { gauge: 0.04 });
  bake(group, [head, tail]);
  pad(group, [0.8, 0.5, 0.5]);
  group.userData = { ...group.userData, head, tail };
  return group;
}

/** Panci ketupat di atas tungku kayu. userData: lid, flame. */
export function buildStove() {
  const group = new THREE.Group();
  [0, 2.1, 4.2].forEach((a) => add(group, ball(0.15, 0x9a928a, { gauge: 0.08 }), Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3));
  [0.4, 1.8, 3].forEach((a) => rod(group, [[Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5], [0, 0.08, 0], [-Math.cos(a) * 0.12, 0.1, -Math.sin(a) * 0.12]], 0.045, DARK_WOOD, { gauge: 0.06 }));
  const flame = part(group, 0, 0.12, 0);
  [[0, 0.2, 0xffb42a], [0.12, 0.14, 0xff7a2a], [-0.12, 0.15, 0xff7a2a], [0.04, 0.12, 0xfff0a8]].forEach(([x, h, color], i) => solid(flame, new THREE.ConeGeometry(0.07, h, 6).translate(0, h / 2, 0), color, [x, 0, i === 3 ? 0.06 : (i - 1) * 0.08], 'glow'));
  disc(group, 0.32, 0.36, 0x8d949c, [0, 0.48, 0], 'metal', 0.36);
  [-1, 1].forEach((k) => solid(group, new THREE.TorusGeometry(0.06, 0.016, 6, 12), 0x5a5f66, [k * 0.39, 0.56, 0]));
  disc(group, 0.33, 0.02, 0xbfe0d8, [0, 0.65, 0], 'gloss');
  const floats = part(group, 0, 0.78, 0);
  [[-0.12, 0.05, 0.4], [0.13, 0.02, 1.7], [0, -0.13, 3]].forEach(([x, z, yaw]) => (add(floats, buildKetupat(0.66), x, 0.1, z, yaw).rotation.x = 0.5));
  const lid = part(group, 0.5, 0.06, 0.36);
  disc(lid, 0.35, 0.04, 0xa9b0b8, [0, 0.02, 0], 'metal', 0.3);
  bead(lid, 0.04, 0x2a2830, [0, 0.07, 0]);
  lid.rotation.z = -0.9;
  lid.position.y = 0.3;
  bake(group, [flame, floats, lid]);
  group.userData = { flame, floats, lid };
  return group;
}

/** Obor bambu. userData.flame */
export function buildTorch(height = 1.35) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, height / 2, 0], [0, height, 0]], [0.05, 0.05, 0.06], ({ row }) => (row % 5 === 0 ? 0x8a7a34 : 0xc9b85a), { side: [1, 0, 0], gauge: 0.065, rows: 5 });
  const flame = part(group, 0, height, 0);
  solid(flame, new THREE.SphereGeometry(0.08, 8, 8).scale(1, 1.5, 1), 0xff9a2a, [0, 0.1, 0], 'glow');
  solid(flame, new THREE.ConeGeometry(0.065, 0.2, 8), 0xff9a2a, [0, 0.26, 0], 'glow');
  solid(flame, new THREE.SphereGeometry(0.045, 8, 6), 0xfff0a8, [0, 0.07, 0.05], 'glow');
  bake(group, [flame], { shadow: false });
  group.userData = { flame };
  return group;
}

/** Ketupat raksasa setengah jadi di bale bambu, tempat belajar menganyam. userData.big */
export function buildWeaving() {
  const group = new THREE.Group();
  box(group, [1.2, 0.1, 0.8], ({ col }) => (col % 2 ? 0xc9b85a : 0xb09f44), { at: [0, 0.3, 0], gauge: 0.09 });
  [-0.5, 0.5].forEach((x) => [-0.3, 0.3].forEach((z) => rod(group, [[x, 0, z], [x, 0.15, z], [x, 0.3, z]], 0.045, 0x9a8a3a, { side: [1, 0, 0], gauge: 0.06 })));
  const big = part(group, 0, 1.62, 0);
  add(big, buildKetupat(1.7), 0, 0.02, 0);
  [-0.42, 0.42].forEach((x, i) => (add(group, buildKetupat(0.55), x, 0.44, 0.22, i).rotation.x = 1.3));
  bake(group, [big]);
  group.userData = { big };
  return group;
}

/** Bulan sabit besar di langit. */
export function buildMoon() {
  const group = new THREE.Group();
  const points = Array.from({ length: 9 }, (_, i) => {
    const a = -1.15 + (i / 8) * 2.3 + Math.PI * 0.12;
    return { p: [Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0], rx: 0.04 + Math.sin((i / 8) * Math.PI) * 0.34 };
  });
  plush(group, points, 0xffe7a0, { side: [0, 0, 1], gauge: 0.14, darken: 0.97, rows: 22, sides: 12, capStart: 0.8, capEnd: 0.8 });
  bake(group, [], { shadow: false });
  return group;
}
