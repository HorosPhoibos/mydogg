// Setelan hari raya Mama, Bapak, dan warga dunia acara. Kolomnya dijelaskan di people.js.
// Semua setelan Mama dan Bapak di sini ditandai event: true, supaya tidak pernah jadi baju sehari-hari.

import { eggStripes, goldFlowers, hearts, sarong, scales } from '../dog/event-wear.js';

const GOLD = 0xf0b92a;
const CREAM = 0xf8f4ea;
const BLACK = 0x1b191f;
const RED = 0xc8232c;

/** Kancing emas berderet di tengah depan. */
const buttoned = (main, button = GOLD, line = null) => (ctx) => {
  const { p } = ctx;
  if (p.z > 0 && Math.abs(p.x) < 0.012 && ctx.row % 3 === 0) return button;
  if (line !== null && p.z > 0 && Math.abs(p.x) < 0.02) return line;
  return typeof main === 'function' ? main(ctx) : main;
};

/** Kaus dengan angka 17 di dada. */
const jersey = (main, ink) => ({ p }) => {
  if (p.z < 0 || p.y < 0.1 || p.y > 0.31) return main;
  const one = Math.abs(p.x + 0.062) < 0.018;
  const seven = p.y > 0.262 ? p.x > -0.012 && p.x < 0.1 : Math.abs(p.x - 0.02 - (p.y - 0.1) * 0.36) < 0.02;
  return one || seven ? ink : main;
};

const changshan = (id, label, main, trim) => ({
  id, label, event: true, shirt: buttoned(goldFlowers(main, trim), trim), sleeve: main, long: true, cuff: [0, trim], legs: BLACK, neck: trim, flare: 0.15,
});

/** Baju koko: kemeja polos berkerah tegak dengan bordir di dada, dipakai dengan sarung. */
const koko = (id, label, main, trim, cloth) => ({
  id, label, event: true, shirt: buttoned(({ row, p }) => (p.z > 0 && Math.abs(p.x) < 0.04 && row % 4 === 0 ? trim : main), trim), sleeve: main, long: true, cuff: [0, trim], skirt: cloth, legs: cloth, shin: 'skin', neck: trim,
});
/** Gamis: terusan panjang. */
const gamis = (id, label, main, bloom, trim) => ({
  id, label, event: true, shirt: goldFlowers(main, bloom, trim), sleeve: main, long: true, cuff: [0, trim], skirt: goldFlowers(main, bloom, trim), legs: main, neck: trim, flare: 0.14,
});

