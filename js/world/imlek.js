// Kampung Imlek: gapura, barongsai, liong yang terbang, petasan, pohon angpao, dan patung shio tahun ini.
// Semua benda di sini bisa diketuk. Bentuk bendanya ada di imlek-props.js dan zodiac.js.

import * as THREE from 'three';
import { GOLD, CREAM, FAMILY_LAYOUT, add, ball, clamp01, createFestival, noise, oneOf, smooth, solid, squish, swell, wobble } from './festival.js';
import { buildFireworkBox } from './festival-props.js';
import * as P from './imlek-props.js';
import { buildZodiac, shioOf } from './zodiac.js';

export const IMLEK = { width: 20, depth: 16 };

const POND = { x: 5.7, z: 4.2, r: 1.35 };
const GATE = { x: 0, z: -5.5 };
const LION = { x: -4.7, z: 1.5, yaw: 0.75 };
const SPARKS = [GOLD, 0xff5148, 0xfff3c4];
const PETALS = [0xf4a3b8, 0xf9c6d3, 0xee7f9c];

function floorPaint(x, z) {
  const pond = Math.hypot(x - POND.x, z - POND.z) + noise(x, z) * 0.05;
  if (pond < POND.r) return Math.abs(noise(x * 2.4, z * 2.4)) < 0.06 ? 0x9fdce0 : 0x2f8f9c;
  if (pond < POND.r + 0.3) return 0xa8a196;
  // Lingkaran panggung bermotif koin keberuntungan
  const ring = Math.hypot(x, z - 1);
  if (ring < 2.75) {
    if (ring > 2.55) return GOLD;
    if (ring > 2.2) return 0xc62a33;
    if (ring > 2.08) return GOLD;
    const square = Math.max(Math.abs(x), Math.abs(z - 1));
    if (square < 0.62) return square > 0.5 ? GOLD : 0xc62a33;
    return (Math.abs(x) + Math.abs(z - 1)) % 0.9 < 0.13 ? 0xe8bd62 : 0x1f7f6c;
  }
  // Karpet merah menuju gapura
  if (z < 0 && Math.abs(x) < 0.95) return Math.abs(x) > 0.8 ? GOLD : Math.abs((z * 1.2) % 1) < 0.14 ? 0xd9452f : 0xb5232c;
  // Halaman batu bata, dengan rumput di tepi
  const edge = Math.max(Math.abs(x) / 10, Math.abs(z) / 8) + noise(x, z) * 0.035;
  if (edge > 0.87) return noise(x * 3, z * 3) > 0.5 ? 0xf0a8bc : noise(x * 2, z * 2) > 0 ? 0x4f7f48 : 0x5c8f50;
  const row = Math.floor(z / 0.6);
  const joint = Math.abs(z / 0.6 - row) < 0.13 || Math.abs((x / 1.2 + (row & 1) * 0.5) % 1) < 0.07;
  if (joint) return 0x6e453c;
  return noise(x * 0.9 + row, z) > 0.15 ? 0xa3705c : 0x935f4f;
}

