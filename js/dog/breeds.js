// Data empat anjing, diambil dari foto asli. Semua ukuran dalam satuan dunia (lantai = y 0).

export const BREEDS = [
  {
    id: 'kitty',
    name: 'Kitty',
    breed: 'Maltese campuran',
    about: 'Bulu putih lebat dan mata kancing hitam. Paling suka rebahan dengan kaki terentang.',
    photo: 'photos/kitty.jpg',
    voice: 1.48,
    favourites: ['sploot', 'sit', 'walk', 'roll', 'sleep'],
    colors: {
      coat: 0xf4efe6,
      chest: 0xfbf8f1,
      ear: 0xf0e4cf,
      muzzle: 0xfbf8f1,
      tongue: 0xe5808f,
    },
    stitches: {
      body: { stitch: 'loop', w: 0.036, h: 0.032, depth: 0.04, droop: 0.15, variance: 0.025 },
      ear: { stitch: 'loop', w: 0.032, h: 0.03, depth: 0.04, variance: 0.025 },
    },
    size: {
      bodyLen: 0.4, chest: [0.165, 0.17], rump: [0.155, 0.16], waist: 0.14,
      fore: [0.12, 0.105], hind: [0.13, 0.11], legR: 0.05, pawR: 0.058,
      neckLen: 0.09, neckR: 0.105,
      head: [0.178, 0.165, 0.16], snoutLen: 0.075, snout: [0.075, 0.062],
    },
    ear: { type: 'floppy', length: 0.2, width: 0.085, thick: 0.034, x: 0.15, y: 0.095, z: -0.01 },
    tail: { type: 'plume', length: 0.2, radius: 0.056 },
  },
  {
    id: 'jenges',
    name: 'Jenges',
    scale: 0.82, // kata adik: Jenges terlalu besar
    breed: 'Toy poodle',
    about: 'Keriting cokelat kemerahan dengan telinga mengembang. Rapi kalau duduk, ribut kalau joget.',
    photo: 'photos/jenges.jpg',
    voice: 1.38,
    favourites: ['beg', 'sit', 'walk', 'shake'],
    colors: {
      coat: 0xa2552a,
      chest: 0xa8592c,
      ear: 0x8c4620,
      muzzle: 0xb0632f,
      tongue: 0xe2707f,
    },
    stitches: {
      body: { stitch: 'curl', w: 0.046, h: 0.04, depth: 0.05, scatter: true, variance: 0.1 },
      ear: { stitch: 'curl', w: 0.042, h: 0.038, depth: 0.05, scatter: true, variance: 0.1 },
    },
    size: {
      bodyLen: 0.36, chest: [0.15, 0.16], rump: [0.14, 0.15], waist: 0.125,
      fore: [0.15, 0.14], hind: [0.16, 0.14], legR: 0.05, pawR: 0.058,
      neckLen: 0.1, neckR: 0.095,
      head: [0.17, 0.168, 0.158], snoutLen: 0.08, snout: [0.07, 0.06],
    },
    ear: { type: 'puff', length: 0.2, width: 0.092, thick: 0.05, x: 0.15, y: 0.085, z: -0.01 },
    tail: { type: 'pom', length: 0.12, radius: 0.032 },
    topknot: true,
  },
  {
    id: 'gemoy',
    name: 'Gemoy',
    breed: 'Setengah tekel',
    about: 'Badan panjang, kaki pendek, dada krem. Pose andalannya tengkurap kaki kodok.',
    photo: 'photos/gemoy.jpg',
    voice: 1.18,
    favourites: ['walk', 'sploot', 'bow', 'sit'],
    colors: {
      coat: 0xc98f52,
      chest: 0xf3dfbd,
      ear: 0xa8723a,
      muzzle: 0xdcb07a,
      tongue: 0xe3707f,
      nose: 0x171312,
    },
    stitches: {
      body: { stitch: 'v', w: 0.036, h: 0.03, depth: 0.03, variance: 0.05 },
      ear: { stitch: 'v', w: 0.03, h: 0.026, depth: 0.026, variance: 0.05 },
    },
    size: {
      bodyLen: 0.62, chest: [0.15, 0.155], rump: [0.14, 0.145], waist: 0.128,
      fore: [0.085, 0.075], hind: [0.09, 0.075], legR: 0.05, pawR: 0.056,
      neckLen: 0.1, neckR: 0.09,
      head: [0.15, 0.145, 0.16], snoutLen: 0.125, snout: [0.066, 0.056],
    },
    ear: { type: 'fold', length: 0.15, width: 0.09, thick: 0.02, x: 0.135, y: 0.095, z: -0.02 },
    tail: { type: 'sabre', length: 0.3, radius: 0.036 },
    chestPatch: true,
  },
  {
    id: 'pompom',
    name: 'Pompom',
    breed: 'Pomeranian / pompom mix',
    about: 'Pomeranian mix paling tinggi. Telinga tegak, surai singa di leher, dan selalu pasang lonceng ungu.',
    photo: 'photos/pompom.jpg',
    voice: 1.28,
    favourites: ['bow', 'walk', 'sit', 'beg'],
    colors: {
      coat: 0xd18f47,
      chest: 0xecc48a,
      ear: 0xb87430,
      muzzle: 0xdca866,
      tongue: 0xe2707f,
    },
    stitches: {
      body: { stitch: 'v', w: 0.038, h: 0.032, depth: 0.032, variance: 0.06 },
      ear: { stitch: 'v', w: 0.03, h: 0.026, depth: 0.024, variance: 0.06 },
    },
    size: {
      bodyLen: 0.44, chest: [0.165, 0.18], rump: [0.145, 0.155], waist: 0.13,
      fore: [0.19, 0.17], hind: [0.2, 0.17], legR: 0.048, pawR: 0.054,
      neckLen: 0.13, neckR: 0.105,
      head: [0.172, 0.158, 0.165], snoutLen: 0.105, snout: [0.066, 0.054],
    },
    ear: { type: 'upright', length: 0.17, width: 0.085, thick: 0.024, x: 0.1, y: 0.115, z: -0.03 },
    tail: { type: 'curl', length: 0.3, radius: 0.066 },
    mane: true,
  },
];

