// Bang Josh, Bang Muel, dan Ka Uti: data rupa dan baju. Cara mereka beraktivitas ada di hangout.js.
// Mereka hanya muncul di luar rumah. Cirinya dari foto, fotonya sendiri tidak ikut di situs ini.
//   Bang Josh  rambut pendek disisir naik, kumis tipis, jam tangan hitam. Baju jalan: polo abu, kacamata hitam, tas selempang.
//   Bang Muel  poni berantakan, kacamata bingkai hitam, polo biru tua, celana pendek, sandal, badan paling besar.
//   Ka Uti     rambut sebahu belah tengah, atasan biru muda berbunga kecil, badan paling ramping.

const BLACK = 0x1d1b20;
const NAVY = 0x27304a;
const GOLD = 0xf0b92a;
const CREAM = 0xf8f4ea;

const buttons = (main, button, line) => ({ p, row }) => {
  if (p.z > 0 && Math.abs(p.x) < 0.01 && row % 4 === 1) return button;
  return p.z > 0 && Math.abs(p.x) < 0.02 ? line : main;
};
/** Bunga kecil yang jarang: kelopak merah muda dengan daun hijau. */
const sprigs = (base, petal, leaf) => ({ row, col }) => {
  const r = row % 7;
  const c = (col + (row % 14 < 7 ? 3 : 0)) % 6;
  if (r === 3 && c === 1) return petal;
  return r === 2 && c === 1 ? leaf : base;
};
const polo = (main, placket, crest) => ({ p }) => {
  if (crest && p.z > 0 && p.x > 0.05 && p.x < 0.082 && p.y > 0.19 && p.y < 0.212) return crest;
  return p.z > 0 && Math.abs(p.x) < 0.015 && p.y > 0.2 ? placket : main;
};
const festive = (main, trim, every = 5) => ({ row, col, p }) => {
  if (p.z > 0 && Math.abs(p.x) < 0.013) return trim;
  return row % every === 2 && (col + (row % (every * 2) < every ? 2 : 0)) % 5 === 0 ? trim : main;
};

/** Setelan hari raya yang modelnya sama, warnanya beda tiap orang. */
const longShirt = (id, main, trim, legs = BLACK, extra = {}) => ({ id, shirt: festive(main, trim), sleeve: main, long: true, cuff: [0, trim], legs, neck: trim, flare: 0.15, ...extra });
const dress = (id, main, trim, extra = {}) => ({ id, shirt: festive(main, trim), sleeve: main, cuff: [0, trim], skirt: festive(main, trim), legs: 'skin', neck: trim, flare: 0.135, ...extra });
const tee17 = { id: 'merdeka', shirt: ({ p }) => (p.y > 0.15 ? 0xd8222f : 0xfdfaf2), sleeve: 0xd8222f, cuff: [0, 0xfdfaf2], legs: 0x3d3a52, neck: 0xfdfaf2 };
const jumper = (main, accent) => ({ row, col }) => {
  const r = row % 8;
  if (r === 0) return CREAM;
  if (r === 3 || r === 5) return (col + r) % 4 === 0 ? CREAM : main;
  return r === 4 && col % 4 < 2 ? accent : main;
};

