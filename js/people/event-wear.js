// Setelan hari raya Mama, Bapak, dan warga dunia acara. Kolomnya dijelaskan di people.js.
// Semua setelan Mama dan Bapak di sini ditandai event: true, supaya tidak pernah jadi baju sehari-hari.

import { goldFlowers, scales } from '../dog/event-wear.js';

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

/** Setelan hari raya Mama dan Bapak. */
export const EVENT_SUITS = {
  mama: [
    { id: 'cheongsam', label: 'Cheongsam merah', event: true, shirt: goldFlowers(RED), sleeve: RED, cuff: [0, GOLD], skirt: goldFlowers(RED), legs: 'skin', neck: GOLD, flare: 0.13 },
    { id: 'cheongsamEmas', label: 'Cheongsam emas', event: true, shirt: goldFlowers(0xe0a92c, RED, RED), sleeve: 0xe0a92c, cuff: [0, RED], skirt: goldFlowers(0xe0a92c, RED, RED), legs: 'skin', neck: RED, flare: 0.13 },
  ],
  bapak: [
    changshan('changshan', 'Baju Imlek merah', RED, GOLD),
    { id: 'naga', label: 'Baju naga', event: true, shirt: buttoned(scales(0x23784a, 0x195c38, GOLD), GOLD, RED), sleeve: scales(0x23784a, 0x195c38, GOLD), long: true, cuff: [0, RED], legs: BLACK, neck: RED, flare: 0.15 },
  ],
};

/** Warga dunia acara. coarse membuat rajutannya lebih kasar dan ringan. */
export const EVENT_FOLK = {
  engkong: { name: 'Engkong', height: 1.5, skin: 0xe2b591, shoes: BLACK, hair: 'short', hairColor: 0xf1ede4, beard: true, look: { outfit: 'kerja', head: 'imlekCap' } },
  popo: { name: 'Popo', height: 1.4, skin: 0xe0b08c, shoes: 0x7a1c26, hair: 'long', hairColor: 0xc9c4bc, look: { outfit: 'kerja', neck: 'pearl' } },
  meimei: { name: 'Mei Mei', height: 1.0, skin: 0xe6b795, shoes: RED, hair: 'long', look: { outfit: 'kerja', head: 'flower' } },
  abeng: { name: 'A Beng', height: 1.02, skin: 0xd9a680, shoes: BLACK, hair: 'short', look: { outfit: 'kerja', head: 'imlekCap' } },
};
export const FOLK_SUITS = {
  engkong: changshan('kerja', '', 0x8c1f2b, GOLD),
  popo: { id: 'kerja', shirt: goldFlowers(0x7d2a5c, 0xf0aeb4), sleeve: 0x7d2a5c, long: true, cuff: [0, GOLD], skirt: goldFlowers(0x7d2a5c, 0xf0aeb4), legs: BLACK, neck: GOLD, flare: 0.15 },
  meimei: { id: 'kerja', shirt: goldFlowers(0xe0525f, CREAM), sleeve: 0xe0525f, cuff: [0, CREAM], skirt: 0xe0525f, legs: CREAM, neck: CREAM },
  abeng: changshan('kerja', '', 0xd9a012, RED),
};

Object.entries(EVENT_FOLK).forEach(([id, data]) => Object.assign(data, { id, signature: 'wave', coarse: 1.7, smooth: !data.moustache }));
