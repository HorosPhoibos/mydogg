// Musuh Pasukan Tapak, semuanya dirajut. Tiap pembuat mengembalikan data musuh:
//   root, name, hp, atk, spd, weak (jurus yang paling ampuh), height (untuk gelembung), parts (bagian yang bergerak)

import * as THREE from 'three';
import { GOLD, CREAM, add, ball, bake, bead, box, disc, eyes, part, rod, solid, textBoard } from '../world/festival.js';

const CARDBOARD = ({ row, col }) => ((row + col) % 7 === 0 ? 0xb8884e : 0xc99a5c);
const TAPE = 0xe8d9a8;

/** Alis marah: dua batang miring di atas mata. */
function brows(parent, x, y, z, color = 0x2a1a12) {
  [-1, 1].forEach((k) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.02), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    brow.position.set(k * x, y, z);
    brow.rotation.z = k * 0.45;
    parent.add(brow);
  });
}

/** Kotak paket hidup yang galak, berkaki pendek. */
export function boxFoe() {
  const root = new THREE.Group();
  const body = part(root, 0, 0.12, 0);
  box(body, [0.5, 0.46, 0.46], CARDBOARD, { gauge: 0.07 });
  box(body, [0.52, 0.05, 0.1], TAPE, { at: [0, 0.44, 0], gauge: 0.04, rows: 2 });
  box(body, [0.1, 0.05, 0.48], TAPE, { at: [0, 0.44, 0], gauge: 0.04, rows: 2 });
  // Wajahnya di sisi depan (menghadap +z sebelum diputar ke arah pahlawan).
  eyes(body, 0.1, 0.3, 0.235, 0.04);
  brows(body, 0.1, 0.37, 0.24);
  solid(body, new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), 0x2a1a12, [0, 0.17, 0.235]).rotation.z = 0;
  const legs = [-1, 1].map((k) => {
    const leg = part(root, k * 0.14, 0.12, 0);
    rod(leg, [[0, 0, 0], [0, -0.06, 0], [0, -0.12, 0.02]], 0.04, 0x8a5a34, { gauge: 0.04, sides: 6 });
    return leg;
  });
  bake(root, [body, ...legs]);
  return { root, name: 'Kotak Paket', hp: 34, atk: 10, spd: 4, weak: 'keriting', height: 0.95, parts: { body, legs }, kind: 'box' };
}

/** Drone pengantar paket yang berdengung. */
export function droneFoe() {
  const root = new THREE.Group();
  const body = part(root, 0, 1.05, 0);
  add(body, ball(0.16, 0x3a3f52, { ry: 0.07, gauge: 0.05 }));
  bead(body, 0.05, 0xff4a4a, [0, 0.02, 0.15], 'glow');
  const rotors = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => {
    rod(body, [[0, 0, 0], [a * 0.12, 0.02, b * 0.12], [a * 0.24, 0.04, b * 0.24]], 0.018, 0x2a2e3c, { gauge: 0.03, sides: 5 });
    const rotor = part(body, a * 0.24, 0.07, b * 0.24);
    solid(rotor, new THREE.BoxGeometry(0.22, 0.01, 0.03), 0xc9d6e8, [0, 0, 0]);
    return rotor;
  });
  const cargo = part(body, 0, -0.2, 0);
  box(cargo, [0.2, 0.16, 0.2], CARDBOARD, { at: [0, -0.08, 0], gauge: 0.05 });
  rod(cargo, [[0, 0.1, 0], [0, 0.05, 0], [0, 0, 0]], 0.006, 0x2a2e3c, { gauge: 0.02, sides: 4 });
  bake(root, [body, cargo, ...rotors]);
  return { root, name: 'Drone Paket', hp: 26, atk: 11, spd: 7, weak: 'petir', height: 1.45, parts: { body, rotors, cargo }, kind: 'drone' };
}

