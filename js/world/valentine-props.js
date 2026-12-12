// Benda rajut untuk Taman Kasih Sayang. Tiap fungsi mengembalikan Group yang siap ditaruh,
// dan bagian yang bergerak disimpan di userData.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, copyOf, disc, eyes, garland, pad, part, plush, rod, solid, striped, textBoard } from './festival.js';
import { WOOD, buildHeart, buildTable, plate, plateShape, shade } from './festival-props.js';

export const ROSE = 0xe2445c;
export const PINK = 0xf4a3b8;
const BLUSH = 0xfbdbe2;
const CHOCOLATE = 0x5d3220;
const WHITE = 0xfdf8f0;
const STEM = 0x4f8f45;

/** Balon hati dengan tali. Titik ikatnya di titik asal. */
export function buildHeartBalloon(color = ROSE, size = 0.6, string = 0.9) {
  const group = new THREE.Group();
  const heart = add(group, buildHeart(size, color, { gauge: 0.15 }), 0, string + size * 0.42, 0);
  bead(heart, 0.05 * size, 0xffffff, [-size * 0.2, size * 0.2, size * 0.19]);
  solid(group, new THREE.CylinderGeometry(0.006, 0.006, string, 4), 0xf7e7ea, [0, string / 2, 0]);
  return bake(group, [], { shadow: false });
}

/** Gapura balon: lengkungan bulatan merah muda dan putih dengan papan nama. */
export function buildBalloonArch() {
  const group = new THREE.Group();
  const balls = [ROSE, PINK, WHITE, 0xf7c66a].map((color) => bake(ball(0.24, color, { gauge: 0.1, darken: 0.9, rows: 8, sides: 10 }), [], { shadow: false }));
  for (let i = 0; i < 25; i++) {
    const a = (i / 24) * Math.PI;
    [0, 1].forEach((k) => {
      const item = copyOf(balls[(i + k * 2) % 4]);
      const r = k ? 1 : 0.9;
      add(group, item, Math.cos(a) * 2.2 * (k ? 1.05 : 0.93), 0.2 + Math.sin(a) * 2.75 * (k ? 1.03 : 0.94), (k - 0.5) * 0.26);
      item.scale.setScalar(r * (0.85 + ((i * 7) % 5) * 0.08));
    });
  }
  add(group, textBoard(['Hari Kasih', 'Sayang'], { width: 1.9, height: 0.66, back: '#c93a58', ink: '#fff1d6', size: 0.62 }), 0, 2.46, 0.12);
  [-0.8, 0.8].forEach((x) => solid(group, new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4), 0xf7e7ea, [x, 2.86, 0.08]));
  const heart = part(group, 0, 3.4, 0.3);
  add(heart, buildHeart(0.75, ROSE, { gauge: 0.12 }));
  bake(group, [heart]);
  group.userData = { heart };
  return group;
}

/** Setangkai mawar. */
function buildRose(color, height = 0.4, size = 1) {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0.01, height / 2, 0], [0, height, 0]], 0.022, STEM, { side: [1, 0, 0], gauge: 0.05, sides: 5, rows: 3 });
  [-1, 1].forEach((k) => rod(group, [[0, height * 0.45, 0], [k * 0.07, height * 0.55, 0.02], [k * 0.14, height * 0.52, 0.03]], [0.012, 0.035, 0.008], 0x5fa24f, { gauge: 0.05, sides: 5, rows: 3 }));
  const bloom = part(group, 0, height, 0);
  add(bloom, ball(0.105 * size, ({ rand }) => (rand() > 0.5 ? color : shade(color, 0.86)), { ry: 0.09 * size, gauge: 0.06 * size, stitch: 'curl', scatter: true, depth: 0.05 * size, rows: 6, sides: 8 }), 0, 0.05, 0);
  return group;
}

/** Petak mawar berbingkai kayu. userData.blooms bisa mengembang satu per satu. */
export function buildRoseBed(colors) {
  const group = new THREE.Group();
  box(group, [2.3, 0.2, 0.9], WHITE, { gauge: 0.12, rows: 3 });
  solid(group, new THREE.BoxGeometry(2.14, 0.02, 0.76), 0x6b4630, [0, 0.21, 0]);
  const blooms = [];
  const stock = colors.map((color) => bake(buildRose(color, 0.36), [], { shadow: false }));
  for (let i = 0; i < 12; i++) {
    const rose = part(group, -0.92 + (i % 6) * 0.37, 0.2, i < 6 ? -0.18 : 0.2);
    const item = copyOf(stock[i % stock.length]);
    item.rotation.y = i;
    rose.add(item);
    rose.scale.setScalar(0.9 + ((i * 5) % 4) * 0.09);
    blooms.push(rose);
  }
  bake(group, blooms, { shadow: false, whole: [] });
  group.userData = { blooms };
  return group;
}

