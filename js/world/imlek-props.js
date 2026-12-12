// Benda dan makhluk rajut untuk Kampung Imlek. Tiap fungsi mengembalikan Group yang siap ditaruh,
// dan bagian yang bergerak disimpan di userData.

import * as THREE from 'three';
import { GOLD, CREAM, add, bake, ball, bead, box, clamp01, copyOf, disc, eyes, garland, pad, part, plush, rod, solid, striped, textBoard } from './festival.js';
import { Loft, knit, coreMesh } from '../yarn/loft.js';
import { yarnMaterial, coreMaterial } from '../yarn/material.js';

export const RED = 0xc8232c;
export const DEEP = 0x8f1a24;
const JADE = 0x2f8a6a;
const BLACK = 0x1d1a20;
const WOOD = 0x6b3a22;

/** Lampion rajut. Titik gantungnya di titik asal. */
export function buildLantern(size = 1, color = 0xe0303a, rib = GOLD) {
  const group = new THREE.Group();
  add(group, ball(0.19 * size, ({ a }) => (Math.abs(Math.sin(a * 4)) < 0.2 ? rib : color), { ry: 0.155 * size, rz: 0.19 * size, gauge: 0.052 * size, darken: 0.95 }), 0, -0.24 * size, 0);
  disc(group, 0.08 * size, 0.035 * size, GOLD, [0, -0.085 * size, 0], 'metal');
  disc(group, 0.08 * size, 0.035 * size, GOLD, [0, -0.395 * size, 0], 'metal');
  rod(group, [[0, -0.4 * size, 0], [0, -0.48 * size, 0], [0, -0.58 * size, 0]], [0.016 * size, 0.026 * size, 0.034 * size], GOLD, { gauge: 0.026 * size, side: [1, 0, 0] });
  solid(group, new THREE.CylinderGeometry(0.005, 0.005, 0.08 * size, 4), BLACK, [0, -0.03 * size, 0]);
  return bake(group, [], { shadow: false });
}

/** Deretan lampion di antara dua tiang. */
export function buildLanternLine(length, count, colors, height = 2.5) {
  const group = new THREE.Group();
  const poles = part(group);
  [-1, 1].forEach((sign) => {
    rod(poles, [[sign * length / 2, 0, 0], [sign * length / 2, height / 2, 0], [sign * length / 2, height, 0]], 0.055, striped(RED, RED, GOLD), { side: [1, 0, 0], gauge: 0.06, rows: 6 });
    bead(poles, 0.085, GOLD, [sign * length / 2, height + 0.06, 0], 'metal');
  });
  const line = part(group, 0, height, 0);
  const lanterns = colors.map((color) => buildLantern(0.95, color, color === GOLD ? RED : GOLD));
  garland(line, [-length / 2, 0, 0], [length / 2, 0, 0], { sag: 0.32, count, make: (i) => copyOf(lanterns[i % lanterns.length]) });
  bake(group, [line]);
  group.userData = { line };
  return group;
}

/** Atap bertumpuk dengan ujung melengkung ke atas. */
function roof(parent, width, depth, y, color = JADE, height = 0.42) {
  const tile = ({ row, col }) => (col % 3 === 0 ? new THREE.Color(color).multiplyScalar(0.72).getHex() : row < 2 ? GOLD : color);
  plush(parent, [
    { p: [0, y, 0], rx: width / 2, ry: depth / 2 }, { p: [0, y + height * 0.4, 0], rx: width * 0.4, ry: depth * 0.3 }, { p: [0, y + height, 0], rx: width * 0.33, ry: depth * 0.07 },
  ], tile, { square: 5, capStart: 0.08, capEnd: 0.1, gauge: 0.13, rows: 10, sides: 16 });
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    rod(parent, [[sx * width * 0.44, y, sz * depth * 0.4], [sx * width * 0.53, y + 0.05, sz * depth * 0.5], [sx * width * 0.6, y + 0.24, sz * depth * 0.58]], [0.06, 0.05, 0.02], GOLD, { gauge: 0.06 });
  }));
  rod(parent, [[-width * 0.34, y + height, 0], [0, y + height + 0.02, 0], [width * 0.34, y + height, 0]], 0.06, GOLD, { gauge: 0.07, side: [0, 1, 0] });
}

/** Gapura paifang: empat tiang merah, tiga atap giok, dan papan nama. */
export function buildGate() {
  const group = new THREE.Group();
  const pillar = ({ row }) => (row % 14 < 2 ? GOLD : RED);
  [[-2.3, 2.1], [-1.15, 2.75], [1.15, 2.75], [2.3, 2.1]].forEach(([x, h]) => {
    rod(group, [[x, 0.2, 0], [x, h / 2, 0], [x, h, 0]], 0.13, pillar, { side: [1, 0, 0], gauge: 0.125, sides: 12 });
    box(group, [0.46, 0.26, 0.46], 0xb9b2a6, { at: [x, 0, 0], gauge: 0.1 });
  });
  const beam = ({ row, col }) => (row % 5 === 2 && col % 3 === 0 ? GOLD : 0x1f6f8a);
  const bar = (x, y, w) => rod(group, [[x - w / 2, y, 0], [x, y, 0], [x + w / 2, y, 0]], 0.11, beam, { side: [0, 1, 0], gauge: 0.125 });
  bar(0, 2.02, 2.5);
  bar(0, 2.68, 2.5);
  bar(-1.75, 1.95, 1.3);
  bar(1.75, 1.95, 1.3);
  roof(group, 3.0, 0.95, 2.84, JADE, 0.5);
  [-1.95, 1.95].forEach((x) => {
    const side = part(group, x);
    roof(side, 1.5, 0.8, 2.1, JADE, 0.36);
  });
  add(group, textBoard(['Selamat Tahun Baru', 'Imlek'], { width: 2.0, height: 0.5, back: '#a3222a' }), 0, 2.35, 0.12);
  const lamps = [-0.72, 0.72].map((x) => {
    const lamp = part(group, x, 1.92, 0.16);
    lamp.add(buildLantern(1.25, 0xf0403c));
    return lamp;
  });
  bake(group, lamps);
  group.userData = { lamps };
  return group;
}