/** Setelan hari raya Mama dan Bapak. */
export const EVENT_SUITS = {
  mama: [
    { id: 'cheongsam', label: 'Cheongsam merah', event: true, shirt: goldFlowers(RED), sleeve: RED, cuff: [0, GOLD], skirt: goldFlowers(RED), legs: 'skin', neck: GOLD, flare: 0.13 },
    { id: 'cheongsamEmas', label: 'Cheongsam emas', event: true, shirt: goldFlowers(0xe0a92c, RED, RED), sleeve: 0xe0a92c, cuff: [0, RED], skirt: goldFlowers(0xe0a92c, RED, RED), legs: 'skin', neck: RED, flare: 0.13 },
    gamis('gamis', 'Gamis hijau', 0x2f8f7c, 0xd6efe2, GOLD),
    gamis('gamisUngu', 'Gamis lembayung', 0x8a6bb0, 0xf2d9ee, CREAM),
    { id: 'kebayaKartini', label: 'Kebaya dan kain batik', event: true, shirt: buttoned(goldFlowers(0xfaf3e6, 0xf2c9d0, GOLD), GOLD), sleeve: goldFlowers(0xfaf3e6, 0xf2c9d0, GOLD), long: true, cuff: [0, GOLD], skirt: sarong(0x6b4226, 0x3a2418, 0xc9a06a), legs: 'skin', neck: GOLD },
    { id: 'kebayaMerdeka', label: 'Kebaya merah putih', event: true, shirt: buttoned(goldFlowers(0xd8222f, 0xfdfaf2, GOLD), GOLD), sleeve: 0xd8222f, long: true, cuff: [0, GOLD], skirt: sarong(0xfdf3e2, 0x8a4a2a, 0xd9a05a), legs: 'skin', neck: GOLD },
    { id: 'kausLomba', label: 'Kaus lomba 17', event: true, shirt: jersey(0xd8222f, 0xfdfaf2), sleeve: 0xfdfaf2, cuff: [0, 0xd8222f], legs: 0x3d3a52, neck: 0xfdfaf2 },
    { id: 'musimSemi', label: 'Gaun musim semi', event: true, shirt: goldFlowers(0xf7e08a, 0xfdf8f0, 0xf28a2c), sleeve: 0xfdf8f0, cuff: [0, 0x9fd68a], skirt: goldFlowers(0xf7e08a, 0xfdf8f0, 0xf28a2c), legs: 'skin', neck: 0x9fd68a, flare: 0.14 },
    { id: 'sweterTelur', label: 'Sweter telur hias', event: true, shirt: eggStripes, sleeve: 0xfdf8f0, long: true, cuff: [0, 0xf6a9bd], legs: 0x6f86b5, neck: 0xf6a9bd },
    { id: 'gaunHati', label: 'Gaun hati', event: true, shirt: hearts(0xf4a3b8, 0xd9304c), sleeve: 0xf4a3b8, cuff: [0, 0xd9304c], skirt: hearts(0xf4a3b8, 0xd9304c, true), legs: 'skin', neck: 0xd9304c, flare: 0.14 },
    { id: 'sweterHati', label: 'Sweter hati', event: true, shirt: hearts(0xfdf3ea, 0xd9304c), sleeve: 0xfdf3ea, long: true, cuff: [0, 0xd9304c], legs: 0x7a3246, neck: 0xd9304c },
  ],
  bapak: [
    { id: 'beskap', label: 'Beskap dan jarik', event: true, shirt: buttoned(0x1d1a22, GOLD, 0x2c2830), sleeve: 0x1d1a22, long: true, cuff: [0, GOLD], skirt: sarong(0x6b4226, 0x3a2418, 0xc9a06a), legs: sarong(0x6b4226, 0x3a2418, 0xc9a06a), shin: 'skin', neck: GOLD, collar: true, collarColor: [0x1d1a22, GOLD] },
    changshan('changshan', 'Baju Imlek merah', RED, GOLD),
    { id: 'naga', label: 'Baju naga', event: true, shirt: buttoned(scales(0x23784a, 0x195c38, GOLD), GOLD, RED), sleeve: scales(0x23784a, 0x195c38, GOLD), long: true, cuff: [0, RED], legs: BLACK, neck: RED, flare: 0.15 },
    koko('koko', 'Koko dan sarung', 0xf4efe2, 0x1f7a5c, sarong(0x1f6a52, 0xd9a441, CREAM)),
    koko('kokoBiru', 'Koko biru', 0x5d8fb5, GOLD, sarong(0x6b2437, 0x2b4f7a, CREAM)),
    { id: 'pejuang', label: 'Seragam pejuang', event: true, shirt: buttoned(({ p }) => (p.z > 0 && Math.abs(Math.abs(p.x) - 0.085) < 0.035 && p.y > 0.3 && p.y < 0.36 ? 0x8a7a48 : 0xb5a468), GOLD), sleeve: ({ row }) => (row === 5 ? 0xd8222f : row === 6 ? 0xfdfaf2 : 0xb5a468), long: true, cuff: [0, 0x8a7a48], legs: 0x9a8a52, collar: true, collarColor: [0xd8222f, 0xb5a468] },
    { id: 'kausLomba', label: 'Kaus lomba 17', event: true, shirt: jersey(0xd8222f, 0xfdfaf2), sleeve: 0xfdfaf2, cuff: [0, 0xd8222f], legs: 0x3d3a52, neck: 0xfdfaf2 },
    { id: 'rompi', label: 'Rompi musim semi', event: true, shirt: buttoned(({ row, col }) => ((row + col) % 4 === 0 ? 0xfdf8f0 : 0x8cbf72), 0xf7d36a, 0xfdf8f0), sleeve: 0xfdf8f0, long: true, cuff: [0, 0x8cbf72], legs: 0xb79b6e, collar: true, collarColor: [0xfdf8f0, 0xfdf8f0] },
    { id: 'sweterTelur', label: 'Sweter telur hias', event: true, shirt: eggStripes, sleeve: 0x8fd0e0, long: true, cuff: [0, 0xfdf8f0], legs: 0x4a5a80, neck: 0xfdf8f0 },
    { id: 'kemejaPink', label: 'Kemeja merah muda', event: true, shirt: buttoned(0xf4b3c2, CREAM, 0xe794a8), sleeve: 0xf4b3c2, long: true, cuff: [0, CREAM], legs: 0x3d3a52, collar: true, collarColor: [0xfdf3ea, 0xf4b3c2] },
    { id: 'sweterHati', label: 'Sweter hati', event: true, shirt: hearts(0xc8304a, 0xfdf3ea), sleeve: 0xc8304a, long: true, cuff: [0, 0xfdf3ea], legs: 0x3d3a52, neck: 0xfdf3ea },
  ],
};

