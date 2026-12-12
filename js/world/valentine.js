// Taman Kasih Sayang: cerita tentang sayang keluarga. Ada kotak surat dari anjing-anjing untuk Mama dan Bapak,
// air mancur cokelat, kebun mawar, kolam angsa, bianglala, dan bingkai foto berbentuk hati.

import * as THREE from 'three';
import { GOLD, FAMILY_LAYOUT, add, clamp01, createFestival, noise, oneOf, smooth, squish, swell, wobble } from './festival.js';
import { buildBlooms, buildBush, buildCloud, buildHeart, buildTree, plateShape } from './festival-props.js';
import * as P from './valentine-props.js';

export const VALENTINE = { width: 20, depth: 16 };

const POND = { x: 5.9, z: -4.0, r: 1.75 };
const HEARTS = [0xe2445c, 0xf4a3b8, 0xfff1d6];

/** Nilai negatif di dalam bentuk hati berukuran 1. */
const heartField = (x, y) => (x * x + y * y - 1) ** 3 - x * x * y * y * y;

function floorPaint(x, z) {
  const pond = Math.hypot(x - POND.x, z - POND.z) + noise(x, z) * 0.05;
  if (pond < POND.r) return Math.abs(noise(x * 2.4, z * 2.4)) < 0.06 ? 0xd9f1f5 : 0x7cc4d4;
  if (pond < POND.r + 0.28) return 0xf3e6d6;
  // Karpet hati tempat keluarga berkumpul, ujungnya menghadap kamera
  const [hx, hy] = [x / 2.55, (1.15 - z) / 2.3];
  if (heartField(hx, hy) < 0) {
    if (heartField(hx * 1.1, hy * 1.1) > 0) return 0xfff1d6;
    if (heartField(hx * 1.24, hy * 1.24) > 0) return 0xc93a58;
    const c = (Math.abs(((x + 20) % 0.9) - 0.45) + Math.abs(((z + 20) % 0.9) - 0.45));
    return c < 0.17 ? 0xfbdbe2 : 0xe2566d;
  }
  if (z < 0 && Math.abs(x) < 0.85) return Math.abs(x) > 0.7 ? 0xf3e6d6 : noise(x * 3, z * 3) > 0.2 ? 0xf6c3cd : 0xf1b3c0;
  const n = noise(x * 1.4, z * 1.4);
  if (n > 0.8) return 0xf6b9c8;
  return n > 0.1 ? 0x8cc274 : 0x7fb868;
}

