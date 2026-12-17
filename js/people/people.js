// Mama dan Bapak versi boneka rajut. Ciri yang dipakai berasal dari foto:
// Mama berambut hitam panjang, atasan merah marun berenda hitam, tas hitam bergambar, acungan jempol.
// Bapak berambut pendek dan berkumis, polo cokelat abu berkerah krem-merah, jin, membawa kue ulang tahun.

import * as THREE from 'three';
import { Loft, coreMesh, knit as knitYarn, knitBall } from '../yarn/loft.js';
import { joint, createEye } from '../dog/rig.js';
import { Steps } from '../dog/steps.js';
import { solveTwoBone, Spring } from '../dog/ik.js';
import { fairIsle } from '../dog/wardrobe.js';
import { EVENT_SUITS, EVENT_FOLK, FOLK_SUITS } from './event-wear.js';
import { GUEST_SUITS } from './guests.js';
import { PEOPLE_HEADWEAR } from '../dog/event-wear.js';
import { HEADWEAR, EYEWEAR, piece as pieceYarn, buildHat, buildGlasses, beadRing, buildHelmet } from '../dog/accessories.js';

// Warga dunia acara dirajut lebih kasar supaya ringan. Nilainya hanya berlaku selama satu orang dirajut.
let coarse = 1;
const loosen = (o) => (coarse === 1 ? o : { ...o, w: (o.w ?? 0.028) * coarse, h: (o.h ?? 0.024) * coarse });
const knit = (loft, o) => knitYarn(loft, loosen(o));
const piece = (parent, loft, paint, quality, extra = {}) => pieceYarn(parent, loft, paint, quality, loosen(extra));

export const PEOPLE = [
  {
    id: 'mama',
    name: 'Mama',
    role: 'Selalu kasih jempol',
    about: 'Rambut hitam panjang dan atasan marun berenda. Tekan Datang, semua anjing akan mendekat.',
    signature: 'thumbs',
    signatureLabel: 'Kasih jempol',
    // Tinggi dihitung dari Bapak (1,70 m): Mama -2 cm, Bang Josh +2 cm, Ka Uti 5 cm di atas Bang Josh.
    height: 1.68,
    skin: 0xc99a78,
    shoes: 0x201c20,
    hair: 'long',
  },
  {
    id: 'bapak',
    name: 'Bapak',
    role: 'Pembawa kue',
    about: 'Kumis tipis, polo berkerah merah, dan kue cokelat. Begitu kuenya keluar, anjing-anjing pasti mendekat.',
    signature: 'cake',
    signatureLabel: 'Keluarkan kue',
    height: 1.7,
    skin: 0xd2a381,
    shoes: 0x38291f,
    hair: 'short',
  },
];

const BLACK = 0x18161b;
const JEANS = 0x2d4a7c;
const KHAKI = 0xb79b6e;

const batik = ({ row, col }) => {
  const a = (row + col) % 6;
  const b = (row - col + 600) % 6;
  if (a === 0 || b === 0) return 0xe0b56a;
  return (row + col * 2) % 9 === 0 ? 0xf1e0ba : 0x5c3218;
};
const flowers = (base, petal) => ({ row, col }) => {
  const r = row % 8;
  const c = (col + (row % 16 < 8 ? 4 : 0)) % 8;
  if ((r === 1 || r === 3) && c === 2) return petal;
  if (r === 2 && (c === 1 || c === 3)) return petal;
  if (r === 2 && c === 2) return 0xf5c518;
  return base;
};

const TOP = 0.285;

/** Baju Santa: merah, garis bulu putih di tengah dan di bawah, sabuk hitam. */
const santaCoat = ({ p }) => {
  if (Math.abs(p.y - TOP * 0.34) < 0.016) return 0x17151a;
  if (p.y < 0.03) return 0xf8f4ea;
  if (p.z > 0 && Math.abs(p.x) < 0.016) return 0xf8f4ea;
  return 0xc8232c;
};
const knitted = (main) => (ctx) => fairIsle(ctx) ?? main;

/** Tokoh tambahan di dunia acara. Rangkanya sama dengan Mama dan Bapak. */
export const FOLK = {
  ...EVENT_FOLK,
  santa: {
    id: 'santa', name: 'Santa', signature: 'wave', height: 1.62, skin: 0xe8b795, shoes: 0x17151a,
    hair: 'short', hairColor: 0xf4efe6, beard: true, belly: 0.05, buckle: true, look: { outfit: 'santa', head: 'santa' },
  },
  elfHijau: {
    id: 'elfHijau', name: 'Elf Pipo', signature: 'wave', height: 0.98, skin: 0xe3ad88, shoes: 0xd9352c,
    hair: 'short', hairColor: 0x8a4f24, elfEars: true, look: { outfit: 'elfHijau', head: 'elf' },
  },
  elfMerah: {
    id: 'elfMerah', name: 'Elf Lala', signature: 'wave', height: 0.94, skin: 0xd79d78, shoes: 0x2f8a4a,
    hair: 'long', hairColor: 0xb5562a, elfEars: true, look: { outfit: 'elfMerah', head: 'elf' },
  },
};

/**
 * Setelan Mama dan Bapak.
 * shirt: warna atasan, sleeve: warna lengan, long: lengan panjang,
 * cuff: warna ujung lengan, legs: warna celana, shin: warna betis (celana pendek), skirt: warna rok.
 */
const NATAL_OUTFITS = [
  { id: 'natal', label: 'Sweter Natal', event: true, shirt: knitted(0xb8232f), sleeve: knitted(0xb8232f), long: true, cuff: [0, 0x2f7d46], legs: JEANS, neck: 0x2f7d46 },
  { id: 'santa', label: 'Baju Santa', event: true, shirt: santaCoat, sleeve: 0xc8232c, long: true, cuff: [0xf8f4ea, 0xf8f4ea], legs: 0xc8232c, neck: 0xf8f4ea, flare: 0.15 },
];

const elfOutfit = (id, main, accent) => ({
  id, label: 'Elf', shirt: ({ p }) => (Math.abs(p.y - TOP * 0.3) < 0.014 ? 0x5a3418 : p.y < 0.03 ? accent : main), sleeve: main, long: true,
  cuff: [0, accent], legs: ({ row }) => (Math.floor(row / 2) % 2 ? accent : 0xf8f4ea), neck: accent, flare: 0.17,
});

const OUTFITS = {
  ...GUEST_SUITS,
  ...Object.fromEntries(Object.entries(FOLK_SUITS).map(([id, suit]) => [id, [suit]])),
  santa: [NATAL_OUTFITS[1]],
  elfHijau: [elfOutfit('elfHijau', 0x2f8a4a, 0xd9352c)],
  elfMerah: [elfOutfit('elfMerah', 0xc8303a, 0x2f8a4a)],
  mama: [
    ...NATAL_OUTFITS,
    {
      id: 'marun', label: 'Marun renda',
      shirt: ({ p, a, row, col }) => (p.y > TOP * 0.56 + Math.sin(a * 12) * 0.008 ? ((row + col) % 3 === 0 ? 0x352329 : 0x161114) : 0x7c1628),
      sleeve: 0x7c1628, cuff: [0, 0x161114], legs: BLACK, neck: 0x161114,
    },
    { id: 'daster', label: 'Daster bunga', shirt: flowers(0xf29ab0, 0xf8f4ea), sleeve: flowers(0xf29ab0, 0xf8f4ea), cuff: [0, 0xe77c97], skirt: flowers(0xf29ab0, 0xf8f4ea), legs: 'skin', neck: 0xe77c97, flare: 0.14 },
    { id: 'kebaya', label: 'Kebaya batik', shirt: () => 0x1d8a7e, sleeve: 0x1d8a7e, long: true, cuff: [0, 0xf5c518], skirt: batik, legs: 'skin', neck: 0xf5c518, flare: 0.13 },
    { id: 'kaus', label: 'Kaus kuning', shirt: ({ row }) => (row < 3 ? 0xd9a90f : 0xf5c518), sleeve: 0xf5c518, cuff: [0, 0xd9a90f], legs: JEANS, neck: 0xd9a90f, flare: 0.13 },
    { id: 'kardigan', label: 'Kardigan', shirt: ({ p }) => (p.z > 0 && Math.abs(p.x) < 0.035 ? 0xf8f4ea : 0xc86a8a), sleeve: 0xc86a8a, long: true, cuff: [0, 0xa84e70], legs: BLACK, neck: 0xa84e70 },
    { id: 'gaunBiru', label: 'Gaun biru', shirt: ({ row }) => (row % 7 === 0 ? 0x4c78c9 : 0x2f5cb2), sleeve: 0x2f5cb2, cuff: [0, 0xf8f4ea], skirt: ({ row }) => (row % 7 === 0 ? 0x4c78c9 : 0x2f5cb2), legs: 'skin', neck: 0xf8f4ea, flare: 0.14 },
    ...EVENT_SUITS.mama,
  ],
  bapak: [
    ...NATAL_OUTFITS,
    {
      id: 'polo', label: 'Polo cokelat',
      shirt: ({ p }) => {
        if (p.z > 0 && Math.abs(p.x) < 0.017 && p.y > TOP * 0.62) return 0x77695d;
        if (p.z > 0 && p.x > 0.04 && p.x < 0.1 && p.y > TOP * 0.44 && p.y < TOP * 0.68) return 0x7f7165;
        return 0x8e7f72;
      },
      sleeve: 0x8e7f72, cuff: [0xe9dcc0, 0xc62c33], legs: JEANS, collar: true,
    },
    { id: 'batik', label: 'Kemeja batik', shirt: batik, sleeve: batik, long: true, cuff: [0, 0xe0b56a], legs: BLACK, collar: false, neck: 0xe0b56a },
    { id: 'merahPutih', label: 'Jersey merah putih', shirt: ({ n }) => (n.y > -0.2 && n.z < 0.5 ? 0xd92a35 : n.z > 0.5 && n.y > 0 ? 0xd92a35 : 0xf6f2e8), sleeve: 0xd92a35, cuff: [0, 0xf6f2e8], legs: 0xf6f2e8, shin: 'skin', neck: 0xf6f2e8 },
    { id: 'kemeja', label: 'Kemeja biru', shirt: ({ p }) => (p.z > 0 && Math.abs(p.x) < 0.012 ? 0x5e88b8 : 0x79a4d0), sleeve: 0x79a4d0, long: true, cuff: [0, 0x5e88b8], legs: KHAKI, collar: true, collarColor: [0x79a4d0, 0x79a4d0] },
    { id: 'sweter', label: 'Sweter belang', shirt: ({ row }) => (Math.floor(row / 4) % 2 ? 0x2c6e8f : 0xf4ead2), sleeve: ({ row }) => (Math.floor(row / 4) % 2 ? 0x2c6e8f : 0xf4ead2), long: true, cuff: [0, 0x2c6e8f], legs: JEANS, neck: 0x2c6e8f },
    { id: 'kausHitam', label: 'Kaus hitam', shirt: () => 0x222026, sleeve: 0x222026, cuff: [0, 0x34323a], legs: KHAKI, shin: 'skin', neck: 0x34323a },
    ...EVENT_SUITS.bapak,
  ],
};

/**
 * Bentuk badan, dikalikan ke ukuran biasa: torso lebar badan, belly tebal perut, limb tebal lengan dan kaki,
 * face lebar muka. Tokoh tanpa `build` memakai ukuran biasa.
 */