/** Pagoda tiga tingkat di kejauhan. Jendelanya bisa menyala satu per satu. */
export function buildPagoda() {
  const group = new THREE.Group();
  box(group, [2.1, 0.22, 2.1], 0xb9b2a6, { gauge: 0.18 });
  const windows = [];
  [[0.2, 1.55, 0.8], [1.36, 1.2, 0.66], [2.36, 0.88, 0.54]].forEach(([y, w, h]) => {
    box(group, [w, h, w], ({ col }) => (col % 7 === 0 ? GOLD : RED), { at: [0, y, 0], gauge: 0.15 });
    roof(group, w * 1.55, w * 1.5, y + h, 0x2d7f8c, 0.34);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.42, h * 0.56), new THREE.MeshBasicMaterial({ color: 0x5a2430, toneMapped: false }));
    add(group, glass, 0, y + h * 0.5, w / 2 + 0.06);
    [-1, 0, 1].forEach((k) => solid(group, new THREE.BoxGeometry(0.025, h * 0.6, 0.03), GOLD, [k * w * 0.21, y + h * 0.5, w / 2 + 0.07]));
    glass.userData.keep = true;
    windows.push(glass);
  });
  rod(group, [[0, 3.2, 0], [0, 3.45, 0], [0, 3.75, 0]], [0.1, 0.06, 0.02], GOLD, { side: [1, 0, 0] });
  bake(group);
  group.userData = { windows };
  return group;
}

/** Barongsai: kepala besar berbulu dengan mulut dan kelopak mata yang bisa bergerak. */
export function buildLion(main = 0xe2342d, second = GOLD) {
  const group = new THREE.Group();
  const body = part(group, 0, 0.62, 0);
  const coat = ({ row }) => (row % 6 === 0 ? CREAM : row % 6 < 3 ? main : second);
  plush(body, [{ p: [0, 0.02, 0.25], rx: 0.27, ry: 0.25 }, { p: [0, 0.06, -0.3], rx: 0.3, ry: 0.27 }, { p: [0, 0, -0.85], rx: 0.22, ry: 0.22 }], coat, { gauge: 0.075, stitch: 'tuft', depth: 0.07, flip: true, side: [1, 0, 0], capEnd: 0.8, rows: 14 });
  const tail = part(body, 0, 0.1, -0.98);
  rod(tail, [[0, 0, 0], [0, 0.2, -0.12], [0, 0.38, -0.04]], [0.07, 0.09, 0.1], striped(CREAM, second), { side: [1, 0, 0], gauge: 0.06, stitch: 'curl', scatter: true, depth: 0.06 });
  const legs = [[-0.17, 0.18], [0.17, 0.18], [-0.16, -0.62], [0.16, -0.62]].map(([x, z]) => {
    const leg = part(group, x, 0.56, z);
    rod(leg, [[0, 0, 0], [0, -0.24, 0], [0, -0.44, 0]], [0.12, 0.1, 0.085], ({ row }) => (row % 4 < 2 ? main : CREAM), { side: [1, 0, 0], gauge: 0.062 });
    add(leg, ball(0.1, BLACK, { ry: 0.06, rz: 0.13, gauge: 0.05 }), 0, -0.5, 0.04);
    return leg;
  });
  const head = part(group, 0, 0.92, 0.5);
  add(head, ball(0.36, ({ n, row }) => (n.z > 0.5 ? (row % 4 === 0 ? second : main) : main), { ry: 0.33, gauge: 0.075 }), 0, 0.06, 0);
  // Bulu keriting di tepi wajah
  plush(head, [{ p: [0, 0.04, -0.1], rx: 0.4, ry: 0.37 }, { p: [0, 0.04, 0], rx: 0.43, ry: 0.4 }, { p: [0, 0.04, 0.09], rx: 0.39, ry: 0.36 }], ({ rand }) => (rand() > 0.5 ? CREAM : 0xfdf6e6), { stitch: 'curl', scatter: true, gauge: 0.085, depth: 0.085, capStart: 0, capEnd: 0 });
  add(head, ball(0.1, second, { ry: 0.07, gauge: 0.04 }), 0, 0.05, 0.36);
  const lids = [-1, 1].map((sign) => {
    add(head, ball(0.12, CREAM, { gauge: 0.045 }), sign * 0.16, 0.2, 0.28);
    bead(head, 0.056, 0x14121a, [sign * 0.155, 0.2, 0.375]);
    bead(head, 0.016, 0xffffff, [sign * 0.155 + 0.018, 0.222, 0.424], 'glow');
    rod(head, [[sign * 0.06, 0.34, 0.3], [sign * 0.17, 0.39, 0.28], [sign * 0.28, 0.33, 0.22]], [0.03, 0.045, 0.03], JADE, { gauge: 0.04, stitch: 'curl', scatter: true });
    const ear = part(head, sign * 0.36, 0.24, -0.02);
    rod(ear, [[0, 0, 0], [sign * 0.1, 0.06, 0], [sign * 0.2, 0.05, 0]], [0.05, 0.075, 0.02], ({ n }) => (n.z > 0.4 ? second : main), { side: [0, 1, 0], gauge: 0.045 });
    const lid = part(head, sign * 0.16, 0.2, 0.28);
    add(lid, ball(0.128, second, { ry: 0.07, gauge: 0.045 }), 0, 0.1, 0.0);
    lid.userData.ear = ear;
    return lid;
  });
  rod(head, [[0, 0.38, 0.1], [0, 0.5, 0.12], [0, 0.6, 0.2]], [0.07, 0.045, 0.012], GOLD, { side: [1, 0, 0], gauge: 0.045 });
  add(head, ball(0.055, 0x3f9bd0, { gauge: 0.03 }), 0, 0.33, 0.3);
  const jaw = part(head, 0, -0.1, 0.12);
  plush(jaw, [{ p: [0, -0.03, 0], rx: 0.2, ry: 0.05 }, { p: [0, -0.05, 0.14], rx: 0.2, ry: 0.06 }, { p: [0, -0.03, 0.27], rx: 0.15, ry: 0.045 }], ({ n }) => (n.y > 0.4 ? 0xf48a8a : main), { gauge: 0.055 });
  rod(jaw, [[0, -0.06, 0.26], [0, -0.16, 0.25], [0, -0.27, 0.2]], [0.07, 0.06, 0.02], CREAM, { side: [1, 0, 0], gauge: 0.045, stitch: 'tuft', flip: true });
  [-2, -1, 1, 2].forEach((k) => solid(head, new THREE.BoxGeometry(0.05, 0.05, 0.02), 0xffffff, [k * 0.055, -0.1, 0.36 - Math.abs(k) * 0.012]));
  const ears = lids.map((lid) => lid.userData.ear);
  bake(group, [body, tail, head, jaw, ...legs, ...lids, ...ears]);
  group.userData = { body, tail, head, jaw, legs, lids, ears };
  return group;
}