// Dua penjaga kebun. Mereka hanya ada di Taman, tidak pernah masuk rumah, dan ke mana-mana berdua.
const TAN = 0xb8743a;
const COAL = 0x221f22;
/** Garis loreng gelap yang putus-putus, seperti bulu Oklat. */
const brindle = (amount) => ({ p, rand }) => {
  const wave = Math.sin(p.z * 46 + Math.sin(p.x * 19) * 1.6 + p.y * 12);
  return wave > 1 - amount && rand() > 0.35 ? 0x6b4a30 : null;
};

export const GUARDS = [
  {
    id: 'bervy',
    name: 'Bervy',
    breed: 'Penjaga kebun',
    voice: 0.92,
    favourites: ['sit', 'stand', 'sploot'],
    colors: { coat: COAL, chest: TAN, ear: 0x1c1a1d, muzzle: 0x2a2526, tongue: 0xe08090, paw: TAN },
    stitches: {
      body: { stitch: 'v', w: 0.04, h: 0.034, depth: 0.036, variance: 0.08 },
      ear: { stitch: 'v', w: 0.032, h: 0.028, depth: 0.028, variance: 0.08 },
    },
    size: {
      bodyLen: 0.52, chest: [0.17, 0.18], rump: [0.15, 0.158], waist: 0.14,
      fore: [0.18, 0.16], hind: [0.19, 0.16], legR: 0.05, pawR: 0.058,
      neckLen: 0.13, neckR: 0.112,
      head: [0.172, 0.16, 0.168], snoutLen: 0.135, snout: [0.07, 0.06],
    },
    ear: { type: 'fold', length: 0.14, width: 0.085, thick: 0.024, x: 0.15, y: 0.1, z: -0.03 },
    tail: { type: 'plume', length: 0.32, radius: 0.05 },
    markings: {
      // Alis dan pipi cokelat di muka hitam.
      head: ({ p }) => {
        if (p.z > 0.05 && Math.hypot(Math.abs(p.x) - 0.068, p.y - 0.074) < 0.032) return 0xc98a4a;
        if (Math.abs(p.x) > 0.07 && p.y < 0 && p.z > -0.06) return TAN;
        return null;
      },
      snout: ({ p }) => (Math.abs(p.x) > 0.045 || p.y < -0.07 ? 0xa8764a : null),
      chest: ({ n, p }) => (n.z > 0.72 && n.y < 0.1 && Math.abs(p.x) < 0.05 ? 0xd8c4a8 : n.y < -0.72 ? TAN : null),
      shin: () => TAN,
    },
  },
  {
    id: 'oklat',
    name: 'Oklat',
    breed: 'Asisten penjaga kebun',
    voice: 1.08,
    favourites: ['stand', 'sit', 'bow'],
    colors: { coat: 0xc08a52, chest: 0xd9b487, ear: 0xa8743f, muzzle: 0xd8b48a, tongue: 0xe2808c, paw: 0xeaddc8 },
    stitches: {
      body: { stitch: 'v', w: 0.036, h: 0.03, depth: 0.028, variance: 0.06 },
      ear: { stitch: 'v', w: 0.03, h: 0.026, depth: 0.024, variance: 0.06 },
    },
    size: {
      bodyLen: 0.54, chest: [0.148, 0.165], rump: [0.128, 0.138], waist: 0.112,
      fore: [0.21, 0.19], hind: [0.22, 0.19], legR: 0.044, pawR: 0.054,
      neckLen: 0.15, neckR: 0.092,
      head: [0.158, 0.148, 0.165], snoutLen: 0.15, snout: [0.066, 0.056],
    },
    ear: { type: 'fold', length: 0.13, width: 0.08, thick: 0.02, x: 0.138, y: 0.105, z: -0.04 },
    tail: { type: 'sabre', length: 0.34, radius: 0.034 },
    markings: {
      body: brindle(0.34),
      chest: brindle(0.3),
      neck: brindle(0.3),
      thigh: brindle(0.3),
      shin: brindle(0.2),
      head: ({ p, rand }) => {
        // Garis gelap dari dahi ke moncong, dan bintik di sekitar mata.
        if (Math.abs(p.x) < 0.014 && p.y > -0.01 && p.z > 0) return 0x6b4a30;
        return Math.abs(p.x) > 0.06 && p.y > 0 && rand() > 0.82 ? 0x7a5636 : null;
      },
      snout: ({ p, rand }) => (p.y > -0.02 && Math.abs(p.x) < 0.02 && rand() > 0.3 ? 0x8a6440 : null),
    },
  },
];

