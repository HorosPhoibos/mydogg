// Kampung Lebaran di malam yang cerah: gapura janur, rumah Nenek, meja opor dan kue kering, mobil mudik,
// bedug, dan tetangga yang bersalaman. Masjidnya terlihat dari luar, di balik pagar dan taman,
// jadi anjing-anjing bermain di halaman saja.
// Saat Idul Adha dunia yang sama dipakai lagi, ditambah dua kambing berpita yang suka kabur keliling kampung.

import * as THREE from 'three';
import { GOLD, CREAM, FAMILY_LAYOUT, add, ball, clamp01, createFestival, noise, oneOf, smooth, squish, swell, wobble } from './festival.js';
import { buildBlooms, buildBush, buildChicken, buildFence, buildFireworkBox, buildPalm } from './festival-props.js';
import * as P from './lebaran-props.js';
import { currentEvent } from '../events.js';

export const LEBARAN = { width: 20, depth: 16 };

const MOSQUE = { x: -5.7, z: -6.2 };
const CAR = { x: 6.9, z: -1.5, yaw: -2.75 };
const SPARKS = [GOLD, 0x8fe0c0, 0xfff3c4];

function floorPaint(x, z) {
  // Tikar pandan tempat keluarga berkumpul
  const ax = Math.abs(x);
  const az = Math.abs(z - 1);
  if (ax < 2.75 && az < 2.2) {
    if (ax > 2.62 || az > 2.07) return GOLD;
    if (ax > 2.3 || az > 1.75) return 0x1f7a5c;
    if (ax > 2.18 || az > 1.63) return 0xf3e3b4;
    const d = (Math.abs(((x + 20) % 1.1) - 0.55) + Math.abs(((z + 19.45) % 1.1) - 0.55));
    if (d < 0.16) return GOLD;
    if (d < 0.36) return 0x2f9a78;
    return d > 0.86 ? 0x8c2f45 : 0xe3cf98;
  }
  // Halaman masjid berlantai terang
  if (z < -4.55 && x < -1.9) return Math.abs((x * 0.8) % 1) < 0.1 || Math.abs((z * 0.8) % 1) < 0.1 ? 0xb9c9bf : 0xdfe6da;
  // Jalan setapak dari gapura dan ke rumah Nenek
  const bend = Math.abs(x - Math.sin(z * 0.6) * 0.15);
  if (z < 0 && bend < 0.85) return bend > 0.7 ? 0x9a8a72 : noise(x * 3, z * 3) > 0.2 ? 0xd3c09a : 0xc2ad86;
  if (z < -2.4 && z > -3.5 && x > 0 && x < 7.4) return noise(x * 3, z * 3) > 0.2 ? 0xd3c09a : 0xc2ad86;
  const n = noise(x * 1.4, z * 1.4);
  if (n > 0.75) return 0x7fb862;
  return n > 0.1 ? 0x5f9f52 : 0x548f4a;
}