/**
 * Liong: naga panjang yang badannya mengikuti sebuah kurva.
 * follow(kurva, maju, waktu) menata ulang semua ruas dengan satu gambar saja.
 */
export function buildDragon(segments = 22) {
  const group = new THREE.Group();
  const loft = new Loft([{ p: [0, 0, -0.17], rx: 0.2 }, { p: [0, 0, 0], rx: 0.215 }, { p: [0, 0, 0.17], rx: 0.2 }], { capStart: 0.15, capEnd: 0.15 });
  const paint = ({ n, row, col }) => (n.y < -0.55 ? 0xffe08a : row % 3 === 0 ? GOLD : (row + col) % 2 ? 0x1f9a5f : 0x2fb575);
  const skin = coreMesh(loft, { paint, darken: 0.7, rows: 6, sides: 12 });
  const core = new THREE.InstancedMesh(skin.geometry, coreMaterial, segments);
  core.castShadow = true;
  const yarn = knit(loft, { stitch: 'v', w: 0.07, h: 0.06, depth: 0.04, paint, quality: 'low' });
  const perSegment = yarn.count;
  const stitches = new THREE.InstancedMesh(yarn.geometry, yarnMaterial, perSegment * segments);
  stitches.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(perSegment * segments * 3), 3);
  for (let i = 0; i < segments; i++) stitches.instanceColor.array.set(yarn.instanceColor.array, i * perSegment * 3);
  stitches.raycast = () => {};
  core.frustumCulled = stitches.frustumCulled = false;
  group.add(core, stitches);
  // Sirip merah di punggung, satu per ruas
  const fins = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.2, 5).translate(0, 0.28, 0), new THREE.MeshStandardMaterial({ color: 0xe0392f, roughness: 0.8 }), segments);
  fins.frustumCulled = false;
  group.add(fins);

  const head = part(group);
  plush(head, [{ p: [0, 0, -0.16], rx: 0.22, ry: 0.22 }, { p: [0, 0.05, 0.1], rx: 0.25, ry: 0.23 }, { p: [0, 0, 0.36], rx: 0.17, ry: 0.12 }, { p: [0, 0, 0.56], rx: 0.15, ry: 0.1 }], ({ n, row }) => (n.y < -0.5 ? 0xffe08a : row % 4 === 0 ? GOLD : 0x2fb575), { gauge: 0.06, capEnd: 0.7 });
  [-1, 1].forEach((sign) => {
    add(head, ball(0.085, CREAM, { gauge: 0.035 }), sign * 0.14, 0.23, 0.2);
    bead(head, 0.045, 0x14121a, [sign * 0.145, 0.24, 0.265]);
    bead(head, 0.045, 0xe0392f, [sign * 0.07, 0.08, 0.64]);
    rod(head, [[sign * 0.1, 0.24, -0.02], [sign * 0.17, 0.44, -0.14], [sign * 0.24, 0.52, -0.34]], [0.035, 0.028, 0.01], GOLD, { gauge: 0.035 });
    rod(head, [[sign * 0.15, 0.36, -0.1], [sign * 0.26, 0.42, -0.06], [sign * 0.32, 0.5, -0.04]], [0.022, 0.018, 0.008], GOLD, { gauge: 0.03 });
    rod(head, [[sign * 0.13, 0.02, 0.58], [sign * 0.34, 0.08, 0.6], [sign * 0.5, 0.22, 0.4]], [0.02, 0.014, 0.006], 0xffe08a, { gauge: 0.03, sides: 6 });
    rod(head, [[sign * 0.2, 0, -0.06], [sign * 0.34, 0.06, -0.16], [sign * 0.42, 0.08, -0.34]], [0.09, 0.08, 0.02], 0xe0392f, { gauge: 0.06, stitch: 'tuft' });
  });
  const jaw = part(head, 0, -0.07, 0.16);
  plush(jaw, [{ p: [0, -0.03, 0], rx: 0.14, ry: 0.05 }, { p: [0, -0.05, 0.18], rx: 0.13, ry: 0.05 }, { p: [0, -0.04, 0.36], rx: 0.1, ry: 0.04 }], ({ n }) => (n.y > 0.3 ? 0xf27a7a : 0x2fb575), { gauge: 0.05 });
  rod(jaw, [[0, -0.07, 0.3], [0, -0.2, 0.28], [0, -0.34, 0.2]], [0.08, 0.06, 0.01], CREAM, { side: [1, 0, 0], gauge: 0.05, stitch: 'tuft', flip: true });
  const tail = part(group);
  rod(tail, [[0, 0, 0.1], [0, 0.05, -0.2], [0, 0.18, -0.5]], [0.17, 0.12, 0.03], 0x2fb575, { side: [1, 0, 0], gauge: 0.06 });
  [-0.5, 0, 0.5].forEach((x) => rod(tail, [[0, 0.16, -0.42], [x * 0.3, 0.24, -0.62], [x * 0.7, 0.3, -0.84]], [0.06, 0.07, 0.015], 0xe0392f, { gauge: 0.05, stitch: 'tuft' }));
  // Mutiara api yang selalu dikejar naga
  const pearl = part(group);
  solid(pearl, new THREE.SphereGeometry(0.14, 16, 12), 0xffe9a8, [0, 0, 0], 'glow');
  [0, 1, 2].forEach((i) => solid(pearl, new THREE.ConeGeometry(0.06, 0.24, 6), 0xff8a2a, [Math.sin(i * 2.1) * 0.11, 0.14, Math.cos(i * 2.1) * 0.11], 'glow'));
  [head, tail, pearl].forEach((piece) => bake(piece, piece === head ? [jaw] : []));

  const pose = new THREE.Object3D();
  const m = new THREE.Matrix4();
  const local = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const GAP = 0.3;
  const place = (object, curve, length, distance, time) => {
    const u = (((distance / length) % 1) + 1) % 1;
    curve.getPointAt(u, p);
    curve.getPointAt((u + 0.004) % 1, ahead);
    const wave = (d) => Math.sin(d * 1.6 - time * 3.2) * 0.16;
    object.position.set(p.x, p.y + wave(distance), p.z);
    object.lookAt(ahead.x, ahead.y + wave(distance + 0.004 * length), ahead.z);
  };
  group.userData = {
    head, jaw, tail, pearl, core,
    follow(curve, length, start, time) {
      for (let i = 0; i < segments; i++) {
        place(pose, curve, length, start - 0.42 - i * GAP, time);
        const k = 1 - clamp01((i - segments * 0.55) / (segments * 0.6)) * 0.45;
        pose.scale.set(k, k, 1.05);
        pose.updateMatrix();
        core.setMatrixAt(i, pose.matrix);
        fins.setMatrixAt(i, pose.matrix);
        for (let j = 0; j < perSegment; j++) {
          yarn.getMatrixAt(j, local);
          stitches.setMatrixAt(i * perSegment + j, m.multiplyMatrices(pose.matrix, local));
        }
      }
      core.instanceMatrix.needsUpdate = fins.instanceMatrix.needsUpdate = stitches.instanceMatrix.needsUpdate = true;
      place(head, curve, length, start, time);
      place(tail, curve, length, start - 0.5 - segments * GAP, time);
      place(pearl, curve, length, start + 1.5, time + 0.6);
      pearl.rotation.set(0, time * 2, 0);
      jaw.rotation.x = 0.16 + Math.sin(time * 5) * 0.14;
      core.computeBoundingSphere();
    },
  };
  return group;
}