// Baju per anjing sesuai foto. "foto2" punya keempatnya, "foto1" hanya tiga (Gemoy tidak ikut di foto itu).
// "kerah" adalah kerah rajut baru dari akhir 2026 dan jadi baju sehari-hari: Kitty dan Jenges sesuai foto,
// Gemoy dan Pompom dibuatkan pasangannya.
export const PHOTO_LOOKS = {
  kerah: {
    label: 'Kerah renda baru',
    kitty: { outfit: 'none', neck: 'kerahPink', head: 'none' },
    jenges: { outfit: 'none', neck: 'kerahBiru', head: 'none' },
    gemoy: { outfit: 'none', neck: 'kerahHijau', head: 'none' },
    pompom: { outfit: 'none', neck: 'kerahUngu', head: 'none' },
  },
  foto2: {
    label: 'Foto kaus warna-warni',
    kitty: { outfit: 'jersey', neck: 'none', head: 'none' },
    jenges: { outfit: 'tee', neck: 'none', head: 'none' },
    gemoy: { outfit: 'tank', neck: 'none', head: 'none' },
    pompom: { outfit: 'none', neck: 'charm', head: 'none' },
  },
  foto1: {
    label: 'Foto gaun rumbai',
    kitty: { outfit: 'dressTeal', neck: 'none', head: 'none' },
    jenges: { outfit: 'dressPink', neck: 'none', head: 'none' },
    gemoy: { outfit: 'tank', neck: 'none', head: 'none' },
    pompom: { outfit: 'none', neck: 'koala', head: 'none' },
  },
};