/** Air mancur cokelat bertingkat tiga di atas meja. userData: flow, berry. */
export function buildChocolate() {
  const group = new THREE.Group();
  const H = 0.55;
  group.add(buildTable(1.7, 1.05, H, ({ row, col }) => ((row + col) % 2 ? PINK : WHITE)));
  const top = H + 0.02;
  disc(group, 0.36, 0.1, 0xe8e2da, [0, top + 0.05, 0], 'metal', 0.42);
  disc(group, 0.38, 0.02, CHOCOLATE, [0, top + 0.1, 0], 'gloss');
  const flow = part(group, 0, top + 0.1, 0);
  [[0.0, 0.3, 0.16, 0.34], [0.32, 0.22, 0.12, 0.24], [0.56, 0.13, 0.07, 0.16]].forEach(([y, r, low, h]) => {
    disc(flow, r * 1.02, h, CHOCOLATE, [0, y + h / 2, 0], 'gloss', r * 0.82);
    solid(flow, new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1), 0x7a4630, [0, y + h * 0.94, 0], 'gloss');
    for (let i = 0; i < 9; i++) bead(flow, 0.022 + (i % 3) * 0.008, 0x7a4630, [Math.cos(i * 0.7) * r, y + 0.04 + (i % 4) * 0.03, Math.sin(i * 0.7) * r]);
  });
  bead(flow, 0.075, 0x7a4630, [0, 0.76, 0]);
  const strawberry = (parent, at, k = 1) => {
    const berry = add(parent, new THREE.Group(), ...at);
    plush(berry, [{ p: [0, -0.07 * k, 0], rx: 0.02 * k }, { p: [0, 0, 0], rx: 0.06 * k }, { p: [0, 0.05 * k, 0], rx: 0.055 * k }], ({ row, col }) => ((row + col) % 3 ? 0xe02f3f : 0xf7d16a), { side: [1, 0, 0], gauge: 0.03 * k, capStart: 0.8, capEnd: 0.5, rows: 5, sides: 7 });
    solid(berry, new THREE.ConeGeometry(0.05 * k, 0.03 * k, 5), STEM, [0, 0.08 * k, 0]);
    return berry;
  };
  [-0.6, 0.6].forEach((x, i) => {
    plate(group, 0.19, [x, top, 0.22], WHITE, GOLD);
    for (let k = 0; k < 4; k++) {
      if (i) strawberry(group, [x + Math.cos(k * 1.6) * 0.08, top + 0.1, 0.22 + Math.sin(k * 1.6) * 0.08]);
      else box(group, [0.08, 0.07, 0.08], WHITE, { at: [x + Math.cos(k * 1.6) * 0.08, top + 0.03, 0.22 + Math.sin(k * 1.6) * 0.08], gauge: 0.04, rows: 3, sides: 8 });
    }
  });
  const berry = part(group, 0.52, top + 0.18, 0.26);
  strawberry(berry, [0, 0, 0], 1.7);
  solid(berry, new THREE.CylinderGeometry(0.008, 0.008, 0.34, 5), 0xd9b27a, [0, 0.22, 0]);
  const coat = solid(berry, new THREE.SphereGeometry(0.115, 12, 8, 0, Math.PI * 2, Math.PI * 0.45), CHOCOLATE, [0, 0.0, 0], 'gloss');
  coat.userData.keep = true;
  coat.visible = false;
  bake(group, [flow, berry], { whole: [coat] });
  group.userData = { flow, berry, coat };
  return group;
}

