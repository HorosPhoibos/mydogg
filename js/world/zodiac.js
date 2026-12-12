// Dua belas hewan shio dalam wujud boneka rajut emas. Shio tahun berjalan dipilih dari tabel sederhana:
// sisa bagi tahun dengan 12 (2028 bersisa 0 = Monyet).

import { GOLD, add, bake, ball, bead, eyes, part, plush, rod } from './festival.js';
import * as THREE from 'three';

const CREAM = 0xfff0cc;
const RED = 0xd42a33;

/** Urutan menurut sisa bagi tahun dengan 12. trait dibacakan saat patungnya diketuk. */
export const SHIO = [
  { id: 'monyet', name: 'Monyet', color: 0xb9743a, trait: 'lincah dan suka bercanda' },
  { id: 'ayam', name: 'Ayam', color: 0xe8632c, trait: 'rajin bangun pagi' },
  { id: 'anjing', name: 'Anjing', color: 0xd9974a, trait: 'setia dan penyayang' },
  { id: 'babi', name: 'Babi', color: 0xf3a5b0, trait: 'murah hati dan doyan makan' },
  { id: 'tikus', name: 'Tikus', color: 0xb4aeb0, trait: 'cerdik dan hemat' },
  { id: 'kerbau', name: 'Kerbau', color: 0x8a6248, trait: 'kuat dan sabar' },
  { id: 'macan', name: 'Macan', color: 0xf09a2c, trait: 'berani dan percaya diri' },
  { id: 'kelinci', name: 'Kelinci', color: 0xf8f0e6, trait: 'lembut dan baik hati' },
  { id: 'naga', name: 'Naga', color: 0x2fa56a, trait: 'bersemangat dan penuh rezeki' },
  { id: 'ular', name: 'Ular', color: 0x6fae4e, trait: 'tenang dan bijak' },
  { id: 'kuda', name: 'Kuda', color: 0x9a5a30, trait: 'bebas dan pekerja keras' },
  { id: 'kambing', name: 'Kambing', color: 0xf6efe0, trait: 'lembut dan suka damai' },
];
export const shioOf = (year) => SHIO[year % 12];

const FACE = {
  monyet: { ears: 'round', muzzle: CREAM, tail: 'long' },
  ayam: { beak: true, comb: true, tail: 'feather', wings: true },
  anjing: { ears: 'flop', snout: CREAM, tail: 'short' },
  babi: { ears: 'fold', snout: 0xee8796, flat: true, tail: 'short' },
  tikus: { ears: 'big', snout: 0xd9d2d2, tail: 'long', small: true },
  kerbau: { ears: 'side', snout: 0xe0c6a4, flat: true, horns: 'wide', tail: 'short' },
  macan: { ears: 'round', muzzle: CREAM, tail: 'long', stripes: 0x2a1c14 },
  kelinci: { ears: 'long', snout: 0xffffff, small: true, tail: 'puff' },
  naga: { ears: 'side', snout: 0xffe08a, horns: 'up', tail: 'long', stripes: GOLD, crest: true },
  ular: { snake: true },
  kuda: { ears: 'up', snout: 0xd9b088, tail: 'mane', mane: 0x3a2216, longFace: true },
  kambing: { ears: 'side', snout: 0xe9dcc6, horns: 'curl', tail: 'short', beard: true, curly: true },
};

function earPair(head, kind, color) {
  const inner = 0xf3b0ae;
  [-1, 1].forEach((s) => {
    if (kind === 'round') add(head, ball(0.1, ({ n }) => (n.z > 0.6 ? inner : color), { gauge: 0.04, rz: 0.05, ry: 0.1 }), s * 0.23, 0.17, 0);
    if (kind === 'big') add(head, ball(0.16, ({ n }) => (n.z > 0.6 ? inner : color), { gauge: 0.05, rz: 0.05, ry: 0.16 }), s * 0.24, 0.22, 0);
    if (kind === 'flop') rod(head, [[s * 0.19, 0.2, 0], [s * 0.3, 0.1, 0.02], [s * 0.3, -0.1, 0.03]], [0.05, 0.08, 0.06], 0x9a6028, { gauge: 0.045, side: [0, 0, 1] });
    if (kind === 'fold') rod(head, [[s * 0.13, 0.22, 0], [s * 0.2, 0.3, 0.04], [s * 0.22, 0.24, 0.14]], [0.06, 0.07, 0.015], color, { gauge: 0.045 });
    if (kind === 'side') rod(head, [[s * 0.22, 0.12, 0], [s * 0.34, 0.12, 0], [s * 0.44, 0.06, 0.02]], [0.05, 0.065, 0.015], color, { gauge: 0.045, side: [0, 1, 0] });
    if (kind === 'long') rod(head, [[s * 0.1, 0.2, 0], [s * 0.13, 0.42, -0.02], [s * 0.15, 0.62, 0]], [0.05, 0.07, 0.02], ({ n }) => (n.z > 0.4 ? inner : color), { gauge: 0.045, side: [1, 0, 0] });
    if (kind === 'up') rod(head, [[s * 0.11, 0.2, 0], [s * 0.14, 0.32, 0], [s * 0.13, 0.42, 0]], [0.05, 0.05, 0.012], color, { gauge: 0.04, side: [1, 0, 0] });
  });
}