const NORMAL_BUILD = { torso: 1, belly: 1, limb: 1, face: 1 };

const NECK_ITEMS = [
  { id: 'none', label: 'Tanpa kalung' },
  { id: 'pearl', label: 'Kalung mutiara' },
  { id: 'gold', label: 'Kalung emas' },
  { id: 'scarf', label: 'Syal' },
  { id: 'scarfNatal', label: 'Syal Natal' },
  { id: 'tie', label: 'Dasi' },
  { id: 'bow', label: 'Dasi kupu-kupu' },
];

const STITCH = { w: 0.022, h: 0.0195, depth: 0.016 };
// Tokoh figuran (Santa, elf) jarang dilihat dari dekat, jadi rajutannya sedikit lebih besar dan jumlahnya lebih sedikit.
const FIGURE_STITCH = { w: 0.027, h: 0.024, depth: 0.018 };
const BLACK_HAIR = 0x17130f;
const HAIR = BLACK_HAIR;

const NUMERIC = ['y', 'lean', 'roll', 'twist', 'hp', 'hy', 'hr', 'lf', 'la', 'lt', 'le', 'rf', 'ra', 'rt', 're', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'cake', 'lookWeight', 'reach', 'sway'];

const smooth = (a, b, t) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

function base(o, m, t) {
  o.y = m.hipY + Math.sin(t * 1.9) * 0.002;
  o.lean = 0;
  o.roll = 0;
  o.twist = 0;
  o.hp = 0;
  o.hy = 0;
  o.hr = 0;
  o.lf = 0.04;
  o.la = 0.14;
  o.lt = 0;
  o.le = 0.16;
  o.rf = 0.04;
  o.ra = 0.14;
  o.rt = 0;
  o.re = 0.16;
  o.lx = -m.footX;
  o.ly = 0;
  o.lz = 0;
  o.rx = m.footX;
  o.ry = 0;
  o.rz = 0;
  o.cake = 0;
  o.lookWeight = 1;
  o.reach = 0;
  o.sway = 0;
}

/** Duduk di tikar seperti boneka: lutut ditekuk, tangan di atas lutut. */
function seated(o, m, t) {
  base(o, m, t);
  o.y = m.seatY + Math.sin(t * 1.9) * 0.002;
  o.lean = -0.1;
  o.hp = 0.04;
  o.lx = -m.footX - 0.02;
  o.rx = m.footX + 0.02;
  o.lz = 0.235;
  o.rz = 0.255;
  o.lf = 0.72;
  o.rf = 0.72;
  o.la = 0.12;
  o.ra = 0.12;
  o.le = 0.42;
  o.re = 0.42;
}

/** Bercerita sambil menggerakkan tangan bergantian. */
function tell(from, o, m, t) {
  from(o, m, t);
  const left = 0.5 + 0.5 * Math.sin(t * 2.3);
  const right = 0.5 + 0.5 * Math.sin(t * 2.3 + 2.4);
  o.lf = 0.4 + 0.3 * left;
  o.rf = 0.4 + 0.35 * right;
  o.la = 0.16 + 0.2 * left;
  o.ra = 0.16 + 0.22 * right;
  o.le = 1.0 + 0.45 * left;
  o.re = 1.0 + 0.45 * right;
  o.hp += Math.sin(t * 4.1) * 0.05;
  o.hr = Math.sin(t * 1.7) * 0.06;
}

/** Gelas dipegang di depan dada, lalu diangkat sampai sedotannya ke mulut. */
function sip(from, o, m, t) {
  from(o, m, t);
  const drink = smooth(1, 1.5, t % 5.2) * (1 - smooth(2.7, 3.2, t % 5.2));
  raise(o, smooth(0, 0.4, t), () => place(o, m, 'r', [0.1 - 0.055 * drink, -0.13 + 0.115 * drink, 0.23 + 0.02 * drink], [0.8, -1, 0]));
  o.hp -= 0.1 * drink;
}

/** Tertawa: bahu berguncang, kepala menengadah. */
function laugh(from, o, m, t) {
  from(o, m, t);
  o.y += Math.abs(Math.sin(t * 11)) * 0.006;
  o.lean -= 0.06;
  o.hp += 0.18 + Math.sin(t * 11) * 0.035;
  o.hr = Math.sin(t * 2.6) * 0.06;
  o.lf = 0.5;
  o.le = 1.3;
  o.la = 0.05;
}

// ---------- Gaya foto ----------

/** Siapa yang punya jari, hati, dan kue: keluarga dan tamu, bukan warga dunia acara. */
const CAKE_HOLDERS = ['mama', 'bapak', 'josh', 'muel', 'uti'];
const DEFAULT_HANDS = ['jempol', 'jempol'];

const poseBasis = new THREE.Matrix4();
const poseEuler = new THREE.Euler();
const toHand = new THREE.Vector3();
const toPole = new THREE.Vector3();
const upperArm = new THREE.Vector3();
const foreArm = new THREE.Vector3();
const hinge = new THREE.Vector3();

/**
 * Menaruh tangan di satu titik. x dihitung ke luar dari tengah badan (negatif berarti menyilang),
 * y dari puncak bahu, z ke depan. `pole` arah siku menonjol. Hasilnya sudut bahu, putaran lengan, dan siku.
 */
function place(o, m, side, [x, y, z], pole) {
  const a = 0.14;
  const b = 0.152;
  toHand.set(x - m.shoulderX, TOP + y - TOP * 0.82, z);
  const d = Math.min(toHand.length(), a + b - 0.002);
  toHand.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  toPole.set(...pole).addScaledVector(toHand, -toHand.dot(toPole)).normalize();
  upperArm.copy(toHand).multiplyScalar(along).addScaledVector(toPole, Math.sqrt(Math.max(0, a * a - along * along)));
  foreArm.copy(toHand).multiplyScalar(d).sub(upperArm).normalize();
  upperArm.normalize();
  const bend = Math.acos(THREE.MathUtils.clamp(upperArm.dot(foreArm), -1, 1));
  foreArm.addScaledVector(upperArm, -foreArm.dot(upperArm)).normalize();
  upperArm.negate();
  hinge.crossVectors(upperArm, foreArm);
  poseEuler.setFromRotationMatrix(poseBasis.makeBasis(hinge, upperArm, foreArm), 'ZXY');
  o[`${side}f`] = -poseEuler.x;
  o[`${side}t`] = poseEuler.y;
  o[`${side}a`] = poseEuler.z;
  o[`${side}e`] = bend;
}

const ARM_KEYS = ['lf', 'la', 'lt', 'le', 'rf', 'ra', 'rt', 're'];
const restArms = {};
/** Menjalankan `pose` lalu mencampurnya dengan posisi lengan semula: 0 belum terangkat, 1 penuh. */
function raise(o, amount, pose) {
  ARM_KEYS.forEach((k) => (restArms[k] = o[k]));
  pose();
  ARM_KEYS.forEach((k) => (o[k] = restArms[k] + (o[k] - restArms[k]) * amount));
}

const onHip = (o, m, side) => place(o, m, side, [0.135 * m.torso, -0.235, 0.07], [1, 0.1, -0.35]);
/** Berdiri gagah: kaki sedikit lebar, dada maju. */
function firm(o, m, t) {
  base(o, m, t);
  o.lx -= 0.02;
  o.rx += 0.02;
  o.lean = -0.03;
  o.hp = -0.02;
}
/** Berdiri imut: kepala miring, satu kaki terangkat ke belakang. */
function sweet(o, m, t, side = 1) {
  base(o, m, t);
  o.hr = -0.15 * side + Math.sin(t * 2.2) * 0.02;
  o.roll = -0.02 * side;
  const foot = side > 0 ? 'l' : 'r';
  o[`${foot}y`] = 0.07;
  o[`${foot}z`] = -0.09;
}
const bothHands = (o, m, point, pole) => ['l', 'r'].forEach((side) => place(o, m, side, point, pole));
const overHand = (m) => [0.1 + m.shoulderX, TOP + 0.15, 0.16];

/** Gaya foto. Tanpa durasi, jadi ditahan sampai fotonya jadi. */
const PHOTO_POSES = {
  // Gagah
  gayaJempol: {
    hands: ['kepal', 'jempol'],
    fn(o, m, t) {
      firm(o, m, t);
      onHip(o, m, 'l');
      place(o, m, 'r', [0.2 * m.torso, -0.1, 0.27], [0.5, -1, 0]);
    },
  },
  gayaDuaJempol: {
    fn(o, m, t) {
      firm(o, m, t);
      bothHands(o, m, [0.17 * m.torso, -0.08, 0.27], [0.6, -1, 0]);
    },
  },
  gayaDuaJari: {
    hands: ['kepal', 'dua'],
    fn(o, m, t) {
      firm(o, m, t);
      onHip(o, m, 'l');
      place(o, m, 'r', [0.09 + 0.14 * m.torso, 0.05, 0.17], [0.3, -1, -0.25]);
    },
  },
  gayaSilang: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      firm(o, m, t);
      place(o, m, 'l', [-0.06, -0.13, 0.15 * m.belly], [1, -0.5, 0.1]);
      place(o, m, 'r', [-0.05, -0.1, 0.18 * m.belly], [1, -0.5, 0.1]);
      o.hp = 0.03;
    },
  },
  gayaOtot: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      firm(o, m, t);
      const flex = Math.sin(t * 5) * 0.008;
      bothHands(o, m, [0.12 + 0.14 * m.torso, 0.1 + flex, 0.04], [1, -0.35, 0]);
    },
  },
  gayaPinggang: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      firm(o, m, t);
      onHip(o, m, 'l');
      onHip(o, m, 'r');
      o.hp = 0.05;
    },
  },
  gayaMikir: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      firm(o, m, t);
      place(o, m, 'l', [-0.05, -0.17, 0.15 * m.belly], [1, -0.5, 0.1]);
      place(o, m, 'r', [0.05, 0.015, 0.2], [0.5, -1, 0.1]);
      o.hr = -0.07;
    },
  },
  // Imut
  imutDuaJari: {
    hands: ['kepal', 'dua'],
    wink: 1,
    fn(o, m, t) {
      sweet(o, m, t);
      onHip(o, m, 'l');
      place(o, m, 'r', [0.215, 0.07, 0.16], [0.6, -1, 0]);
    },
  },
  imutEmpatJari: {
    hands: ['dua', 'dua'],
    fn(o, m, t) {
      sweet(o, m, t);
      bothHands(o, m, [0.215, 0.07, 0.16], [0.6, -1, 0]);
    },
  },
  imutPipi: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      sweet(o, m, t, -1);
      bothHands(o, m, [0.12, 0.085, 0.2], [0.7, -1, 0]);
    },
  },
  // Hari Ayah: Bapak memegang joran dengan dua tangan, lalu menariknya ke atas.
  mancing: {
    hands: ['kepal', 'kepal'],
    rod: 'wait',
    fn(o, m, t) {
      firm(o, m, t);
      bothHands(o, m, [0.04, -0.04, 0.25], [1, -0.6, 0]);
    },
  },
  tarikPancing: {
    hands: ['kepal', 'kepal'],
    rod: 'pull',
    fn(o, m, t) {
      firm(o, m, t);
      o.lean = -0.08;
      bothHands(o, m, [0.04, 0.06, 0.22], [1, -0.6, 0]);
    },
  },
  // Hari Ibu: Mama memeluk buket bunga di depan dada sambil tersenyum.
  pelukBunga: {
    hands: ['kepal', 'kepal'],
    bouquet: true,
    fn(o, m, t) {
      sweet(o, m, t);
      bothHands(o, m, [0.05, -0.1, 0.21], [1, -0.6, 0]);
    },
  },
  imutHati: {
    hands: ['kepal', 'kepal'],
    heart: () => [0, TOP - 0.02, 0.27],
    fn(o, m, t) {
      sweet(o, m, t);
      bothHands(o, m, [0.065, -0.07, 0.23], [1, -0.6, 0]);
    },
  },
  imutSaranghae: {
    hands: ['kepal', 'kepal'],
    heart: overHand,
    fn(o, m, t) {
      sweet(o, m, t, -1);
      onHip(o, m, 'l');
      place(o, m, 'r', [0.1 + m.shoulderX, 0.05, 0.15], [0.6, -1, 0]);
    },
  },
  imutDagu: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      sweet(o, m, t);
      bothHands(o, m, [0.045, 0.02, 0.2], [0.8, -1, 0]);
    },
  },
  imutLambai: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      sweet(o, m, t, -1);
      onHip(o, m, 'l');
      place(o, m, 'r', [0.25 + Math.sin(t * 8) * 0.03, 0.11, 0.08], [1, -0.6, 0]);
    },
  },
};