/** Bos tahap 1: Kurir Oren Kilat di atas motornya, dengan kotak besar di punggung. */
export function courierBoss() {
  const root = new THREE.Group();
  const ORANGE = 0xf0761c;
  // Motor
  const bike = part(root, 0, 0, 0);
  box(bike, [0.42, 0.32, 1.1], ({ row }) => (row % 4 === 0 ? 0xd85f10 : ORANGE), { at: [0, 0.22, 0], gauge: 0.08 });
  [-0.42, 0.42].forEach((z) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.07, 10, 20), new THREE.MeshStandardMaterial({ color: 0x1d1a22, roughness: 0.8 }));
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.2, z);
    bike.add(wheel);
  });
  rod(bike, [[0, 0.5, 0.5], [0, 0.75, 0.58], [0, 0.95, 0.6]], 0.03, 0x2a2440, { gauge: 0.03, sides: 5 });
  solid(bike, new THREE.BoxGeometry(0.5, 0.03, 0.04), 0x2a2440, [0, 0.95, 0.6]);
  bead(bike, 0.06, 0xfff3a0, [0, 0.55, 0.57], 'glow');
  // Pengendara
  const rider = part(root, 0, 0.5, -0.05);
  rod(rider, [[0, 0, 0], [0, 0.3, 0.04], [0, 0.6, 0.06]], [0.2, 0.22, 0.17], ({ row }) => (row === 4 ? 0xf8f4ea : ORANGE), { side: [1, 0, 0], gauge: 0.07, rows: 7 });
  const head = part(rider, 0, 0.78, 0.08);
  add(head, ball(0.15, 0xc99573, { gauge: 0.05 }));
  add(head, ball(0.17, ORANGE, { ry: 0.12, gauge: 0.05 }), 0, 0.06, -0.01);
  solid(head, new THREE.BoxGeometry(0.24, 0.07, 0.05), 0x1d2a3a, [0, 0.03, 0.15], 'metal');
  brows(head, 0.06, -0.01, 0.15);
  solid(head, new THREE.BoxGeometry(0.08, 0.015, 0.01), 0x2a1a12, [0, -0.08, 0.145]);
  const arms = [-1, 1].map((k) => {
    const arm = part(rider, k * 0.2, 0.52, 0.06);
    rod(arm, [[0, 0, 0], [k * 0.05, -0.12, 0.2], [k * 0.06, -0.08, 0.42]], 0.055, ORANGE, { gauge: 0.05, sides: 6 });
    return arm;
  });
  // Kotak antar besar bertuliskan KILAT
  const crate = part(rider, 0, 0.45, -0.34);
  box(crate, [0.62, 0.55, 0.42], ({ row }) => (row % 5 === 0 ? 0xd85f10 : ORANGE), { at: [0, -0.15, 0], gauge: 0.08 });
  add(crate, textBoard(['KILAT'], { width: 0.5, height: 0.2, back: '#f8f4ea', ink: '#d85f10', size: 0.6, border: false }), 0, 0.13, -0.22).rotation.y = Math.PI;
  bake(root, [bike, rider, head, crate, ...arms]);
  return { root, name: 'Kurir Oren Kilat', hp: 230, atk: 15, spd: 6, weak: 'petir', height: 2.0, parts: { bike, rider, head, arms, crate }, kind: 'boss', boss: true };
}

// ---------- Tahap 2: Selokan ----------
const RAT = ({ row, col }) => ((row * 3 + col) % 9 === 0 ? 0x6a6470 : 0x7d7784);