function horns(head, kind) {
  const points = {
    wide: (s) => [[s * 0.15, 0.2, 0], [s * 0.36, 0.3, 0], [s * 0.42, 0.5, 0.02]],
    up: (s) => [[s * 0.09, 0.24, 0], [s * 0.16, 0.44, -0.06], [s * 0.2, 0.6, -0.18]],
    curl: (s) => [[s * 0.12, 0.22, 0], [s * 0.28, 0.36, -0.14], [s * 0.38, 0.16, -0.16], [s * 0.36, 0.06, 0.02]],
  }[kind];
  [-1, 1].forEach((s) => rod(head, points(s), [0.055, 0.045, 0.03, 0.012], kind === 'up' ? GOLD : ({ row }) => (row % 3 ? 0xc9a56c : 0xa9824a), { gauge: 0.045 }));
}

/** Boneka shio duduk dengan kalung merah dan lonceng. userData: { head, tail }. */
export function buildZodiac({ id, color }) {
  const group = new THREE.Group();
  const f = FACE[id];
  const coat = ({ row, n }) => (f.stripes && row % 4 === 0 && n.z < 0.7 ? f.stripes : color);
  const wool = f.curly ? { stitch: 'curl', scatter: true } : {};
  const head = part(group, 0, f.snake ? 0.9 : 0.86, 0.06);
  const tail = part(group, 0, 0.2, -0.28);
  if (f.snake) {
    // Badan ular melingkar tiga putaran
    const coil = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 5.4;
      const r = 0.4 - (i / 26) * 0.26;
      coil.push([Math.cos(a) * r, 0.1 + (i / 26) * 0.5, Math.sin(a) * r]);
    }
    coil.push([0, 0.76, 0.02], [0, 0.88, 0.04]);
    rod(group, coil, 0.1, ({ row, n }) => (n.y < -0.5 ? CREAM : row % 6 < 2 ? GOLD : color), { side: [0, 1, 0], gauge: 0.06, rows: 60 });
    rod(head, [[0, -0.02, 0.2], [0.01, -0.03, 0.3], [0.04, 0, 0.38]], [0.014, 0.012, 0.006], RED, { gauge: 0.02, sides: 5 });
  } else {
    const r = f.small ? 0.27 : 0.31;
    plush(group, [{ p: [0, 0.14, -0.04], rx: r, ry: r }, { p: [0, 0.4, -0.02], rx: r * 0.86, ry: r * 0.8 }, { p: [0, 0.66, 0.02], rx: r * 0.55, ry: r * 0.52 }], ({ n, row }) => (n.z > 0.72 ? CREAM : coat({ row, n })), { gauge: 0.065, ...wool });
    [-1, 1].forEach((s) => {
      add(group, ball(0.11, coat, { ry: 0.08, rz: 0.15, gauge: 0.05 }), s * 0.2, 0.08, 0.2);
      if (f.wings) rod(group, [[s * 0.24, 0.5, 0], [s * 0.36, 0.36, -0.04], [s * 0.34, 0.18, -0.12]], [0.07, 0.11, 0.03], GOLD, { gauge: 0.055, stitch: 'tuft', flip: true });
      else rod(group, [[s * 0.17, 0.52, 0.12], [s * 0.15, 0.3, 0.26], [s * 0.13, 0.08, 0.3]], [0.08, 0.07, 0.075], coat, { gauge: 0.05, side: [1, 0, 0] });
    });
  }
  add(head, ball(0.26, coat, { ry: 0.235, gauge: 0.058, ...wool }));
  eyes(head, 0.1, 0.05, f.snake ? 0.21 : 0.225, 0.032);
  if (f.ears) earPair(head, f.ears, color);
  if (f.horns) horns(head, f.horns);
  if (f.muzzle) add(head, ball(0.15, f.muzzle, { ry: 0.11, rz: 0.1, gauge: 0.045 }), 0, -0.07, 0.19);
  if (f.snout) add(head, ball(f.longFace ? 0.13 : 0.11, f.snout, { ry: f.longFace ? 0.125 : 0.085, rz: f.longFace ? 0.23 : 0.11, gauge: 0.042 }), 0, f.longFace ? -0.1 : -0.07, f.longFace ? 0.27 : 0.22);
  if (f.flat) [-1, 1].forEach((s) => bead(head, 0.018, 0x5a2430, [s * 0.035, -0.065, 0.335]));
  else if (f.longFace) [-1, 1].forEach((s) => bead(head, 0.02, 0x3a2216, [s * 0.05, -0.08, 0.49]));
  else if (!f.beak && !f.snake) bead(head, 0.032, 0x2a1a18, [0, -0.025, f.muzzle ? 0.285 : 0.325]);
  if (f.beak) {
    rod(head, [[0, -0.02, 0.22], [0, -0.04, 0.3], [0, -0.07, 0.36]], [0.06, 0.045, 0.01], GOLD, { gauge: 0.035 });
    add(head, ball(0.05, RED, { ry: 0.07, gauge: 0.03 }), 0, -0.15, 0.25);
  }
  if (f.comb || f.crest) [-0.1, 0.02, 0.14].forEach((z, i) => add(head, ball(0.065, RED, { ry: 0.09 - i * 0.01, gauge: 0.035 }), 0, 0.27 - i * 0.02, -0.02 + z));
  if (f.beard) rod(head, [[0, -0.14, 0.24], [0, -0.24, 0.25], [0, -0.34, 0.22]], [0.05, 0.045, 0.01], 0xfffaf0, { side: [1, 0, 0], gauge: 0.04, stitch: 'tuft', flip: true });
  if (f.mane) rod(head, [[0, 0.17, 0.25], [0, 0.31, 0.08], [0, 0.26, -0.16], [0, 0.02, -0.3], [0, -0.28, -0.26]], [0.035, 0.08, 0.1, 0.1, 0.07], f.mane, { side: [1, 0, 0], gauge: 0.055, stitch: 'tuft', flip: true });
  const tails = {
    long: () => rod(tail, [[0, 0, 0], [0.16, 0.12, -0.2], [0.1, 0.42, -0.26], [0.2, 0.56, -0.2]], [0.05, 0.045, 0.04, 0.02], coat, { gauge: 0.05 }),
    short: () => rod(tail, [[0, 0, 0], [0.03, 0.1, -0.12], [0.06, 0.2, -0.14]], [0.05, 0.05, 0.02], color, { gauge: 0.045 }),
    puff: () => add(tail, ball(0.1, 0xffffff, { stitch: 'curl', scatter: true, gauge: 0.05 }), 0, 0.05, -0.06),
    mane: () => rod(tail, [[0, 0.05, 0], [0.05, 0.08, -0.2], [0.08, -0.16, -0.28]], [0.06, 0.08, 0.02], f.mane, { gauge: 0.055, stitch: 'tuft' }),
    feather: () => [-0.16, 0, 0.16].forEach((x, i) => rod(tail, [[x * 0.4, 0.1, 0], [x, 0.42, -0.2], [x * 1.7, 0.36, -0.46]], [0.05, 0.08, 0.02], [0x2f8a4a, 0x2f5fa8, 0x2f8a4a][i], { gauge: 0.055 })),
  };
  tails[f.tail]?.();
  // Kalung merah dan lonceng emas
  if (!f.snake) plush(group, [{ p: [0, 0.63, 0.03], rx: 0.185 }, { p: [0, 0.67, 0.035], rx: 0.2 }, { p: [0, 0.71, 0.04], rx: 0.185 }], RED, { gauge: 0.045, capStart: 0, capEnd: 0, rows: 4 });
  bead(group, 0.055, GOLD, [0, f.snake ? 0.74 : 0.62, f.snake ? 0.14 : 0.23], 'metal');
  bake(group, [head, tail]);
  group.userData = { head, tail };
  return group;
}