/** Kotak surat merah muda. userData: flag, door, letter, seal. */
export function buildMailbox() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 0.4, 0], [0, 0.85, 0]], 0.07, WHITE, { side: [1, 0, 0], gauge: 0.07 });
  add(group, buildRose(ROSE, 0.3), 0.2, 0, 0.08);
  add(group, buildRose(PINK, 0.24), -0.2, 0, 0.1);
  plush(group, [{ p: [0, 1.06, -0.36], rx: 0.25, ry: 0.25 }, { p: [0, 1.06, 0], rx: 0.27, ry: 0.27 }, { p: [0, 1.06, 0.34], rx: 0.25, ry: 0.25 }], ({ row }) => (row % 7 === 0 ? WHITE : ROSE), { side: [1, 0, 0], gauge: 0.08, capStart: 0.2, capEnd: 0.05, square: 1.6, sides: 16 });
  solid(group, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20).rotateX(Math.PI / 2), 0x6b1f30, [0, 1.06, 0.37]);
  const door = part(group, 0, 0.87, 0.4);
  disc(door, 0.23, 0.03, PINK, [0, 0.2, 0]).rotation.x = Math.PI / 2;
  solid(door, plateShape('heart', 0.17, 0.02), WHITE, [0, 0.2, 0.03]);
  const flag = part(group, 0.3, 1.05, 0.05);
  solid(flag, new THREE.BoxGeometry(0.02, 0.3, 0.03), GOLD, [0, 0.14, 0], 'metal');
  solid(flag, plateShape('heart', 0.16, 0.02), GOLD, [0, 0.34, 0.01], 'metal').rotation.y = Math.PI / 2;
  const letter = part(group, 0, 1.05, 0.4);
  solid(letter, new THREE.BoxGeometry(0.46, 0.3, 0.016), WHITE);
  solid(letter, new THREE.ConeGeometry(0.235, 0.17, 3).rotateX(Math.PI).scale(1, 1, 0.04), BLUSH, [0, 0.07, 0.012]);
  solid(letter, plateShape('heart', 0.11, 0.015), ROSE, [0, -0.01, 0.03], 'gloss');
  letter.visible = false;
  add(group, textBoard('Surat', { width: 0.34, height: 0.12, back: '#fdf8f0', ink: '#b12c48', size: 0.75, border: false, depth: 0.02 }), 0, 0.66, 0.075);
  bake(group, [door, flag, letter]);
  group.userData = { door, flag, letter };
  return group;
}

/** Angsa putih. userData: neck, wings. */
export function buildSwan(beak = 0xf28a2c) {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0.1, -0.34], rx: 0.07, ry: 0.06 }, { p: [0, 0.13, -0.1], rx: 0.2, ry: 0.14 }, { p: [0, 0.12, 0.16], rx: 0.17, ry: 0.13 }], WHITE, { gauge: 0.07, capEnd: 0.8, darken: 0.85 });
  rod(group, [[0, 0.18, -0.34], [0, 0.26, -0.44], [0, 0.32, -0.5]], [0.06, 0.05, 0.01], WHITE, { gauge: 0.06, stitch: 'tuft' });
  const neck = part(group, 0, 0.16, 0.24);
  rod(neck, [[0, 0, 0], [0, 0.14, 0.12], [0, 0.32, 0.06], [0, 0.46, 0.06]], [0.075, 0.055, 0.048, 0.05], WHITE, { gauge: 0.05, rows: 10, side: [1, 0, 0], darken: 0.85 });
  add(neck, ball(0.075, WHITE, { ry: 0.065, rz: 0.085, gauge: 0.04, darken: 0.85 }), 0, 0.5, 0.1);
  solid(neck, new THREE.ConeGeometry(0.03, 0.12, 8).rotateX(Math.PI / 2), beak, [0, 0.485, 0.21]);
  eyes(neck, 0.05, 0.52, 0.14, 0.013);
  const wings = [-1, 1].map((k) => {
    const wing = part(group, k * 0.16, 0.2, 0.06);
    plush(wing, [{ p: [0, 0, 0.06], rx: 0.04, ry: 0.07 }, { p: [k * 0.03, 0.03, -0.16], rx: 0.045, ry: 0.11 }, { p: [k * 0.01, 0.08, -0.36], rx: 0.015, ry: 0.03 }], WHITE, { gauge: 0.06, stitch: 'tuft', darken: 0.8, rows: 6, sides: 8 });
    return wing;
  });
  bake(group, [neck, ...wings], { shadow: false });
  group.userData = { neck, wings };
  return group;
}