const styleNames = (prefix) => Object.keys(PHOTO_POSES).filter((name) => name.startsWith(prefix));
/** Pilihan gaya foto: gagah untuk laki-laki, imut untuk perempuan. */
export const PHOTO_STYLES = { gagah: styleNames('gaya'), imut: styleNames('imut') };

const POSES = {
  ...PHOTO_POSES,
  /** Memegang kue sepanjang pesta. */
  tiupLilin: {
    fn(o, m, t) {
      POSES.cake.fn(o, m, Math.min(t, 3));
      o.y += Math.sin(t * 1.9) * 0.002;
    },
  },
  idle: { fn: base },
  walk: {
    fn(o, m, t, ctx) {
      base(o, m, t);
      const { feet, phase, reach, effort } = ctx.walk;
      ['l', 'r'].forEach((key, i) => {
        o[`${key}x`] += feet[i].x;
        o[`${key}y`] = feet[i].y;
        o[`${key}z`] = feet[i].z;
      });
      // Badan paling rendah saat kedua kaki menapak, paling tinggi saat satu kaki lurus di bawahnya.
      const swing = Math.cos(phase * Math.PI * 2) * effort;
      const leg = m.hipY - m.footH;
      const drop = leg - Math.sqrt(Math.max(0.01, leg * leg - (reach * effort) ** 2));
      o.y -= 0.004 + drop * (0.62 + 0.38 * Math.cos(phase * Math.PI * 4 - 0.5));
      o.lean = 0.03 * effort;
      o.sway = -Math.sin(phase * Math.PI * 2 + 0.3) * 0.008 * effort;
      o.twist = swing * 0.07;
      o.lf = 0.04 - swing * 0.36;
      o.rf = 0.04 + swing * 0.36;
      o.le = 0.16 + 0.2 * effort + Math.max(0, -swing) * 0.18;
      o.re = 0.16 + 0.2 * effort + Math.max(0, swing) * 0.18;
      o.lookWeight = 0.4;
    },
  },
  wave: {
    duration: 2.4,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.3, t) * (1 - smooth(2.05, 2.4, t));
      o.rf = 0.2 * up + 0.04;
      o.ra = 0.14 + 2.3 * up;
      o.re = 0.16 + (0.5 + Math.sin(t * 10) * 0.32) * up;
      o.hr = -0.1 * up;
      o.roll = -0.012 * up;
    },
  },
  thumbs: {
    duration: 3.4,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.35, t) * (1 - smooth(3, 3.4, t));
      const pump = Math.sin(t * 6) * 0.06 * up;
      o.lf = 0.04 + 0.42 * up;
      o.rf = 0.04 + 0.42 * up;
      o.la = 0.14 + 0.2 * up;
      o.ra = 0.14 + 0.2 * up;
      o.le = 0.16 + (1.3 + pump) * up;
      o.re = 0.16 + (1.3 - pump) * up;
      o.hr = 0.09 * up;
      o.hp = 0.04 * up;
    },
  },
  cake: {
    duration: 7,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.4, t) * (1 - smooth(6.5, 7, t));
      o.lf = 0.04 + 0.62 * up;
      o.rf = 0.04 + 0.62 * up;
      o.la = 0.14 + 0.1 * up;
      o.ra = 0.14 + 0.1 * up;
      o.le = 0.16 + 0.84 * up;
      o.re = 0.16 + 0.84 * up;
      o.hp = -0.2 * up;
      o.cake = up;
    },
  },
  dance: {
    duration: 4.2,
    fn(o, m, t) {
      base(o, m, t);
      const beat = Math.sin(t * 6.4);
      o.y += Math.abs(beat) * 0.016 - 0.012;
      o.roll = beat * 0.055;
      o.twist = beat * 0.18;
      o.hr = -beat * 0.09;
      o.lf = 0.3;
      o.rf = 0.3;
      o.la = 1.1 + beat * 0.7;
      o.ra = 1.1 - beat * 0.7;
      o.le = 0.8;
      o.re = 0.8;
      o.lookWeight = 0.5;
    },
  },
  // Duduk di sofa seperti boneka: paha rata di atas bantal, lutut di tepi, kaki menggantung
  // dan sesekali berayun pelan. ctx.seatY adalah tinggi permukaan bantal.
  sofa: {
    fn(o, m, t, ctx) {
      base(o, m, t);
      // Pinggul = permukaan bantal + tebal paha (0.058) + jarak sendi paha ke pinggul (0.015).
      o.y = (ctx.seatY ?? 0.3) + 0.073;
      o.lean = -0.16;
      o.hp = 0.06;
      const sway = Math.sin(t * 1.7) * 0.018;
      o.lx = -m.footX - 0.012;
      o.rx = m.footX + 0.012;
      o.ly = o.y - 0.26;
      o.ry = o.y - 0.26;
      o.lz = 0.23 + sway;
      o.rz = 0.23 - sway;
      o.lf = 0.55;
      o.rf = 0.55;
      o.la = 0.1;
      o.ra = 0.1;
      o.le = 0.55;
      o.re = 0.55;
    },
  },
  // ---------- Duduk lesehan dan kegiatan santai di luar rumah (hangout.js) ----------
  lesehan: {
    fn(o, m, t) {
      seated(o, m, t);
      o.hr = Math.sin(t * 0.7) * 0.03;
    },
  },
  lesehanCerita: { fn: (o, m, t) => tell(seated, o, m, t) },
  cerita: { fn: (o, m, t) => tell(base, o, m, t) },
  lesehanMinum: { prop: 'cup', fn: (o, m, t) => sip(seated, o, m, t) },
  minum: { prop: 'cup', duration: 5.2, fn: (o, m, t) => sip(base, o, m, t) },
  ketawa: { fn: (o, m, t) => laugh(base, o, m, t) },
  lesehanKetawa: { fn: (o, m, t) => laugh(seated, o, m, t) },
  // Mengangkat HP di depan muka dengan dua tangan.
  foto: {
    prop: 'phone',
    hands: ['kepal', 'kepal'],
    duration: 3.4,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.45, t) * (1 - smooth(2.9, 3.4, t));
      raise(o, up, () => bothHands(o, m, [0.06, 0.085, 0.245], [0.8, -1, 0]));
      o.lean = 0.06 * up;
      o.hr = Math.sin(t * 2.2) * 0.04 * up;
      o.rz = -0.06 * up;
    },
  },
  // Ancang-ancang ke belakang, lalu melempar dari atas bahu. Bola lepas di detik 0.75.
  lempar: {
    duration: 1.5,
    fn(o, m, t) {
      base(o, m, t);
      const wind = smooth(0, 0.5, t) * (1 - smooth(0.58, 0.78, t));
      const swing = smooth(0.58, 0.78, t) * (1 - smooth(1.05, 1.5, t));
      o.rf = 0.04 + 1.5 * swing;
      o.re = 0.16 + 0.1 * swing;
      // Tangan ditarik ke samping belakang kepala, sikunya keluar.
      raise(o, wind, () => place(o, m, 'r', [m.shoulderX + 0.17, 0.12, -0.04], [1, -0.4, -0.2]));
      o.lf = 0.04 + 0.7 * wind - 0.3 * swing;
      o.twist = -0.3 * wind + 0.3 * swing;
      o.lean = -0.1 * wind + 0.14 * swing;
      o.lz = 0.06 * (wind + swing);
      o.rz = -0.09 * (wind + swing);
      o.y -= 0.012 * (wind + swing);
    },
  },
  clap: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      base(o, m, t);
      const open = Math.abs(Math.sin(t * 7));
      bothHands(o, m, [0.036 + open * 0.1, -0.08, 0.235], [1, -0.7, 0]);
      o.y += Math.abs(Math.sin(t * 3.5)) * 0.008;
      o.hp = 0.08;
    },
  },
  // Salaman: kedua tangan ditangkupkan di dada sambil sedikit membungkuk.
  salam: {
    hands: ['kepal', 'kepal'],
    duration: 3,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.35, t) * (1 - smooth(2.6, 3, t));
      const bow = smooth(0.4, 0.9, t) * (1 - smooth(1.7, 2.3, t));
      raise(o, up, () => bothHands(o, m, [0.034, -0.07, 0.22], [1, -0.7, 0]));
      o.lean = 0.16 * bow;
      o.hp = -0.22 * bow;
    },
  },
  umbrella: {
    hands: ['kepal', 'kepal'],
    fn(o, m, t) {
      base(o, m, t);
      place(o, m, 'r', [m.shoulderX + 0.07, -0.02, 0.2], [0.5, -1, 0]);
      o.hp = 0.06 + Math.sin(t * 1.4) * 0.02;
    },
  },
  point: {
    duration: 2.4,
    fn(o, m, t) {
      base(o, m, t);
      const up = smooth(0, 0.25, t) * (1 - smooth(2, 2.4, t));
      o.rf = 0.04 + 1.05 * up + Math.sin(t * 9) * 0.05 * up;
      o.ra = 0.14 - 0.08 * up;
      o.re = 0.16 - 0.06 * up;
      o.hp = -0.22 * up;
    },
  },
  shakeHand: {
    duration: 4.2,
    fn(o, m, t) {
      base(o, m, t);
      const down = smooth(0, 0.5, t) * (1 - smooth(3.7, 4.2, t));
      // Berlutut satu kaki, badan sedikit condong, tangan kiri menyambut kaki anjing.
      o.y = m.hipY * (1 - 0.56 * down);
      // Badan tetap tegak supaya kepala berada di atas kepala anjing, tidak bertabrakan.
      o.lean = 0.1 * down;
      o.hp = -0.42 * down;
      o.lz = 0.1 * down;
      o.rz = -0.17 * down;
      o.rf = 0.04 + 0.1 * down;
      o.lookWeight = 1 - down;
      o.reach = down;
    },
  },
  pat: {
    fn(o, m, t) {
      base(o, m, t);
      const down = smooth(0, 0.5, t);
      o.y = m.hipY * (1 - 0.36 * down);
      o.lean = 0.14 * down;
      o.hp = -0.46 * down;
      o.lz = 0.1 * down;
      o.rz = -0.15 * down;
      o.lf = 0.04 + 0.2 * down;
      o.le = 0.16 + 0.5 * down;
      o.lookWeight = 0;
      o.reach = down;
    },
  },
};

