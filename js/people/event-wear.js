// Setelan hari raya Mama, Bapak, dan warga dunia acara. Kolomnya dijelaskan di people.js.
// Semua setelan Mama dan Bapak di sini ditandai event: true, supaya tidak pernah jadi baju sehari-hari.

import { goldFlowers, sarong, scales } from '../dog/event-wear.js';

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
  ],
  bapak: [
    changshan('changshan', 'Baju Imlek merah', RED, GOLD),
    { id: 'naga', label: 'Baju naga', event: true, shirt: buttoned(scales(0x23784a, 0x195c38, GOLD), GOLD, RED), sleeve: scales(0x23784a, 0x195c38, GOLD), long: true, cuff: [0, RED], legs: BLACK, neck: RED, flare: 0.15 },
    koko('koko', 'Koko dan sarung', 0xf4efe2, 0x1f7a5c, sarong(0x1f6a52, 0xd9a441, CREAM)),
    koko('kokoBiru', 'Koko biru', 0x5d8fb5, GOLD, sarong(0x6b2437, 0x2b4f7a, CREAM)),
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
};
export const FOLK_SUITS = {
  engkong: changshan('kerja', '', 0x8c1f2b, GOLD),
  popo: { id: 'kerja', shirt: goldFlowers(0x7d2a5c, 0xf0aeb4), sleeve: 0x7d2a5c, long: true, cuff: [0, GOLD], skirt: goldFlowers(0x7d2a5c, 0xf0aeb4), legs: BLACK, neck: GOLD, flare: 0.15 },
  meimei: { id: 'kerja', shirt: goldFlowers(0xe0525f, CREAM), sleeve: 0xe0525f, cuff: [0, CREAM], skirt: 0xe0525f, legs: CREAM, neck: CREAM },
  abeng: changshan('kerja', '', 0xd9a012, RED),
  nenek: gamis('kerja', '', 0x9a6a86, 0xf0d9d2, CREAM),
  pakRt: koko('kerja', '', 0xe9e2cf, 0x1f6a52, sarong(0x2b4f7a, 0x8c2f45, CREAM)),
  buTini: gamis('kerja', '', 0xd98a5a, 0xfbe6c8, CREAM),
  udin: koko('kerja', '', 0x7fb069, CREAM, sarong(0x8c2f45, 0xd9a441, CREAM)),
  siti: gamis('kerja', '', 0xe58aa5, 0xfdeaf0, CREAM),
};

Object.entries(EVENT_FOLK).forEach(([id, data]) => Object.assign(data, { id, signature: 'wave', coarse: 1.7, smooth: !data.moustache }));