export function buildImlek() {
  const W = createFestival({ size: IMLEK, floor: floorPaint, base: 0x5a2a28, fringe: 0xe0b04a, seed: 88 });
  const { put, tap, play, after, hop, speaker, person, greet, sprinkle, puff, fireworks, group, rand, every } = W;

  // ---------- Gapura dan lampion ----------
  const gate = put(P.buildGate(), [GATE.x, GATE.z], { hide: 0.6 });
  [-2.3, -1.15, 1.15, 2.3].forEach((x) => W.obstacles.push({ x, z: GATE.z, r: 0.3 }));
  tap('imlekGate', gate, (api) => {
    gate.userData.lamps.forEach((lamp) => wobble(W.tasks, lamp, { amp: 0.35, freq: 7, dur: 2 }));
    [-1.6, 0, 1.6].forEach((x) => sprinkle(x, 3, GATE.z + 0.3, SPARKS, 12));
    api.sounds.gong();
    api.say('Gong Xi Fa Cai! Semoga semua sehat dan bahagia.', 2800);
  });
  const PALETTES = [[0xe0303a, GOLD, 0xe0303a], [0xf08ab0, 0xf6c548, 0x9a5cc4], [0x2fa56a, GOLD, 0xe0303a]];
  [[-3.15, -1.7], [3.15, -1.7]].forEach(([x, z], i) => {
    const line = put(P.buildLanternLine(4.1, 6, PALETTES[i]), [x, z, Math.PI / 2]);
    [-2.05, 2.05].forEach((dz) => W.obstacles.push({ x, z: z + dz, r: 0.18 }));
    every((dt, now) => {
      if (!line.userData.line.userData.wobbling) line.userData.line.rotation.x = Math.sin(now * 0.9 + i * 2) * 0.05;
    });
    tap('imlekLantern', line, (api) => {
      wobble(W.tasks, line.userData.line, { amp: 0.4, freq: 6, dur: 2.4, axis: 'x' });
      sprinkle(x, 2, z, SPARKS, 14);
      api.sounds.chime();
      api.say(oneOf(['Lampionnya menari!', 'Merah itu warna bahagia', 'Terang sekali kampungnya']), 1700);
    });
  });

  // ---------- Patung shio tahun ini ----------
  const year = new Date().getFullYear();
  const shio = shioOf(year);
  const zodiac = new THREE.Group();
  const statue = buildZodiac(shio);
  zodiac.add(P.buildPedestal(`Tahun ${shio.name} ${year}`));
  add(zodiac, statue, 0, 0.56, 0);
  put(zodiac, [-4.05, -4.0, 0.42], { r: 0.85, hide: 0.6 });
  const zodiacTalk = speaker('shio', zodiac, 2.1);
  let blessing = 0;
  tap('imlekZodiac', zodiac, (api) => {
    const { head } = statue.userData;
    hop(statue, { height: 0.3, dur: 1.2, hops: 2, spin: 1 });
    wobble(W.tasks, head, { amp: 0.25, freq: 9 });
    sprinkle(-4.05, 1.6, -3.6, SPARKS, 22);
    api.sounds.gift();
    const lines = [`${year} tahun ${shio.name}!`, `Shio ${shio.name} itu ${shio.trait}`, `Dua belas tahun lagi aku datang lagi`];
    api.talk(zodiacTalk, lines[blessing++ % lines.length], 3);
  });

  // ---------- Barongsai ----------
  const lion = put(P.buildLion(), [LION.x, LION.z, LION.yaw], { r: 0.75 });
  const lionTalk = speaker('barongsai', lion, 1.75);
  let lionDancing = false;
  const DANCE = 10;
  tap('imlekLion', lion, (api) => {
    const { head, body, jaw, legs, lids, tail, ears } = lion.userData;
    const started = play(lion, DANCE, (t) => {
      const up = swell(t, DANCE, 0.6);
      // Tiga bagian: berjalan memutar, berdiri dengan kaki belakang, lalu menggoyang kepala.
      const circle = smooth(clamp01((t - 0.4) / 4.6)) * Math.PI * 2;
      lion.position.x = LION.x + Math.sin(circle) * 0.75;
      lion.position.z = LION.z + (1 - Math.cos(circle)) * 0.6;
      lion.rotation.y = LION.yaw + circle;
      const rear = swell(clamp01((t - 5.2) / 2.4) * 2.4, 2.4, 0.5);
      lion.rotation.x = -rear * 0.75;
      lion.position.y = rear * 0.22 + Math.abs(Math.sin(t * 7)) * 0.07 * up;
      head.rotation.z = Math.sin(t * 7) * 0.32 * up;
      head.rotation.x = Math.sin(t * 14) * 0.14 * up;
      body.rotation.z = Math.sin(t * 7 + 1) * 0.12 * up;
      jaw.rotation.x = 0.1 + Math.max(0, Math.sin(t * 14)) * 0.5 * up;
      tail.rotation.z = Math.sin(t * 18) * 0.5 * up;
      legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 14 + (i % 3 ? Math.PI : 0)) * 0.6 * up * (1 - rear)));
      lids.forEach((lid) => (lid.rotation.x = Math.max(0, Math.sin(t * 5)) ** 6 * 1.1));
      ears.forEach((ear, i) => (ear.rotation.z = Math.sin(t * 16) * 0.4 * (i ? 1 : -1)));
    }, () => {
      lion.position.set(LION.x, 0, LION.z);
      lion.rotation.set(0, LION.yaw, 0);
      legs.forEach((leg) => (leg.rotation.x = 0));
      lionDancing = false;
    });
    if (!started) return;
    lionDancing = true;
    api.sounds.lionDrums(DANCE - 0.6);
    if (abeng.setPose) abeng.setPose('clap');
    api.talk(lionTalk, 'Dung dung cek! Dung dung cek!', 3.5);
    after(6.4, () => api.talk(lionTalk, 'Lihat, aku berdiri!', 2.4));
    after(9, () => sprinkle(LION.x, 1.6, LION.z, [GOLD, 0xff5148, CREAM], 26));
  });
  every((dt, now) => {
    if (lionDancing) return;
    const { head, tail, lids } = lion.userData;
    head.rotation.z = Math.sin(now * 1.1) * 0.08;
    tail.rotation.z = Math.sin(now * 3) * 0.2;
    lids.forEach((lid) => (lid.rotation.x = Math.max(0, Math.sin(now * 0.9)) ** 30 * 1.1));
  });

  // ---------- Liong: diam melayang di kanan belakang, lalu terbang keliling kampung ----------
  const liong = new THREE.Group();
  const dragon = P.buildDragon();
  liong.add(dragon);
  group.add(liong);
  const route = new THREE.CatmullRomCurve3([
    [2.6, 1.15, -4.2], [0, 2.1, -4.0], [-3.2, 2.7, -5.6], [-6.8, 2.5, -4.2], [-7.4, 2.1, -0.4], [-5.2, 2.2, 3.8], [-0.6, 2.4, 4.6],
    [4.2, 2.3, 3.1], [7.6, 2.2, 1.2], [9.0, 1.9, -1.6], [8.9, 1.35, -3.9], [6.6, 1.1, -4.6], [4.6, 1.05, -4.5],
  ].map((p) => new THREE.Vector3(...p)), true, 'centripetal');
  route.arcLengthDivisions = 400;
  const LENGTH = route.getLength();
  let dragonAt = 0;
  let flying = false;
  const dragonTalk = speaker('liong', dragon.userData.head, 0.75);
  tap('imlekDragon', dragon, (api) => {
    const FLIGHT = 16;
    const started = play(dragon, FLIGHT, (t) => {
      dragonAt = LENGTH * smooth(t / FLIGHT);
      if (Math.random() < 0.4) {
        const { x, y, z } = dragon.userData.tail.position;
        W.burst.emit({ x, y, z, amount: 2, colors: SPARKS, speed: 0.4, up: 0.2, spread: 0.2, gravity: 0.9, life: 1.6, size: 0.06 });
      }
    }, () => {
      dragonAt = 0;
      flying = false;
    });
    if (!started) return;
    flying = true;
    api.sounds.lionDrums(9);
    api.talk(dragonTalk, 'Naga terbang! Kejar mutiaranya!', 3.5);
  });
  every((dt, now) => dragon.userData.follow(route, LENGTH, dragonAt + Math.sin(now * 0.5) * 0.12 * (flying ? 0 : 1), now));

  // ---------- Petasan ----------
  [[-2.95, -4.6, 0], [2.95, -4.9, 0]].forEach(([x, z], i) => {
    const crackers = put(P.buildCrackers(), [x, z, i ? 0 : Math.PI], { r: 0.2 });
    const { string, length } = crackers.userData;
    tap('imlekCracker', string, (api) => {
      const sx = x + (i ? 0.34 : -0.34);
      const started = play(string, 5.4, (t) => {
        const burnt = clamp01(t / 3);
        // Terbakar dari bawah ke atas, lalu tumbuh lagi.
        string.scale.y = t < 3.8 ? Math.max(0.04, 1 - burnt) : smooth(clamp01((t - 3.8) / 1.5));
        string.rotation.z = Math.sin(t * 34) * 0.06 * (1 - burnt);
        if (t < 3 && Math.random() < 0.6) W.burst.emit({ x: sx, y: 2.16 - length * (1 - burnt), z, amount: 3, colors: [0xd42a33, GOLD, 0xffffff], speed: 1.3, up: 1, spread: 0.1, gravity: 3, life: 1, size: 0.045 });
      });
      if (!started) return;
      api.sounds.firecrackers(3);
      api.say('Tretek tek tek! Tutup telinga dulu', 2200);
    });
  });

  // ---------- Pohon angpao ----------
  const tree = put(P.buildAngpaoTree(rand), [5.0, -1.6], { r: 0.75, hide: 0.9 });
  const envelope = put(P.buildEnvelope(), [5.0, -0.5]);
  envelope.visible = false;
  const WISHES = [
    'Semoga panjang umur dan sehat selalu', 'Rezeki lancar sepanjang tahun', 'Isinya satu kupon pijat dari Jenges', 'Semoga keluarga selalu rukun',
    'Isinya permen. Gemoy sudah makan duluan', 'Semoga Mama awet muda', 'Semoga Bapak murah kue', 'Isinya pelukan dari empat anjing',
  ];
  let wish = 0;
  tap('imlekAngpao', tree.userData.envelopes, (api) => {
    const started = play(envelope, 3.2, (t) => {
      const u = swell(t, 3.2, 0.45);
      envelope.visible = u > 0.02;
      envelope.scale.setScalar(Math.max(0.01, u));
      envelope.position.y = 1.5 - u * 0.5 + Math.sin(t * 4) * 0.03;
      envelope.rotation.y = Math.sin(t * 2) * 0.35;
      envelope.userData.note.position.y = 0.3 + smooth(clamp01((t - 0.6) / 0.5)) * 0.26;
      envelope.userData.flap.rotation.x = -smooth(clamp01((t - 0.4) / 0.3)) * 2;
    }, () => (envelope.visible = false));
    if (!started) return;
    api.sounds.gift();
    sprinkle(5, 1.6, -0.6, SPARKS, 18);
    api.say(`Angpao: ${WISHES[wish++ % WISHES.length]}`, 3200);
  });
  tap('imlekTree', tree, (api) => {
    wobble(W.tasks, tree.userData.crown, { amp: 0.06, freq: 12 });
    W.burst.emit({ x: 5, y: 2.3, z: -1.4, amount: 34, colors: PETALS, speed: 0.8, up: 0.4, spread: 1.1, gravity: 0.7, life: 3, size: 0.06 });
    api.sounds.rustle();
    api.say('Bunga mei hua berguguran', 1800);
  });

  // ---------- Meja teh ----------
  const table = put(P.buildTeaTable(), [-6.5, -1.9, 0.3], { r: 0.95 });
  const { pot, cups, cake, oranges } = table.userData;
  tap('imlekTea', pot, (api) => {
    const started = play(pot, 2.6, (t) => {
      const u = swell(t, 2.6, 0.5);
      pot.position.y = 0.6 + u * 0.2;
      pot.rotation.z = -u * 0.7;
    });
    if (!started) return;
    after(0.6, () => puff(-6.5, 0.95, -1.7, 12));
    api.sounds.slurp();
    api.talk(popo, 'Minum teh dulu, biar hangat', 2.8);
  });
  tap('imlekTea', cups, (api) => {
    puff(-6.5, 0.8, -1.6, 10);
    api.sounds.chime();
    api.say('Teh melati, harum sekali', 1800);
  });
  tap('imlekCake', cake, (api) => {
    squish(W.tasks, cake, { amount: 0.4, dur: 1.1 });
    api.sounds.boing();
    api.say(oneOf(['Kue keranjang: lengket seperti keluarga kita', 'Kue keranjangnya kenyal!', 'Makin tinggi tumpukannya, makin tinggi rezekinya']), 2600);
  });
  tap('imlekOrange', oranges, (api) => {
    hop(oranges, { height: 0.35, dur: 0.9, hops: 2, spin: 1 });
    sprinkle(-6.2, 1, -1.6, [0xf08a24, 0x3b8f47], 8);
    api.sounds.pop();
    api.say('Jeruk untuk tanda rezeki manis', 1900);
  });

  // ---------- Tambur dan gong ----------
  const drum = put(P.buildDrum(), [-7.0, 1.0, 0.6], { r: 0.48 });
  let beats = 0;
  tap('imlekDrum', drum, (api) => {
    const { sticks } = drum.userData;
    squish(W.tasks, drum.userData.drum, { amount: 0.12, dur: 0.6 });
    play(drum, 0.9, (t) => sticks.forEach((stick, i) => (stick.rotation.x = -Math.abs(Math.sin(t * 10.5 + i * 1.6)) * 0.8)), () => sticks.forEach((stick) => (stick.rotation.x = 0)));
    api.sounds.bigDrum(beats % 4 === 3 ? 3 : 1);
    if (beats % 4 === 3) api.talk(abeng, 'Pukulanmu mantap!', 2);
    beats += 1;
  });
  const gong = put(P.buildGong(), [8.1, 1.3, -0.75], { r: 0.4 });
  [-0.45, 0.45].forEach((d) => W.obstacles.push({ x: 8.1 + d, z: 1.3 + d * 0.9, r: 0.22 }));
  tap('imlekGong', gong, (api) => {
    const { mallet } = gong.userData;
    play(mallet, 0.8, (t) => (mallet.rotation.y = -Math.sin(clamp01(t / 0.5) * Math.PI) * 1.1));
    after(0.25, () => wobble(W.tasks, gong.userData.gong, { amp: 0.28, freq: 9, dur: 2.2, axis: 'x' }));
    api.sounds.gong();
    api.say('Goooong!', 1500);
  });

  // ---------- Kembang api dan lampion terbang ----------
  const SHOW = [['ball', [0xff5148, 0xffd23f, 0xfff3c4]], ['ring', [0x52e07c, 0xfff3c4]], ['star', [0xffd23f, 0xff9a3d]], ['heart', [0xff6f9c, 0xffc0d4]]];
  let shells = 0;
  const box = put(buildFireworkBox(), [-2.75, -2.75, 0.3], { r: 0.45 });
  tap('imlekFirework', box, (api) => {
    squish(W.tasks, box, { amount: 0.3 });
    for (let i = 0; i < 3; i++) {
      const [shape, colors] = SHOW[shells++ % SHOW.length];
      fireworks.launch({ x: -3.4 + i * 3.2 + Math.random(), y: 3.5 + Math.random() * 0.9, z: -8 - i * 0.4, shape, colors, delay: i * 0.55, size: 1.5 });
      api.sounds.firework(i * 0.55);
    }
    api.say(oneOf(['Wuuuush... dor!', 'Lihat ke langit!', 'Kembang apinya bentuk hati juga ada']), 2000);
  });
  const basket = put(P.buildSkyBasket(), [2.75, -2.9], { r: 0.42 });
  const skyTones = [0xffb44a, 0xff8a5a, 0xffd27a].map((color) => P.buildSkyLantern(color));
  const flock = Array.from({ length: 9 }, (_, i) => {
    const item = i < 3 ? skyTones[i] : skyTones[i % 3].clone();
    item.visible = false;
    group.add(item);
    return { item, dx: (rand() - 0.5) * 6, dz: -2 - rand() * 4, delay: i * 0.35, phase: rand() * 6 };
  });
  tap('imlekSky', basket, (api) => {
    const started = play(basket, 13, (t) => flock.forEach(({ item, dx, dz, delay, phase }) => {
      const u = clamp01((t - delay) / 9.5);
      item.visible = u > 0 && u < 1;
      item.position.set(2.75 + dx * smooth(u) + Math.sin(t + phase) * 0.15, 0.5 + u * 6.5, -2.9 + dz * u);
      item.scale.setScalar(Math.min(1, u * 8, (1 - u) * 5) + 0.001);
      item.rotation.y = t * 0.5 + phase;
    }));
    if (!started) return;
    api.sounds.chime();
    api.say('Lampion terbang membawa doa baik ke langit', 3000);
  });

  // ---------- Kolam koi ----------
  const pond = put(P.buildKoiPond(POND.r), [POND.x, POND.z, -0.5]);
  const { fish } = pond.userData;
  [-0.75, 0, 0.75].forEach((k) => W.obstacles.push({ x: POND.x + k * 1.5, z: POND.z + k * 0.8, r: 0.9 }));
  W.obstacles.push({ x: POND.x, z: POND.z, r: POND.r });
  tap('imlekBridge', pond.userData.bridge, (api) => {
    wobble(W.tasks, pond.userData.bridge, { amp: 0.04, freq: 16, axis: 'x' });
    api.sounds.hammer();
    api.say('Jembatan merah, hati-hati licin', 1700);
  });
  fish.forEach((koi) => tap('imlekKoi', koi, koiTap));
  function koiTap(api) {
    fish.forEach((koi, i) => after(i * 0.15, () => (koi.userData.hop = 1)));
    W.burst.emit({ x: POND.x, y: 0.1, z: POND.z + 0.7, amount: 18, colors: [0xd5f1f3, 0x9fdce0], speed: 0.9, up: 1.5, gravity: 4, life: 1.1, size: 0.05 });
    api.sounds.splash();
    api.say(oneOf(['Koinya melompat!', 'Plung!', 'Ikan koi tanda semangat pantang menyerah']), 1800);
  }
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  water.visible = false;
  put(water, [POND.x, POND.z, 0, 0.04]);
  tap('imlekKoi', water, koiTap);
  every((dt) => fish.forEach((koi) => {
    const u = koi.userData;
    u.angle += dt * (0.7 - u.lane * 0.2);
    u.hop = Math.max(0, u.hop - dt * 1.3);
    const lift = Math.sin(u.hop * Math.PI);
    koi.position.set(Math.cos(u.angle) * u.lane, 0.07 + lift * 0.75, Math.sin(u.angle) * u.lane);
    koi.rotation.set(u.hop ? (u.hop - 0.5) * -1.8 : 0, -u.angle, Math.sin(u.angle * 9) * 0.12, 'YXZ');
  }));

  // ---------- Gerobak bakpao dan kue keberuntungan ----------
  const cart = put(P.buildBaoCart(), [7.9, -1.5, -0.6], { r: 0.75, hide: 0.5 });
  const baoTalk = speaker('bakpao', cart, 1.35);
  tap('imlekBao', cart, (api) => {
    const { bun, lid } = cart.userData;
    const started = play(cart, 3.4, (t) => {
      const u = swell(t, 3.4, 0.45);
      lid.position.set(-0.32 - u * 0.28, 0.97 + u * 0.42, 0.04);
      lid.rotation.z = u * 0.9;
      bun.position.y = 0.96 + u * 0.1 + Math.abs(Math.sin(t * 6)) * 0.07 * u;
      bun.rotation.y = Math.sin(t * 4) * 0.35 * u;
    });
    if (!started) return;
    puff(7.6, 1.2, -1.4, 16);
    api.sounds.pop();
    api.talk(baoTalk, oneOf(['Halo, aku bakpao isi kacang!', 'Tutup lagi, dingin!', 'Jangan digigit ya']), 2.6);
  });
  const stand = put(P.buildCookieStand(), [-3.4, 3.9, 0.4], { r: 0.36 });
  const FORTUNES = ['Hari ini ada yang minta dielus', 'Kitty akan rebahan lagi', 'Camilan datang dari arah dapur', 'Sandal Bapak dalam bahaya', 'Pelukan besar menantimu', 'Gemoy akan tetap gemoy'];
  let fortune = 0;
  tap('imlekCookie', stand, (api) => {
    const { cookie, slip } = stand.userData;
    const started = play(stand, 2.8, (t) => {
      const u = swell(t, 2.8, 0.4);
      cookie.position.y = 0.62 + u * 0.22;
      cookie.rotation.z = u * 1.3;
      slip.visible = u > 0.1;
      slip.position.y = 0.68 + u * 0.36;
      slip.scale.x = Math.max(0.01, u);
    }, () => (slip.visible = false));
    if (!started) return;
    api.sounds.crunch();
    api.say(`Kue keberuntungan: ${FORTUNES[fortune++ % FORTUNES.length]}`, 3000);
  });

  // ---------- Panda di rumpun bambu dan huruf fu ----------
  [[-8.9, -4.2, 2.5], [-7.9, -4.9, 2.1], [-9.1, -2.6, 1.9], [9.1, -5.9, 2.4], [8.2, -6.7, 2.1], [9.2, 5.9, 1.8], [-9.0, 5.8, 2.0]].forEach(([x, z, height], i) => {
    const bamboo = put(P.buildBamboo(height, 4 + (i % 2)), [x, z, i], { r: 0.4, hide: 0.5 });
    tap('imlekBamboo', bamboo, (api) => {
      wobble(W.tasks, bamboo, { amp: 0.08, freq: 10 });
      W.burst.emit({ x, y: height * 0.8, z, amount: 12, colors: [0x5f9a3c, 0x7cb74e], speed: 0.6, up: 0.4, spread: 0.4, gravity: 1.2, life: 2, size: 0.05 });
      api.sounds.rustle();
    });
  });
  const panda = put(P.buildPanda(), [-7.9, -3.5, 0.7], { r: 0.45 });
  const pandaTalk = speaker('panda', panda, 1.15);
  tap('imlekPanda', panda, (api) => {
    const { body } = panda.userData;
    const started = play(panda, 2.4, (t) => {
      const u = smooth(t / 2.4);
      body.rotation.x = u * Math.PI * 2;
      body.position.y = Math.sin(u * Math.PI) * 0.45;
      body.position.z = Math.sin(u * Math.PI) * 0.3;
    }, () => body.rotation.set(0, 0, 0));
    if (!started) return;
    api.sounds.boing();
    api.talk(pandaTalk, oneOf(['Guling-guling dulu', 'Ada bambu manis?', 'Aku tamu jauh, lho']), 2.6);
  });
  every((dt, now) => {
    panda.userData.arm.rotation.x = Math.sin(now * 5) * 0.12 * (Math.sin(now * 0.7) > 0 ? 1 : 0);
    panda.userData.head.rotation.z = Math.sin(now * 0.8) * 0.1;
  });
  const fu = put(P.buildFu(), [4.0, -3.2, -0.2], { r: 0.3 });
  let flips = 0;
  tap('imlekFu', fu, (api) => {
    const { sign } = fu.userData;
    const from = sign.rotation.z;
    const started = play(sign, 1, (t) => (sign.rotation.z = from + smooth(t) * Math.PI));
    if (!started) return;
    flips += 1;
    api.sounds.chime();
    api.say(flips % 2 ? 'Huruf fu terbalik, artinya rezeki sudah tiba!' : 'Fu artinya rezeki dan bahagia', 2600);
  });

  // ---------- Pagoda dan bulan ----------
  const pagoda = put(P.buildPagoda(), [-6.6, -6.4, 0.25], { r: 1.25, hide: 0.9 });
  let floors = 0;
  tap('imlekPagoda', pagoda, (api) => {
    floors = (floors + 1) % 4;
    pagoda.userData.windows.forEach((glass, i) => glass.material.color.set(i < floors ? 0xffd27a : 0x5a2430));
    api.sounds.bell([0, 4, 7, 12][floors]);
    api.say(floors ? `Lantai ${floors} menyala` : 'Pagodanya tidur lagi', 1500);
  });
  const moon = put(new THREE.Group(), [4.6, -13, 0, 4.3]);
  add(moon, ball(1.2, ({ p }) => (noise(p.x * 2.6, p.y * 2.6) > 0.4 ? 0xf2cf72 : 0xffe9a0), { gauge: 0.22, darken: 0.95, rows: 16, sides: 18 }));
  const rabbit = buildZodiac(shioOf(2023));
  rabbit.scale.setScalar(1.1);
  add(moon, rabbit, -0.4, -0.9, 0);
  const moonTalk = speaker('kelinciBulan', moon, 1.6);
  tap('imlekMoon', moon, (api) => {
    const started = play(moon, 3, (t) => {
      const u = swell(t, 3, 0.5);
      rabbit.position.y = -0.9 + u * 1.6 + Math.abs(Math.sin(t * 6)) * 0.1 * u;
      rabbit.rotation.y = Math.sin(t * 3) * 0.4;
    });
    if (!started) return;
    api.sounds.chirp();
    api.talk(moonTalk, 'Halo dari bulan!', 2.6);
  });
  W.stars(50, 0xffe2b0);

  // ---------- Warga ----------
  const engkong = person('engkong', [-5.35, -2.9, 0.5]);
  const popo = person('popo', [-7.5, -0.85, 0.95]);
  const abeng = person('abeng', [-7.75, 1.95, 1.0]);
  const meimei = person('meimei', [3.75, 1.75, -0.7]);
  greet('imlekEngkong', engkong, ['Selamat tahun baru, cucu-cucuku!', 'Sudah makan kue keranjang?', 'Angpaonya ada di pohon, ambil satu', 'Dulu Engkong juga main barongsai']);
  greet('imlekPopo', popo, ['Ayo makan, makan!', 'Wah, anjingnya tambah gemuk', 'Jeruknya manis, coba satu', 'Rambutmu rapi sekali, Mama']);
  greet('imlekAbeng', abeng, ['Ketuk barongsainya, aku yang tabuh!', 'Dung dung cek!', 'Aku latihan tiap sore']);
  greet('imlekMeimei', meimei, ['Baju baruku merah!', 'Boleh peluk Pompom?', 'Aku dapat angpao lima'], {
    extra: (api, count) => count % 3 === 2 && api.giveHat(['imlekCap', 'barong', 'flower']),
  });

  W.drift({ colors: PETALS, count: 60, size: 0.05 });
  W.homeDoor([-8.35, 3.9, 0.9], 0xb8232c, (deco) => {
    solid(deco, new THREE.TorusGeometry(0.15, 0.03, 8, 24), GOLD, [0, 0, 0], 'metal');
    add(deco, ball(0.07, GOLD, { gauge: 0.03 }));
  });

  return W.finish({
    layout: FAMILY_LAYOUT,
    hideSpots: [{ x: -5.4, z: -5.2 }, { x: 6.6, z: -6.6 }, { x: 8.6, z: 3.2 }, { x: -7.9, z: 5.9 }, { x: 2.2, z: -6.7 }],
  });
}