/** Untaian petasan di tiang bambu. */
export function buildCrackers() {
  const group = new THREE.Group();
  rod(group, [[0, 0, 0], [0.02, 1.1, 0], [0, 2.2, 0]], 0.045, ({ row }) => (row % 7 === 0 ? 0x7d8f3a : 0xb9b45a), { side: [1, 0, 0], gauge: 0.06 });
  rod(group, [[0, 2.14, 0], [0.16, 2.24, 0], [0.34, 2.2, 0]], 0.03, 0xb9b45a, { side: [0, 1, 0] });
  const string = part(group, 0.34, 2.16, 0);
  const single = new THREE.Group();
  rod(single, [[0, 0, 0], [0, -0.07, 0], [0, -0.14, 0]], 0.03, ({ row }) => (row === 0 ? GOLD : 0xe0303a), { side: [1, 0, 0], gauge: 0.034, rows: 5, sides: 7, capStart: 0.2, capEnd: 0.2 });
  const crackers = [];
  for (let i = 0; i < 24; i++) {
    const item = copyOf(single);
    item.position.set(Math.cos(i * 2.4) * 0.07, -0.12 - i * 0.066, Math.sin(i * 2.4) * 0.07);
    item.rotation.set(Math.sin(i * 2.4) * -0.5, 0, Math.cos(i * 2.4) * 0.5);
    string.add(item);
    crackers.push(item);
  }
  disc(string, 0.1, 0.05, GOLD, [0, -0.04, 0], 'metal');
  pad(string, [0.5, 1.8, 0.5], [0, -0.85, 0]);
  bake(group, [string]);
  group.userData = { string, length: 1.7 };
  return group;
}

/** Pohon mei hua merah muda dengan amplop angpao bergelantungan. */
export function buildAngpaoTree(rand) {
  const group = new THREE.Group();
  const bark = ({ row }) => (row % 5 ? 0x5a3626 : 0x6e4532);
  const pot = ({ row }) => (row > 4 ? GOLD : (row & 1 ? 0x2f5fa8 : CREAM));
  plush(group, [{ p: [0, 0.05, 0], rx: 0.42 }, { p: [0, 0.3, 0], rx: 0.55 }, { p: [0, 0.5, 0], rx: 0.6 }], pot, { gauge: 0.1, capEnd: 0.1 });
  const crown = part(group, 0, 0.5, 0);
  rod(crown, [[0, 0, 0], [0.08, 0.6, 0.02], [-0.04, 1.15, 0]], [0.14, 0.11, 0.08], bark, { side: [1, 0, 0] });
  const tips = [];
  [[-0.95, 1.7, 0.1], [0.95, 1.75, 0.15], [-0.5, 2.3, -0.2], [0.55, 2.35, -0.1], [0.05, 1.75, 0.75], [0, 1.9, -0.75], [-0.05, 2.55, 0.05]].forEach(([x, y, z]) => {
    rod(crown, [[0, 0.85, 0], [x * 0.45, 0.85 + (y - 0.85) * 0.55, z * 0.45], [x, y, z]], [0.075, 0.05, 0.02], bark);
    tips.push([x, y, z]);
  });
  const pinks = [0xf4a3b8, 0xf9c6d3, 0xee7f9c, 0xfde3ea];
  tips.forEach(([x, y, z], i) => {
    add(crown, ball(0.44 - (i % 3) * 0.05, () => pinks[Math.floor(rand() * 4)], { stitch: 'curl', scatter: true, gauge: 0.12, depth: 0.12, ry: 0.32 }), x, y, z);
  });
  const envelopes = part(crown);
  for (let i = 0; i < 16; i++) {
    const [x, y, z] = tips[i % tips.length];
    const a = i * 2.4;
    const px = x + Math.cos(a) * 0.3;
    const pz = z + Math.abs(Math.sin(a)) * 0.34 + 0.05;
    const top = y - 0.24 - (i % 3) * 0.06;
    solid(envelopes, new THREE.CylinderGeometry(0.005, 0.005, 0.2, 4), GOLD, [px, top, pz]);
    solid(envelopes, new THREE.BoxGeometry(0.14, 0.2, 0.02), i % 4 === 3 ? GOLD : 0xd42a33, [px, top - 0.2, pz]).rotation.z = Math.sin(a) * 0.12;
    solid(envelopes, new THREE.CylinderGeometry(0.03, 0.03, 0.026, 12), i % 4 === 3 ? 0xd42a33 : GOLD, [px, top - 0.2, pz]).rotation.x = Math.PI / 2;
  }
  bake(group, [crown, envelopes]);
  pad(envelopes, [2.2, 0.6, 1.5], [0, 1.45, 0.35]);
  group.userData = { crown, envelopes };
  return group;
}