export class Person {
  constructor(data, quality) {
    this.data = data;
    this.id = data.id;
    this.name = data.name;
    this.isDog = false;
    this.idlePose = 'idle';
    this.favourites = ['idle', 'idle', 'idle', 'wave', data.signature, 'dance'];
    this.quality = quality;
    this.stitch = data.look ? FIGURE_STITCH : STITCH;
    // Helai rambut tipis dan rebah, jadi satu tingkat lebih sederhana pun terlihat sama.
    this.hairQuality = quality === 'high' ? 'medium' : 'low';
    this.root = new THREE.Group();
    this.root.scale.setScalar(data.height);
    this.position = this.root.position;
    this.yaw = 0;
    this.speed = 0;
    this.build = { ...NORMAL_BUILD, ...data.build };
    this.radius = data.height * 0.17 * Math.min(this.build.torso, 1.15);
    this.walkSpeed = 0.74;
    this.runSpeed = 1.25;
    const { torso, limb } = this.build;
    this.m = { hipY: 0.425, footX: 0.07 * torso, footH: 0.04, seatY: 0.058 * limb + 0.018, shoulderX: 0.14 * torso, torso, belly: this.build.belly };
    // Langkah dihitung dari perpindahan yang sebenarnya, sama seperti anjing (dog/steps.js).
    this.steps = new Steps([{ x: -this.m.footX, z: 0 }, { x: this.m.footX, z: 0 }], Math.random());
    this.gait = { touch: [0, 0.5], duty: 0.58, reach: 0.11, lift: 0.04 };
    this.velocity = { lastX: 0, lastZ: 0, lastYaw: 0, ready: false };

    this.poseName = 'idle';
    this.poseTime = Math.random() * 5;
    this.prevName = 'idle';
    this.prevTime = 0;
    this.blend = 1;
    this.a = {};
    this.b = {};
    this.o = {};
    NUMERIC.forEach((k) => {
      this.a[k] = 0;
      this.b[k] = 0;
      this.o[k] = 0;
    });
    this.ctx = { walk: { feet: this.steps.feet, phase: 0, reach: 0.11, effort: 0 } };

    this.lookPoint = null;
    this.lookOverride = null;
    /** Sasaran tangan: objek yang dikejar, lengan (0 kiri, 1 kanan), tinggi tambahan, dan ayunan. */
    this.reach = null;
    this.lookYaw = new Spring(20, 7);
    this.lookPitch = new Spring(20, 7);
    this.eyeYaw = new Spring(170, 22);
    this.eyePitch = new Spring(170, 22);
    this.blinkTimer = 2 + Math.random() * 3;
    this.blinkT = 1;
    this.brain = { mode: 'rest', timer: 4 + Math.random() * 4, target: new THREE.Vector3(), then: null, faceYaw: 0, manual: false };

    coarse = data.coarse ?? 1;
    this.#build();
    coarse = 1;
  }

  setPose(name) {
    if (this.poseName === name) {
      if (POSES[name].duration) this.poseTime = 0;
      return;
    }
    // Peralihan yang dipotong peralihan lain dimulai dari bentuk badan yang terakhir terlihat.
    this.held = this.blend < 1;
    if (this.held) NUMERIC.forEach((k) => (this.a[k] = this.o[k]));
    this.prevName = this.poseName;
    this.prevTime = this.poseTime;
    this.poseName = name;
    this.poseTime = 0;
    this.blend = 0;
    if (name === 'walk') this.steps.reset();
  }

  express() {}

  /** Semua bagian yang bisa bergerak sendiri, untuk menyatukan sisanya (yarn/fuse.js) pada tokoh figuran. */
  get joints() {
    return { body: this.body, hips: this.hips, torso: this.torso, head: this.head, eyes: this.eyes, arms: this.arms, legs: this.legs, cake: this.cake, flames: this.flames, props: this.props, hands: this.arms.map(({ thumb, fingers }) => [thumb, fingers]), heart: this.heart, watch: this.watch, skirts: this.skirts };
  }

