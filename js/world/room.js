// Dunia tetap: Rumah, Taman, dan Bulan, ditambah dunia acara seperti Natal. Tiap dunia baru dirajut saat pertama dibuka.

import * as THREE from 'three';
import { buildHouse, HOUSE } from './house.js';
import { buildPark, PARK } from './park.js';
import { buildMoon, MOON } from './moon.js';
import { buildChristmas, CHRISTMAS } from './christmas.js';
import { buildImlek, IMLEK } from './imlek.js';
import { buildMerdeka, MERDEKA } from './merdeka.js';
import { buildPaskah, PASKAH } from './paskah.js';
import { buildValentine, VALENTINE } from './valentine.js';
import { buildLebaran, LEBARAN } from './lebaran.js';
import { currentEvent } from '../events.js';
import { buildHeroCity, HERO_CITY } from '../hero/city.js';

const worldSize = (size, margin = 0.5) => ({
  halfX: size.width / 2,
  halfZ: size.depth / 2,
  walkX: size.width / 2 - margin,
  walkZ: size.depth / 2 - margin,
  roomy: true,
});

// Dunia acara dilihat sedikit lebih jauh dan lebih rendah, supaya gapura, langit, dan kembang apinya ikut terlihat.
const festivalSize = (size) => ({ ...worldSize(size, 0.7), view: { distance: 10.5, elevation: 0.24 } });

export const THEMES = {
  room: {
    label: 'Rumah',
    world: worldSize(HOUSE, 0.45),
    build: buildHouse,
    light: { hemiSky: 0xfff4e0, hemiGround: 0x6d6352, hemi: 1.15, key: 0xfff0d8, keyI: 2.4, rim: 0xbfe8e0, rimI: 0.8, env: 0.42, fuzz: 0.34 },
  },
  garden: {
    label: 'Taman',
    world: worldSize(PARK),
    build: buildPark,
    light: { hemiSky: 0xe9f6ff, hemiGround: 0x4f6b35, hemi: 1.3, key: 0xfff6dc, keyI: 2.8, rim: 0xfff0b0, rimI: 0.7, env: 0.45, fuzz: 0.36 },
  },
  night: {
    label: 'Bulan',
    world: worldSize(MOON),
    build: buildMoon,
    light: { hemiSky: 0x9aa6e8, hemiGround: 0x3a3556, hemi: 1.05, key: 0xf2f0ff, keyI: 2.5, rim: 0xa9c4ff, rimI: 1.4, env: 0.3, fuzz: 0.42 },
  },
  // Kota Benang, dunia Pasukan Tapak. Tidak ada tombolnya: masuknya lewat rumah anjing bercahaya di Taman.
  hero: {
    label: 'Kota Benang',
    hidden: true,
    world: { ...festivalSize(HERO_CITY), view: { distance: 11, elevation: 0.3 } },
    build: buildHeroCity,
    light: { hemiSky: 0xc8b0f0, hemiGround: 0x3a2a5a, hemi: 1.1, key: 0xffd8c0, keyI: 2.4, rim: 0x8fe8ff, rimI: 1.6, env: 0.34, fuzz: 0.42 },
  },
  // Dunia acara. Tombolnya hanya muncul saat acaranya berlangsung (lihat events.js).
  natal: {
    label: 'Natal',
    event: true,
    world: worldSize(CHRISTMAS, 0.7),
    build: buildChristmas,
    light: { hemiSky: 0xc3d0ff, hemiGround: 0x6a5a78, hemi: 1.05, key: 0xffe6c4, keyI: 2.3, rim: 0x9cc4ff, rimI: 1.3, env: 0.34, fuzz: 0.4 },
  },
  lebaran: {
    label: currentEvent()?.id === 'adha' ? 'Idul Adha' : 'Lebaran',
    event: true,
    world: festivalSize(LEBARAN),
    build: buildLebaran,
    light: { hemiSky: 0xd6f0e4, hemiGround: 0x4a5a3c, hemi: 1.15, key: 0xffe6bc, keyI: 2.35, rim: 0x8fe0c8, rimI: 1.2, env: 0.36, fuzz: 0.4 },
  },
  valentine: {
    label: 'Valentine',
    event: true,
    world: festivalSize(VALENTINE),
    build: buildValentine,
    light: { hemiSky: 0xffe6ea, hemiGround: 0x9a7a6a, hemi: 1.3, key: 0xfff0dc, keyI: 2.6, rim: 0xffb0c4, rimI: 1.2, env: 0.42, fuzz: 0.42 },
  },
  paskah: {
    label: 'Paskah',
    event: true,
    world: festivalSize(PASKAH),
    build: buildPaskah,
    light: { hemiSky: 0xeaf6ff, hemiGround: 0x8a9a6a, hemi: 1.35, key: 0xfff6e0, keyI: 2.75, rim: 0xbfe6ff, rimI: 1.1, env: 0.44, fuzz: 0.42 },
  },
  merdeka: {
    label: '17 Agustus',
    event: true,
    world: festivalSize(MERDEKA),
    build: buildMerdeka,
    light: { hemiSky: 0xfff3e0, hemiGround: 0x8a8a5a, hemi: 1.3, key: 0xffeccc, keyI: 2.8, rim: 0xbff0ea, rimI: 1.1, env: 0.44, fuzz: 0.42 },
  },
  imlek: {
    label: 'Imlek',
    event: true,
    world: festivalSize(IMLEK),
    build: buildImlek,
    light: { hemiSky: 0xffe0c8, hemiGround: 0x7a4038, hemi: 1.15, key: 0xffe2b4, keyI: 2.4, rim: 0xff9a6a, rimI: 1.2, env: 0.36, fuzz: 0.4 },
  },
};