/** Amplop merah besar yang terbuka saat diketuk. */
export function buildEnvelope() {
  const group = new THREE.Group();
  box(group, [0.46, 0.62, 0.05], ({ p }) => (Math.hypot(p.x, p.y - 0.34) < 0.1 ? GOLD : 0xd42a33), { gauge: 0.05 });
  const note = part(group, 0, 0.3, 0);
  solid(note, new THREE.BoxGeometry(0.36, 0.3, 0.01), 0xfdf1c8, [0, 0.18, 0]);
  solid(note, new THREE.CylinderGeometry(0.06, 0.06, 0.016, 16), GOLD, [0, 0.2, 0], 'metal').rotation.x = Math.PI / 2;
  const flap = part(group, 0, 0.62, 0);
  solid(flap, new THREE.ConeGeometry(0.3, 0.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.12), 0xb01f29, [0, 0.06, 0]);
  bake(group, [note, flap], { shadow: false });
  group.userData = { note, flap };
  return group;
}

/** Meja bundar dengan teko, cangkir, kue keranjang, dan jeruk. */
export function buildTeaTable() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0.5, 0], rx: 0.82 }, { p: [0, 0.54, 0], rx: 0.84 }, { p: [0, 0.58, 0], rx: 0.82 }], ({ n, p }) => (n.y > 0.6 && Math.hypot(p.x, p.z) > 0.66 ? GOLD : RED), { gauge: 0.09, capStart: 0.05, capEnd: 0.05, rows: 10, sides: 20 });
  rod(group, [[0, 0, 0], [0, 0.25, 0], [0, 0.5, 0]], [0.3, 0.12, 0.26], WOOD, { side: [1, 0, 0], gauge: 0.08 });
  const blue = ({ row, col }) => ((row + col) % 4 === 0 ? 0x2f5fa8 : CREAM);
  const pot = part(group, -0.3, 0.6, -0.22);
  add(pot, ball(0.15, blue, { ry: 0.125, gauge: 0.04 }), 0, 0.12, 0);
  rod(pot, [[0.12, 0.1, 0], [0.2, 0.14, 0], [0.25, 0.22, 0]], [0.035, 0.028, 0.02], CREAM);
  solid(pot, new THREE.TorusGeometry(0.08, 0.014, 6, 14, Math.PI), 0x2f5fa8, [-0.13, 0.12, 0]).rotation.z = Math.PI / 2;
  bead(pot, 0.026, GOLD, [0, 0.265, 0], 'metal');
  const cups = part(group, 0, 0.6, 0);
  [[0.16, 0.48], [-0.2, 0.46], [0.05, -0.5], [-0.58, 0.1]].forEach(([x, z]) => {
    solid(cups, new THREE.CylinderGeometry(0.055, 0.035, 0.07, 14), CREAM, [x, 0.04, z], 'gloss');
    disc(cups, 0.046, 0.006, 0x9a5a1c, [x, 0.076, z], 'gloss');
  });
  // Kue keranjang bertumpuk
  const cake = part(group, 0.36, 0.6, -0.3);
  [[0, 0.17], [0.11, 0.135], [0.21, 0.1]].forEach(([y, r]) => {
    plush(cake, [{ p: [0, y, 0], rx: r }, { p: [0, y + 0.045, 0], rx: r * 1.03 }, { p: [0, y + 0.09, 0], rx: r }], 0xa8632a, { gauge: 0.042, capStart: 0.05, capEnd: 0.1, rows: 8 });
    disc(cake, r * 0.99, 0.008, 0xd42a33, [0, y + 0.1, 0]);
  });
  solid(cake, new THREE.BoxGeometry(0.07, 0.07, 0.01), GOLD, [0, 0.26, 0.1], 'metal').rotation.z = Math.PI / 4;
  // Piramida jeruk di piring
  const oranges = part(group, 0.36, 0.6, 0.2);
  disc(oranges, 0.2, 0.02, CREAM, [0, 0.02, 0], 'gloss', 0.23);
  [[-0.09, 0.1, 0.06], [0.09, 0.1, 0.06], [0, 0.1, -0.1], [0, 0.23, 0.01]].forEach(([x, y, z]) => {
    add(oranges, ball(0.08, 0xf08a24, { stitch: 'curl', scatter: true, gauge: 0.034, depth: 0.018 }), x, y, z);
    solid(oranges, new THREE.SphereGeometry(0.026, 8, 5).scale(1.4, 0.3, 0.7), 0x3b8f47, [x + 0.02, y + 0.083, z]);
  });
  bake(group, [pot, cups, cake, oranges], { shadow: true });
  group.userData = { pot, cups, cake, oranges };
  return group;
}