  /** Payung rajut belang-belang untuk permainan Hujan. */
  setUmbrella(on) {
    if (on && !this.umbrella) {
      const group = joint(this.torso, this.m.shoulderX + 0.07, TOP - 0.02, 0.2);
      // Gagangnya digenggam tangan kanan, miring sedikit supaya kepala tetap terlindung.
      group.rotation.z = 0.2;
      group.rotation.x = -0.1;
      const colors = [0xd9403b, 0xf5c518, 0x1d8a7e, 0xf0aeb4];
      const canopy = new Loft([
        { p: [0, 0.54, 0], rx: 0.4 },
        { p: [0, 0.64, 0], rx: 0.27 },
        { p: [0, 0.72, 0], rx: 0.04 },
      ], { capStart: 0, capEnd: 0.8, side: [1, 0, 0], bump: (s, a) => Math.abs(Math.sin(a * 4)) * 0.06 * (1 - s) });
      piece(group, canopy, ({ a }) => colors[Math.floor(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 2)) % 4], this.quality, { w: 0.03, h: 0.026, depth: 0.016 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.8, 6), new THREE.MeshStandardMaterial({ color: 0x5e3218, roughness: 0.6 }));
      pole.position.y = 0.28;
      group.add(pole);
      this.umbrella = group;
    }
    if (this.umbrella) this.umbrella.visible = on;
  }

  /** Helm astronaut untuk dunia bulan. */
  setHelmet(on) {
    if (on && !this.helmet) this.helmet = buildHelmet(this.head, 0.3, new THREE.Vector3(0, 0.02, 0.01));
    if (this.helmet) this.helmet.visible = on;
  }

  get poseFinished() {
    const duration = POSES[this.poseName].duration;
    return duration ? this.poseTime >= duration : false;
  }

  headWorld(target) {
    return this.head.getWorldPosition(target);
  }

  chestWorld(target) {
    return this.torso.getWorldPosition(target);
  }

  #part(parent, loft, paint, extra = {}) {
    const group = new THREE.Group();
    group.add(coreMesh(loft, { paint, darken: 0.62, inset: 0.004, rows: 24, sides: 16 }));
    group.add(knit(loft, { ...this.stitch, stitch: 'v', paint, quality: this.quality, variance: 0.04, ...extra }));
    parent.add(group);
    return group;
  }

  #build() {
    /** Rok berdiri dan kain di pangkuan, dari semua baju yang pernah dipakai. */
    this.skirts = { standing: [], lap: [] };
    const d = this.data;
    const isMama = d.hair === 'long';
    const body = joint(this.root);
    const hips = joint(body, 0, this.m.hipY, 0);
    const torso = joint(hips);
    this.body = body;
    this.hips = hips;
    this.torso = torso;

    const skin = () => d.skin;
    const { limb } = this.build;
    const top = TOP;

    // Leher dan kepala
    this.#part(torso, new Loft([
      { p: [0, top - 0.02, 0], rx: 0.048 },
      { p: [0, top + 0.05, 0], rx: 0.044 },
    ].concat([{ p: [0, top + 0.08, 0.002], rx: 0.044 }]), { capStart: 0, capEnd: 0 }), skin, { w: 0.02, h: 0.02, depth: 0.012 });

    const headR = [0.175, 0.178, 0.165];
    const head = joint(torso, 0, top + 0.215, 0.008);
    this.head = head;
    head.scale.x = this.build.face;
    const faceBlush = ({ p, rand }) => {
      if (p.z > headR[2] * 0.42 && p.y < -0.018 && p.y > -0.064 && Math.abs(p.x) > 0.082 && Math.abs(p.x) < 0.128 && rand() > 0.2) return isMama ? 0xdc8c84 : 0xdb9a84;
      return d.skin;
    };
    const headLoft = new Loft([
      { p: [0, 0, -headR[2] * 0.5], rx: headR[0] * 0.88, ry: headR[1] * 0.88 },
      { p: [0, 0, 0], rx: headR[0], ry: headR[1] },
      { p: [0, -0.008, headR[2] * 0.5], rx: headR[0] * 0.88, ry: headR[1] * 0.88 },
    ], { capStart: 0.9, capEnd: 0.8 });
    this.#part(head, headLoft, faceBlush);

    // Wajah
    // Permukaan depan kepala ada sedikit di depan jari-jari karena bentuknya lonjong.
    const faceZ = headR[2] * 0.5 + 0.8 * headR[0] * 0.88;
    const eyeZ = faceZ - 0.024;
    this.eyes = [-1, 1].map((sign) => createEye(head, sign * 0.066, 0.016, eyeZ, 0.027));
    const nose = knitBall(0.022, { color: d.skin, w: 0.016, h: 0.014, depth: 0.009, quality: this.quality, darken: 0.82 });
    nose.position.set(0, -0.022, faceZ + 0.006);
    head.add(nose);
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.0052, 6, 18, Math.PI * 0.9),
      new THREE.MeshStandardMaterial({ color: 0x6e2430, roughness: 0.85 }),
    );
    smile.rotation.z = Math.PI + Math.PI * 0.05;
    smile.position.set(0, -0.056, faceZ + 0.002);
    smile.rotation.x = 0.2;
    head.add(smile);
    const browMaterial = new THREE.MeshStandardMaterial({ color: d.hairColor ?? HAIR, roughness: 0.9 });
    [-1, 1].forEach((sign) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 3, 6), browMaterial);
      brow.rotation.z = Math.PI / 2 + sign * 0.14;
      brow.position.set(sign * 0.066, 0.064, eyeZ + 0.002);
      head.add(brow);
    });
    [-1, 1].forEach((sign) => {
      const ear = knitBall(0.03, { color: d.skin, w: 0.018, h: 0.016, depth: 0.01, quality: this.quality, darken: 0.75 });
      ear.position.set(sign * headR[0] * 1.0, -0.006, 0);
      head.add(ear);
    });

    // Rambut dikumpulkan di grup sendiri, supaya bisa disembunyikan saat memakai kerudung.
    this.hair = joint(head);
    this.#buildHair(this.hair, headR, faceZ, isMama);
    if (d.beard) this.#buildBeard(head, faceZ);
    if (d.elfEars) this.#buildElfEars(head, headR);

    if (!isMama && !d.beard && !d.elfEars && !d.smooth) {
      // Kumis
      const mustache = new Loft([
        { p: [-0.038, 0, 0], rx: 0.006, ry: 0.006 },
        { p: [0, 0.002, 0], rx: 0.011, ry: 0.011 },
        { p: [0.038, 0, 0], rx: 0.006, ry: 0.006 },
      ], { side: [0, 1, 0], capStart: 0.7, capEnd: 0.7 });
      const lip = new THREE.Group();
      lip.position.set(0, -0.0435, faceZ + 0.008);
      lip.add(coreMesh(mustache, { paint: () => HAIR, darken: 1, rows: 16, sides: 8, castShadow: false, inset: 0 }));
      head.add(lip);
    }

    // Lengan
    this.arms = [-1, 1].map((side) => {
      const shoulder = joint(torso, side * (0.14 * this.build.torso), top * 0.82, 0);
      shoulder.rotation.order = 'ZXY';
      const a = 0.14;
      const b = 0.13;
      this.#part(shoulder, new Loft([
        { p: [0, -a * 0.6, 0], rx: 0.036 * limb },
        { p: [0, -a, 0], rx: 0.036 * limb },
        { p: [0, -a - 0.008, 0], rx: 0.035 * limb },
      ], { capStart: 0, capEnd: 0.6 }), skin, { w: 0.02, h: 0.02, depth: 0.012, flip: true });
      const elbow = joint(shoulder, 0, -a, 0);
      this.#part(elbow, new Loft([
        { p: [0, 0.01, 0], rx: 0.034 * limb },
        { p: [0, -b * 0.5, 0], rx: 0.032 * limb },
        { p: [0, -b, 0], rx: 0.03 * limb },
      ], { capStart: 0.6, capEnd: 0.4 }), skin, { w: 0.02, h: 0.02, depth: 0.012, flip: true });
      const hand = knitBall(0.04, { color: d.skin, w: 0.018, h: 0.016, depth: 0.011, quality: this.quality, darken: 0.8 });
      hand.position.set(0, -b - 0.022, 0);
      elbow.add(hand);
      // Jempol
      const thumb = new Loft([
        { p: [0, 0, 0.018], rx: 0.015 },
        { p: [0, 0, 0.042], rx: 0.015 },
        { p: [0, 0, 0.066], rx: 0.013 },
      ], { capStart: 0.3, capEnd: 0.8 });
      const thumbGroup = joint(elbow, 0, -b - 0.022, 0);
      this.#part(thumbGroup, thumb, skin, { w: 0.014, h: 0.012, depth: 0.008 });
      // Telunjuk dan jari tengah, hanya terlihat saat bergaya dua jari.
      const fingers = joint(elbow, 0, -b - 0.022, 0);
      if (CAKE_HOLDERS.includes(d.id)) {
        [-1, 1].forEach((way) => this.#part(fingers, new Loft([
          { p: [way * 0.012, -0.02, 0], rx: 0.0125 },
          { p: [way * 0.023, -0.055, 0], rx: 0.0125 },
          { p: [way * 0.035, -0.09, 0], rx: 0.011 },
        ], { capStart: 0.3, capEnd: 0.8 }), skin, { w: 0.012, h: 0.011, depth: 0.007 }));
      }
      fingers.visible = false;
      if (side === 1 && d.id === 'mama') {
        const watch = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.006, 8, 22), new THREE.MeshStandardMaterial({ color: 0xc9c6bf, metalness: 0.85, roughness: 0.3 }));
        watch.rotation.x = Math.PI / 2;
        watch.position.y = -b * 0.86;
        elbow.add(watch);
      }
      if (side === 1 && d.watch) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.034 * limb, 0.0085, 8, 20), new THREE.MeshStandardMaterial({ color: d.watch.band, roughness: 0.7 }));
        band.rotation.x = Math.PI / 2;
        band.position.y = -b * 0.84;
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.034, 0.034), new THREE.MeshPhysicalMaterial({ color: d.watch.face, roughness: 0.2, clearcoat: 1 }));
        face.position.set(0.036 * limb, -b * 0.84, 0);
        elbow.add(band, face);
        this.watch = [band, face];
      }
      return { shoulder, elbow, side, thumb: thumbGroup, fingers };
    });

    // Kaki
    this.legs = [-1, 1].map((side) => {
      const a = 0.19;
      const b = 0.19;
      const hip = joint(hips, side * 0.067 * this.build.torso, -0.015, 0);
      hip.rotation.order = 'ZXY';
      const knee = joint(hip, 0, -a, 0);
      const ankle = joint(knee, 0, -b, 0);
      this.#part(ankle, new Loft([
        { p: [0, -0.016, -0.03], rx: 0.044, ry: 0.024 },
        { p: [0, -0.016, 0.016], rx: 0.046, ry: 0.026 },
        { p: [0, -0.018, 0.058], rx: 0.04, ry: 0.022 },
      ], { capStart: 0.8, capEnd: 0.8 }), typeof d.shoes === 'function' ? d.shoes : () => d.shoes, { w: 0.02, h: 0.018, depth: 0.012 });
      return { hip, knee, ankle, a, b, bend: 1, side };
    });

    this.#buildProps();
    this.wardrobe = new PersonWardrobe(this, d);
    // Baju hari raya (event: true) boleh di urutan mana saja; baju sehari-hari tetap yang dari foto.
    this.everyday = (OUTFITS[d.id].find((o) => !o.event) ?? OUTFITS[d.id][0]).id;
    this.wardrobe.wear('outfit', this.everyday);
    this.cake = CAKE_HOLDERS.includes(d.id) ? this.#buildCake(torso) : null;
    this.heart = CAKE_HOLDERS.includes(d.id) ? this.#buildHeart(torso) : null;
    this.bouquet = null;
    this.rod = null;
    if (d.look) this.wardrobe.apply(d.look);
  }

  /** Benda di tangan kanan yang hanya terlihat saat dipakai: gelas es teh dan HP. */
  #buildProps() {
    this.props = null;
    if (!GUEST_SUITS[this.id]) return;
    // Menempel di badan dan mengikuti tangan (lihat #holdProps), supaya gelas dan HP-nya selalu tegak.
    const cup = joint(this.torso);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.088, 14), new THREE.MeshPhysicalMaterial({ color: 0xf2f8fa, roughness: 0.08, transparent: true, opacity: 0.38 }));
    const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.0275, 0.023, 0.058, 14), new THREE.MeshPhysicalMaterial({ color: 0xc26a1e, roughness: 0.2 }));
    tea.position.y = -0.011;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.17, 6), new THREE.MeshStandardMaterial({ color: 0xd9352c, roughness: 0.6 }));
    straw.position.set(0, 0.046, -0.012);
    straw.rotation.x = -0.3;
    cup.add(glass, tea, straw);

    const phone = joint(this.torso);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.118, 0.012), new THREE.MeshStandardMaterial({ color: this.data.phone ?? 0x2a2a30, roughness: 0.4 }));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 12), new THREE.MeshPhysicalMaterial({ color: 0x101014, roughness: 0.1, clearcoat: 1 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.018, 0.042, 0.008);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false }));
    flash.position.set(0, 0.03, 0.03);
    phone.add(shell, lens, flash);
    this.props = { cup, phone, flash };
    Object.values(this.props).forEach((prop) => (prop.visible = false));
  }

  /** Gelas dan HP mengikuti kepalan tangan kanan tanpa ikut berputar. */
  #holdProps() {
    if (!this.props) return;
    const { cup, phone } = this.props;
    if (!cup.visible && !phone.visible) return;
    const { shoulder, elbow } = this.arms[1];
    v1.set(0, -0.152, 0).applyEuler(elbow.rotation).add(elbow.position).applyEuler(shoulder.rotation).add(shoulder.position);
    cup.position.set(v1.x - 0.05, v1.y + 0.03, v1.z + 0.018);
    phone.position.set(v1.x - 0.06, v1.y + 0.045, v1.z + 0.02);
  }

  #buildBeard(head, faceZ) {
    const white = ({ rand }) => (rand() > 0.8 ? 0xe6dfd2 : 0xfaf6ee);
    const fluffy = { stitch: 'curl', scatter: true, w: 0.03, h: 0.026, depth: 0.03 };
    piece(head, new Loft([
      { p: [0, -0.066, faceZ - 0.075], rx: 0.15, ry: 0.07 },
      { p: [0, -0.14, faceZ - 0.05], rx: 0.125, ry: 0.066 },
      { p: [0, -0.235, faceZ - 0.04], rx: 0.06, ry: 0.04 },
    ], { capStart: 0.3, capEnd: 0.9, side: [1, 0, 0] }), white, this.quality, fluffy);
    // Kumis tebal dua sisi
    [-1, 1].forEach((sign) => piece(head, new Loft([
      { p: [sign * 0.004, -0.044, faceZ + 0.012], rx: 0.018 },
      { p: [sign * 0.045, -0.052, faceZ + 0.004], rx: 0.021 },
      { p: [sign * 0.086, -0.042, faceZ - 0.024], rx: 0.01 },
    ], { capStart: 0.5, capEnd: 0.9, side: [0, 1, 0] }), white, this.quality, { ...fluffy, w: 0.022, h: 0.02, depth: 0.018 }));
  }

  #buildElfEars(head, headR) {
    [-1, 1].forEach((sign) => piece(head, new Loft([
      { p: [sign * headR[0] * 0.92, 0, 0.01], rx: 0.034, ry: 0.016 },
      { p: [sign * headR[0] * 1.26, 0.036, 0], rx: 0.026, ry: 0.013 },
      { p: [sign * headR[0] * 1.56, 0.085, -0.01], rx: 0.006, ry: 0.006 },
    ], { capStart: 0.2, capEnd: 1, side: [0, 1, 0] }), () => this.data.skin, this.quality, { w: 0.018, h: 0.016, depth: 0.01 }));
  }

  #buildHair(head, headR, faceZ, isMama) {
    const HAIR = this.data.hairColor ?? BLACK_HAIR;
    const strand = this.data.hairColor ? new THREE.Color(HAIR).multiplyScalar(0.86).getHex() : 0x2a241d;
    // Topi rambut: bola yang lebih besar dari kepala, berporos di ubun-ubun dan dimiringkan
    // sehingga batas rambut berada di dahi dan menutup seluruh kepala bagian belakang.
    // Kepala lebih lonjong ke arah depan-belakang, jadi rambut juga dibuat lonjong dan digeser ke belakang.
    const { bob, fringe } = this.data;
    const R = headR[0] * 1.08;
    const D = R * 1.26;
    const k = this.data.look ? 1.45 : 1;
    const crown = new THREE.Group();
    crown.position.set(0, 0.012, -0.026);
    crown.rotation.x = -0.42;
    head.add(crown);
    const cap = new Loft(
      [
        { p: [0, R * 0.42, 0], rx: R * 0.88, ry: D * 0.88 },
        { p: [0, R * 0.18, 0], rx: R * 1.0, ry: D * 1.0 },
        { p: [0, -R * 0.1, 0], rx: R * 1.02, ry: D * 1.02 },
      ],
      { capStart: 0.72, capEnd: 0, side: [1, 0, 0] },
    );
    const hairColor = ({ rand }) => (rand() > 0.82 ? strand : HAIR);
    crown.add(coreMesh(cap, { paint: () => HAIR, darken: 0.9, rows: 26, sides: 20, inset: 0.002 }));
    crown.add(
      knit(cap, isMama
        ? { stitch: 'tuft', w: 0.034, h: 0.03, depth: 0.012, flip: true, paint: hairColor, quality: this.hairQuality, seed: 41, variance: 0.1 }
        : { stitch: 'tuft', w: 0.024 * k, h: 0.02 * k, depth: 0.014, droop: 0.1, flip: true, paint: hairColor, quality: this.hairQuality, seed: 41, variance: 0.1 }),
    );

    // Tengkuk: menutup belakang kepala bagian bawah sampai ke leher.
    const nape = new Loft(
      [
        { p: [0, 0.05, -0.098], rx: 0.15, ry: 0.125 },
        { p: [0, -0.055, -0.098], rx: 0.168, ry: 0.134 },
        { p: [0, -0.125, -0.092], rx: 0.13, ry: 0.102 },
      ],
      { capStart: 0.2, capEnd: 0.5, side: [1, 0, 0] },
    );
    head.add(coreMesh(nape, { paint: () => HAIR, darken: 0.9, rows: 18, sides: 16, inset: 0.002 }));
    head.add(knit(nape, { stitch: 'tuft', w: 0.024 * k, h: 0.021 * k, depth: 0.014, droop: 0.1, flip: true, paint: hairColor, quality: this.hairQuality, seed: 61, variance: 0.1 }));

    if (isMama) {
      // Rambut panjang di belakang dan di kedua sisi wajah, dengan belahan tengah.
      const longHair = (stations, seed) => {
        const loft = new Loft(stations, { capStart: 0, capEnd: 0.8 });
        head.add(coreMesh(loft, { paint: () => HAIR, darken: 0.85, rows: 16, sides: 12 }));
        head.add(knit(loft, { stitch: 'tuft', w: 0.032, h: 0.04, depth: 0.013, flip: true, quality: this.hairQuality, seed, variance: 0.1, paint: hairColor }));
      };
      longHair([
        { p: [0, 0.07, -0.16], rx: 0.175, ry: 0.085 },
        { p: [0, bob ? -0.09 : -0.15, -0.178], rx: 0.175, ry: 0.06 },
        { p: [0, bob ? -0.215 : -0.34, bob ? -0.15 : -0.135], rx: bob ? 0.155 : 0.135, ry: bob ? 0.042 : 0.03 },
      ], 43);
      [-1, 1].forEach((sign) => longHair([
        { p: [sign * 0.156, 0.09, 0.05], rx: 0.036, ry: 0.06 },
        { p: [sign * 0.176, -0.08, 0.03], rx: 0.04, ry: 0.058 },
        { p: [sign * (bob ? 0.166 : 0.15), bob ? -0.2 : -0.25, bob ? 0.012 : -0.005], rx: bob ? 0.036 : 0.03, ry: bob ? 0.05 : 0.04 },
      ], 47 + sign));
      [-1, 1].forEach((sign) => {
        // Poni belah tengah, turun ke pelipis.
        const bang = new Loft([
          { p: [sign * 0.008, 0.135, faceZ - 0.05], rx: 0.03, ry: 0.012 },
          { p: [sign * 0.075, 0.102, faceZ - 0.046], rx: 0.036, ry: 0.014 },
          { p: [sign * 0.14, 0.04, faceZ - 0.09], rx: 0.024, ry: 0.016 },
        ], { capStart: 0.6, capEnd: 0.8, side: [0, 1, 0] });
        head.add(coreMesh(bang, { paint: () => HAIR, darken: 0.9, rows: 14, sides: 10 }));
        head.add(knit(bang, { stitch: 'bar', w: 0.024, h: 0.012, depth: 0.012, quality: this.hairQuality, seed: 53 + sign, variance: 0.1, paint: hairColor }));
      });
      if (bob) return;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.0065, 8, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0x4a4347, roughness: 0.45 }));
      band.position.set(0, 0.03, 0.03);
      band.rotation.x = -0.3;
      head.add(band);
    } else if (fringe) {
      // 'up' disisir naik dan rapi, 'messy' jatuh berantakan ke dahi. Tiap gumpal dirajut sendiri.
      const locks = fringe === 'up'
        ? [-0.1, -0.05, 0, 0.05, 0.1].map((x, i) => ({ from: [x, 0.1, faceZ - 0.075], mid: [x * 1.04, 0.158, faceZ - 0.05 - Math.abs(x) * 0.25], to: [x * 0.9 + 0.012, 0.196 - Math.abs(x) * 0.22, faceZ - 0.105], r: 0.032, seed: 59 + i }))
        : [-0.125, -0.075, -0.028, 0.026, 0.078, 0.126].map((x, i) => ({ from: [x * 0.8, 0.165, faceZ - 0.1], mid: [x, 0.132, faceZ - 0.036 - Math.abs(x) * 0.3], to: [x + [0.02, -0.016, 0.022, 0.028, -0.012, 0.012][i], [0.07, 0.084, 0.07, 0.09, 0.074, 0.06][i], faceZ - 0.028 - Math.abs(x) * 0.46], r: 0.031, seed: 59 + i }));
      locks.forEach(({ from, mid, to, r, seed }) => {
        const lock = new Loft([{ p: from, rx: r, ry: r * 0.66 }, { p: mid, rx: r * 0.96, ry: r * 0.6 }, { p: to, rx: r * 0.5, ry: r * 0.34 }], { capStart: 0.7, capEnd: 1, side: [1, 0, 0] });
        head.add(coreMesh(lock, { paint: () => HAIR, darken: 0.9, rows: 12, sides: 8 }));
        head.add(knit(lock, { stitch: 'tuft', w: 0.022, h: 0.022, depth: 0.014, droop: 0.1, flip: fringe === 'messy', quality: this.hairQuality, seed, variance: 0.1, paint: hairColor }));
      });
    } else {
      // Poni pendek agar dahi tertutup rapi.
      const bang = new Loft([
        { p: [-0.13, 0.08, faceZ - 0.075], rx: 0.03, ry: 0.016 },
        { p: [0, 0.122, faceZ - 0.04], rx: 0.04, ry: 0.02 },
        { p: [0.13, 0.08, faceZ - 0.075], rx: 0.03, ry: 0.016 },
      ], { capStart: 0.8, capEnd: 0.8, side: [0, 1, 0] });
      head.add(coreMesh(bang, { paint: () => HAIR, darken: 0.9, rows: 14, sides: 10 }));
      head.add(knit(bang, { stitch: 'tuft', w: 0.02, h: 0.02, depth: 0.016, droop: 0.2, quality: this.hairQuality, seed: 59, variance: 0.1, paint: hairColor }));
    }
  }

  /** Hati kecil untuk gaya foto. */
  /** Buket bunga rajut, dibuat saat pertama kali dipakai. */
  /** Joran bambu dengan senar, pelampung, dan sandal jepit yang tersangkut. userData: pole, line, float, sandal. */
  #buildRod(torso) {
    const group = joint(torso, 0, TOP - 0.06, 0.25);
    const pole = joint(group, 0, 0, 0);
    const bamboo = new THREE.MeshStandardMaterial({ color: 0xc9a85a, roughness: 0.7 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.8, 8), bamboo);
    stick.position.y = 0.32;
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14), new THREE.MeshStandardMaterial({ color: 0x2f5fa8, roughness: 0.5 }));
    reel.rotation.z = Math.PI / 2;
    reel.position.set(0.03, 0.02, 0);
    const line = joint(pole, 0, 0.72, 0);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 1, 4), new THREE.MeshBasicMaterial({ color: 0xf8f4ea }));
    string.position.y = -0.5;
    const float = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe0303a, roughness: 0.5 }));
    float.position.y = -0.98;
    const sandal = new THREE.Group();
    sandal.position.y = -1.0;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.15), new THREE.MeshStandardMaterial({ color: 0x2b6fb3, roughness: 0.9 }));
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf8f4ea, roughness: 0.8 }));
    strap.position.set(0, 0.008, 0.01);
    strap.rotation.x = -Math.PI / 2;
    sandal.add(sole, strap);
    sandal.rotation.x = Math.PI / 2;
    line.add(string, float, sandal);
    pole.add(stick, reel);
    group.userData = { pole, line, float, sandal };
    return group;
  }

  #buildBouquet(torso) {
    const group = joint(torso, 0, TOP - 0.13, 0.2);
    group.rotation.x = -0.35;
    const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xf3dde4, roughness: 0.8, side: THREE.DoubleSide }));
    wrap.rotation.x = Math.PI;
    wrap.position.y = 0.04;
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 18), new THREE.MeshStandardMaterial({ color: 0xc8323a, roughness: 0.6 }));
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 0.0;
    group.add(wrap, ribbon);
    const colors = [0xe8526c, 0xf5c518, 0xf0aeb4, 0xffffff, 0xe07a3a, 0xc96ad0, 0xe8526c];
    const leaf = new THREE.MeshStandardMaterial({ color: 0x4f8f3a, roughness: 0.8 });
    colors.forEach((color, i) => {
      const a = (i / colors.length) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.055;
      const bloom = knitBall(0.034, { color, w: 0.018, h: 0.016, depth: 0.012, quality: 'low' });
      bloom.position.set(Math.cos(a) * r, 0.19 + (i === 0 ? 0.03 : 0), Math.sin(a) * r * 0.8);
      group.add(bloom);
      const green = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), leaf);
      green.scale.set(1.4, 0.5, 0.8);
      green.position.set(Math.cos(a + 0.4) * 0.07, 0.15, Math.sin(a + 0.4) * 0.06);
      group.add(green);
    });
    group.visible = false;
    return group;
  }

  #buildHeart(torso) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.05);
    shape.bezierCurveTo(-0.075, 0.005, -0.045, 0.06, 0, 0.026);
    shape.bezierCurveTo(0.045, 0.06, 0.075, 0.005, 0, -0.05);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 10 });
    const heart = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xe0455e, roughness: 0.55 }));
    heart.visible = false;
    torso.add(heart);
    return heart;
  }

  #buildCake(torso) {
    const group = joint(torso, 0, 0.13, 0.25 + (this.build.belly - 1) * 0.1);
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.125, 0.012, 4),
      new THREE.MeshStandardMaterial({ color: 0x3a2517, roughness: 0.8 }),
    );
    plate.rotation.y = Math.PI / 4;
    group.add(plate);
    const paint = ({ row }) => (row % 4 < 2 ? 0x4c2d1c : 0xc9b8a4);
    this.#part(group, new Loft([
      { p: [0, 0.008, 0], rx: 0.095 },
      { p: [0, 0.05, 0], rx: 0.095 },
      { p: [0, 0.09, 0], rx: 0.095 },
    ], { side: [1, 0, 0], capStart: 0.05, capEnd: 0.12 }), paint, { w: 0.022, h: 0.014, depth: 0.01 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.096, 0.01, 22), new THREE.MeshStandardMaterial({ color: 0xf2e8cf, roughness: 0.9 }));
    top.position.y = 0.1;
    group.add(top);
    this.flames = [];
    const candleMaterial = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.6 });
    const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xffb13d });
    [-0.034, 0, 0.034].forEach((x, i) => {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.042, 8), candleMaterial);
      candle.position.set(x, 0.126, i === 1 ? 0.016 : -0.006);
      group.add(candle);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), flameMaterial);
      flame.position.set(x, 0.158, i === 1 ? 0.016 : -0.006);
      group.add(flame);
      this.flames.push(flame);
    });
    group.visible = false;
    return group;
  }

  update(dt, time) {
    if (this.props) {
      const { prop } = POSES[this.poseName];
      this.props.cup.visible = prop === 'cup';
      this.props.phone.visible = prop === 'phone';
      this.props.flash.visible = prop === 'phone' && this.poseTime > 1.7 && this.poseTime < 1.84;
    }
    const { hands = DEFAULT_HANDS, heart, bouquet, rod } = POSES[this.poseName];
    if (rod && !this.rod) this.rod = this.#buildRod(this.torso);
    if (this.rod) {
      this.rod.visible = Boolean(rod);
      if (rod) {
        // Joran condong ke depan dan sedikit naik turun. Saat ditarik, joran naik dan sandal ikut terangkat.
        const pull = rod === 'pull' ? smooth(0, 0.6, this.poseTime) : 0;
        const { pole, line, float, sandal } = this.rod.userData;
        pole.rotation.x = 1.05 - pull * 0.75 + (rod === 'wait' ? Math.sin(this.poseTime * 1.6) * 0.03 : 0);
        line.rotation.x = -pole.rotation.x;
        line.scale.y = 1 - pull * 0.55;
        float.visible = !pull;
        sandal.visible = pull > 0.3;
        sandal.rotation.z = Math.sin(this.poseTime * 7) * 0.4 * pull;
      }
    }
    if (bouquet && !this.bouquet) this.bouquet = this.#buildBouquet(this.torso);
    if (this.bouquet) {
      this.bouquet.visible = Boolean(bouquet);
      if (bouquet) this.bouquet.scale.setScalar(smooth(0, 0.5, this.poseTime));
    }
    // Rok yang kaku hanya untuk berdiri. Saat duduk diganti kain yang mengikuti paha.
    const seated = this.poseName === 'sofa' || this.poseName.startsWith('lesehan');
    this.skirts.standing.forEach((skirt) => (skirt.visible = !seated));
    this.skirts.lap.forEach((skirt) => (skirt.visible = seated));
    this.arms.forEach(({ thumb, fingers }, i) => {
      thumb.visible = hands[i] === 'jempol';
      fingers.visible = hands[i] === 'dua';
    });
    if (this.heart) {
      this.heart.visible = Boolean(heart) && this.poseTime > 0.3;
      if (heart) {
        this.heart.position.set(...heart(this.m));
        this.heart.scale.setScalar((heart === overHand ? 0.62 : 1) * (1 + Math.sin(this.poseTime * 5) * 0.08) * smooth(0.3, 0.6, this.poseTime));
      }
    }
    this.poseTime += dt;
    this.prevTime += dt;
    this.blend = Math.min(1, this.blend + dt / 0.45);
    this.#walkCycle(dt);

    POSES[this.poseName].fn(this.b, this.m, this.poseTime, this.ctx);
    let o = this.b;
    if (this.blend < 1) {
      if (!this.held) POSES[this.prevName].fn(this.a, this.m, this.prevTime, this.ctx);
      const u = this.blend * this.blend * (3 - 2 * this.blend);
      NUMERIC.forEach((k) => {
        this.o[k] = this.a[k] + (this.b[k] - this.a[k]) * u;
      });
      o = this.o;
    }
    this.#apply(o, dt, time);
  }

  #walkCycle(dt) {
    const v = this.velocity;
    const { x, z } = this.position;
    const s = Math.sin(this.yaw);
    const c = Math.cos(this.yaw);
    const dx = (x - v.lastX) / Math.max(dt, 1e-3) / this.data.height;
    const dz = (z - v.lastZ) / Math.max(dt, 1e-3) / this.data.height;
    let turn = Math.atan2(Math.sin(this.yaw - v.lastYaw), Math.cos(this.yaw - v.lastYaw)) / Math.max(dt, 1e-3);
    let vx = dx * c - dz * s;
    let vz = dx * s + dz * c;
    if (!v.ready || Math.hypot(vx, vz) > 5 || Math.abs(turn) > 12) vx = vz = turn = 0;
    Object.assign(v, { lastX: x, lastZ: z, lastYaw: this.yaw, ready: true });
    if (this.poseName !== 'walk' && this.prevName !== 'walk') return;
    this.gait.reach = 0.07 + 0.065 * Math.min(1, Math.hypot(vx, vz));
    this.steps.update(dt, vx, vz, turn, this.gait);
    Object.assign(this.ctx.walk, { phase: this.steps.phase, reach: this.gait.reach, effort: this.steps.effort });
  }

  #apply(o, dt, time) {
    this.root.rotation.y = this.yaw;
    this.body.rotation.z = o.roll;
    this.hips.position.y = o.y;
    this.hips.position.x = o.sway;
    this.hips.rotation.x = o.lean;
    this.torso.rotation.y = o.twist;

    // Kepala dan mata mengikuti sasaran
    const point = this.lookOverride ?? this.lookPoint;
    let wantYaw = 0;
    let wantPitch = 0;
    if (point) {
      this.head.getWorldPosition(v1);
      v2.subVectors(point, v1);
      const heading = Math.atan2(v2.x, v2.z) - this.yaw;
      const wrapped = Math.atan2(Math.sin(heading), Math.cos(heading));
      if (Math.abs(wrapped) < 2.2) wantYaw = THREE.MathUtils.clamp(wrapped, -0.8, 0.8) * o.lookWeight;
      wantPitch = THREE.MathUtils.clamp(Math.atan2(v2.y, Math.hypot(v2.x, v2.z)), -0.4, 0.3) * o.lookWeight;
    }
    const yaw = this.lookYaw.step(wantYaw, dt);
    const pitch = this.lookPitch.step(wantPitch, dt);
    this.head.rotation.set(-(o.hp + pitch) - 0, yaw + o.hy - o.twist, o.hr, 'YXZ');

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.5 + Math.random() * 4;
      this.blinkT = 0;
    }
    this.blinkT = Math.min(1, this.blinkT + dt / 0.16);
    const lid = Math.max(0.08, 1 - Math.sin(this.blinkT * Math.PI));
    let eyeX = 0;
    let eyeY = 0;
    if (point) {
      this.head.worldToLocal(v2.copy(point));
      eyeX = THREE.MathUtils.clamp(Math.atan2(v2.x, Math.max(v2.z, 0.05)), -0.6, 0.6);
      eyeY = THREE.MathUtils.clamp(Math.atan2(v2.y, Math.hypot(v2.x, v2.z)), -0.42, 0.42);
    }
    const ex = this.eyeYaw.step(eyeX, dt);
    const ey = this.eyePitch.step(eyeY, dt);
    const { wink } = POSES[this.poseName];
    this.eyes.forEach((eye, i) => {
      eye.scale.y = i === wink && this.poseTime > 0.4 ? 0.08 : lid;
      eye.userData.iris.rotation.set(-ey, ex, 0, 'YXZ');
    });

    // Lengan
    const [left, right] = this.arms;
    left.shoulder.rotation.set(-o.lf, -o.lt, -o.la);
    left.elbow.rotation.x = -o.le;
    right.shoulder.rotation.set(-o.rf, o.rt, o.ra);
    right.elbow.rotation.x = -o.re;
    this.#holdProps();

    // Kue
    if (this.cake) {
      this.cake.visible = o.cake > 0.02;
      this.cake.scale.setScalar(Math.max(o.cake, 0.01));
      this.flames.forEach((flame, i) => {
        flame.scale.set(0.9, 1.2 + Math.sin(time * 19 + i * 2) * 0.32, 0.9);
      });
    }

    // Kaki
    this.root.updateMatrixWorld(true);
    this.#reachOut(o.reach, time);
    const flex = this.poseName === 'walk' ? 0.4 * this.blend : 0;
    this.#foot(this.legs[0], o.lx, o.ly, o.lz, o.lean, this.steps.feet[0].flex * flex);
    this.#foot(this.legs[1], o.rx, o.ry, o.rz, o.lean, this.steps.feet[1].flex * flex);
  }

  // Saat salaman, tangan kiri benar-benar mengikuti kaki anjing yang diangkat.
  #reachOut(weight, time) {
    if (weight < 0.01 || !this.reach) return;
    const { target, arm, lift, pat } = this.reach;
    const { shoulder, elbow } = this.arms[arm];
    const fromX = shoulder.rotation.x;
    const fromZ = shoulder.rotation.z;
    const fromElbow = elbow.rotation.x;
    target.getWorldPosition(v1);
    v1.y += lift + (pat ? Math.abs(Math.sin(time * 7)) * 0.05 : 0);
    this.torso.worldToLocal(v1);
    solveTwoBone({ hip: shoulder, knee: elbow, a: 0.14, b: 0.152, bend: -1 }, v1.x, v1.y, v1.z);
    shoulder.rotation.x = fromX + (shoulder.rotation.x - fromX) * weight;
    shoulder.rotation.z = fromZ + (shoulder.rotation.z - fromZ) * weight;
    elbow.rotation.x = fromElbow + (elbow.rotation.x - fromElbow) * weight;
  }

  #foot(leg, x, y, z, lean, flex) {
    v1.set(x, y + this.m.footH, z);
    this.body.localToWorld(v1);
    this.hips.worldToLocal(v1);
    const phi2 = solveTwoBone(leg, v1.x, v1.y, v1.z);
    leg.ankle.rotation.x = phi2 - lean + flex;
  }
}

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();