/** Boneka beruang bersayap dengan panah hati. userData: bear, wings, arrow, arms. */
export function buildTeddy() {
  const group = new THREE.Group();
  const FUR = 0xc98a52;
  // Alas awan
  [[0, 0.16, 0, 0.36], [-0.34, 0.12, 0.05, 0.24], [0.34, 0.13, 0.02, 0.26], [0, 0.1, 0.26, 0.22]].forEach(([x, y, z, r]) => add(group, ball(r, WHITE, { ry: r * 0.62, gauge: 0.11, darken: 0.95 }), x, y, z));
  const bear = part(group, 0, 0.34, 0);
  const tone = ({ n }) => (n.z > 0.72 ? 0xf0cf9a : FUR);
  const fur = { gauge: 0.065, stitch: 'curl', scatter: true, depth: 0.05 };
  add(bear, ball(0.25, tone, { ry: 0.27, ...fur }), 0, 0.26, 0);
  add(bear, ball(0.235, FUR, { ry: 0.21, ...fur }), 0, 0.68, 0.02);
  add(bear, ball(0.1, 0xf0cf9a, { ry: 0.08, gauge: 0.045 }), 0, 0.64, 0.22);
  bead(bear, 0.03, 0x2a1a14, [0, 0.68, 0.315]);
  eyes(bear, 0.09, 0.73, 0.215, 0.026);
  [-1, 1].forEach((k) => {
    add(bear, ball(0.085, ({ n }) => (n.z > 0.5 ? PINK : FUR), { rz: 0.05, gauge: 0.045 }), k * 0.17, 0.87, 0);
    add(bear, ball(0.1, FUR, { ry: 0.09, rz: 0.15, gauge: 0.055 }), k * 0.17, 0.06, 0.18);
    solid(bear, plateShape('heart', 0.1, 0.01), PINK, [k * 0.17, 0.06, 0.34]);
  });
  // Halo bunga dan selempang
  solid(bear, new THREE.TorusGeometry(0.15, 0.016, 6, 22).rotateX(Math.PI / 2), 0xffe08a, [0, 1.0, 0], 'glow');
  const wings = [-1, 1].map((k) => {
    const wing = part(bear, k * 0.12, 0.42, -0.2);
    rod(wing, [[0, 0, 0], [k * 0.24, 0.14, -0.06], [k * 0.46, 0.1, -0.08]], [0.06, 0.13, 0.03], WHITE, { side: [0, 0, 1], gauge: 0.075, stitch: 'tuft' });
    return wing;
  });
  [-1, 1].forEach((k) => rod(bear, [[k * 0.2, 0.42, 0.05], [k * 0.26, 0.36, 0.2], [k * 0.16, 0.4, 0.32]], [0.075, 0.07, 0.07], FUR, { gauge: 0.055 }));
  // Busur dan panah
  const bow = part(bear, 0, 0.4, 0.4);
  rod(bow, [[-0.36, 0, -0.1], [-0.2, 0, 0.05], [0, 0, 0.1], [0.2, 0, 0.05], [0.36, 0, -0.1]], 0.02, GOLD, { gauge: 0.035, side: [0, 1, 0], rows: 8 });
  solid(bow, new THREE.CylinderGeometry(0.004, 0.004, 0.72, 4).rotateZ(Math.PI / 2), WHITE, [0, 0, -0.1]);
  const arrow = part(bear, 0, 0.42, 0.4);
  solid(arrow, new THREE.CylinderGeometry(0.01, 0.01, 0.44, 6).rotateX(Math.PI / 2), 0xd9b27a, [0, 0, 0.02]);
  solid(arrow, plateShape('heart', 0.17, 0.04), ROSE, [0, 0, 0.28], 'gloss');
  bake(group, [bear, arrow, ...wings]);
  group.userData = { bear, arrow, wings };
  return group;
}

/** Bingkai foto berbentuk hati dari bunga. userData.frame */
export function buildHeartFrame() {
  const group = new THREE.Group();
  const frame = part(group, 0, 1.72, 0);
  const points = Array.from({ length: 30 }, (_, i) => {
    const t = (i / 30) * Math.PI * 2;
    return [Math.sin(t) ** 3 * 1.12, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15, 0];
  });
  const puffs = [ROSE, PINK, WHITE].map((color) => bake(ball(0.15, ({ rand }) => (rand() > 0.5 ? color : shade(color, 0.9)), { gauge: 0.08, stitch: 'curl', scatter: true, depth: 0.06, rows: 6, sides: 8 }), [], { shadow: false }));
  const leaf = bake(ball(0.1, 0x5fa24f, { gauge: 0.07, stitch: 'tuft', rows: 5, sides: 7 }), [], { shadow: false });
  points.forEach((p, i) => {
    add(frame, copyOf(puffs[i % 3]), ...p, i);
    if (i % 2) add(frame, copyOf(leaf), p[0] * 1.1, p[1] * 1.1, -0.06);
  });
  [-1, 1].forEach((k) => rod(group, [[k * 0.5, 0, 0], [k * 0.46, 0.4, 0], [k * 0.42, 0.8, 0]], 0.05, WHITE, { side: [1, 0, 0], gauge: 0.07 }));
  add(group, textBoard('Foto di sini', { width: 0.95, height: 0.2, back: '#fdf8f0', ink: '#b12c48', size: 0.7 }), 0, 0.3, 0.08);
  const sensor = pad(group, [2.1, 2.1, 0.1], [0, 1.65, 0]);
  sensor.userData.keep = true;
  bake(group, [frame]);
  group.userData = { frame };
  return group;
}