export function createRoom({ quality }) {
  const group = new THREE.Group();
  const built = new Map();
  let current = null;

  // Bayangan lembut di bawah dunia, supaya panggung terasa mengambang.
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 18, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,.42)');
  gradient.addColorStop(0.72, 'rgba(0,0,0,.24)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false, toneMapped: false }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.3;
  shadowPlane.renderOrder = -1;
  group.add(shadowPlane);

  /** Mengganti dunia. Mengembalikan data dunia: rintangan, kursi, mainan, dan posisi awal. */
  const setTheme = (id) => {
    if (!built.has(id)) {
      const world = THEMES[id].build(quality);
      group.add(world.group);
      built.set(id, world);
    }
    built.forEach((world, key) => (world.group.visible = key === id));
    current = built.get(id);
    const { halfX, halfZ } = THEMES[id].world;
    shadowPlane.scale.set(halfX * 2.6, halfZ * 2.7, 1);
    return current;
  };

  // Benda yang menghalangi kamera (pohon, semak, roket, dinding) disembunyikan sementara.
  // `width` setengah lebar rombongan saat foto: apa pun di depan mereka ikut disembunyikan, bukan hanya yang di tengah.
  const update = (time, camera, target, width = 0) => {
    if (!current) return;
    current.update?.(time, target);
    current.walls?.forEach((wall) => (wall.object.visible = !wall.hidden(camera)));
    if (!current.blockers) return;
    const ax = target.x - camera.x;
    const az = target.z - camera.z;
    const lengthSq = ax * ax + az * az || 1;
    for (const blocker of current.blockers) {
      const u = Math.max(0, Math.min(1, ((blocker.x - camera.x) * ax + (blocker.z - camera.z) * az) / lengthSq));
      const distance = Math.hypot(blocker.x - (camera.x + ax * u), blocker.z - (camera.z + az * u));
      // Makin dekat ke kamera makin besar bendanya di layar, jadi yang di samping garis pandang pun ikut disembunyikan.
      const room = blocker.r + Math.max(2 * Math.max(0, 1 - u / 0.6), width * u);
      blocker.object.visible = distance > room || u > 0.92;
    }
  };

  /** Benda yang bisa diketuk di dunia ini. Mengembalikan yang paling dekat dengan kamera beserta titik ketukannya. */
  const pick = (raycaster) => {
    let best = null;
    for (const item of current?.interactives ?? []) {
      if (!item.object.visible && !item.object.isMesh) continue;
      const hit = raycaster.intersectObject(item.object, true)[0];
      if (hit && (!best || hit.distance < best.distance)) best = { item, distance: hit.distance, point: hit.point };
    }
    return best;
  };

  return {
    group, setTheme, update, pick,
    /** Data dunia yang sedang terbuka, untuk tes. */
    get current() {
      return current;
    },
  };
}