/** Tikus got: badan abu-abu bulat, telinga pink, ekor panjang yang melambai. */
export function ratFoe(scale = 1) {
  const root = new THREE.Group();
  const body = part(root, 0, 0.17 * scale, 0);
  add(body, ball(0.2 * scale, RAT, { ry: 0.15 * scale, rz: 0.26 * scale, stitch: 'curl' }));
  const head = part(body, 0, 0.06 * scale, 0.24 * scale);
  add(head, ball(0.12 * scale, RAT, { ry: 0.1 * scale, rz: 0.15 * scale }));
  bead(head, 0.03 * scale, 0xf08aa0, [0, -0.01 * scale, 0.15 * scale]);
  [-1, 1].forEach((k) => {
    solid(head, new THREE.CircleGeometry(0.07 * scale, 16), 0xf2a6b8, [k * 0.09 * scale, 0.09 * scale, -0.02 * scale]).rotation.y = k * 0.3;
    // Kumis
    solid(head, new THREE.BoxGeometry(0.14 * scale, 0.004, 0.004), 0xf8f4ea, [k * 0.09 * scale, -0.01 * scale, 0.13 * scale]).rotation.z = k * 0.15;
  });
  eyes(head, 0.05 * scale, 0.04 * scale, 0.11 * scale, 0.02 * scale);
  brows(head, 0.05 * scale, 0.075 * scale, 0.12 * scale);
  // Gigi depan yang menonjol
  solid(head, new THREE.BoxGeometry(0.035 * scale, 0.03 * scale, 0.01), 0xfff8e8, [0, -0.06 * scale, 0.13 * scale]);
  const tail = part(body, 0, -0.02 * scale, -0.24 * scale);
  rod(tail, [[0, 0, 0], [0, 0.05 * scale, -0.18 * scale], [0, 0.14 * scale, -0.32 * scale]], [0.025 * scale, 0.018 * scale, 0.01 * scale], 0xe8a0b0, { gauge: 0.025, sides: 6 });
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => {
    const leg = part(body, a * 0.11 * scale, -0.12 * scale, b * 0.12 * scale);
    bead(leg, 0.04 * scale, 0xe8a0b0, [0, 0, 0.02 * scale], 'matte');
    return leg;
  });
  bake(root, [body, head, tail, ...legs]);
  return { root, name: 'Tikus Got', hp: 30, atk: 11, spd: 6, weak: 'tubruk', height: 0.75 * scale, parts: { body, head, tail, legs }, kind: 'rat' };
}

/** Kecoa terbang: badan cokelat mengilap, sayap bergetar, antena panjang. */
export function roachFoe() {
  const root = new THREE.Group();
  const body = part(root, 0, 0.9, 0);
  add(body, ball(0.13, ({ row }) => (row % 3 ? 0x6a3a1e : 0x55301a), { ry: 0.07, rz: 0.22 }));
  const head = part(body, 0, 0, 0.21);
  add(head, ball(0.07, 0x3a2414, { ry: 0.055 }));
  eyes(head, 0.035, 0.02, 0.05, 0.016);
  brows(head, 0.035, 0.045, 0.055);
  [-1, 1].forEach((k) => rod(head, [[k * 0.03, 0.03, 0.04], [k * 0.12, 0.12, 0.16], [k * 0.2, 0.18, 0.2]], 0.006, 0x3a2414, { gauge: 0.02, sides: 4 }));
  const wings = [-1, 1].map((k) => {
    const wing = part(body, k * 0.04, 0.06, 0.02);
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), new THREE.MeshStandardMaterial({ color: 0xc8a070, roughness: 0.4, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
    leaf.scale.set(0.55, 1, 1);
    leaf.rotation.x = -Math.PI / 2;
    leaf.position.set(k * 0.08, 0, -0.06);
    wing.add(leaf);
    return wing;
  });
  const legs = [-1, 1].flatMap((k) => [-0.06, 0.02, 0.1].map((z) => rod(body, [[k * 0.08, -0.03, z], [k * 0.16, -0.06, z], [k * 0.2, -0.14, z + 0.02]], 0.008, 0x3a2414, { gauge: 0.02, sides: 4 })));
  bake(root, [body, head, ...wings]);
  return { root, name: 'Kecoa Terbang', hp: 24, atk: 12, spd: 9, weak: 'kapas', height: 1.3, parts: { body, wings, legs }, kind: 'roach' };
}

/** Bos tahap 2: Raja Tikus Got, tikus gendut bermahkota kaleng dengan jubah kain lap dan tongkat garpu. */
export function ratKingBoss() {
  const foe = ratFoe(2.3);
  const { root, parts } = foe;
  const { body, head } = parts;
  // Mahkota dari kaleng bekas, gerigi emas
  const crown = part(head, 0, 0.27, -0.03);
  disc(crown, 0.15, 0.12, 0xd9a92c, [0, 0, 0], 'metal');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    solid(crown, new THREE.ConeGeometry(0.04, 0.1, 4), 0xf0c040, [Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13], 'metal');
  }
  bead(crown, 0.035, 0xd9352c, [0, 0.05, 0.15]);
  // Jubah kain lap kotak-kotak
  const robe = part(body, 0, 0.12, -0.05);
  rod(robe, [[0, 0.1, 0.2], [0, 0.05, -0.15], [0, -0.25, -0.45]], [0.36, 0.42, 0.46], ({ row, col }) => ((Math.floor(row / 2) + Math.floor(col / 2)) % 2 ? 0x2f8a6a : 0xf0e6c8), { side: [1, 0, 0], gauge: 0.07, capStart: 0.2, capEnd: 0.1 });
  // Tongkat garpu
  const staff = part(root, 0.55, 0.3, 0.25);
  rod(staff, [[0, 0, 0], [0, 0.6, 0], [0, 1.15, 0]], 0.03, 0x9aa0ac, { side: [1, 0, 0], gauge: 0.03, sides: 6 });
  [-1, 0, 1].forEach((k) => solid(staff, new THREE.CylinderGeometry(0.012, 0.012, 0.2, 5), 0xc8ccd4, [k * 0.05, 1.25, 0], 'metal'));
  bake(root, [crown, robe, staff]);
  parts.staff = staff;
  return { ...foe, name: 'Raja Tikus Got', hp: 300, atk: 16, spd: 5, weak: 'keriting', height: 2.2, kind: 'ratKing', boss: true };
}