/** Kue tiga tingkat di atas meja. userData: cake, topper. */
export function buildCake() {
  const group = new THREE.Group();
  const H = 0.5;
  disc(group, 0.28, 0.05, GOLD, [0, 0.03, 0], 'metal');
  rod(group, [[0, 0.04, 0], [0, 0.25, 0], [0, H, 0]], [0.1, 0.07, 0.12], WHITE, { side: [1, 0, 0], gauge: 0.08 });
  disc(group, 0.66, 0.05, WHITE, [0, H, 0], 'gloss');
  disc(group, 0.69, 0.02, GOLD, [0, H - 0.02, 0], 'metal');
  const cake = part(group, 0, H + 0.02, 0);
  [[0, 0.52, 0.34, PINK], [0.34, 0.38, 0.3, WHITE], [0.64, 0.25, 0.26, PINK]].forEach(([y, r, h, color], layer) => {
    plush(cake, [{ p: [0, y, 0], rx: r }, { p: [0, y + h / 2, 0], rx: r }, { p: [0, y + h, 0], rx: r * 0.98 }], ({ row, col, rows }) => (row > rows - 3 && col % 3 ? (layer % 2 ? ROSE : CHOCOLATE) : color), { side: [1, 0, 0], gauge: 0.085, capStart: 0.02, capEnd: 0.05, rows: 8, sides: 18 });
    disc(cake, r * 0.95, 0.03, layer % 2 ? ROSE : CHOCOLATE, [0, y + h + 0.01, 0], 'gloss');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + layer;
      solid(cake, plateShape('heart', 0.1, 0.03), i % 2 ? GOLD : ROSE, [Math.cos(a) * (r + 0.05), y + h * 0.42, Math.sin(a) * (r + 0.05)], 'gloss').rotation.y = Math.PI / 2 - a;
      bead(cake, 0.035, layer % 2 ? PINK : WHITE, [Math.cos(a + 0.4) * r, y + 0.02, Math.sin(a + 0.4) * r]);
    }
  });
  const topper = part(cake, 0, 1.1, 0);
  add(topper, buildHeart(0.34, ROSE, { gauge: 0.14 }));
  bake(group, [cake, topper]);
  group.userData = { cake, topper };
  return group;
}

/** Bianglala kecil. userData: wheel, cabins. */
export function buildFerris() {
  const group = new THREE.Group();
  const HUB = 2.35;
  [-0.36, 0.36].forEach((z) => [-1, 1].forEach((k) => rod(group, [[k * 1.0, 0, z], [k * 0.5, HUB / 2, z], [0, HUB, z]], 0.075, WHITE, { side: [0, 0, 1], gauge: 0.1 })));
  box(group, [2.6, 0.18, 1.3], PINK, { gauge: 0.16, rows: 3 });
  const wheel = part(group, 0, HUB, 0);
  const R = 1.62;
  [-0.24, 0.24].forEach((z) => {
    solid(wheel, new THREE.TorusGeometry(R, 0.05, 6, 48), ROSE, [0, 0, z], 'gloss');
    solid(wheel, new THREE.TorusGeometry(R * 0.55, 0.03, 6, 36), GOLD, [0, 0, z], 'gloss');
    for (let i = 0; i < 4; i++) solid(wheel, new THREE.BoxGeometry(R * 2, 0.045, 0.03), WHITE, [0, 0, z]).rotation.z = (i * Math.PI) / 4;
  });
  add(wheel, buildHeart(0.6, ROSE, { gauge: 0.12 }), 0, 0.03, 0.34);
  for (let i = 0; i < 24; i++) bead(wheel, 0.035, i % 2 ? 0xfff0b0 : 0xffc0d4, [Math.cos(i * 0.2618) * R, Math.sin(i * 0.2618) * R, 0.3], 'glow');
  const stock = [PINK, 0x8fd0c8, 0xf7c66a, 0xc8a2e0].map((color) => {
    const cabin = new THREE.Group();
    plush(cabin, [{ p: [0, -0.5, 0], rx: 0.16 }, { p: [0, -0.38, 0], rx: 0.23 }, { p: [0, -0.26, 0], rx: 0.24 }], ({ row }) => (row % 4 === 3 ? WHITE : color), { side: [1, 0, 0], gauge: 0.085, capEnd: 0.1, rows: 5, sides: 10 });
    solid(cabin, new THREE.ConeGeometry(0.28, 0.16, 10), color, [0, 0.02, 0]);
    [-0.18, 0.18].forEach((x) => solid(cabin, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 4), GOLD, [x, -0.14, 0]));
    return bake(cabin, [], { shadow: false });
  });
  const cabins = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return add(wheel, copyOf(stock[i % 4]), Math.cos(a) * R, Math.sin(a) * R, 0);
  });
  bake(group, [wheel], { whole: cabins });
  group.userData = { wheel, cabins };
  return group;
}