export function buildDrum() {
  const group = new THREE.Group();
  [-1, 1].forEach((sign) => rod(group, [[sign * 0.3, 0, -0.2], [sign * 0.22, 0.28, 0], [sign * 0.3, 0, 0.2]], 0.045, WOOD, { gauge: 0.06 }));
  const drum = part(group, 0, 0.28, 0);
  plush(drum, [{ p: [0, 0, 0], rx: 0.33 }, { p: [0, 0.26, 0], rx: 0.42 }, { p: [0, 0.52, 0], rx: 0.35 }], ({ row, rows, col }) => (row < 2 || (rows && row > rows - 3) ? (col % 2 ? GOLD : BLACK) : RED), { gauge: 0.075, capStart: 0.02, capEnd: 0.02 });
  disc(drum, 0.33, 0.03, 0xf2e2c0, [0, 0.53, 0]);
  disc(drum, 0.1, 0.034, RED, [0, 0.531, 0]);
  const sticks = [-1, 1].map((sign) => {
    const stick = part(drum, sign * 0.2, 0.62, 0.1);
    rod(stick, [[0, 0, 0], [sign * 0.1, 0.1, 0.1], [sign * 0.2, 0.2, 0.2]], 0.016, 0xd9b06a, { gauge: 0.03 });
    add(stick, ball(0.035, 0xe0303a, { gauge: 0.02 }));
    return stick;
  });
  bake(group, [drum, ...sticks]);
  group.userData = { drum, sticks };
  return group;
}

export function buildGong() {
  const group = new THREE.Group();
  const frame = ({ row }) => (row % 8 === 0 ? GOLD : RED);
  [-1, 1].forEach((sign) => {
    rod(group, [[sign * 0.62, 0, 0], [sign * 0.62, 0.75, 0], [sign * 0.62, 1.5, 0]], 0.06, frame, { side: [1, 0, 0], gauge: 0.07 });
    rod(group, [[sign * 0.62, 0.05, -0.28], [sign * 0.62, 0.08, 0], [sign * 0.62, 0.05, 0.28]], 0.06, RED, { side: [1, 0, 0], gauge: 0.07 });
  });
  rod(group, [[-0.78, 1.5, 0], [0, 1.54, 0], [0.78, 1.5, 0]], 0.065, frame, { side: [0, 1, 0], gauge: 0.07 });
  const gong = part(group, 0, 1.46, 0);
  [-0.22, 0.22].forEach((x) => solid(gong, new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), BLACK, [x, -0.14, 0]));
  solid(gong, new THREE.CylinderGeometry(0.44, 0.44, 0.06, 32), 0xd9a02c, [0, -0.66, 0], 'metal').rotation.x = Math.PI / 2;
  solid(gong, new THREE.TorusGeometry(0.43, 0.035, 8, 32), 0xb9801c, [0, -0.66, 0.02], 'metal');
  solid(gong, new THREE.SphereGeometry(0.13, 16, 10).scale(1, 1, 0.45), 0xf6c548, [0, -0.66, 0.035], 'metal');
  const mallet = part(group, 0.8, 0.95, 0.2);
  rod(mallet, [[0, -0.36, 0], [0, -0.16, 0], [0, 0.04, 0]], 0.018, 0xd9b06a, { side: [1, 0, 0], gauge: 0.035 });
  add(mallet, ball(0.075, RED, { gauge: 0.035 }), 0, 0.1, 0);
  bake(group, [gong, mallet]);
  group.userData = { gong, mallet };
  return group;
}

/** Kolam koi dengan jembatan merah. Air dilukis di lantai, di sini batu, teratai, ikan, dan jembatan. */
export function buildKoiPond(radius) {
  const group = new THREE.Group();
  const bridge = part(group);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    if (Math.abs(Math.cos(a)) > 0.93) continue;
    add(group, ball(0.15 + (i % 3) * 0.03, i % 2 ? 0x9a958c : 0xb5afa4, { ry: 0.1, gauge: 0.07, rows: 6, sides: 8 }), Math.cos(a) * (radius + 0.08), 0.05, Math.sin(a) * (radius + 0.08));
  }
  const arc = (y, z, r, paint, extra) => rod(bridge, [[-radius - 0.35, 0.04 + y, z], [-radius * 0.5, 0.42 + y, z], [0, 0.56 + y, z], [radius * 0.5, 0.42 + y, z], [radius + 0.35, 0.04 + y, z]], r, paint, { side: [0, 0, 1], ...extra });
  plush(bridge, [[-radius - 0.35, 0.04], [-radius * 0.5, 0.42], [0, 0.56], [radius * 0.5, 0.42], [radius + 0.35, 0.04]].map(([x, y]) => ({ p: [x, y, 0], rx: 0.34, ry: 0.045 })), ({ row }) => (row % 3 ? RED : DEEP), { side: [0, 0, 1], square: 4, gauge: 0.13, rows: 16 });
  [-0.33, 0.33].forEach((z) => {
    arc(0.36, z, 0.035, GOLD, { gauge: 0.05, rows: 14 });
    [-1, -0.5, 0, 0.5, 1].forEach((k) => {
      const y = 0.56 - Math.abs(k) ** 1.7 * 0.4;
      rod(bridge, [[k * radius * 0.95, y, z], [k * radius * 0.95, y + 0.2, z], [k * radius * 0.95, y + 0.42, z]], 0.035, RED, { side: [1, 0, 0], gauge: 0.05, rows: 5 });
    });
  });
  // Daun dan bunga teratai
  [[-0.7, 0.75], [0.8, -0.7], [0.55, 0.95], [-0.5, -0.95]].forEach(([x, z], i) => {
    disc(group, 0.2, 0.02, 0x3b8f47, [x, 0.07, z], 'matte', 0.2);
    if (i % 2) return;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const petal = ball(0.06, 0xf6a8c0, { ry: 0.025, gauge: 0.035, rows: 5, sides: 7 });
      petal.rotation.z = Math.cos(a) * 0.6;
      petal.rotation.x = -Math.sin(a) * 0.6;
      add(group, petal, x + Math.cos(a) * 0.07, 0.12, z + Math.sin(a) * 0.07);
    }
    bead(group, 0.03, GOLD, [x, 0.13, z], 'matte');
  });
  const fish = [0xf0662a, 0xf8f0e4, 0xf5b82c, 0xe0403a].map((color, i) => {
    const koi = part(group, 0, 0.08, 0);
    plush(koi, [{ p: [0, 0, -0.16], rx: 0.025, ry: 0.03 }, { p: [0, 0, 0], rx: 0.065, ry: 0.05 }, { p: [0, 0, 0.14], rx: 0.045, ry: 0.04 }], ({ rand }) => (rand() > 0.68 ? (i === 1 ? 0xe0403a : CREAM) : color), { gauge: 0.034, rows: 6, sides: 8 });
    solid(koi, new THREE.ConeGeometry(0.07, 0.14, 4).rotateX(Math.PI / 2).scale(0.8, 0.2, 1), color, [0, 0, -0.22]);
    koi.userData = { angle: i * 1.6, lane: 0.55 + (i % 2) * 0.45, hop: 0 };
    return koi;
  });
  bake(group, [bridge, ...fish], { shadow: true });
  group.userData = { fish, bridge };
  return group;
}