/** Hiasan arena Selokan: gorong-gorong besar, genangan air got hijau, dan tutup got yang terbuka. */
export function sewerSet(arena) {
  const group = new THREE.Group();
  const back = arena.toward[0] ? { x: arena.boss.x + 1.2, z: arena.boss.z - 2 } : { x: arena.boss.x + 1.2, z: arena.boss.z - 1.7 };
  const pipe = part(group, back.x, 0.75, back.z);
  rod(pipe, [[0, 0, -0.6], [0, 0, 0], [0, 0, 0.6]], 0.85, ({ row }) => (row % 4 === 0 ? 0x6a7a6a : 0x7d8c7a), { side: [0, 1, 0], gauge: 0.12, capStart: 0.02, capEnd: 0.02 });
  pipe.rotation.y = arena.toward[0] ? Math.PI / 2 : 0.35;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), new THREE.MeshBasicMaterial({ color: 0x141a14 }));
  hole.position.set(0, 0, 0.62);
  pipe.add(hole);
  // Mata merah yang mengintip dari dalam gorong-gorong
  [-1, 1].forEach((k) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a3a, toneMapped: false }));
    eye.position.set(k * 0.09, -0.15, 0.63);
    pipe.add(eye);
  });
  const water = (x, z, r) => {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(r, 26), new THREE.MeshStandardMaterial({ color: 0x6f9a4a, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }));
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.y = 0.65;
    puddle.position.set(x, 0.02, z);
    puddle.raycast = () => {};
    group.add(puddle);
  };
  water(arena.boss.x - 0.2, arena.boss.z + 0.5, 0.9);
  water(arena.boss.x + 0.9, arena.boss.z - 0.6, 0.6);
  water(0, arena.boss.z + 1.6, 0.45);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 0.5, metalness: 0.6 }));
  lid.position.set(arena.boss.x - 1.1, 0.12, arena.boss.z - 0.9);
  lid.rotation.z = 0.9;
  group.add(lid);
  return group;
}

/** Hiasan arena Kompleks Perumahan: tumpukan paket di pinggir jalan. */
export function parcelSet(arena) {
  const group = new THREE.Group();
  const pile = (x, z, n) => {
    for (let i = 0; i < n; i++) {
      const parcel = buildParcel();
      parcel.scale.setScalar(1.6 - i * 0.2);
      parcel.position.set(x + (i % 2) * 0.12, 0.29 + i * 0.27, z + (i % 2) * 0.08);
      parcel.rotation.y = i * 0.6;
      group.add(parcel);
    }
  };
  pile(arena.boss.x + 1.5, arena.boss.z - 1.2, 3);
  pile(arena.boss.x + 1.9, arena.boss.z + 1.0, 2);
  return group;
}

/** Paket COD yang dilempar bos. */
export function buildParcel() {
  const group = new THREE.Group();
  box(group, [0.22, 0.18, 0.22], CARDBOARD, { at: [0, -0.09, 0], gauge: 0.05 });
  box(group, [0.23, 0.04, 0.06], TAPE, { at: [0, 0.07, 0], gauge: 0.03, rows: 2 });
  return bake(group);
}