/** Isi tiap grup dipindah ke pembungkus, jadi bisa disembunyikan tanpa mengganggu ganti baju. */
function wrap(list, groups) {
  groups.forEach((group) => {
    const inner = new THREE.Group();
    inner.add(...group.children);
    group.add(inner);
    list.push(inner);
  });
}

/** Lemari Mama dan Bapak. Pakaian dibuat saat pertama dipakai lalu disimpan. */
class PersonWardrobe {
  constructor(person, data) {
    this.person = person;
    this.data = data;
    this.outfits = OUTFITS[data.id];
    this.catalog = [
      { slot: 'outfit', title: 'Baju', items: this.outfits },
      { slot: 'neck', title: 'Leher', items: NECK_ITEMS },
      { slot: 'head', title: 'Kepala', items: [...HEADWEAR, ...PEOPLE_HEADWEAR] },
      { slot: 'face', title: 'Kacamata', items: EYEWEAR },
    ];
    this.state = { outfit: 'none', neck: 'none', head: 'none', face: 'none' };
    this.items = new Map();
  }

  apply(look) {
    Object.keys(this.state).forEach((slot) => this.wear(slot, look[slot] ?? 'none'));
  }

  wear(slot, id) {
    const previous = this.state[slot];
    if (previous !== 'none') this.#get(slot, previous).forEach((g) => (g.visible = false));
    this.state[slot] = id;
    if (id !== 'none') this.#get(slot, id).forEach((g) => (g.visible = true));
    // Kerudung menutup seluruh rambut.
    if (slot === 'head') this.person.hair.visible = id !== 'kerudung';
    // Manset lengan panjang menutup jam tangan.
    if (slot === 'outfit') this.person.watch?.forEach((part) => (part.visible = !this.outfits.find((o) => o.id === id).long));
  }