export function buildValentine() {
  const W = createFestival({ size: VALENTINE, floor: floorPaint, base: 0x5c7a4a, fringe: 0xf4a3b8, seed: 14 });
  const { put, tap, play, after, hop, speaker, person, greet, sprinkle, puff, group, rand, every } = W;
  const heartGeometry = plateShape('heart', 1, 0.2);

  // ---------- Gapura balon dan jemuran foto ----------
  const arch = put(P.buildBalloonArch(), [0, -5.4]);
  [-2.15, 2.15].forEach((x) => W.obstacles.push({ x, z: -5.4, r: 0.4 }));
  tap('valArch', arch, (api) => {
    const { heart } = arch.userData;
    play(heart, 2.4, (t) => heart.scale.setScalar(1 + Math.abs(Math.sin(t * 5)) * 0.3 * swell(t, 2.4, 0.4)));
    sprinkle(0, 3.2, -5.2, HEARTS, 28);
    api.sounds.heartbeat();
    api.say('Selamat Hari Kasih Sayang untuk sekeluarga!', 2800);
  });
  const photos = put(P.buildPhotoLine(6.6), [0, -2.95]);
  [-3.3, 3.3].forEach((x) => W.obstacles.push({ x, z: -2.95, r: 0.18 }));
  every((dt, now) => {
    if (!photos.userData.line.userData.wobbling) photos.userData.line.rotation.x = Math.sin(now * 0.9) * 0.05;
  });
  tap('valPhotos', photos, (api) => {
    wobble(W.tasks, photos.userData.line, { amp: 0.4, freq: 6, dur: 2.4, axis: 'x' });
    api.sounds.rustle();
    api.say(oneOf(['Foto keluarga dijemur supaya kenangannya awet', 'Yang paling kiri foto Kitty', 'Enam foto, satu keluarga']), 2500);
  });

  // ---------- Kotak surat ----------
  const mailbox = put(P.buildMailbox(), [3.65, -1.75, -0.45], { r: 0.4 });
  const LETTERS = [
    ['Kitty', 'Mama, pangkuanmu tempat rebahan terbaik di dunia'],
    ['Jenges', 'Bapak, terima kasih sudah membukakan pintu tiap pagi'],
    ['Gemoy', 'Mama, aku sayang Mama. Juga camilan. Tapi Mama dulu'],
    ['Pompom', 'Bapak, suara motormu suara yang paling aku tunggu'],
    ['Kitty', 'Bapak, garukan di belakang telinga itu juara'],
    ['Jenges', 'Mama, maaf soal sandal. Aku cuma rindu baumu'],
    ['Gemoy', 'Bapak, perutku selalu siap dielus kapan saja'],
    ['Pompom', 'Mama, aku jaga rumah supaya Mama tidur nyenyak'],
    ['Semua', 'Mama, Bapak, kalian rumah kami'],
  ];
  let letters = 0;
  tap('valMail', mailbox, (api) => {
    const { door, flag, letter } = mailbox.userData;
    const started = play(letter, 3.6, (t) => {
      const u = swell(t, 3.6, 0.5);
      door.rotation.x = u * 1.5;
      flag.rotation.x = -u * 1.2;
      letter.visible = u > 0.03;
      letter.position.set(0, 1.05 + u * 0.62, 0.4 + u * 0.35);
      letter.rotation.y = Math.sin(t * 2) * 0.25;
      letter.scale.setScalar(0.6 + u * 0.7);
    }, () => (letter.visible = false));
    if (!started) return;
    const [from, text] = LETTERS[letters++ % LETTERS.length];
    after(0.4, () => sprinkle(3.5, 1.7, -1.3, HEARTS, 16));
    api.sounds.gift();
    api.say(`Dari ${from}: ${text}`, 4200);
  });

  // ---------- Meja cokelat ----------
  const chocolate = put(P.buildChocolate(), [-6.6, 0.9, 1.1], { r: 0.92 });
  const { flow, berry, coat } = chocolate.userData;
  tap('valBerry', berry, (api) => {
    const home = new THREE.Vector3(0.52, 0.75, 0.26);
    coat.visible = false;
    const started = play(berry, 3.4, (t) => {
      const go = smooth(clamp01(t / 0.8)) * (1 - smooth(clamp01((t - 1.9) / 0.9)));
      berry.position.set(home.x - go * 0.3, home.y + Math.sin(go * Math.PI) * 0.3 + go * 0.08, home.z - go * 0.06);
      if (t > 1.1) coat.visible = true;
    }, () => (coat.visible = false));
    if (!started) return;
    after(1, () => api.sounds.slurp());
    api.say('Stroberi dicelup cokelat. Untuk manusia saja ya!', 2600);
  });
  tap('valChocolate', flow, (api) => {
    squish(W.tasks, flow, { amount: 0.16, dur: 1 });
    for (let i = 0; i < 3; i++) after(i * 0.3, () => W.burst.emit({ x: -6.6, y: 1.35, z: 0.9, amount: 10, colors: [0x7a4630, 0x5d3220], speed: 0.45, up: 0.9, gravity: 3, life: 0.9, size: 0.04 }));
    api.sounds.splash();
    api.say(oneOf(['Air mancur cokelat! Anjing cukup mencium saja', 'Blup blup blup', 'Gemoy, mundur sedikit']), 2400);
  });
  every((dt, now) => {
    flow.rotation.y = now * 0.7;
    if (!flow.userData.squishing) flow.scale.y = 1 + Math.sin(now * 5) * 0.015;
  });

  // ---------- Kebun mawar ----------
  [[-6.0, -2.4, 0.32, [0xd9304c, 0xf4a3b8]], [-7.2, -4.0, 0.32, [0xfff1d6, 0xf7c66a, 0xd9304c]]].forEach(([x, z, yaw, colors]) => {
    const bed = put(P.buildRoseBed(colors), [x, z, yaw]);
    [-0.75, 0, 0.75].forEach((k) => W.obstacles.push({ x: x + Math.cos(yaw) * k, z: z - Math.sin(yaw) * k, r: 0.52 }));
    tap('valRose', bed, (api) => {
      bed.userData.blooms.forEach((rose, i) => after(i * 0.07, () => hop(rose, { height: 0.12, dur: 0.6, spin: 1 })));
      sprinkle(x, 0.8, z, [...colors], 20, { gravity: 1, life: 2.4 });
      api.sounds.chime();
      api.say(oneOf(['Mawarnya mekar semua!', 'Harum sekali, coba cium', 'Hati-hati durinya']), 1900);
    });
  });
  const bee = new THREE.Group();
  [[0, 0.05, 0xf7c236], [-0.05, 0.045, 0x2a2420], [-0.1, 0.035, 0xf7c236]].forEach(([z, r, color]) => add(bee, new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.8 })), 0, 0, z));
  const beeWings = [-1, 1].map((k) => {
    const wing = add(bee, new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 0.2, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff })), k * 0.05, 0.05, -0.03);
    return wing;
  });
  const beeBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.45), new THREE.MeshBasicMaterial());
  beeBox.visible = false;
  bee.add(beeBox);
  group.add(bee);
  const beeTalk = speaker('lebah', bee, 0.5);
  let beeSpin = 0;
  tap('valBee', bee, (api) => {
    beeSpin = 2;
    api.sounds.squeak();
    api.talk(beeTalk, oneOf(['Bzzz, maduku untuk semua', 'Bzzz! Sibuk, sibuk', 'Mawar merah rasanya paling manis']), 2.4);
  });
  every((dt, now) => {
    beeSpin = Math.max(0, beeSpin - dt);
    const t = now * 0.7;
    bee.position.set(-6.4 + Math.sin(t) * 1.2, 1.0 + Math.sin(t * 2.3) * 0.16 + Math.sin(beeSpin * 6) * 0.2, -2.9 + Math.sin(t * 2) * 0.7);
    bee.rotation.y = Math.atan2(Math.cos(t) * 1.2, Math.cos(t * 2) * 1.4) + beeSpin * 9;
    beeWings.forEach((wing, i) => (wing.rotation.z = Math.sin(now * 50) * 0.7 * (i ? 1 : -1)));
  });

  // ---------- Kolam angsa ----------
  [0, 1, 2, 3, 4, 5].forEach((i) => W.obstacles.push({ x: POND.x + Math.cos(i * 1.047) * 1.0, z: POND.z + Math.sin(i * 1.047) * 1.0, r: 0.95 }));
  const swans = [-1, 1].map((k) => put(P.buildSwan(k > 0 ? 0xf28a2c : 0xe2445c), [POND.x, POND.z, 0, 0.02]));
  const swanTalk = speaker('angsa', swans[0], 1.0);
  const love = add(group, buildHeart(0.42, 0xe2445c, { gauge: 0.12 }), POND.x, 0, POND.z);
  love.visible = false;
  let meet = 0;
  swans.forEach((swan) => tap('valSwan', swan, (api) => {
    const started = play(love, 5.4, (t) => {
      meet = swell(t, 5.4, 1.3);
      love.visible = meet > 0.9;
      love.position.y = 1.0 + Math.max(0, t - 1.3) * 0.28;
      love.scale.setScalar(clamp01((t - 1.3) * 3) * clamp01((4.2 - t) * 3) + 0.001);
    }, () => (meet = 0));
    if (!started) return;
    api.sounds.heartbeat();
    api.talk(swanTalk, 'Leher kami bisa membentuk hati, lho', 3);
  }));
  every((dt, now) => swans.forEach((swan, i) => {
    const k = i ? 1 : -1;
    const a = now * 0.32 + i * Math.PI;
    const [x, z] = [Math.cos(a) * 0.95, Math.sin(a) * 0.95];
    // Saat bertemu, keduanya berhadapan di tengah kolam.
    swan.position.x = POND.x + x * (1 - meet) + k * 0.46 * meet;
    swan.position.z = POND.z + z * (1 - meet) + 0.35 * meet;
    swan.position.y = 0.02 + Math.sin(now * 1.8 + i) * 0.012;
    const heading = Math.atan2(-Math.sin(a), Math.cos(a));
    const face = -k * Math.PI / 2;
    const gap = Math.atan2(Math.sin(face - heading), Math.cos(face - heading));
    swan.rotation.y = heading + gap * meet;
    swan.userData.neck.rotation.x = Math.sin(now * 1.1 + i) * 0.05 + meet * 0.16;
    swan.userData.wings.forEach((wing, w) => (wing.rotation.z = (w ? -1 : 1) * meet * 0.5));
  }));
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  water.visible = false;
  put(water, [POND.x, POND.z, 0, 0.04]);
  tap('valPond', water, (api, point) => {
    W.burst.emit({ x: point?.x || POND.x, y: 0.1, z: point?.z || POND.z, amount: 18, colors: [0xd9f1f5, 0xffffff], speed: 0.8, up: 1.5, gravity: 4, life: 1.1, size: 0.05 });
    api.sounds.splash();
    api.say('Plung! Riaknya melebar', 1400);
  });

  // ---------- Beruang cupid ----------
  const teddy = put(P.buildTeddy(), [-3.55, -3.9, 0.45], { r: 0.6 });
  const teddyTalk = speaker('cupid', teddy, 1.7);
  let shots = 0;
  tap('valTeddy', teddy, (api) => {
    const { bear, arrow, wings } = teddy.userData;
    const started = play(teddy, 3, (t) => {
      const u = swell(t, 3, 0.5);
      bear.position.y = 0.34 + u * 0.35 + Math.sin(t * 5) * 0.04 * u;
      wings.forEach((wing, i) => (wing.rotation.y = Math.sin(t * 22) * 0.6 * u * (i ? 1 : -1)));
      const fly = clamp01((t - 0.7) / 1.1);
      arrow.position.set(0, 0.42 + Math.sin(fly * Math.PI) * 0.9, 0.4 + fly * 4.6);
      arrow.rotation.x = -(1 - fly * 2) * 0.35;
      arrow.visible = fly < 1;
    }, () => {
      arrow.position.set(0, 0.42, 0.4);
      arrow.rotation.x = 0;
      arrow.visible = true;
    });
    if (!started) return;
    after(0.7, () => api.sounds.boing());
    after(1.8, () => sprinkle(-1.5, 0.9, 0.2, HEARTS, 24));
    api.talk(teddyTalk, ['Panah pelukan, meluncur!', 'Yang kena harus peluk Mama', 'Yang kena harus cium Bapak'][shots++ % 3], 2.6);
  });
  every((dt, now) => {
    if (!teddy.userData.playing) teddy.userData.bear.position.y = 0.34 + Math.sin(now * 1.5) * 0.03;
  });

  // ---------- Bingkai foto, kue, cermin ----------
  const frame = put(P.buildHeartFrame(), [-4.2, 3.5, 0.75], { hide: 0.9 });
  [-0.45, 0.45].forEach((k) => W.obstacles.push({ x: -4.2 + Math.cos(0.75) * k, z: 3.55 - Math.sin(0.75) * k, r: 0.28 }));
  tap('valFrame', frame, (api) => {
    wobble(W.tasks, frame.userData.frame, { amp: 0.07, freq: 12 });
    W.burst.emit({ x: -4.1, y: 1.7, z: 3.6, amount: 24, colors: [0xffffff, 0xfff3c4], speed: 2, up: 0.3, gravity: 0.2, life: 0.6, size: 0.08 });
    api.sounds.shutter();
    api.say(oneOf(['Cekrek! Senyumnya pas', 'Satu, dua, tiga, sayang!', 'Foto keluarga ada di tombol kuning di atas']), 2400);
  });
  const cake = put(P.buildCake(), [6.9, 0.3], { r: 0.72 });
  tap('valCake', cake, (api) => {
    const { cake: tiers, topper } = cake.userData;
    const started = play(topper, 2.2, (t) => {
      topper.position.y = 1.1 + Math.abs(Math.sin(t * 4.3)) * 0.35 * swell(t, 2.2, 0.3);
      topper.rotation.y = smooth(t / 2.2) * Math.PI * 4;
    });
    if (!started) return;
    squish(W.tasks, tiers, { amount: 0.12, dur: 1 });
    sprinkle(6.9, 1.9, 0.4, [...HEARTS, GOLD], 24);
    api.sounds.gift();
    api.say(oneOf(['Kue tiga tingkat, satu tingkat untuk tetangga', 'Potongan pertama untuk Mama', 'Krimnya rasa stroberi']), 2400);
  });
  const mirror = put(P.buildMirror(), [-8.6, -1.3, 1.1], { r: 0.4 });
  let looks = 0;
  tap('valMirror', mirror, (api) => {
    play(mirror, 1.6, (t) => (mirror.rotation.y = 1.1 + Math.sin(t * 8) * 0.06 * swell(t, 1.6, 0.4)));
    sprinkle(-8.4, 1.4, -1.2, [0xcfeaf0, 0xffffff, GOLD], 16);
    api.sounds.chime();
    api.say(['Cermin, siapa yang paling disayang? Kamu!', 'Cermin bilang: senyummu bagus hari ini', 'Cermin melihat satu keluarga yang akur'][looks++ % 3], 2800);
  });

  // ---------- Gramofon, mesin permen, piknik ----------
  const gramophone = put(P.buildGramophone(), [-8.3, 2.1, 0.9], { r: 0.42 });
  let playing = 0;
  tap('valMusic', gramophone, (api) => {
    if (playing > 0) return;
    playing = 5;
    api.sounds.waltz();
    for (let i = 0; i < 6; i++) after(i * 0.75, () => sprinkle(-7.9, 1.5, 2.4, HEARTS, 4, { gravity: -0.3, up: 0.7, speed: 0.3 }));
    W.folk.forEach((npc) => npc.setPose('dance'));
    api.say('Satu dua tiga, satu dua tiga, dansa!', 2600);
  });
  every((dt, now) => {
    playing = Math.max(0, playing - dt);
    const { record, horn } = gramophone.userData;
    record.rotation.y += dt * (playing ? 5 : 0.6);
    horn.scale.setScalar(1 + (playing ? Math.abs(Math.sin(now * 8)) * 0.07 : 0));
  });
  const machine = put(P.buildCandyMachine(), [7.9, 2.6, -0.8], { r: 0.4 });
  const CANDY = ['PELUK AKU', 'KAMU HEBAT', 'ANAK MANIS', 'SAYANG MAMA', 'SAYANG BAPAK', 'GUK GUK'];
  let candies = 0;
  tap('valCandy', machine, (api) => {
    const { knob, candy } = machine.userData;
    const started = play(knob, 2.4, (t) => {
      knob.rotation.z = -smooth(clamp01(t / 0.7)) * Math.PI * 2;
      const out = clamp01((t - 0.7) / 0.5);
      candy.visible = out > 0;
      candy.position.set(0, 0.18 + Math.sin(out * Math.PI) * 0.2 + swell(Math.max(0, t - 1), 1.4, 0.3) * 0.2, 0.3 + out * 0.3);
      candy.rotation.y = t * 4;
    }, () => (candy.visible = false));
    if (!started) return;
    api.sounds.pop();
    after(0.8, () => api.sounds.boop());
    api.say(`Permen hatimu bertuliskan: ${CANDY[candies++ % CANDY.length]}`, 2600);
  });
  const picnic = put(P.buildPicnic(), [4.1, 4.1, -0.3], { r: 0.85 });
  tap('valPicnic', picnic, (api) => {
    const { lid, pie } = picnic.userData;
    const started = play(picnic, 2.4, (t) => (lid.rotation.z = swell(t, 2.4, 0.5) * 1.4));
    if (!started) return;
    hop(pie, { height: 0.2, dur: 0.8 });
    sprinkle(4.4, 0.8, 3.9, [0xe2445c, 0x8cc274, 0xfff1d6], 14);
    api.sounds.creak();
    api.say(oneOf(['Bekal dari Mama, cukup untuk semua', 'Pai stroberi, masih hangat', 'Siapa yang makan rotinya duluan? Gemoy?']), 2400);
    api.giveHat(['mahkotaMawar', 'bandoHati']);
  });

  // ---------- Balon, pohon hati, burung ----------
  const bunch = new THREE.Group();
  const balloons = [[0, 0, 0xe2445c, 0.62], [-0.3, 0.12, 0xf4a3b8, 0.54], [0.3, 0.08, 0xfff1d6, 0.52], [-0.12, -0.2, 0xf7c66a, 0.48], [0.2, -0.22, 0xc8a2e0, 0.48]].map(([x, z, color, size], i) => {
    const balloon = add(bunch, P.buildHeartBalloon(color, size, 1.0 + (i % 3) * 0.28), x * 0.3, 0.05, z * 0.3);
    balloon.rotation.set(z * 1.4, 0, -x * 1.2);
    return balloon;
  });
  put(bunch, [2.55, -4.3], { r: 0.25 });
  let flown = 0;
  tap('valBalloon', bunch, (api) => {
    const balloon = balloons[flown++ % balloons.length];
    const { x, y, z } = balloon.position;
    const started = play(balloon, 6.5, (t) => {
      const up = clamp01(t / 4.6);
      const back = clamp01((t - 5.4) / 1.1);
      balloon.position.set(x + Math.sin(t * 1.4) * 0.5 * up, t < 5 ? y + up * up * 7 : y, z);
      balloon.scale.setScalar(t < 4.8 ? 1 : t < 5.4 ? 0.001 : smooth(back) + 0.001);
      if (t >= 5) balloon.position.x = x;
    });
    if (!started) return;
    api.sounds.squeak();
    api.say(oneOf(['Dadah, balon! Sampaikan salam ke awan', 'Terbang membawa satu pelukan', 'Balon hati lepas!']), 2200);
  });
  every((dt, now) => {
    bunch.rotation.z = Math.sin(now * 0.8) * 0.05;
    bunch.rotation.x = Math.sin(now * 0.6) * 0.04;
  });
  [[-8.9, -5.9, 2.7], [9.1, -6.5, 2.5], [9.1, 5.6, 2.1], [-8.9, 6.2, 2.0]].forEach(([x, z, height]) => {
    const tree = put(buildTree(height, [0xf08aa2, 0xf4a3b8, 0xf9c9d4], { fruit: 0xe2445c }), [x, z, x], { r: 0.4, hide: 0.8 });
    tap('valTree', tree, (api) => {
      wobble(W.tasks, tree.userData.crown, { amp: 0.06, freq: 12 });
      W.burst.emit({ x, y: height * 0.8, z, amount: 26, colors: HEARTS, speed: 0.7, up: 0.3, spread: 0.8, gravity: 0.8, life: 2.6, size: 0.07 });
      api.sounds.rustle();
      api.say('Pohon hati, berbuah sepanjang Februari', 1900);
    });
  });
  const nest = put(P.buildLovebirds(), [8.9, -1.3, -0.7], { r: 0.2 });
  const birdTalk = speaker('lovebird', nest, 2.35);
  tap('valBirds', nest, (api) => {
    const started = play(nest, 2, (t) => nest.userData.birds.forEach((bird, i) => {
      const u = swell(t, 2, 0.4);
      bird.position.y = 1.68 + Math.abs(Math.sin(t * 8 + i)) * 0.1 * u;
      bird.position.x = (i ? 1 : -1) * (0.2 - 0.08 * u);
    }));
    if (!started) return;
    api.sounds.chirp();
    api.talk(birdTalk, oneOf(['Cit cit, rumah kami hangat', 'Cit! Kami selalu berdua', 'Cuit, halo Pompom']), 2.4);
  });

  // ---------- Bianglala ----------
  const ferris = put(P.buildFerris(), [-5.6, -6.7, 0.2], { r: 1.2, hide: 1.4 });
  let spin = 0.22;
  let boost = 0;
  tap('valWheel', ferris, (api) => {
    boost = 5;
    api.sounds.waltz();
    api.say(oneOf(['Bianglala berputar lebih cepat!', 'Dari atas, rumah kita kelihatan', 'Satu putaran lagi ya']), 2200);
  });
  every((dt) => {
    boost = Math.max(0, boost - dt);
    spin += ((boost ? 1.5 : 0.22) - spin) * Math.min(1, dt * 1.5);
    const { wheel, cabins } = ferris.userData;
    wheel.rotation.z -= spin * dt;
    cabins.forEach((cabin) => (cabin.rotation.z = -wheel.rotation.z));
  });

  // ---------- Langit ----------
  const balloon = put(P.buildAirBalloon(), [4.9, -12, -0.1, 4.2]);
  const flyerTalk = speaker('balonUdara', balloon, 0.6);
  tap('valAir', balloon, (api) => {
    const started = play(balloon, 4, (t) => (balloon.rotation.z = Math.sin(t * 2.4) * 0.16 * swell(t, 4, 0.8)));
    if (!started) return;
    for (let i = 0; i < 4; i++) after(i * 0.5, () => W.burst.emit({ x: 4.9, y: 3.2, z: -11.6, amount: 10, colors: HEARTS, speed: 0.6, up: 0, gravity: 0.8, life: 3, size: 0.12 }));
    api.sounds.hello();
    api.talk(flyerTalk, 'Halo! Kami menjatuhkan hati dari atas!', 3);
  });
  every((dt, now) => (balloon.position.y = 4.2 + Math.sin(now * 0.5) * 0.25));
  [[-3.4, 4.6, 1.5], [0.6, 5.6, 1.1], [9.4, 5.3, 1.2], [-9.5, 4.9, 1.2]].forEach(([x, y, size], i) => {
    const cloud = put(buildCloud(size, 0xfff3f0, 0xf9cfd8), [x, -12.6, 0, y]);
    every((dt, now) => (cloud.position.x = x + Math.sin(now * 0.12 + i * 2) * 0.6));
    tap('valCloud', cloud, (api) => {
      squish(W.tasks, cloud, { amount: 0.25 });
      W.burst.emit({ x: cloud.position.x, y: y - 0.4, z: -12.4, amount: 26, colors: HEARTS, speed: 0.5, up: 0, spread: 0.9, gravity: 1.4, life: 2.6, size: 0.12 });
      api.sounds.boop();
      api.say('Awannya menurunkan hujan hati', 1800);
    });
  });

  // ---------- Warga ----------
  put(P.buildBench(), [7.4, -1.55, -0.6]);
  [-0.4, 0.4].forEach((k) => W.obstacles.push({ x: 7.4 + Math.cos(0.6) * k, z: -1.55 + Math.sin(0.6) * k, r: 0.3 }));
  const oma = person('oma', [6.3, -1.45, -0.5]);
  const opa = person('opa', [8.3, -0.6, -0.7]);
  const rara = person('rara', [-4.85, -0.9, 0.9]);
  const doni = person('doni', [5.3, 1.9, -0.9]);
  greet('valOma', oma, ['Lima puluh tahun, Opa masih bawakan bunga', 'Sayang itu bikin teh tanpa diminta', 'Peluk dulu, baru cerita', 'Keluargamu hangat sekali']);
  greet('valOpa', opa, ['Rahasianya: selalu bilang terima kasih', 'Oma masih cantik seperti dulu', 'Anjing yang setia, keluarga yang setia', 'Mau dansa? Nyalakan gramofonnya']);
  greet('valRara', rara, ['Mawar untuk Mama, gratis!', 'Aku petik yang paling merah', 'Kitty putih seperti mawar putih'], { pose: 'clap', extra: () => sprinkle(-4.85, 1, -0.7, [0xd9304c, 0xf4a3b8], 12) });
  greet('valDoni', doni, ['Aku bikin kartu untuk Ayah dan Ibu', 'Sahabat juga boleh dikasih cokelat', 'Gemoy, sini peluk!']);

  [[-9.1, 0.6, 0.34], [9.2, 1.2, 0.32], [3.2, 7.0, 0.3], [-5.6, 6.8, 0.34], [-2.9, -7.1, 0.32], [3.1, -7.0, 0.34]].forEach(([x, z, r], i) => put(buildBush(r, 0x5fa24f, i % 2 ? 0xf4a3b8 : 0xe2445c), [x, z, i], { r: r + 0.1 }));
  put(buildBlooms(Array.from({ length: 44 }, () => {
    const a = rand() * Math.PI * 2;
    return { x: Math.cos(a) * (8.2 + rand() * 1.2), z: Math.sin(a) * (6.5 + rand()), size: 0.9 + rand() * 0.6, color: [0xf4a3b8, 0xffffff, 0xe2445c, 0xf7c66a][Math.floor(rand() * 4)] };
  })), [0, 0]);
  W.drift({ colors: [0xe2445c, 0xf4a3b8, 0xfbdbe2], count: 46, size: 0.07, speed: 0.28, geometry: heartGeometry });
  W.homeDoor([-8.35, 4.2, 0.9], 0xd94a66, (deco) => add(deco, buildHeart(0.34, 0xfff1d6, { gauge: 0.14 })));

  return W.finish({
    layout: FAMILY_LAYOUT,
    hideSpots: [{ x: -8.6, z: -4.7 }, { x: 8.6, z: -4.0 }, { x: 8.6, z: 4.2 }, { x: -7.0, z: 6.2 }, { x: 1.0, z: -6.9 }],
  });
}