/** Peti kembang api dengan enam tabung. */
export function buildFireworkBox() {
  const group = new THREE.Group();
  box(group, [0.78, 0.3, 0.54], ({ row }) => (row === 2 ? GOLD : 0x2f5fa8), { gauge: 0.07 });
  [0xe0303a, GOLD, 0x3fa35c, 0x9a5cc4, 0xf08ab0, 0xe0303a].forEach((color, i) => {
    const x = -0.24 + (i % 3) * 0.24;
    const z = i < 3 ? -0.12 : 0.12;
    rod(group, [[x, 0.28, z], [x, 0.42, z], [x, 0.56, z]], 0.075, ({ row }) => (row % 3 ? color : CREAM), { side: [1, 0, 0], gauge: 0.05, capEnd: 0.1, rows: 6 });
    solid(group, new THREE.ConeGeometry(0.085, 0.12, 12), color, [x, 0.63, z]);
  });
  return bake(group);
}

/** Keranjang lampion terbang. */
export function buildSkyBasket() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.34 }, { p: [0, 0.2, 0], rx: 0.4 }, { p: [0, 0.36, 0], rx: 0.42 }], ({ row, col }) => ((row + col) % 2 ? 0xc99a56 : 0xa9783a), { gauge: 0.075, capEnd: 0.02 });
  [[-0.17, 0.5, 0.05], [0.17, 0.48, 0.08], [0, 0.56, -0.13]].forEach(([x, y, z], i) => add(group, buildSkyLantern([0xffb44a, 0xff8a5a, 0xffd27a][i]), x, y - 0.12, z));
  return bake(group);
}
export function buildSkyLantern(color) {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.11 }, { p: [0, 0.15, 0], rx: 0.15 }, { p: [0, 0.3, 0], rx: 0.13 }], color, { gauge: 0.05, darken: 1, capStart: 0, capEnd: 0.4, rows: 8, sides: 10 });
  solid(group, new THREE.SphereGeometry(0.05, 8, 6), 0xfff0b0, [0, 0.02, 0], 'glow');
  return bake(group, [], { shadow: false });
}

/** Gerobak kukusan bakpao. Satu bakpao punya wajah dan suka mengintip. */
export function buildBaoCart() {
  const group = new THREE.Group();
  box(group, [1.3, 0.5, 0.7], ({ row }) => (row % 5 === 0 ? GOLD : RED), { at: [0, 0.28, 0], gauge: 0.09 });
  [-0.42, 0.42].forEach((x) => [-0.36, 0.36].forEach((z) => {
    solid(group, new THREE.TorusGeometry(0.17, 0.035, 8, 18), BLACK, [x, 0.2, z]);
    solid(group, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10).rotateX(Math.PI / 2), GOLD, [x, 0.2, z], 'metal');
  }));
  [-0.6, 0.6].forEach((x) => rod(group, [[x, 0.75, -0.28], [x, 1.2, -0.28], [x, 1.7, -0.28]], 0.03, WOOD, { side: [1, 0, 0] }));
  plush(group, [{ p: [0, 1.56, 0.28], rx: 0.82, ry: 0.03 }, { p: [0, 1.74, -0.1], rx: 0.82, ry: 0.03 }, { p: [0, 1.72, -0.42], rx: 0.82, ry: 0.03 }], ({ col }) => (Math.floor(col / 3) % 2 ? CREAM : RED), { square: 5, gauge: 0.09, capStart: 0.2, capEnd: 0.2 });
  const weave = ({ row, col }) => ((row + col) % 2 ? 0xd9b06a : 0xb98a46);
  [[-0.32, 0.8], [0.32, 0.8], [0.32, 0.98]].forEach(([x, y]) => plush(group, [{ p: [x, y, 0.04], rx: 0.25 }, { p: [x, y + 0.08, 0.04], rx: 0.26 }, { p: [x, y + 0.16, 0.04], rx: 0.25 }], weave, { gauge: 0.06, capStart: 0.05, capEnd: 0.05, rows: 6 }));
  const bun = part(group, -0.32, 0.96, 0.04);
  add(bun, ball(0.17, 0xfdf8ee, { ry: 0.13, gauge: 0.05 }), 0, 0.1, 0);
  bead(bun, 0.03, 0xe0303a, [0, 0.235, 0], 'matte');
  eyes(bun, 0.055, 0.12, 0.15, 0.017);
  [-1, 1].forEach((sign) => bead(bun, 0.02, 0xf5a3b0, [sign * 0.095, 0.085, 0.135], 'matte'));
  const lid = part(group, -0.32, 0.97, 0.04);
  plush(lid, [{ p: [0, 0, 0], rx: 0.26 }, { p: [0, 0.07, 0], rx: 0.25 }, { p: [0, 0.14, 0], rx: 0.16 }], weave, { gauge: 0.06, capEnd: 0.3, rows: 7 });
  bead(lid, 0.035, WOOD, [0, 0.2, 0], 'matte');
  bake(group, [bun, lid]);
  group.userData = { bun, lid };
  return group;
}