  #get(slot, id) {
    const key = `${slot}:${id}`;
    if (!this.items.has(key)) {
      const person = this.person;
      let built;
      if (slot === 'outfit') built = this.#outfit(this.outfits.find((o) => o.id === id));
      else if (slot === 'neck') built = [this.#neck(id)];
      else if (slot === 'head') built = [buildHat(id, person.head, { hx: 0.175, hy: 0.178, hz: 0.165, quality: person.quality, fit: 1.2, color: this.data.veil })];
      else built = [buildGlasses(id, person.head, person.eyes, 0.027)];
      this.items.set(key, built);
    }
    return this.items.get(key);
  }

  #outfit(o) {
    const { person, data } = this;
    const q = person.quality;
    const groups = [];
    const { torso: wide, belly: deep, limb } = person.build;
    const paintOf = (value) => (typeof value === 'function' ? value : () => (value === 'skin' ? data.skin : value));
    const add = (parent, loft, paint, extra = {}) => {
      groups.push(piece(parent, loft, paint, q, { ...person.stitch, variance: 0.04, ...extra }));
    };

    // Pinggul
    const legs = paintOf(o.legs);
    add(person.hips, new Loft([
      { p: [0, -0.05, 0], rx: 0.112 * wide, ry: 0.082 * deep },
      { p: [0, 0, 0], rx: 0.12 * wide, ry: 0.088 * deep },
      { p: [0, 0.05, 0], rx: 0.118 * wide, ry: 0.086 * deep },
    ], { capStart: 0.5, capEnd: 0.1 }), o.skirt ? paintOf(o.skirt) : legs);