/** Gramofon tua. userData: record, horn. */
export function buildGramophone() {
  const group = new THREE.Group();
  [0, 1, 2].forEach((i) => rod(group, [[Math.cos(i * 2.1) * 0.3, 0, Math.sin(i * 2.1) * 0.3], [Math.cos(i * 2.1) * 0.12, 0.25, Math.sin(i * 2.1) * 0.12], [0, 0.48, 0]], 0.04, WOOD, { gauge: 0.06 }));
  box(group, [0.62, 0.22, 0.56], 0x9a5a34, { at: [0, 0.46, 0], gauge: 0.09 });
  const record = part(group, 0, 0.71, 0.02);
  disc(record, 0.23, 0.02, 0x1d1a20, [0, 0, 0], 'gloss');
  disc(record, 0.08, 0.024, ROSE, [0, 0.002, 0]);
  bead(record, 0.014, GOLD, [0.05, 0.02, 0], 'metal');
  const horn = part(group, -0.22, 0.72, -0.2);
  plush(horn, [{ p: [0, 0, 0], rx: 0.04 }, { p: [0, 0.22, 0.02], rx: 0.06 }, { p: [0.1, 0.42, 0.14], rx: 0.13 }, { p: [0.24, 0.52, 0.34], rx: 0.31 }], ({ a, n, row }) => (Math.abs(Math.sin(a * 4)) < 0.2 || row < 3 ? GOLD : 0xf0c66a), { gauge: 0.07, capStart: 0.3, capEnd: 0, rows: 14, sides: 14 });
  solid(horn, new THREE.CircleGeometry(0.29, 18), 0x7a3a2a, [0.23, 0.505, 0.325]).lookAt(1.24, 1.0, 2.3);
  bake(group, [record, horn]);
  group.userData = { record, horn };
  return group;
}

/** Mesin permen. userData: knob, candy. */
export function buildCandyMachine() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.3 }, { p: [0, 0.25, 0], rx: 0.22 }, { p: [0, 0.62, 0], rx: 0.28 }], ({ row }) => (row % 6 === 0 ? WHITE : ROSE), { side: [1, 0, 0], gauge: 0.08, capStart: 0.05, capEnd: 0.05 });
  const tones = [ROSE, 0xf7c66a, 0x8fd0c8, 0xc8a2e0, WHITE, PINK];
  for (let i = 0; i < 46; i++) {
    const y = -0.2 + (i / 46) * 0.36;
    const r = Math.sqrt(0.078 - y * y) * (i % 3 ? 1 : 0.5);
    bead(group, 0.052, tones[i % 6], [Math.cos(i * 2.4) * r, 0.92 + y, Math.sin(i * 2.4) * r], 'gloss');
  }
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }));
  add(group, glass, 0, 0.94, 0);
  disc(group, 0.17, 0.08, ROSE, [0, 1.29, 0], 'gloss', 0.1);
  bead(group, 0.05, GOLD, [0, 1.36, 0], 'metal');
  const knob = part(group, 0, 0.42, 0.25);
  disc(knob, 0.07, 0.05, 0xd8d4cc, [0, 0, 0], 'metal').rotation.x = Math.PI / 2;
  solid(knob, new THREE.BoxGeometry(0.12, 0.03, 0.03), GOLD, [0, 0, 0.035], 'metal');
  solid(group, new THREE.BoxGeometry(0.16, 0.1, 0.05), 0x6b1f30, [0, 0.18, 0.25]);
  const candy = part(group, 0, 0.18, 0.3);
  solid(candy, plateShape('heart', 0.2, 0.05), PINK, [0, 0, 0], 'gloss');
  candy.visible = false;
  bake(group, [knob, candy]);
  group.userData = { knob, candy };
  return group;
}

