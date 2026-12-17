// Musuh Pasukan Tapak, semuanya dirajut. Tiap pembuat mengembalikan data musuh:
//   root, name, hp, atk, spd, weak (jurus yang paling ampuh), height (untuk gelembung), parts (bagian yang bergerak)

import * as THREE from 'three';
import { GOLD, CREAM, add, ball, bake, bead, box, eyes, part, rod, solid, textBoard } from '../world/festival.js';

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
        hostage: {
          id: 'uti',
          help: ['Kameraku mau dijadikan paket COD!', 'Tolong, aku tidak pesan apa-apa!', 'Gemoy, Pompom, selamatkan aku!'],
          thanks: 'Kameraku selamat! Sini, aku foto kalian, pahlawan!',
        },
      },
    ],
  },
};
