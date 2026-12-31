// Kerah rajut bertali dari foto akhir tahun: lembaran renda yang jatuh di bahu, tepinya bergelombang putih,
// terbuka di depan, dan diikat tali berpita. Kitty pink dan Jenges biru seperti aslinya, Gemoy dan Pompom menyusul.

import * as THREE from 'three';
import { Loft, coreMesh, knit, knitBall } from '../yarn/loft.js';

const WHITE = 0xfaf7ef;

/** Warna benang dan warna lubang rendanya. */
export const COLLARS = {
  kerahPink: { main: 0xfb6f86, hole: 0xe04e6a },
  kerahBiru: { main: 0x1288cc, hole: 0x0b659e },
  kerahHijau: { main: 0x3fae7c, hole: 0x2a835a },
  kerahUngu: { main: 0x9a78d6, hole: 0x7353ad, bell: 0x8b6bc9 },
};

export const COLLAR_NECKWEAR = [
  { id: 'kerahPink', label: 'Kerah renda pink' },
  { id: 'kerahBiru', label: 'Kerah renda biru' },
  { id: 'kerahHijau', label: 'Kerah renda hijau' },
  { id: 'kerahUngu', label: 'Kerah renda ungu' },
];

const LOBES = 9;

/**
 * Lembaran kerah. Mesin rajut hanya butuh surface(s, a), jadi bentuknya cukup dihitung ulang di sini:
 * s dari leher ke tepi luar, a dari sisi kanan bukaan depan, memutar lewat punggung, ke sisi kirinya.
 */
class CollarSheet extends Loft {
  constructor({ center, axis, front, inner, length, puff }) {
    super([{ p: [0, 0, 0], rx: 0.1 }, { p: [0, 0.1, 0], rx: 0.1 }], { capStart: 0, capEnd: 0 });
    Object.assign(this, { center, axis, front, inner, length, puff });
  }

  surface(s, a, target = new THREE.Vector3(), inset = 0) {
    const u = THREE.MathUtils.clamp(s, 0, 1);
    const open = 0.07 + 0.2 * u;
    const turn = a / (Math.PI * 2);
    const theta = Math.PI / 2 + open + turn * (Math.PI * 2 - open * 2);
    const forward = Math.sin(theta); // 1 = dada, -1 = punggung
    // Gelombang makin dalam ke arah tepi.
    const lobe = Math.pow(Math.abs(Math.sin(turn * Math.PI * LOBES)), 0.75);
    const reach = this.length * (u * 0.68 + u * u * 0.4 * lobe);
    // Di dada kain jatuh ke bawah, di punggung terhampar.
    const fall = (0.62 + forward * 0.36 + u * 0.12) * (1 - this.puff * 0.55 * (1 - u * 0.5));
    const r = this.inner + reach * Math.cos(fall) - inset;
    const drop = reach * Math.sin(fall) + inset;
    return target
      .copy(this.center)
      .addScaledVector(this.front, forward * r)
      .addScaledVector(this.axis, -drop)
      .setX(this.center.x + Math.cos(theta) * r);
  }
}

/** @param {{id, group, quality, neckTip:number[], radius:number, at:number, length:number, puff:number, piece:Function}} o puff 1 = kain mengembang di atas surai */
export function buildCollar({ id, group, quality, neckTip, radius, at, length, puff, piece }) {
  const { main, hole, bell } = COLLARS[id];
  const axis = new THREE.Vector3(0, neckTip[1], neckTip[2]).normalize();
  const front = new THREE.Vector3(0, -axis.z, axis.y);
  const center = new THREE.Vector3(0, neckTip[1] * at, neckTip[2] * at);
  const sheet = new CollarSheet({ center, axis, front, inner: radius, length, puff });

  const paint = ({ s, a, row, col }) => {
    const side = Math.min(a, Math.PI * 2 - a);
    if (s > 0.84 || side < 0.1) return WHITE;
    return row % 2 === 1 && col % 3 === 0 ? hole : main;
  };
  const stitches = { w: 0.026, h: 0.022, depth: 0.022, quality, variance: 0.07 };
  group.add(coreMesh(sheet, { paint, darken: 0.7, inset: 0.003, rows: 8, sides: 90 }));
  [false, true].forEach((inside) => group.add(knit(sheet, { ...stitches, paint, inside })));

  // Tali putih: simpul, dua telinga pita, dan dua ujung yang menjuntai.
  const knotAt = center.clone().addScaledVector(front, radius + 0.022).addScaledVector(axis, -0.012);
  const ties = new THREE.Group();
  ties.position.copy(knotAt);
  group.add(ties);
  const cord = (points, sideAxis, thick = 0.0085) => piece(ties, new Loft(
    points.map((p) => ({ p, rx: thick })),
    { capStart: 1, capEnd: 1, side: sideAxis },
  ), () => WHITE, { w: 0.014, h: 0.014, depth: 0.011 });
  [-1, 1].forEach((sign) => {
    cord([
      [0, 0, 0], [sign * 0.03, 0.022, 0.006], [sign * 0.066, 0.026, 0.008],
      [sign * 0.076, 0.006, 0.01], [sign * 0.056, -0.012, 0.01], [sign * 0.024, -0.008, 0.006], [0, 0, 0],
    ], [0, 0, 1]);
    cord([
      [0, 0, 0.002], [sign * 0.014, -0.05, 0.016], [sign * 0.02, -0.105, 0.02], [sign * 0.034, -0.16 - (sign > 0 ? 0.012 : 0), 0.018],
    ], [1, 0, 0]);
  });
  const knot = knitBall(0.016, { color: WHITE, w: 0.013, h: 0.012, depth: 0.01, quality });
  knot.position.z = 0.006;
  ties.add(knot);

  if (bell) {
    // Pompom tidak pernah lepas dari lonceng ungunya.
    const charm = knitBall(0.028, { color: bell, w: 0.016, h: 0.014, depth: 0.012, quality, darken: 0.7 });
    charm.position.set(0, -0.052, 0.03);
    ties.add(charm);
    const slit = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), new THREE.MeshStandardMaterial({ color: 0x241a33 }));
    slit.position.set(0, -0.064, 0.056);
    ties.add(slit);
  }
}