export function buildLebaran() {
  const W = createFestival({ size: LEBARAN, floor: floorPaint, base: 0x2c4a30, fringe: 0x8fb04a, seed: 41 });
  const { put, tap, play, after, hop, speaker, person, greet, sprinkle, puff, fireworks, group, rand, every } = W;
  const adha = currentEvent()?.id === 'adha';
  const DAY = adha ? 'Idul Adha' : 'Lebaran';

  // ---------- Gapura dan deretan ketupat ----------
  const gate = put(P.buildArch(adha ? ['Selamat', 'Idul Adha'] : undefined), [0, -5.3]);
  [-1.55, 1.55].forEach((x) => W.obstacles.push({ x, z: -5.3, r: 0.36 }));
  tap('lebaranGate', gate, (api) => {
    hop(gate.userData.star, { height: 0.3, dur: 1.1, hops: 2, spin: 1 });
    sprinkle(0, 3, -5, SPARKS, 26);
    api.sounds.chime();
    api.say(adha ? 'Selamat Hari Raya Idul Adha!' : 'Selamat Idul Fitri! Mohon maaf lahir dan batin.', 3000);
  });
  const line = put(P.buildKetupatLine(6.6, 3.25, 9), [0, -2.95]);
  [-3.3, 3.3].forEach((x) => W.obstacles.push({ x, z: -2.95, r: 0.18 }));
  every((dt, now) => {
    if (!line.userData.line.userData.wobbling) line.userData.line.rotation.x = Math.sin(now * 0.9) * 0.05;
  });
  tap('lebaranLine', line, (api) => {
    wobble(W.tasks, line.userData.line, { amp: 0.4, freq: 6, dur: 2.4, axis: 'x' });
    api.sounds.rustle();
    api.say(oneOf(['Ketupatnya berayun-ayun', 'Janurnya masih segar', 'Yang digantung cuma hiasan ya, Gemoy']), 2000);
  });

  // ---------- Masjid di balik pagar ----------
  const mosque = put(P.buildMosque(), [MOSQUE.x, MOSQUE.z]);
  [-8.4, -7.2, -6, -4.8, -3.6, -2.4].forEach((x) => W.obstacles.push({ x, z: -5.6, r: 1.0 }));
  let lit = false;
  const light = (on) => {
    lit = on;
    mosque.userData.windows.forEach((glass, i) => after(i * 0.15, () => glass.material.color.set(lit ? 0xffe2a0 : 0x2c5a58)));
  };
  light(true);
  tap('lebaranMosque', mosque, (api) => {
    light(!lit);
    api.sounds.chime();
    api.say(lit ? 'Lampu masjid menyala, kampung jadi terang' : 'Lampunya istirahat sebentar', 2400);
  });
  [[-7.75, 2.9], [-4.6, 2.9]].forEach(([x, length]) => put(buildFence(length), [x, -4.45]));
  [[-9, 0.3], [-6.15, 0.32], [-3.1, 0.3]].forEach(([x, r], i) => put(buildBush(r, 0x4f9a3f, [0xf6c9d6, 0xfff3c4, 0xf09a6a][i]), [x, -4.35]));

  // ---------- Bedug ----------
  const bedug = put(P.buildBedug(), [-4.35, -3.0, 0.5], { r: 0.62 });
  let beats = 0;
  tap('lebaranBedug', bedug, (api) => {
    const { drum, stick } = bedug.userData;
    const hits = beats++ % 3 === 2 ? 3 : 1;
    play(stick, hits * 0.32 + 0.2, (t) => (stick.rotation.x = -Math.abs(Math.sin((t / 0.32) * Math.PI)) * 0.55), () => (stick.rotation.x = 0));
    for (let i = 0; i < hits; i++) after(i * 0.32, () => squish(W.tasks, drum, { amount: 0.1, dur: 0.3 }));
    api.sounds.bedug(hits);
    if (hits === 3) api.talk(udin, `Dug dug dug! Besok ${DAY}!`, 2.4);
    else api.say('Dug!', 900);
  });

  // ---------- Meja hidangan ----------
  const TABLE = { x: -6.5, z: -0.7, yaw: 0.75 };
  const feast = put(P.buildFeast(), [TABLE.x, TABLE.z, TABLE.yaw]);
  [-0.95, -0.3, 0.35, 0.95].forEach((k) => W.obstacles.push({ x: TABLE.x + Math.cos(TABLE.yaw) * k, z: TABLE.z - Math.sin(TABLE.yaw) * k, r: 0.58 }));
  const where = new THREE.Vector3();
  const crumbs = (item, colors, amount = 12) => {
    item.getWorldPosition(where);
    sprinkle(where.x, where.y + 0.3, where.z, colors, amount, { speed: 0.6, up: 1.2, size: 0.035 });
  };
  const F = feast.userData;
  tap('lebaranOpor', F.opor, (api) => {
    squish(W.tasks, F.opor, { amount: 0.18 });
    F.opor.getWorldPosition(where);
    puff(where.x, where.y + 0.25, where.z, 14);
    api.sounds.slurp();
    api.say(oneOf(['Opor ayam, wanginya sampai ke pagar', 'Kuah opornya kental sekali', 'Gemoy sudah duduk manis di bawah meja']), 2400);
  });
  tap('lebaranKetupat', F.ketupat, (api) => {
    hop(F.ketupat, { height: 0.25, dur: 0.9, hops: 2, spin: 1 });
    api.sounds.pop();
    api.say('Ketupat hangat, siap dipotong', 1900);
  });
  const jar = (id, item, colors, lines) => tap(id, item, (api) => {
    const { lid } = item.userData;
    const started = play(lid, 1.8, (t) => {
      const u = swell(t, 1.8, 0.35);
      lid.position.set(u * 0.12, 0.3 + u * 0.26, 0);
      lid.rotation.z = -u * 0.8;
    });
    if (!started) return;
    after(0.3, () => crumbs(item, colors));
    api.sounds.crunch();
    api.say(oneOf(lines), 2200);
  });
  jar('lebaranNastar', F.nastar, [0xf0b03c, 0x7a3f1a], ['Nastar, satu saja ya. Oke, dua', 'Isi nanasnya banyak!', 'Nastar selalu habis duluan']);
  jar('lebaranKastengel', F.kastengel, [0xe6b45a, 0xfbe3a0], ['Kastengel, kejunya renyah', 'Pompom mencium bau keju']);
  jar('lebaranPutri', F.putri, [0xffffff, 0xf3ead8], ['Putri salju, bubuk gulanya ke mana-mana', 'Hidung Kitty jadi putih. Eh, memang putih']);
  tap('lebaranSyrup', F.syrup, (api) => {
    squish(W.tasks, F.syrup, { amount: 0.22 });
    crumbs(F.syrup, [0xf0566a, 0xffb3bf]);
    api.sounds.splash();
    api.say('Sirup merah dengan es, segar!', 1900);
  });

  // ---------- THR ----------
  const thr = put(P.buildThr(), [-3.75, 3.2, 0.6], { r: 0.48 });
  const GIFTS = ['Uang baru, masih licin!', 'Dua ribuan sepuluh lembar', 'Isinya kupon main ke Taman', 'Untuk ditabung separuh ya', 'Dari Bapak, untuk semua yang sudah rajin', 'Isinya foto Jenges. Lucu juga'];
  let gifts = 0;
  tap('lebaranThr', thr, (api) => {
    const { flyer, note } = thr.userData;
    const started = play(flyer, 3, (t) => {
      const u = swell(t, 3, 0.45);
      flyer.visible = u > 0.02;
      flyer.scale.setScalar(Math.max(0.01, 1 + u * 0.7));
      flyer.position.y = 0.7 + u * 0.75;
      flyer.rotation.y = Math.sin(t * 2.4) * 0.5;
      note.position.y = 0.06 + smooth(clamp01((t - 0.5) / 0.5)) * 0.16 * u;
    }, () => (flyer.visible = false));
    if (!started) return;
    sprinkle(-3.75, 1.5, 3.2, SPARKS, 16);
    api.sounds.gift();
    api.say(`THR: ${GIFTS[gifts++ % GIFTS.length]}`, 2800);
  });

  // ---------- Mobil dan motor mudik ----------
  const car = put(P.buildCar(), [CAR.x, CAR.z, CAR.yaw], { hide: 0.6 });
  [-0.75, 0, 0.75].forEach((k) => W.obstacles.push({ x: CAR.x + Math.cos(CAR.yaw) * k, z: CAR.z - Math.sin(CAR.yaw) * k, r: 0.66 }));
  const exhaust = (root, back) => {
    where.set(back, 0.25, 0).applyMatrix4(root.matrixWorld);
    puff(where.x, where.y, where.z, 3, [0xd8d4cc, 0xbdb8b0]);
  };
  tap('lebaranCar', car, (api) => {
    const { body, bags, wheels } = car.userData;
    const started = play(car, 5.2, (t, dt) => {
      const u = swell(t, 5.2, 1.6);
      const shift = u * 1.15;
      car.position.x = CAR.x + Math.cos(CAR.yaw) * shift;
      car.position.z = CAR.z - Math.sin(CAR.yaw) * shift;
      wheels.forEach((wheel) => (wheel.rotation.z = -shift / 0.24));
      body.position.y = Math.abs(Math.sin(t * 13)) * 0.025;
      bags.rotation.x = Math.sin(t * 6) * 0.07;
      bags.rotation.z = Math.sin(t * 5) * 0.04;
      if (Math.random() < dt * 12) exhaust(car, -1.25);
    }, () => {
      body.position.y = 0;
      bags.rotation.set(0, 0, 0);
    });
    if (!started) return;
    api.sounds.honk();
    api.say(oneOf(['Mudik! Semua barang ikut pulang kampung', 'Tin tin! Sudah sampai mana?', 'Kardusnya jangan sampai ketinggalan']), 2600);
    after(3.4, () => api.sounds.honk());
  });
  const MOTOR = { x: 7.6, z: 2.6, yaw: 2.7 };
  const motor = put(P.buildMotor(), [MOTOR.x, MOTOR.z, MOTOR.yaw]);
  [-0.35, 0.3].forEach((k) => W.obstacles.push({ x: MOTOR.x + Math.cos(MOTOR.yaw) * k, z: MOTOR.z - Math.sin(MOTOR.yaw) * k, r: 0.4 }));
  tap('lebaranMotor', motor, (api) => {
    const { body, wheels } = motor.userData;
    const started = play(motor, 2.4, (t, dt) => {
      const u = swell(t, 2.4, 0.7);
      body.rotation.z = u * 0.42;
      wheels.forEach((wheel) => (wheel.rotation.z -= dt * 12 * u));
      if (Math.random() < dt * 14) exhaust(motor, -0.8);
    });
    if (!started) return;
    api.sounds.honk();
    api.say('Motor mudik, hati-hati bannya naik!', 2000);
  });

  // ---------- Rumah Nenek ----------
  const HOUSE = { x: 5.1, z: -5.6, yaw: -0.16 };
  const house = put(P.buildHouse(), [HOUSE.x, HOUSE.z, HOUSE.yaw], { hide: 1.4 });
  [-1.5, -0.5, 0.5, 1.5].forEach((k) => W.obstacles.push({ x: HOUSE.x + k, z: HOUSE.z + 0.1, r: 1.15 }));
  tap('lebaranHouse', house, (api) => {
    const { leaf, windows } = house.userData;
    const started = play(leaf, 3.4, (t) => (leaf.rotation.y = -swell(t, 3.4, 0.6) * 1.35));
    if (!started) return;
    windows.forEach((glass, i) => after(0.2 + i * 0.3, () => glass.material.color.set(oneOf([0xffd98a, 0xffc46a, 0xfff0b8]))));
    api.sounds.creak();
    api.talk(nenek, 'Pintunya selalu terbuka, masuk saja', 2.8);
  });
  tap('lebaranSandal', house.userData.sandals, (api) => {
    hop(house.userData.sandals, { height: 0.2, dur: 0.7 });
    api.sounds.boing();
    api.say(oneOf(['Sandal Bapak yang mana ya?', 'Lima pasang sandal, berarti lima tamu', 'Jenges, jangan digigit!']), 2200);
  });
  const { cat } = house.userData;
  const catTalk = speaker('oyen', cat, 0.6);
  tap('lebaranCat', cat, (api) => {
    wobble(W.tasks, cat.userData.tail, { amp: 0.6, freq: 9, dur: 1.6 });
    wobble(W.tasks, cat.userData.head, { amp: 0.25, freq: 6, dur: 1.2 });
    api.sounds.meow();
    api.talk(catTalk, oneOf(['Meong. Atap ini punyaku', 'Anjingnya empat? Aku di sini saja', 'Ada ayam, meong?']), 2.6);
  });
  every((dt, now) => {
    if (!cat.userData.tail.userData.wobbling) cat.userData.tail.rotation.x = Math.sin(now * 1.6) * 0.3;
  });

  // ---------- Dapur luar: panci ketupat dan bale menganyam ----------
  const stove = put(P.buildStove(), [-8.4, 1.6], { r: 0.6 });
  tap('lebaranStove', stove, (api) => {
    const { flame, floats } = stove.userData;
    const started = play(stove, 2.2, (t) => {
      const u = swell(t, 2.2, 0.4);
      floats.position.y = 0.78 + Math.abs(Math.sin(t * 7)) * 0.14 * u;
      floats.rotation.y = t * 1.2;
      flame.scale.setScalar(1 + u * 0.7);
    });
    if (!started) return;
    puff(-8.4, 1.1, 1.6, 16);
    api.sounds.crackle();
    api.say('Ketupatnya direbus empat jam. Sabar ya', 2200);
  });
  every((dt, now) => (stove.userData.flame.scale.y = 1 + Math.sin(now * 13) * 0.15));
  const weaving = put(P.buildWeaving(), [3.95, 3.35, -0.5], { r: 0.7 });
  let turns = 0;
  tap('lebaranWeave', weaving, (api) => {
    const { big } = weaving.userData;
    const from = big.rotation.y;
    const started = play(big, 1.6, (t) => {
      const u = smooth(t / 1.6);
      big.rotation.y = from + u * Math.PI * 2;
      big.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.25);
    });
    if (!started) return;
    turns += 1;
    api.sounds.rustle();
    api.say(oneOf(['Lewat atas, lewat bawah, tarik!', 'Menganyam ketupat itu latihan sabar', 'Jadi satu ketupat raksasa']), 2200);
    if (turns % 3 === 0) api.giveHat(['topiKetupat', 'bando']);
  });

  // ---------- Kelapa, obor, dan ayam ----------
  [[-9.0, -2.6, 2.7, 0.4], [9.1, -4.0, 2.9, 2.6], [8.8, 5.6, 2.4, 2.2]].forEach(([x, z, height, yaw]) => {
    const palm = put(buildPalm(height), [x, z, yaw], { r: 0.28, hide: 0.5 });
    tap('lebaranPalm', palm, (api) => {
      const { crown, nut } = palm.userData;
      wobble(W.tasks, crown, { amp: 0.09, freq: 9 });
      const started = play(nut, 2.6, (t) => {
        const fall = clamp01(t / 0.6);
        const bounce = t > 0.6 ? Math.abs(Math.sin((t - 0.6) * 6)) * 0.3 * Math.max(0, 1 - (t - 0.6)) : 0;
        nut.position.y = t < 2.1 ? -0.12 - (height - 0.1) * fall * fall + bounce : -0.12;
        nut.scale.setScalar(t < 2.1 ? 1 : Math.max(0.01, (t - 2.1) / 0.5));
      });
      if (!started) return;
      after(0.6, () => api.sounds.boop());
      api.sounds.rustle();
      api.say('Awas kelapa jatuh!', 1500);
    });
  });
  const torches = [[-2.3, -4.9], [2.3, -4.9], [-5.3, 4.9], [5.6, 5.2]].map(([x, z]) => {
    const torch = put(P.buildTorch(), [x, z], { r: 0.16 });
    tap('lebaranTorch', torch, (api) => {
      play(torch, 1.4, (t) => torch.userData.flame.scale.setScalar(1 + swell(t, 1.4, 0.4) * 0.9));
      sprinkle(x, 1.6, z, [0xffb42a, 0xff7a2a], 12);
      api.sounds.crackle();
      api.say('Pawai obor keliling kampung', 1600);
    });
    return torch;
  });
  every((dt, now) => torches.forEach(({ userData: { flame, playing } }, i) => {
    if (!playing) flame.scale.y = 1 + Math.sin(now * 11 + i * 2) * 0.14;
  }));
  const hen = put(buildChicken(0xc8793a, { size: 1.15 }), [5.4, 5.6]);
  const henTalk = speaker('ayam', hen, 0.75);
  let henTime = 0;
  let henRush = 0;
  tap('lebaranChicken', hen, (api) => {
    henRush = 2.2;
    W.burst.emit({ x: hen.position.x, y: 0.4, z: hen.position.z, amount: 8, colors: [0xc8793a, 0xf1dcb4], speed: 0.6, up: 1, gravity: 1, life: 1.5, size: 0.04 });
    api.sounds.cluck();
    api.talk(henTalk, oneOf(['Petok! Aku bukan opor!', 'Petok petok!', 'Permisi, numpang lewat']), 2);
  });
  every((dt) => {
    henRush = Math.max(0, henRush - dt);
    henTime += dt * (henRush ? 2.6 : 0.5);
    const { head, wings, body } = hen.userData;
    const x = 5.6 + Math.sin(henTime * 0.7) * 1.2;
    const z = 6.1 + Math.sin(henTime * 1.4) * 0.45;
    hen.rotation.y = Math.atan2(Math.cos(henTime * 0.7) * 0.84, Math.cos(henTime * 1.4) * 0.63);
    hen.position.set(x, Math.abs(Math.sin(henTime * 9)) * 0.03, z);
    head.position.z = 0.16 + Math.sin(henTime * 9) * 0.02;
    head.rotation.x = Math.max(0, Math.sin(henTime * 1.9)) ** 8 * 1.1 * (henRush ? 0 : 1);
    body.rotation.x = henRush ? 0.15 : 0;
    wings.forEach((wing, i) => (wing.rotation.z = henRush ? Math.sin(henTime * 18) * 0.9 * (i ? 1 : -1) : 0));
  });

  if (adha) {
    // ---------- Kambing Idul Adha ----------
    // Biasanya merumput di depan kiri. Sesekali, atau kalau diketuk, kabur satu putaran keliling kampung.
    const goats = [[0xf3ece0, 0x5a4234, -5.7, 5.7, 1.1], [0x7a5640, 0xf3ece0, -3.3, 6.5, 0.95]].map(([coat, patch, x, z, size], i) => {
      const goat = put(P.buildGoat(coat, patch), [x, z]);
      goat.scale.setScalar(size);
      return { goat, home: { x, z }, time: i * 3, run: 0, next: 12 + i * 14, talk: i ? null : speaker('kambing', goat, 1.05) };
    });
    const RUN = 7;
    const flee = (item) => {
      if (item.run > 0) return false;
      item.run = RUN;
      item.from = Math.atan2(item.goat.position.x, item.goat.position.z - 1);
      return true;
    };
    goats.forEach((item) => tap('adhaGoat', item.goat, (api) => {
      const fled = flee(item);
      api.sounds.baa();
      if (fled) api.talk(udin, oneOf(['Kambingnya kabur! Kejar!', 'Si Embek kabur lagi!', 'Tolong tangkap kambingnya!']), 2.4);
      else if (item.talk) api.talk(item.talk, 'Mbeee! Nggak mau pulang!', 2);
    }));
    every((dt) => goats.forEach((item) => {
      const { goat, home } = item;
      const { head, legs, tail } = goat.userData;
      item.next -= dt;
      if (item.next <= 0) {
        flee(item);
        item.next = 25 + Math.random() * 20;
      }
      item.time += dt * (item.run > 0 ? 3.4 : 0.35);
      // Posisi merumput dan posisi kabur dicampur, supaya awal dan akhir larinya mulus.
      const gx = home.x + Math.sin(item.time * 0.8) * 0.9;
      const gz = home.z + Math.sin(item.time * 1.3) * 0.35;
      let x = gx;
      let z = gz;
      if (item.run > 0) {
        item.run = Math.max(0, item.run - dt);
        const u = 1 - item.run / RUN;
        const a = item.from + u * Math.PI * 2;
        const w = Math.min(1, u / 0.12, (1 - u) / 0.12);
        x = gx + (Math.sin(a) * 6.0 - gx) * w;
        z = gz + (1 + Math.cos(a) * 4.2 - gz) * w;
      }
      const dx = x - goat.position.x;
      const dz = z - goat.position.z;
      if (Math.hypot(dx, dz) > 1e-4) goat.rotation.y = Math.atan2(dx, dz);
      const speed = Math.hypot(dx, dz) / Math.max(dt, 1e-3);
      const stride = item.time * (item.run > 0 ? 6 : 9);
      goat.position.set(x, item.run > 0 ? Math.abs(Math.sin(stride)) * 0.08 : 0, z);
      legs.forEach((leg, k) => (leg.rotation.x = Math.sin(stride + (k % 3 ? Math.PI : 0)) * Math.min(0.7, speed * 0.25)));
      head.rotation.x = item.run > 0 ? -0.2 : Math.max(0, Math.sin(item.time * 2.1)) ** 4 * 0.8;
      tail.rotation.x = Math.sin(item.time * 14) * 0.4;
    }));
  }

  // ---------- Langit: bulan sabit, bintang, kembang api ----------
  const moon = put(P.buildMoon(), [3.6, -13, 0, 4.2]);
  tap('lebaranMoon', moon, (api) => {
    play(moon, 2, (t) => moon.scale.setScalar(1 + swell(t, 2, 0.8) * 0.18));
    sprinkle(3.6, 4.3, -12.4, SPARKS, 30, { speed: 1.4, size: 0.09 });
    api.sounds.chime();
    api.say(adha ? 'Malam takbiran, bulannya terang' : 'Bulan sabit tipis, besok sudah Lebaran', 2600);
  });
  W.stars(70, 0xfff0c0);
  const SHOW = [['star', [0xffd23f, 0xfff3c4]], ['ball', [0x52e0a0, 0xfff3c4]], ['ring', [0xff9a3d, 0xffe08a]], ['ball', [0xff6f9c, 0xffd23f]]];
  let shells = 0;
  const box = put(buildFireworkBox([GOLD, 0x2f9a78, 0xd9657f], 0x1f6a52), [2.6, -4.1, -0.3], { r: 0.42 });
  tap('lebaranFirework', box, (api) => {
    squish(W.tasks, box, { amount: 0.3 });
    for (let i = 0; i < 3; i++) {
      const [shape, colors] = SHOW[shells++ % SHOW.length];
      fireworks.launch({ x: -2.6 + i * 2.8 + Math.random(), y: 3.7 + Math.random() * 0.9, z: -8.6 - i * 0.4, shape, colors, delay: i * 0.55, size: 1.5 });
      api.sounds.firework(i * 0.55);
    }
    api.say(oneOf([`Kembang api menyambut ${DAY}!`, 'Wuuush... dor!', 'Anjing-anjing, jangan takut ya']), 2200);
  });

  // ---------- Warga ----------
  const nenek = person('nenek', [3.35, -3.7, -0.35]);
  const pakRt = person('pakRt', [-2.9, -4.0, 0.45]);
  const buTini = person('buTini', [-7.7, -1.75, 0.85]);
  const udin = person('udin', [-5.35, -3.35, 0.7]);
  const siti = person('siti', [3.95, 1.5, -0.75]);
  const MAAF = adha ? 'Selamat Idul Adha' : 'Mohon maaf lahir dan batin';
  greet('lebaranNenek', nenek, [MAAF, 'Cucu-cucu Nenek sudah datang!', 'Sudah makan? Ayo, opornya masih banyak', 'Nenek kangen sekali'], { pose: 'salam' });
  greet('lebaranPakRt', pakRt, [`${MAAF}, sekeluarga`, 'Selamat datang di kampung kita', 'Nanti malam ada pawai obor', 'Tamu dari jauh, silakan parkir di kanan'], { pose: 'salam' });
  greet('lebaranBuTini', buTini, [`${MAAF} ya, Bu`, 'Nastarnya buatan sendiri, cicip dong', 'Stoplesnya boleh dibawa, nanti dikembalikan', 'Opornya kurang asin tidak?'], { pose: 'salam' });
  greet('lebaranUdin', udin, [`${MAAF}, Om, Tante`, 'Aku yang pukul bedug!', adha ? 'Kambingnya namanya Si Embek' : 'THR-ku mau ditabung', 'Anjingnya jinak ya?'], { pose: 'salam' });
  greet('lebaranSiti', siti, [`${MAAF}, Kak`, 'Bajuku baru, warnanya pink', 'Ajari aku menganyam ketupat', 'Kitty lembut sekali!'], { pose: 'salam' });

  put(buildBlooms(Array.from({ length: 46 }, () => {
    const a = rand() * Math.PI * 2;
    return { x: Math.cos(a) * (8.3 + rand() * 1.2), z: Math.sin(a) * (6.6 + rand() * 0.9), size: 0.9 + rand() * 0.6, color: [0xf6a5b8, 0xfff3d8, 0xf6c548, 0xc8a2e0][Math.floor(rand() * 4)] };
  })), [0, 0]);
  W.drift({ colors: [0xffe9a0, 0xfff6d0], count: 40, size: 0.03, speed: 0.12 });
  W.homeDoor([-8.35, 4.3, 0.9], 0x1f7a5c, (deco) => add(deco, P.buildKetupat(0.9), 0, 0.3, 0.02));

  return W.finish({
    layout: FAMILY_LAYOUT,
    hideSpots: [{ x: -9.2, z: -0.2 }, { x: 8.9, z: -2.9 }, { x: 8.9, z: 3.9 }, { x: -6.6, z: 6.1 }, { x: 1.2, z: -6.9 }],
  });
}