const CHRISTMAS_LOOK = {
  kitty: { outfit: 'santaSuit', neck: 'none', head: 'santa' },
  jenges: { outfit: 'natal', neck: 'none', head: 'antlers' },
  gemoy: { outfit: 'elf', neck: 'jingle', head: 'elf' },
  pompom: { outfit: 'none', neck: 'jingle', head: 'antlers', back: 'gift' },
  mama: { outfit: 'natal', neck: 'scarfNatal', head: 'santa' },
  bapak: { outfit: 'santa', neck: 'none', head: 'santa' },
};

/** Baju bersama untuk tiap acara, kuncinya id acara di events.js. Dipakai saat masuk dunia acara. */
export const EVENT_LOOKS = {
  merdeka: {
    kitty: { outfit: 'none', neck: 'bandanaMerdeka', head: 'topiKertas' },
    jenges: { outfit: 'kausLomba', neck: 'none', head: 'ikatMerdeka' },
    gemoy: { outfit: 'karung', neck: 'medali', head: 'none' },
    pompom: { outfit: 'none', neck: 'bandanaMerdeka', head: 'none', back: 'benderaKecil' },
    mama: { outfit: 'kebayaMerdeka', neck: 'none', head: 'none' },
    bapak: { outfit: 'pejuang', neck: 'none', head: 'ikatMerdeka' },
  },
  paskah: {
    kitty: { outfit: 'kelinci', neck: 'none', head: 'telingaKelinci' },
    jenges: { outfit: 'telur', neck: 'none', head: 'topiAnakAyam' },
    gemoy: { outfit: 'musimSemi', neck: 'telurHias', head: 'none' },
    pompom: { outfit: 'none', neck: 'daisy', head: 'none', back: 'keranjangTelur' },
    mama: { outfit: 'musimSemi', neck: 'none', head: 'mahkotaDaisy' },
    bapak: { outfit: 'rompi', neck: 'none', head: 'none' },
  },
  valentine: {
    kitty: { outfit: 'gaunHati', neck: 'none', head: 'mahkotaMawar' },
    jenges: { outfit: 'sweterHati', neck: 'none', head: 'bandoHati' },
    gemoy: { outfit: 'cupid', neck: 'hati', head: 'none', back: 'wings' },
    pompom: { outfit: 'none', neck: 'mawar', head: 'bandoHati', back: 'balonHati' },
    mama: { outfit: 'gaunHati', neck: 'pearl', head: 'mahkotaMawar' },
    bapak: { outfit: 'kemejaPink', neck: 'bow', head: 'none' },
  },
  lebaran: {
    kitty: { outfit: 'rompiLebaran', neck: 'none', head: 'bando' },
    jenges: { outfit: 'ketupatan', neck: 'none', head: 'topiKetupat' },
    gemoy: { outfit: 'sarungan', neck: 'ketupat', head: 'none' },
    pompom: { outfit: 'none', neck: 'bandanaSarung', head: 'none', back: 'mudik' },
    mama: { outfit: 'gamis', neck: 'pearl', head: 'none' },
    bapak: { outfit: 'koko', neck: 'none', head: 'peci' },
  },
  natal: CHRISTMAS_LOOK,
  imlek: {
    kitty: { outfit: 'cheongsam', neck: 'none', head: 'flower' },
    jenges: { outfit: 'barongsai', neck: 'none', head: 'barong' },
    gemoy: { outfit: 'naga', neck: 'koin', head: 'imlekCap' },
    pompom: { outfit: 'none', neck: 'angpao', head: 'imlekCap' },
    mama: { outfit: 'cheongsam', neck: 'gold', head: 'flower' },
    bapak: { outfit: 'changshan', neck: 'none', head: 'imlekCap' },
  },
};
// Idul Adha memakai baju hari raya yang sama dengan Lebaran.
EVENT_LOOKS.adha = EVENT_LOOKS.lebaran;

export const breedById = (id) => BREEDS.find((b) => b.id === id);