/** Cermin ajaib berbingkai emas. */
export function buildMirror() {
  const group = new THREE.Group();
  const ring = Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * Math.PI * 2) * 0.5, 1.12 + Math.cos((i / 24) * Math.PI * 2) * 0.72, 0]);
  rod(group, ring, 0.075, ({ row }) => (row % 4 ? GOLD : 0xffe08a), { gauge: 0.07, rows: 30, capStart: 0, capEnd: 0 });
  const glass = solid(group, new THREE.CircleGeometry(1, 28).scale(0.47, 0.69, 1), 0xcfeaf0, [0, 1.12, 0.01], 'gloss');
  glass.userData.keep = true;
  [0, 0.16].forEach((dx) => solid(group, new THREE.PlaneGeometry(0.06, 0.9), 0xffffff, [-0.12 + dx, 1.14, 0.02]).rotation.z = -0.4);
  add(group, buildHeart(0.26, ROSE, { gauge: 0.13 }), 0, 1.94, 0.04);
  [-1, 1].forEach((k) => rod(group, [[k * 0.4, 0, 0.22 * k], [k * 0.2, 0.2, 0.08 * k], [0, 0.42, 0]], 0.05, GOLD, { gauge: 0.06 }));
  bake(group, [glass]);
  pad(group, [1.1, 1.9, 0.2], [0, 1.05, 0]);
  group.userData = { glass };
  return group;
}

/** Jemuran foto: polaroid dan hati kecil di antara dua tiang. */
export function buildPhotoLine(width, height = 2.6) {
  const group = new THREE.Group();
  const poles = part(group);
  [-1, 1].forEach((k) => {
    rod(poles, [[(k * width) / 2, 0, 0], [(k * width) / 2, height / 2, 0], [(k * width) / 2, height, 0]], 0.055, striped(WHITE, WHITE, PINK), { side: [1, 0, 0], gauge: 0.07, rows: 6 });
    add(poles, buildHeart(0.28, ROSE, { gauge: 0.14 }), (k * width) / 2, height + 0.16, 0);
  });
  const line = part(group, 0, height - 0.03, 0);
  const fur = [0xf6f2e8, 0x8a4a24, 0xd9a25a, 0xe0a04a, 0x2a1d18, 0x4a3226];
  const sky = [0x9fd0e0, 0xf7c66a, 0xb9d98a, 0xf4a3b8, 0xc8a2e0, 0x8fd0c8];
  garland(line, [-width / 2, 0, 0], [width / 2, 0, 0], {
    sag: 0.4, count: 11, color: 0xfdf8f0,
    make(i) {
      const item = new THREE.Group();
      if (i % 2) {
        solid(item, plateShape('heart', 0.24, 0.04), i % 4 === 1 ? ROSE : 0xf7c66a, [0, -0.15, 0], 'gloss');
        return item;
      }
      const k = i / 2;
      solid(item, new THREE.BoxGeometry(0.36, 0.44, 0.02), 0xffffff, [0, -0.24, 0]);
      solid(item, new THREE.BoxGeometry(0.3, 0.3, 0.02), sky[k], [0, -0.2, 0.006]);
      // Potret kecil: wajah, telinga, dan mata
      bead(item, 0.085, fur[k], [0, -0.22, 0.02], 'matte').scale.z = 0.35;
      [-1, 1].forEach((s) => {
        bead(item, 0.035, shade(fur[k], 0.75), [s * 0.085, k < 4 ? -0.17 : -0.23, 0.02], 'matte').scale.z = 0.4;
        bead(item, 0.011, k === 4 || k === 5 ? 0xffffff : 0x14121a, [s * 0.03, -0.21, 0.052]);
      });
      solid(item, new THREE.BoxGeometry(0.03, 0.07, 0.035), 0xd9b27a, [0, -0.02, 0.005]);
      item.rotation.z = ((i % 3) - 1) * 0.07;
      return item;
    },
  });
  bake(group, [line]);
  group.userData = { line };
  return group;
}

/** Tikar piknik dengan keranjang. userData: lid, pie. */
export function buildPicnic() {
  const group = new THREE.Group();
  box(group, [1.8, 0.035, 1.4], ({ p }) => ((Math.floor(p.x / 0.2 + 50) + Math.floor(p.z / 0.2 + 50)) % 2 ? ROSE : WHITE), { gauge: 0.09, rows: 2, sides: 16 });
  const basket = part(group, 0.42, 0.04, -0.25);
  box(basket, [0.62, 0.3, 0.42], ({ row, col }) => ((row + col) % 2 ? 0xc99a56 : 0xa9783a), { gauge: 0.065 });
  rod(basket, [[0, 0.28, -0.2], [0, 0.56, 0], [0, 0.28, 0.2]], 0.026, 0xa9783a, { gauge: 0.05, side: [1, 0, 0], rows: 8 });
  const lid = part(basket, -0.31, 0.3, 0);
  box(lid, [0.3, 0.05, 0.42], 0xc99a56, { at: [0.15, 0, 0], gauge: 0.065, rows: 2 });
  const pie = part(group, -0.42, 0.06, 0.12);
  plate(pie, 0.26, [0, 0, 0], WHITE, PINK);
  disc(pie, 0.2, 0.09, 0xe0a24a, [0, 0.07, 0], 'matte', 0.22);
  disc(pie, 0.19, 0.02, ROSE, [0, 0.115, 0], 'gloss');
  solid(pie, plateShape('heart', 0.2, 0.025), 0xf0c27a, [0, 0.14, 0]).rotation.x = -Math.PI / 2;
  [[0.15, 0.42], [-0.1, -0.42]].forEach(([x, z]) => {
    disc(group, 0.05, 0.11, WHITE, [x, 0.1, z], 'gloss', 0.065);
    solid(group, new THREE.TorusGeometry(0.035, 0.01, 5, 10), WHITE, [x + 0.07, 0.1, z], 'gloss');
  });
  bake(group, [basket, lid, pie]);
  group.userData = { lid, pie };
  return group;
}