export const GUEST_SUITS = {
  josh: [
    { id: 'harian', shirt: buttons(BLACK, 0x55525c, 0x29262d), sleeve: BLACK, cuff: [0, 0x2c2930], legs: 0x6a6c72, collar: true, collarColor: [0x29262d, 0x232026] },
    { id: 'jalan', shirt: polo(0xa9abb0, 0x8f9196), sleeve: 0xa9abb0, cuff: [0xc62c33, NAVY], legs: BLACK, collar: true, collarColor: [NAVY, 0xc62c33], bag: true },
    { id: 'natal', shirt: jumper(0x2f7d46, 0xd9352c), sleeve: 0x2f7d46, long: true, cuff: [0, CREAM], legs: BLACK, neck: CREAM },
    longShirt('imlek', 0xa32630, GOLD),
    longShirt('lebaran', 0x39404f, 0xd9c48a, BLACK),
    { id: 'valentine', shirt: buttons(0xb0475f, CREAM, 0x9a3a52), sleeve: 0xb0475f, long: true, cuff: [0, CREAM], legs: 0x3d3a52, collar: true, collarColor: [CREAM, 0xb0475f] },
    { id: 'paskah', shirt: buttons(0x8fc7b0, CREAM, 0x7ab49c), sleeve: 0x8fc7b0, cuff: [0, CREAM], legs: 0xb79b6e, collar: true, collarColor: [CREAM, 0x8fc7b0] },
    tee17,
  ],
  muel: [
    { id: 'harian', shirt: polo(NAVY, 0x323c5a, 0x3f9a5a), sleeve: NAVY, cuff: [0, 0x323c5a], legs: BLACK, shin: 'skin', collar: true, collarColor: [0x1f2740, 0x2c3653] },
    { id: 'natal', shirt: jumper(0xb8322c, 0x2f7d46), sleeve: 0xb8322c, long: true, cuff: [0, CREAM], legs: 0x3d3a52, neck: CREAM },
    longShirt('imlek', 0x2b3a68, GOLD),
    longShirt('lebaran', 0x7fa08a, CREAM, 0x4a4350),
    { id: 'valentine', shirt: ({ row }) => (Math.floor(row / 3) % 2 ? 0xf4b3c2 : CREAM), sleeve: 0xf4b3c2, cuff: [0, 0xd9304c], legs: 0x3d3a52, shin: 'skin', neck: 0xd9304c },
    { id: 'paskah', shirt: ({ row }) => (Math.floor(row / 3) % 2 ? 0xf7d36a : CREAM), sleeve: 0xf7d36a, cuff: [0, CREAM], legs: 0x6f86b5, shin: 'skin', neck: CREAM },
    { ...tee17, shin: 'skin' },
  ],
  uti: [
    { id: 'harian', shirt: ({ p, row, col }) => (p.z > 0 && Math.abs(p.x) < 0.012 && p.y > 0.17 && row % 3 === 0 ? 0xf6f9fb : sprigs(0xb4d2e8, 0xe8788a, 0x7fae6a)({ row, col })), sleeve: sprigs(0xb4d2e8, 0xe8788a, 0x7fae6a), cuff: [0, 0x8fbbdc], legs: 0x2a2830, neck: 0x8fbbdc, flare: 0.125 },
    { id: 'jalan', shirt: () => 0xf0e6d4, sleeve: 0xf0e6d4, long: true, cuff: [0, 0xe2d4bc], legs: 0x201e24, neck: 0xe2d4bc, flare: 0.12 },
    { id: 'natal', shirt: jumper(0xf0e6d4, 0xc8232c), sleeve: 0xf0e6d4, long: true, cuff: [0, 0xc8232c], legs: 0x2f7d46, neck: 0xc8232c },
    dress('imlek', 0xe58a9c, GOLD),
    dress('lebaran', 0xc9a0c4, CREAM, { long: true, legs: 0xc9a0c4 }),
    dress('valentine', 0xf6c3cf, 0xd9304c),
    dress('paskah', 0xbfe0f0, 0xf7d36a),
    { ...tee17, skirt: 0xfdfaf2, legs: 'skin' },
  ],
};

/** Sandal jepit: sol dan talinya hitam, sisanya kulit. */
const sandal = (skin) => ({ p }) => (p.y < -0.026 || (p.z > 0.05 && p.z < 0.078 && p.y > -0.006) ? 0x1c1a1e : skin);

const MUEL_SKIN = 0xc8946c;
export const GUESTS = [
  {
    id: 'josh', name: 'Bang Josh', signature: 'thumbs', height: 1.72, skin: 0xd0a07a, shoes: BLACK, hair: 'short', fringe: 'up',
    build: { torso: 1.1, belly: 1.12, limb: 1.1, face: 1.03 }, watch: { band: 0x2a2320, face: 0x101014 },
    looks: { harian: {}, night: { outfit: 'jalan', face: 'sun' }, garden: {} },
  },
  {
    id: 'muel', name: 'Bang Muel', signature: 'minum', height: 1.71, skin: MUEL_SKIN, shoes: sandal(MUEL_SKIN), hair: 'short', fringe: 'messy', smooth: true,
    build: { torso: 1.26, belly: 1.42, limb: 1.2, face: 1.08 }, watch: { band: 0x24406a, face: 0xd9a441 }, phone: 0xc8232c,
    glasses: 'hitam', looks: {},
  },
  {
    id: 'uti', name: 'Ka Uti', signature: 'foto', height: 1.77, skin: 0xc99573, shoes: 0xf4f2ee, hair: 'long', bob: true,
    build: { torso: 0.92, belly: 0.9, limb: 0.9, face: 0.97 }, phone: 0x2f6a4c,
    looks: { night: { outfit: 'jalan' } },
  },
];

/** Penampilan satu tamu di satu dunia. Dunia acara memakai baju hari rayanya. */
export function guestFor(guest, theme) {
  const has = GUEST_SUITS[guest.id].some((suit) => suit.id === theme);
  return { ...guest, look: { face: guest.glasses ?? 'none', outfit: has ? theme : 'harian', ...guest.looks[theme] } };
}