export function buildPanda() {
  const group = new THREE.Group();
  const body = part(group);
  add(body, ball(0.3, ({ p }) => (p.y > 0.12 ? BLACK : CREAM), { ry: 0.31, gauge: 0.07 }), 0, 0.3, 0);
  [-1, 1].forEach((sign) => {
    rod(body, [[sign * 0.18, 0.14, 0.12], [sign * 0.24, 0.1, 0.28], [sign * 0.24, 0.14, 0.4]], [0.1, 0.1, 0.085], BLACK, { gauge: 0.055 });
  });
  rod(body, [[-0.24, 0.48, 0.08], [-0.26, 0.4, 0.24], [-0.12, 0.42, 0.34]], 0.075, BLACK, { gauge: 0.05 });
  const arm = part(body, 0.22, 0.5, 0.08);
  rod(arm, [[0, 0, 0], [0.06, -0.08, 0.16], [-0.08, -0.04, 0.26]], 0.075, BLACK, { gauge: 0.05 });
  rod(arm, [[-0.16, -0.2, 0.28], [-0.1, 0, 0.28], [-0.02, 0.24, 0.26]], 0.024, 0x6fae3e, { gauge: 0.035 });
  const head = part(body, 0, 0.76, 0.06);
  add(head, ball(0.25, CREAM, { ry: 0.22, gauge: 0.06 }));
  [-1, 1].forEach((sign) => {
    add(head, ball(0.085, BLACK, { gauge: 0.035 }), sign * 0.19, 0.18, -0.02);
    const patch = ball(0.07, BLACK, { ry: 0.055, rz: 0.04, gauge: 0.03 });
    patch.rotation.z = sign * -0.6;
    add(head, patch, sign * 0.09, 0.03, 0.22);
    bead(head, 0.018, 0xffffff, [sign * 0.085, 0.04, 0.258]);
    bead(head, 0.011, 0x14121a, [sign * 0.085, 0.04, 0.274]);
  });
  bead(head, 0.028, 0x14121a, [0, -0.045, 0.255]);
  bake(group, [body, arm, head]);
  group.userData = { body, arm, head };
  return group;
}

export function buildBamboo(height, stalks = 4) {
  const group = new THREE.Group();
  for (let i = 0; i < stalks; i++) {
    const a = i * 2.2;
    const x = Math.cos(a) * 0.22;
    const z = Math.sin(a) * 0.18;
    const h = height * (0.78 + (i % 3) * 0.11);
    const lean = Math.cos(a) * 0.14;
    rod(group, [[x, 0, z], [x + lean * 0.4, h / 2, z], [x + lean, h, z]], 0.05, ({ row }) => (row % 6 === 0 ? 0xcfd98a : 0x6f9f45), { side: [1, 0, 0], gauge: 0.085, rows: 8, sides: 7 });
    [0.5, 0.7, 0.88, 1].forEach((u, k) => {
      const s = k % 2 ? 1 : -1;
      rod(group, [[x + lean * u, h * u, z], [x + lean * u + s * 0.16, h * u + 0.08, z + 0.07], [x + lean * u + s * 0.36, h * u - 0.04, z + 0.12]], [0.03, 0.06, 0.008], k % 2 ? 0x5f9a3c : 0x7cb74e, { gauge: 0.085, rows: 5, sides: 6 });
    });
  }
  return bake(group);
}

/** Papan huruf keberuntungan yang digantung miring. */
export function buildFu() {
  const group = new THREE.Group();
  [-1, 1].forEach((sign) => rod(group, [[sign * 0.5, 0, 0], [sign * 0.5, 0.7, 0], [sign * 0.5, 1.4, 0]], 0.05, striped(RED, DEEP), { side: [1, 0, 0], gauge: 0.06 }));
  rod(group, [[-0.6, 1.4, 0], [0, 1.43, 0], [0.6, 1.4, 0]], 0.05, GOLD, { side: [0, 1, 0], gauge: 0.06 });
  const sign = part(group, 0, 0.82, 0);
  box(sign, [0.62, 0.62, 0.05], ({ p }) => (Math.max(Math.abs(p.x), Math.abs(p.y)) > 0.25 ? GOLD : 0xd42a33), { at: [0, -0.31, 0], gauge: 0.05 });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.translate(64, 64);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#ffdf6b';
  ctx.font = '84px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', 0, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  add(sign, new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })), 0, 0, 0.065);
  sign.rotation.z = Math.PI / 4;
  bake(group, [sign]);
  group.userData = { sign };
  return group;
}

/** Kereta kue keberuntungan. */
export function buildCookieStand() {
  const group = new THREE.Group();
  plush(group, [{ p: [0, 0, 0], rx: 0.3 }, { p: [0, 0.2, 0], rx: 0.26 }, { p: [0, 0.4, 0], rx: 0.34 }], striped(0x2f5fa8, CREAM), { gauge: 0.075, capStart: 0.05, capEnd: 0.05 });
  const cookies = [[-0.14, 0.5, 0.1], [0.15, 0.5, 0.08], [0, 0.5, -0.14], [0.01, 0.62, 0.01]].map(([x, y, z], i) => {
    const cookie = part(group, x, y, z);
    solid(cookie, new THREE.TorusGeometry(0.07, 0.045, 8, 14, Math.PI * 1.15), 0xe0a455, [0, 0, 0]);
    cookie.rotation.set(-0.5, i * 1.3, 0);
    return cookie;
  });
  const slip = part(group, 0, 0.68, 0);
  solid(slip, new THREE.BoxGeometry(0.26, 0.06, 0.006), 0xfdf8ec);
  slip.visible = false;
  pad(group, [0.7, 0.8, 0.7]);
  bake(group, [cookies[3], slip]);
  group.userData = { cookie: cookies[3], slip };
  return group;
}

/** Alas patung shio. Patungnya dibuat di zodiac.js. */
export function buildPedestal(text) {
  const group = new THREE.Group();
  box(group, [1.3, 0.42, 1.0], ({ row }) => (row % 4 === 0 ? GOLD : DEEP), { gauge: 0.09 });
  box(group, [1.05, 0.12, 0.8], GOLD, { at: [0, 0.42, 0], gauge: 0.08 });
  add(group, textBoard(text, { width: 1.1, height: 0.28, back: '#7a1620', border: false }), 0, 0.22, 0.54);
  return bake(group);
}