    // Atasan
    const flare = o.flare ?? 0.14;
    // Perut yang lebih tebal digeser ke depan, supaya punggungnya tetap rata.
    const front = (deep - 1) * 0.045;
    add(person.torso, new Loft([
      { p: [0, 0.02, front], rx: flare * wide, ry: flare * 0.76 * deep },
      { p: [0, TOP * 0.5, front], rx: 0.128 * wide, ry: 0.092 * (1 + (deep - 1) * 0.7) },
      { p: [0, TOP * 0.82, 0], rx: 0.122 * wide, ry: 0.088 * (1 + (deep - 1) * 0.35) },
      { p: [0, TOP, 0], rx: 0.085 * (1 + (wide - 1) * 0.6), ry: 0.07 },
    ], { capStart: 0.2, capEnd: 0.5 }), o.shirt);
    if (data.belly) {
      // Perut buncit Santa, lengkap dengan sabuk dan gesper emas.
      add(person.torso, new Loft([
        { p: [0, 0.0, 0.03], rx: 0.15, ry: 0.11 },
        { p: [0, TOP * 0.34, 0.045], rx: 0.168, ry: 0.13 },
        { p: [0, TOP * 0.74, 0.02], rx: 0.13, ry: 0.098 },
      ], { capStart: 0.2, capEnd: 0.4 }), o.shirt);
    }
    if (data.buckle) {
      const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 4), new THREE.MeshPhysicalMaterial({ color: 0xf0b92a, roughness: 0.3, metalness: 0.8 }));
      buckle.rotation.z = Math.PI / 4;
      buckle.position.set(0, TOP * 0.34, 0.188);
      person.torso.add(buckle);
      groups.push(buckle);
    }

    // Kerah
    if (o.collar) {
      const [a, b] = o.collarColor ?? [0xc62c33, 0xe9dcc0];
      add(person.torso, new Loft([
        { p: [0, TOP + 0.012, -0.004], rx: 0.07, ry: 0.066 },
        { p: [0, TOP + 0.03, -0.002], rx: 0.062, ry: 0.058 },
        { p: [0, TOP + 0.05, 0], rx: 0.056, ry: 0.054 },
      ], { capStart: 0, capEnd: 0 }), ({ row }) => (row < 2 ? a : b), { w: 0.02, h: 0.014, depth: 0.012 });
    } else {
      add(person.torso, new Loft([
        { p: [0, TOP + 0.002, 0], rx: 0.066, ry: 0.06 },
        { p: [0, TOP + 0.012, 0], rx: 0.058, ry: 0.054 },
        { p: [0, TOP + 0.02, 0], rx: 0.054, ry: 0.05 },
      ], { capStart: 0, capEnd: 0 }), paintOf(o.neck), { w: 0.018, h: 0.012, depth: 0.01 });
    }

    // Lengan baju
    const sleeve = paintOf(o.sleeve);
    const [cuffInner, cuffOuter] = o.cuff;
    const cuffed = (ctx) => {
      if (ctx.row >= ctx.rows - 2) return cuffOuter;
      if (cuffInner && ctx.row >= ctx.rows - 4) return cuffInner;
      return sleeve(ctx);
    };
    person.arms.forEach(({ shoulder, elbow }) => {
      const a = 0.14;
      const b = 0.13;
      if (o.long) {
        add(shoulder, new Loft([
          { p: [0, 0.01, 0], rx: 0.05 * limb },
          { p: [0, -a * 0.5, 0], rx: 0.05 * limb },
          { p: [0, -a, 0], rx: 0.044 * limb },
        ], { capStart: 0.8, capEnd: 0.6 }), sleeve, { flip: true });
        add(elbow, new Loft([
          { p: [0, 0.008, 0], rx: 0.043 * limb },
          { p: [0, -b * 0.5, 0], rx: 0.04 * limb },
          { p: [0, -b * 0.92, 0], rx: 0.038 * limb },
        ], { capStart: 0.6, capEnd: 0 }), cuffed, { flip: true });
      } else {
        add(shoulder, new Loft([
          { p: [0, 0.01, 0], rx: 0.05 * limb },
          { p: [0, -a * 0.35, 0], rx: 0.052 * limb },
          { p: [0, -a * 0.72, 0], rx: 0.05 * limb },
        ], { capStart: 0.8, capEnd: 0 }), cuffed, { flip: true });
      }
    });

    // Celana atau rok
    const shin = paintOf(o.shin ?? o.legs);
    person.legs.forEach(({ hip, knee, a, b }) => {
      add(hip, new Loft([
        { p: [0, 0.01, 0], rx: 0.058 * limb },
        { p: [0, -a * 0.5, 0], rx: 0.054 * limb },
        { p: [0, -a, 0], rx: 0.048 * limb },
      ], { capStart: 0.5, capEnd: 0.6 }), legs, { flip: true });
      add(knee, new Loft([
        { p: [0, 0.01, 0], rx: 0.048 * limb },
        { p: [0, -b * 0.6, 0], rx: 0.046 * limb },
        { p: [0, -b, 0], rx: 0.046 * limb },
      ], { capStart: 0.5, capEnd: 0.3 }), shin, { flip: true });
    });
    if (o.skirt) {
      const bare = groups.length;
      person.legs.forEach(({ hip, knee, a, b }) => {
        add(hip, new Loft([
          { p: [0, 0.02, 0], rx: 0.068 * limb },
          { p: [0, -a * 0.5, 0], rx: 0.067 * limb },
          { p: [0, -a, 0], rx: 0.064 * limb },
        ], { capStart: 0.5, capEnd: 0.6 }), paintOf(o.skirt), { flip: true });
        add(knee, new Loft([
          { p: [0, 0.01, 0], rx: 0.062 * limb },
          { p: [0, -b * 0.25, 0], rx: 0.063 * limb },
          { p: [0, -b * 0.5, 0], rx: 0.065 * limb },
        ], { capStart: 0.6, capEnd: 0 }), paintOf(o.skirt), { flip: true });
      });
      wrap(person.skirts.lap, groups.slice(bare));
      add(person.hips, new Loft([
        { p: [0, 0.03, 0], rx: 0.12 * wide, ry: 0.092 * deep },
        { p: [0, -0.15, 0], rx: 0.146, ry: 0.122 },
        { p: [0, -0.33, 0], rx: 0.172, ry: 0.146 },
      ], { capStart: 0, capEnd: 0 }), paintOf(o.skirt), { flip: true });
      wrap(person.skirts.standing, groups.slice(-1));
    }
    if (o.bag) {
      // Tas selempang hitam: tali menyilang dari bahu, kantongnya di depan dada.
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.172 * wide, 0.011, 8, 40), new THREE.MeshStandardMaterial({ color: 0x6a5a4c, roughness: 0.9 }));
      strap.scale.set(1, 0.74 * deep, 1);
      strap.rotation.set(Math.PI / 2, 0.86, 0);
      strap.position.set(0, TOP * 0.56, 0);
      person.torso.add(strap);
      groups.push(strap);
      const pouch = joint(person.torso, 0.005, TOP * 0.5, 0.135 * deep);
      pouch.rotation.z = -0.32;
      piece(pouch, new Loft([{ p: [-0.085, 0, 0], rx: 0.048, ry: 0.034 }, { p: [0, 0, 0.006], rx: 0.056, ry: 0.04 }, { p: [0.085, 0, 0], rx: 0.048, ry: 0.034 }], { side: [0, 1, 0], capStart: 0.4, capEnd: 0.4 }), ({ row }) => (row % 9 === 4 ? 0x4a474e : 0x1e1c20), q, { ...person.stitch });
      groups.push(pouch);
    }
    return groups;
  }

  #neck(id) {
    const { person } = this;
    const group = new THREE.Group();
    person.torso.add(group);
    const q = person.quality;
    const front = new THREE.Vector3(0, TOP + 0.002, 0.082);
    const ringAt = (y, r, width = 0.016) => new Loft([
      { p: [0, y - width, 0], rx: r, ry: r * 0.9 },
      { p: [0, y, 0.002], rx: r + 0.006, ry: (r + 0.006) * 0.9 },
      { p: [0, y + width, 0.002], rx: r, ry: r * 0.9 },
    ], { capStart: 0, capEnd: 0 });

    if (id === 'pearl' || id === 'gold') {
      const material = id === 'pearl'
        ? new THREE.MeshPhysicalMaterial({ color: 0xf6efe4, roughness: 0.22, clearcoat: 1 })
        : new THREE.MeshPhysicalMaterial({ color: 0xe8b52c, roughness: 0.3, metalness: 0.85 });
      beadRing(group, new THREE.Vector3(0, TOP + 0.0, 0.006), new THREE.Vector3(0, 1, 0.22).normalize(), 0.078, id === 'pearl' ? 28 : 40, id === 'pearl' ? 0.0098 : 0.0062, material);
    } else if (id === 'scarf' || id === 'scarfNatal') {
      const [first, second] = id === 'scarf' ? [0xf0b429, 0xc8452f] : [0xf8f4ea, 0x2f8a4a];
      const paint = ({ row }) => (Math.floor(row / 3) % 2 ? first : second);
      piece(group, ringAt(TOP + 0.03, 0.074, 0.03), paint, q, { w: 0.026, h: 0.02, depth: 0.022 });
      const tail = new THREE.Group();
      tail.position.set(0.045, TOP + 0.0, 0.082);
      group.add(tail);
      piece(tail, new Loft([
        { p: [0, 0, 0], rx: 0.034, ry: 0.012 },
        { p: [0, -0.08, 0.014], rx: 0.034, ry: 0.012 },
        { p: [0, -0.17, 0.024], rx: 0.034, ry: 0.012 },
      ], { capStart: 0.4, capEnd: 0.4, side: [1, 0, 0] }), paint, q, { w: 0.022, h: 0.02, depth: 0.014, flip: true });
    } else if (id === 'tie') {
      const paint = ({ row }) => (Math.floor(row / 4) % 2 ? 0x24508f : 0xc62c33);
      const tie = new THREE.Group();
      tie.position.copy(front);
      group.add(tie);
      piece(tie, new Loft([
        { p: [0, 0.008, 0], rx: 0.014, ry: 0.008 },
        { p: [0, -0.1, 0.012], rx: 0.028, ry: 0.008 },
        { p: [0, -0.2, 0.012], rx: 0.024, ry: 0.008 },
      ], { capStart: 0.4, capEnd: 1, side: [1, 0, 0] }), paint, q, { w: 0.02, h: 0.018, depth: 0.012, flip: true });
    } else if (id === 'bow') {
      const bow = new THREE.Group();
      bow.position.copy(front).add(new THREE.Vector3(0, 0.004, 0.006));
      group.add(bow);
      [-1, 1].forEach((sign) => {
        piece(bow, new Loft([
          { p: [sign * 0.006, 0, 0], rx: 0.014, ry: 0.014 },
          { p: [sign * 0.04, 0, 0], rx: 0.026, ry: 0.014 },
          { p: [sign * 0.068, 0, 0], rx: 0.036, ry: 0.014 },
        ], { capStart: 0.2, capEnd: 0.9, side: [0, 1, 0] }), () => 0xc62c33, q, { w: 0.018, h: 0.016, depth: 0.012 });
      });
      bow.add(knitBall(0.018, { color: 0x9e1f28, w: 0.012, h: 0.011, depth: 0.008, quality: q }));
    }
    return group;
  }
}