/** Tahap-tahap Pasukan Tapak. Tiap gelombang berisi daftar pembuat musuh. */
export const STAGES = {
  1: {
    title: 'Tahap 1: Kompleks Perumahan',
    set: parcelSet,
    win: 'Menang! Kurir Oren Kilat kabur sambil membawa paketnya.',
    // Tiap gelombang adalah misi penyelamatan: seorang tamu dikepung musuh dan minta tolong.
    // reward: hadiah dari yang diselamatkan untuk gelombang berikutnya.
    waves: [
      {
        label: 'Misi 1: Bang Muel dikeroyok kotak paket!', foes: [boxFoe, boxFoe],
        hostage: {
          id: 'muel',
          help: ['Tolong! Es tehku direbut kotak!', 'Aduh, aku dikepung kardus!', 'Pasukan Tapak, tolong aku!'],
          thanks: 'Makasih, Pasukan Tapak! Nih, es teh buat semua!',
          reward: { heal: 30, text: 'Es teh Bang Muel: semua pahlawan pulih!' },
        },
      },
      {
        label: 'Misi 2: Bang Josh diserang drone paket!', foes: [boxFoe, droneFoe, droneFoe],
        hostage: {
          id: 'josh',
          help: ['Woi! Dronenya nyerang aku!', 'Bolaku dijatuhi paket!', 'Kitty, Jenges, tolong!'],
          thanks: 'Mantap! Kalian keren banget. Semangat terus ya!',
          reward: { sp: 2, text: 'Sorakan Bang Josh: semangat semua bertambah!' },
        },
      },
      {
        label: 'BOS: Kurir Oren Kilat menyandera Ka Uti!', foes: [courierBoss], boss: true,
        art: 'kurir.webp',
        hostage: {
          id: 'uti',
          help: ['Kameraku mau dijadikan paket COD!', 'Tolong, aku tidak pesan apa-apa!', 'Gemoy, Pompom, selamatkan aku!'],
          thanks: 'Kameraku selamat! Sini, aku foto kalian, pahlawan!',
        },
      },
    ],
  },
  2: {
    title: 'Tahap 2: Selokan',
    set: sewerSet,
    win: 'Menang! Raja Tikus Got kabur ke gorong-gorong, mahkota kalengnya tertinggal.',
    waves: [
      {
        label: 'Misi 1: Oklat terjebak di selokan!', foes: [ratFoe, ratFoe, ratFoe],
        hostage: {
          id: 'oklat', dog: true,
          help: ['Guk! Aku cuma mau mengejar tikus...', 'Kok tikusnya jadi banyak?!', 'Guk guk! Tolong Oklat!'],
          thanks: 'Guk guk! Makasih! Oklat ikut bantu sekarang!',
          reward: { sp: 1, text: 'Oklat bebas! Seruduk Oklat bisa dipanggil lagi.' },
        },
      },
      {
        label: 'Misi 2: Bang Josh dikerubungi kecoa terbang!', foes: [roachFoe, ratFoe, roachFoe],
        hostage: {
          id: 'josh',
          help: ['Hiii! Kecoanya terbang ke mukaku!', 'Aku paling takut kecoa terbang!', 'Kitty, tolong kibas mereka!'],
          thanks: 'Fiuh... Makasih, Pasukan Tapak. Jangan bilang siapa-siapa aku takut kecoa ya!',
          reward: { heal: 25, text: 'Bang Josh bagi roti sobek: semua pahlawan pulih!' },
        },
      },
      {
        label: 'BOS: Raja Tikus Got menawan Bervy!', foes: [ratKingBoss], boss: true,
        art: 'raja-tikus.webp', taunt: 'Ciiit! Selokan ini kerajaanku! Berlutut!',
        hostage: {
          id: 'bervy', dog: true,
          help: ['Guk! Lepaskan aku, tikus gendut!', 'Pasukan Tapak, aku di sini!', 'Bauuu... selokannya bau!'],
          thanks: 'Guk guk guk! Kalian hebat! Bervy bangga!',
        },
      },
    ],
  },
};