/** Warga dunia acara. coarse membuat rajutannya lebih kasar dan ringan. */
export const EVENT_FOLK = {
  engkong: { name: 'Engkong', height: 1.5, skin: 0xe2b591, shoes: BLACK, hair: 'short', hairColor: 0xf1ede4, beard: true, look: { outfit: 'kerja', head: 'imlekCap' } },
  popo: { name: 'Popo', height: 1.4, skin: 0xe0b08c, shoes: 0x7a1c26, hair: 'long', hairColor: 0xc9c4bc, look: { outfit: 'kerja', neck: 'pearl' } },
  meimei: { name: 'Mei Mei', height: 1.0, skin: 0xe6b795, shoes: RED, hair: 'long', look: { outfit: 'kerja', head: 'flower' } },
  abeng: { name: 'A Beng', height: 1.02, skin: 0xd9a680, shoes: BLACK, hair: 'short', look: { outfit: 'kerja', head: 'imlekCap' } },
  nenek: { name: 'Nenek', height: 1.38, skin: 0xd2a27d, shoes: 0x5a3a2a, hair: 'long', veil: 0x7d4f6b, look: { outfit: 'kerja', head: 'kerudung' } },
  pakRt: { name: 'Pak RT', height: 1.58, skin: 0xb98660, shoes: 0x3a2a20, hair: 'short', moustache: true, look: { outfit: 'kerja', head: 'peci' } },
  buTini: { name: 'Bu Tini', height: 1.5, skin: 0xc99a74, veil: 0xf0c27a, shoes: 0x3a2a20, hair: 'long', look: { outfit: 'kerja', head: 'kerudung' } },
  udin: { name: 'Udin', height: 1.04, skin: 0xb98660, shoes: 0x3a2a20, hair: 'short', look: { outfit: 'kerja', head: 'peci' } },
  siti: { name: 'Siti', height: 0.98, skin: 0xc4926a, shoes: 0xd9657f, hair: 'long', veil: 0xfbd3dd, look: { outfit: 'kerja', head: 'kerudung' } },
  rudi: { name: 'Kak Rudi', height: 1.6, skin: 0xc4926a, shoes: 0xfdfaf2, hair: 'short', look: { outfit: 'kerja', head: 'ikatMerdeka', glasses: 'sun' } },
  yati: { name: 'Bu Yati', height: 1.48, skin: 0xb98660, shoes: 0x5a3a2a, hair: 'bun', look: { outfit: 'kerja' } },
  jali: { name: 'Bang Jali', height: 1.58, skin: 0xa9744c, shoes: 0x5a3a2a, hair: 'short', moustache: true, look: { outfit: 'kerja', head: 'caping' } },
  ucok: { name: 'Ucok', height: 1.06, skin: 0xa9744c, shoes: 0x5a3a2a, hair: 'short', look: { outfit: 'kerja', head: 'ikatMerdeka' } },
  wati: { name: 'Wati', height: 1.04, skin: 0xd2a27d, shoes: 0xd8222f, hair: 'long', look: { outfit: 'kerja', head: 'topiKertas' } },
  paman: { name: 'Paman Wortel', height: 1.58, skin: 0xb98660, shoes: 0x5a3a2a, hair: 'short', moustache: true, look: { outfit: 'kerja', head: 'straw' } },
  nina: { name: 'Nina', height: 1.0, skin: 0xd9a680, shoes: 0xf6a9bd, hair: 'long', look: { outfit: 'kerja', head: 'telingaKelinci' } },
  tobi: { name: 'Tobi', height: 1.05, skin: 0xc4926a, shoes: 0x3d5a80, hair: 'short', look: { outfit: 'kerja', head: 'topiAnakAyam' } },
  bibi: { name: 'Bibi Rosa', height: 1.5, skin: 0xd2a27d, shoes: 0x8a5a6a, hair: 'long', hairColor: 0x4a2f22, look: { outfit: 'kerja', head: 'mahkotaDaisy' } },
  oma: { name: 'Oma', height: 1.42, skin: 0xe0b08c, shoes: 0x8a3246, hair: 'long', hairColor: 0xe6dfd6, look: { outfit: 'kerja', neck: 'pearl', head: 'mahkotaMawar' } },
  opa: { name: 'Opa', height: 1.54, skin: 0xd9a680, shoes: BLACK, hair: 'short', hairColor: 0xe6dfd6, moustache: true, look: { outfit: 'kerja', neck: 'bow' } },
  rara: { name: 'Rara', height: 0.98, skin: 0xc4926a, shoes: 0xd9657f, hair: 'long', look: { outfit: 'kerja', head: 'bandoHati' } },
  doni: { name: 'Doni', height: 1.04, skin: 0xb98660, shoes: BLACK, hair: 'short', look: { outfit: 'kerja' } },
};
export const FOLK_SUITS = {
  engkong: changshan('kerja', '', 0x8c1f2b, GOLD),
  popo: { id: 'kerja', shirt: goldFlowers(0x7d2a5c, 0xf0aeb4), sleeve: 0x7d2a5c, long: true, cuff: [0, GOLD], skirt: goldFlowers(0x7d2a5c, 0xf0aeb4), legs: BLACK, neck: GOLD, flare: 0.15 },
  meimei: { id: 'kerja', shirt: goldFlowers(0xe0525f, CREAM), sleeve: 0xe0525f, cuff: [0, CREAM], skirt: 0xe0525f, legs: CREAM, neck: CREAM },
  abeng: changshan('kerja', '', 0xd9a012, RED),
  rudi: { id: 'kerja', shirt: buttoned(goldFlowers(0xd8222f, 0xfdfaf2, GOLD), GOLD), sleeve: 0xd8222f, cuff: [0, 0xfdfaf2], legs: 0xf2ead8, collar: true, collarColor: [0xfdfaf2, 0xd8222f] },
  yati: { id: 'kerja', shirt: goldFlowers(0x3f9a7a, 0xfdf3e2, GOLD), sleeve: 0x3f9a7a, long: true, cuff: [0, 0xfdf3e2], skirt: sarong(0x6b3a2a, 0xd9a05a, CREAM), legs: 'skin', neck: 0xfdf3e2 },
  jali: { id: 'kerja', shirt: ({ row }) => (Math.floor(row / 2) % 2 ? 0x2f5fa8 : 0xfdfaf2), sleeve: 0x2f5fa8, cuff: [0, 0xfdfaf2], legs: 0x4a3a30, shin: 'skin', neck: 0xd8222f },
  ucok: { id: 'kerja', shirt: jersey(0xfdfaf2, 0xd8222f), sleeve: 0xd8222f, cuff: [0, 0xfdfaf2], legs: 0xd8222f, shin: 'skin', neck: 0xd8222f },
  wati: { id: 'kerja', shirt: jersey(0xd8222f, 0xfdfaf2), sleeve: 0xfdfaf2, cuff: [0, 0xd8222f], skirt: 0xfdfaf2, legs: 'skin', neck: 0xfdfaf2 },
  paman: { id: 'kerja', shirt: ({ p, row, col }) => (p.y < 0.19 && p.z > -0.2 ? 0x4c6fa5 : Math.abs(Math.abs(p.x) - 0.06) < 0.014 ? 0x4c6fa5 : (row + col) % 4 < 2 ? 0xf28a2c : 0xfbe0b8), sleeve: ({ row, col }) => ((row + col) % 4 < 2 ? 0xf28a2c : 0xfbe0b8), long: true, cuff: [0, 0xf28a2c], legs: 0x4c6fa5, neck: 0xf28a2c },
  nina: { id: 'kerja', shirt: eggStripes, sleeve: 0xfdf8f0, cuff: [0, 0xb9a2e0], skirt: 0xb9a2e0, legs: 'skin', neck: 0xb9a2e0 },
  tobi: { id: 'kerja', shirt: ({ row }) => (Math.floor(row / 3) % 2 ? 0x8fd0e0 : 0xfdf8f0), sleeve: 0x8fd0e0, cuff: [0, 0xfdf8f0], legs: 0x9fd68a, shin: 'skin', neck: 0x8fd0e0 },
  bibi: { id: 'kerja', shirt: goldFlowers(0xb9a2e0, 0xfdf8f0, 0xf7d36a), sleeve: 0xb9a2e0, long: true, cuff: [0, 0xfdf8f0], skirt: goldFlowers(0xb9a2e0, 0xfdf8f0, 0xf7d36a), legs: 'skin', neck: 0xfdf8f0, flare: 0.14 },
  oma: { id: 'kerja', shirt: hearts(0xfdf3ea, 0xe58aa5), sleeve: 0xfdf3ea, long: true, cuff: [0, 0xe58aa5], skirt: 0xb0475f, legs: 'skin', neck: 0xe58aa5 },
  opa: { id: 'kerja', shirt: buttoned(0x8a3246, GOLD, 0xfdf3ea), sleeve: 0xfdf3ea, long: true, cuff: [0, 0x8a3246], legs: 0x4a4350, neck: 0xfdf3ea },
  rara: { id: 'kerja', shirt: hearts(0xf7c66a, 0xd9304c), sleeve: 0xfdf3ea, cuff: [0, 0xf7c66a], skirt: hearts(0xf7c66a, 0xd9304c, true), legs: 'skin', neck: 0xfdf3ea },
  doni: { id: 'kerja', shirt: hearts(0x5d8fb5, 0xfdf3ea), sleeve: 0x5d8fb5, cuff: [0, 0xfdf3ea], legs: 0x3d3a52, shin: 'skin', neck: 0xfdf3ea },
  nenek: gamis('kerja', '', 0x9a6a86, 0xf0d9d2, CREAM),
  pakRt: koko('kerja', '', 0xe9e2cf, 0x1f6a52, sarong(0x2b4f7a, 0x8c2f45, CREAM)),
  buTini: gamis('kerja', '', 0xd98a5a, 0xfbe6c8, CREAM),
  udin: koko('kerja', '', 0x7fb069, CREAM, sarong(0x8c2f45, 0xd9a441, CREAM)),
  siti: gamis('kerja', '', 0xe58aa5, 0xfdeaf0, CREAM),
};

Object.entries(EVENT_FOLK).forEach(([id, data]) => Object.assign(data, { id, signature: 'wave', coarse: 1.4, smooth: !data.moustache }));