/** Sepasang burung di rumah hati. userData.birds */
export function buildLovebirds() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0, 0.8, 0], [0, 1.6, 0]], 0.05, WHITE, { side: [1, 0, 0], gauge: 0.07 });
  add(group, buildHeart(0.75, PINK, { gauge: 0.12 }), 0, 1.98, -0.06);
  disc(group, 0.1, 0.03, 0x6b1f30, [0, 2.0, 0.15]).rotation.x = Math.PI / 2;
  rod(group, [[-0.5, 1.56, 0.16], [0, 1.56, 0.18], [0.5, 1.56, 0.16]], 0.03, WOOD, { side: [0, 1, 0], gauge: 0.05 });
  const birds = [[-0.2, 0x6fbf73, 0.5], [0.2, 0xf7c66a, -0.5]].map(([x, color, yaw]) => {
    const bird = part(group, x, 1.68, 0.18);
    bird.rotation.y = yaw;
    add(bird, ball(0.11, color, { ry: 0.12, gauge: 0.05 }));
    add(bird, ball(0.085, ({ n }) => (n.z > 0.2 ? ROSE : color), { gauge: 0.04 }), 0, 0.15, 0.02);
    solid(bird, new THREE.ConeGeometry(0.02, 0.05, 6).rotateX(Math.PI / 2), 0xf2a12c, [0, 0.145, 0.12]);
    eyes(bird, 0.045, 0.17, 0.085, 0.013);
    rod(bird, [[0, -0.04, -0.08], [0, -0.12, -0.16], [0, -0.22, -0.2]], [0.04, 0.035, 0.015], shade(color, 0.7), { gauge: 0.04 });
    return bird;
  });
  bake(group, birds);
  group.userData = { birds };
  return group;
}

/** Balon udara berbentuk hati. */
export function buildAirBalloon() {
  const group = new THREE.Group();
  add(group, buildHeart(2.3, ROSE, { gauge: 0.085 }), 0, 0.9, 0);
  box(group, [0.5, 0.36, 0.5], ({ row, col }) => ((row + col) % 2 ? 0xc99a56 : 0xa9783a), { at: [0, -0.95, 0], gauge: 0.1 });
  [-1, 1].forEach((x) => [-1, 1].forEach((z) => solid(group, new THREE.CylinderGeometry(0.01, 0.01, 0.62, 4), CREAM, [x * 0.2, -0.32, z * 0.2])));
  // Dua penumpang kecil
  [[-0.11, WHITE], [0.12, 0x8a4a24]].forEach(([x, color]) => {
    add(group, ball(0.11, color, { gauge: 0.05 }), x, -0.5, 0.1);
    eyes(group, 0.035, -0.49, 0.2, 0.013);
  });
  bake(group, [], { shadow: false });
  return group;
}

/** Bangku taman putih. */
export function buildBench() {
  const group = new THREE.Group();
  [0.3, 0.42].forEach((y, i) => box(group, [1.3, 0.06, 0.16], WHITE, { at: [0, 0.34, -0.1 + i * 0.2], gauge: 0.08, rows: 2 }));
  [0.56, 0.74].forEach((y) => box(group, [1.3, 0.12, 0.05], WHITE, { at: [0, y, -0.22], gauge: 0.08, rows: 2 }));
  [-0.55, 0.55].forEach((x) => {
    rod(group, [[x, 0, 0.14], [x, 0.2, 0.12], [x, 0.36, 0.1]], 0.035, GOLD, { side: [1, 0, 0], gauge: 0.05 });
    rod(group, [[x, 0, -0.2], [x, 0.4, -0.2], [x, 0.84, -0.26]], 0.035, GOLD, { side: [1, 0, 0], gauge: 0.05 });
  });
  return bake(group);
}
