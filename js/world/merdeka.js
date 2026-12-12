// Lapangan 17 Agustus: upacara bendera, panjat pinang, makan kerupuk, balap karung,
// tarik tambang anjing lawan warga, becak, odong-odong, dan warung.

import * as THREE from 'three';
import { GOLD, FAMILY_LAYOUT, add, clamp01, createFestival, noise, oneOf, pad, smooth, squish, swell, wobble } from './festival.js';
import { buildBlooms, buildBush, buildCloud, buildFireworkBox, buildPalm } from './festival-props.js';
import * as M from './merdeka-props.js';

export const MERDEKA = { width: 20, depth: 16 };

const { RED, WHITE } = M;
const PARTY = [RED, WHITE, GOLD];

function floorPaint(x, z) {
  // Panggung tikar bermotif kawung
  const r = Math.hypot(x, z - 1);
  if (r < 2.5) {
    if (r > 2.3) return RED;
    if (r > 2.12) return 0xfdf8ea;
    const [u, v] = [Math.abs(((x + 20) % 0.9) - 0.45), Math.abs(((z + 20) % 0.9) - 0.45)];
    if (Math.hypot(u, v) < 0.14) return 0x8a4a2a;
    return Math.hypot(u - 0.32, v - 0.32) < 0.2 ? 0xf7e3b4 : 0xe0a85a;
  }
  // Lintasan balap karung bergaris kapur
  if (x > 3.5 && x < 9.5 && z > 3.25 && z < 6.1) {
    if (x > 8.75 && x < 9.15) return (Math.floor(x / 0.2) + Math.floor(z / 0.2)) % 2 ? 0x2a2830 : 0xfdf8ea;
    if (Math.abs(((z - 3.25) % 0.95) - 0.02) < 0.09 || x < 3.65) return 0xfdf8ea;
    return noise(x * 3, z * 3) > 0.15 ? 0xcf9a62 : 0xc28c54;
  }
  if (z < -1.3 && Math.abs(x) < 0.85) return Math.abs(x) > 0.7 ? 0xb8875a : noise(x * 3, z * 3) > 0.15 ? 0xddb681 : 0xd0a66e;
  const n = noise(x * 1.1, z * 1.1);
  if (n > 0.78) return 0xd0a66e;
  return n > 0.1 ? 0x7fb657 : 0x70a84c;
}

export function buildMerdeka() {
  const W = createFestival({ size: MERDEKA, floor: floorPaint, base: 0x4f6a32, fringe: 0xe0c078, seed: 17 });
  const { put, tap, play, after, hop, speaker, person, greet, sprinkle, puff, fireworks, rand, every } = W;

  // ---------- Gapura, bendera, untaian ----------
  // HUT RI dihitung dari 1945. Di luar Agustus (dibuka lewat tautan) tetap memakai tahun berjalan.
  const gate = put(M.buildGate(new Date().getFullYear() - 1945), [0, -5.5]);
  [-1.75, 1.75].forEach((x) => W.obstacles.push({ x, z: -5.5, r: 0.36 }));
  tap('merdekaGate', gate, (api) => {
    const started = play(gate.userData.star, 1.8, (t) => (gate.userData.star.rotation.y = smooth(t / 1.8) * Math.PI * 4));
    if (!started) return;
    sprinkle(0, 3, -5.2, PARTY, 30, { gravity: 1, life: 2.6 });
    api.sounds.applause(2);
    api.say('Dirgahayu Indonesia! Merdeka!', 2400);
  });
  [[[-1.95, 2.85, -5.4], [-6.6, 2.7, -3.9]], [[1.95, 2.85, -5.4], [5.2, 2.7, -5.1]], [[-6.6, 2.7, -3.9], [-9.2, 2.5, 0.6]], [[5.2, 2.7, -5.1], [9.2, 2.5, 0.2]]].forEach(([from, to]) => put(M.buildBunting(from, to, 11), [0, 0]));
  [[-6.6, -3.9], [5.2, -5.1], [-9.2, 0.6], [9.2, 0.2]].forEach(([x, z], i) => {
    const umbul = put(M.buildUmbul([RED, 0x2f78b5, 0x3fa35c, 0xf2b52c][i]), [x, z, i % 2 ? Math.PI : 0], { r: 0.16 });
    pad(umbul, [0.6, 3.4, 0.4], [0.2, 1.7, 0]);
    every((dt, now) => {
      if (!umbul.userData.playing) umbul.userData.cloth.rotation.y = Math.sin(now * 1.5 + i * 2) * 0.22;
    });
    tap('merdekaUmbul', umbul, (api) => {
      if (!play(umbul, 2.2, (t) => (umbul.userData.cloth.rotation.y = Math.sin(t * 9) * 0.9 * (1 - t / 2.2)))) return;
      puff(x, 2, z, 8);
      api.sounds.rustle();
      api.say(oneOf(['Umbul-umbulnya berkibar', 'Anginnya ikut merayakan']), 1600);
    });
  });

  const mast = put(M.buildFlagPole(), [3.35, -4.2, 0.1], { r: 0.95 });
  const { flag, top, low } = mast.userData;
  const wave = (strips, now, power = 1) => strips.forEach((strip, i) => (strip.rotation.y = Math.sin(now * 3.2 - i * 0.9) * (0.1 + i * 0.07) * power));
  tap('merdekaFlag', mast, (api) => {
    const started = play(mast, 8, (t) => {
      flag.position.y = t < 1.4 ? top - (top - low) * smooth(t / 1.4) : low + (top - low) * smooth(clamp01((t - 1.9) / 5));
    });
    if (!started) return;
    api.sounds.drum();
    W.folk.forEach((npc) => !npc.isBusy && npc.setPose?.('wave'));
    api.say('Bendera siap dikibarkan...', 1800);
    after(2.2, () => api.say('Hormat bendera! Merah Putih naik perlahan', 3400));
    [2.2, 3.4, 4.6, 5.8].forEach((t, i) => after(t, () => api.sounds.bell(i * 2)));
    after(7, () => {
      api.sounds.applause(3);
      sprinkle(3.4, 4.4, -4, PARTY, 34, { gravity: 0.8, life: 2.8 });
    });
  });

  // ---------- Panjat pinang ----------
  const pinang = put(M.buildPinang(), [-3.75, -4.5], { r: 0.65, hide: 0.5 });
  let climbs = 0;
  let taken = 0;
  tap('merdekaPinang', pinang, (api) => {
    const { climbers, prizes, ring } = pinang.userData;
    const last = climbers[2];
    const won = climbs % 3 === 2;
    const prize = prizes[taken % prizes.length];
    const started = play(pinang, 4.6, (t) => {
      climbers.slice(0, 2).forEach((climber, i) => (climber.rotation.z = Math.sin(t * 9 + i) * 0.05 * swell(t, 4.6)));
      const up = smooth(clamp01(t / 2.1));
      const down = clamp01((t - (won ? 3.2 : 2.3)) / 1.0);
      last.position.y = 1.82 + (won ? 1.12 : 0.85) * up * (1 - down * down) + (down >= 1 ? Math.abs(Math.sin((t - 3.3) * 8)) * 0.08 * (4.6 - t) : 0);
      last.rotation.y = 1 + (won ? 0 : down * Math.PI * 2);
      last.rotation.z = Math.sin(t * 12) * 0.1 * (1 - down) * up;
      if (won && t > 2.2) {
        const fall = clamp01((t - 2.2) / 0.9);
        prize.position.y = -fall * fall * 3.8;
        prize.rotation.x = fall * 5;
      }
      ring.rotation.y += t < 3 ? 0.004 : 0;
    }, () => {
      last.position.y = 1.82;
      prize.position.y = 0;
      prize.rotation.x = 0;
    });
    if (!started) return;
    climbs += 1;
    api.sounds.rustle();
    if (!won) {
      after(2.3, () => {
        api.sounds.boing();
        api.say(oneOf(['Yah, melorot! Tiangnya licin', 'Hampir sampai! Coba lagi', 'Pegangan yang kuat!']), 2000);
      });
      return;
    }
    taken += 1;
    after(2.2, () => {
      api.sounds.applause(3);
      sprinkle(-3.75, 4, -4.3, PARTY, 34, { gravity: 1, life: 2.6 });
      api.celebrate(3);
      api.say('Dapat! Hadiah panjat pinang turun satu', 2600);
    });
  });

  // ---------- Makan kerupuk ----------
  const KERUPUK = [7.3, 0.9, -0.7];
  const kerupuk = put(M.buildKerupuk(), KERUPUK);
  [-1.35, 1.35].forEach((k) => W.obstacles.push({ x: KERUPUK[0] + Math.cos(KERUPUK[2]) * k, z: KERUPUK[1] - Math.sin(KERUPUK[2]) * k, r: 0.2 }));
  const behind = (k, back) => [KERUPUK[0] + Math.cos(KERUPUK[2]) * k - Math.sin(KERUPUK[2]) * back, KERUPUK[1] - Math.sin(KERUPUK[2]) * k - Math.cos(KERUPUK[2]) * back, KERUPUK[2]];
  const ucok = person('ucok', behind(-0.6, 0.26));
  const wati = person('wati', behind(0.64, 0.26));
  let bites = 0;
  tap('merdekaKerupuk', kerupuk, (api) => {
    const { crackers } = kerupuk.userData;
    if (kerupuk.userData.playing) return;
    bites = (bites + 1) % 4;
    const full = bites === 0;
    play(kerupuk, 1.8, (t) => crackers.forEach((line, i) => {
      line.rotation.x = Math.sin(t * 7 + i) * 0.3 * (1 - t / 1.8);
      const goal = full ? 1 : 1 - bites * 0.2 - (i % 2) * 0.06;
      line.scale.setScalar(line.scale.x + (goal - line.scale.x) * 0.1);
    }));
    if (full) {
      api.sounds.pop();
      api.say('Kerupuk baru sudah digantung. Mulai lagi!', 2000);
      return;
    }
    [0, 0.25, 0.5].forEach((t) => after(t, () => api.sounds.crunch()));
    sprinkle(KERUPUK[0], 1.1, KERUPUK[1], [0xfdf3dc, 0xf3e0b8], 14);
    api.talk(bites % 2 ? ucok : wati, ['', 'Kriuk kriuk! Tanganku di belakang lho', 'Kerupuknya goyang terus', 'Habis! Aku juara!'][bites], 2.2);
  });

  // ---------- Balap karung ----------
  const START = 4.15;
  const FINISH = 8.95;
  const racers = [['Si Merah', RED, 0x3d5a80, 0xc4926a], ['Si Kuning', 0xf2b52c, 0x4a3a56, 0xa9744c], ['Si Biru', 0x5d8fd9, 0x5a4a3a, 0xd2a27d]].map(([name, shirt, pants, skin], i) => {
    const racer = put(M.buildDoll({ shirt, pants, skin, sack: true, band: true, pony: i === 1 }), [START, 3.75 + i * 0.95, Math.PI / 2]);
    W.obstacles.push({ x: START, z: 3.75 + i * 0.95, r: 0.26 });
    return { name, racer, z: 3.75 + i * 0.95 };
  });
  const track = new THREE.Group();
  put(track, [6.5, 4.7]);
  pad(track, [5.6, 0.1, 2.7]);
  let racing = false;
  const race = (api) => {
    if (racing) return;
    racing = true;
    const speeds = racers.map(() => 0.85 + Math.random() * 0.4);
    const winner = speeds.indexOf(Math.max(...speeds));
    api.sounds.pop();
    api.say('Siap... mulai! Lompat, lompat!', 1800);
    racers.forEach(({ racer }, i) => {
      const run = 5.4 / speeds[i];
      play(racer, run + 2.6, (t) => {
        const u = clamp01(t / run);
        const back = smooth(clamp01((t - run - 1.2) / 1.4));
        racer.position.x = START + (FINISH - START) * u * (1 - back);
        racer.position.y = u < 1 ? Math.abs(Math.sin(t * 7 * speeds[i])) * 0.34 : i === winner ? Math.abs(Math.sin(t * 9)) * 0.22 * (1 - back) : 0;
        racer.rotation.z = u < 1 ? Math.sin(t * 14 * speeds[i]) * 0.1 : 0;
        racer.rotation.y = Math.PI / 2 + (u >= 1 && back < 1 ? Math.PI * Math.min(1, (t - run) * 2) : 0);
      }, () => {
        racer.position.set(START, 0, racers[i].z);
        racer.rotation.set(0, Math.PI / 2, 0);
        if (i === speeds.indexOf(Math.min(...speeds))) racing = false;
      });
    });
    [0.5, 1.3, 2.1, 2.9, 3.7].forEach((t) => after(t, () => api.sounds.boing()));
    after(5.4 / speeds[winner], () => {
      api.sounds.applause(3);
      sprinkle(FINISH, 1, racers[winner].z, PARTY, 34);
      api.say(`${racers[winner].name} juara balap karung!`, 2600);
    });
  };
  racers.forEach(({ racer }) => tap('merdekaKarung', racer, race));
  tap('merdekaKarung', track, race);

  // ---------- Tarik tambang ----------
  const TUG = [-5.7, 5.75];
  const tug = put(M.buildTug(), TUG);
  [-2.35, -1.4, 1.1, 2.1].forEach((k) => W.obstacles.push({ x: TUG[0] + k, z: TUG[1], r: 0.36 }));
  const captain = speaker('timAnjing', tug, 1.15);
  tap('merdekaTambang', tug, (api) => {
    const { dogs, people } = tug.userData;
    const dogsWin = Math.random() < 0.6;
    const side = dogsWin ? -1 : 1;
    const started = play(tug, 5, (t) => {
      const strain = swell(t, 5, 0.4);
      const pull = t < 2.8 ? Math.sin(t * 3.4) * 0.22 : side * 0.6 * smooth(clamp01((t - 2.8) / 0.5)) * (1 - smooth(clamp01((t - 4.3) / 0.7)));
      tug.position.x = TUG[0] + pull + Math.sin(t * 31) * 0.012 * strain;
      const fall = smooth(clamp01((t - 2.9) / 0.4)) * (1 - smooth(clamp01((t - 4.2) / 0.7)));
      dogs.forEach((dog, i) => {
        dog.rotation.z = 0.16 * strain * (1 - fall) - (dogsWin ? 0 : fall * 0.95);
        dog.position.y = dogsWin ? Math.abs(Math.sin(t * 9 + i)) * 0.2 * fall : 0;
      });
      people.forEach((doll, i) => {
        doll.rotation.z = -0.24 * strain * (1 - fall) + (dogsWin ? fall * 0.95 : 0);
        doll.position.y = dogsWin ? 0 : Math.abs(Math.sin(t * 9 + i)) * 0.2 * fall;
      });
    }, () => (tug.position.x = TUG[0]));
    if (!started) return;
    api.talk(captain, 'Guk! Tarik... satu, dua!', 2.2);
    [0.2, 1.1, 2].forEach((t) => after(t, () => api.sounds.creak()));
    after(2.9, () => {
      puff(TUG[0] - side * 1.4, 0.3, TUG[1], 14);
      api.sounds.applause(2);
      api.say(dogsWin ? 'Tim anjing menang! Guk guk!' : 'Tim warga menang, tipis sekali!', 2600);
    });
  });

  // ---------- Becak dan odong-odong ----------
  const BECAK = [6.9, -1.95, -0.75];
  const becak = put(M.buildBecak(), BECAK);
  [0.45, -0.45].forEach((k) => W.obstacles.push({ x: BECAK[0] + Math.sin(BECAK[2]) * k, z: BECAK[1] + Math.cos(BECAK[2]) * k, r: 0.62 }));
  tap('merdekaBecak', becak, (api) => {
    const started = play(becak, 3.6, (t) => {
      const go = Math.sin(smooth(t / 3.6) * Math.PI) * 0.75;
      becak.position.set(BECAK[0] + Math.sin(BECAK[2]) * go, Math.abs(Math.sin(t * 9)) * 0.03, BECAK[1] + Math.cos(BECAK[2]) * go);
      becak.userData.wheels.forEach((wheel) => (wheel.rotation.x = go / 0.36));
      becak.rotation.z = Math.sin(t * 6) * 0.03 * swell(t, 3.6);
    });
    if (!started) return;
    [0, 0.25].forEach((t) => after(t, () => api.sounds.bell(12)));
    api.talk(jali, oneOf(['Kring kring! Ayo naik, gratis hari ini', 'Keliling lapangan satu putaran', 'Pegangan ya, Gemoy']), 2.6);
  });
  const odong = put(M.buildOdong(), [7.2, -5.75, -0.35], { hide: 1.2 });
  [-0.9, 0, 0.9].forEach((k) => W.obstacles.push({ x: 7.2 + Math.cos(0.35) * k, z: -5.75 + Math.sin(0.35) * k, r: 0.72 }));
  let riding = 0;
  let sway = 0;
  tap('merdekaOdong', odong, (api) => {
    if (riding > 0) return;
    riding = 6;
    api.sounds.waltz();
    api.say(oneOf(['Odong-odong mulai! Naik turun, naik turun', 'Satu lagu, satu putaran', 'Jenges mau naik yang cokelat']), 2400);
  });
  every((dt) => {
    riding = Math.max(0, riding - dt);
    sway += ((riding > 0.6 ? 1 : 0.12) - sway) * Math.min(1, dt * 2);
    odong.userData.t = (odong.userData.t ?? 0) + dt * (1 + sway * 4);
    odong.userData.rides.forEach((ride, i) => {
      const t = odong.userData.t + i * 2.1;
      ride.position.y = 0.5 + Math.sin(t) * 0.14 * sway;
      ride.rotation.x = Math.cos(t) * 0.22 * sway;
    });
  });

  // ---------- Warung ----------
  const WARUNG = [-7.5, -1.9, 0.85];
  const warung = put(M.buildWarung(), WARUNG, { hide: 1.1 });
  const at = (x, z) => [WARUNG[0] + Math.cos(WARUNG[2]) * x + Math.sin(WARUNG[2]) * z, WARUNG[1] - Math.sin(WARUNG[2]) * x + Math.cos(WARUNG[2]) * z];
  [-0.95, -0.3, 0.35, 1].forEach((k) => {
    const [x, z] = at(k, 0.35);
    W.obstacles.push({ x, z, r: 0.5 });
  });
  [-0.9, 0.9].forEach((k) => {
    const [x, z] = at(k, -0.6);
    W.obstacles.push({ x, z, r: 0.5 });
  });
  const yati = person('yati', [...at(0.15, -0.36), WARUNG[2]]);
  tap('merdekaWarung', warung, (api) => {
    wobble(W.tasks, warung.userData.sachets, { amp: 0.16, freq: 7, dur: 1.6 });
    api.sounds.rustle();
    api.talk(yati, oneOf(['Mau jajan apa? Kopi, pisang, kerupuk?', 'Beli dua bonus senyum', 'Warung buka sampai lomba selesai']), 2.6);
  });
  tap('merdekaEs', warung.userData.es, (api) => {
    if (!hop(warung.userData.es, { height: 0.25, dur: 0.8, spin: 1 })) return;
    api.sounds.slurp();
    const [x, z] = at(-0.72, 0.42);
    sprinkle(x, 1.3, z, [0xf6a9bd, 0xffffff, 0x9fd68a], 14);
    api.say(oneOf(['Es campur, segarnya!', 'Slurp! Dingin di hidung', 'Sirup merah, santan putih. Pas!']), 2000);
  });
  tap('merdekaGorengan', warung.userData.gorengan, (api) => {
    squish(W.tasks, warung.userData.gorengan, { amount: 0.3 });
    api.sounds.crackle();
    const [x, z] = at(0.05, 0.42);
    puff(x, 1.2, z, 8);
    api.say(oneOf(['Pisang goreng masih hangat', 'Bakwan, tahu isi, tempe mendoan', 'Pompom sudah mengendus dari jauh']), 2100);
  });
  tap('merdekaKaleng', warung.userData.kaleng, (api) => {
    const { lid } = warung.userData;
    if (!play(lid, 1.8, (t) => (lid.rotation.x = -swell(t, 1.8, 0.25) * 1.5))) return;
    api.sounds.creak();
    after(0.4, () => {
      const [x, z] = at(0.82, 0.38);
      sprinkle(x, 1.5, z, [0xfdf3dc, 0xf3e0b8, 0xffffff], 18);
      api.sounds.crunch();
    });
    api.say('Kaleng kerupuk dibuka, harum!', 1800);
  });

  // ---------- Panggung suara, tumpeng, piala ----------
  const SOUND = [-5.55, 1.2, 0.75];
  const sound = put(M.buildSound(), [-7.6, 1.7, 1.15]);
  [-0.62, 0.62].forEach((k) => W.obstacles.push({ x: -7.6 + Math.cos(1.15) * k, z: 1.7 - Math.sin(1.15) * k, r: 0.42 }));
  const rudi = person('rudi', [SOUND[0], SOUND[1], SOUND[2]]);
  tap('merdekaSound', sound, (api) => {
    const { speakers } = sound.userData;
    const started = play(sound, 4, (t) => speakers.forEach((box, i) => box.scale.setScalar(1 + Math.max(0, Math.sin(t * 13 + i * 1.5)) * 0.07 * swell(t, 4, 0.3))));
    if (!started) return;
    for (let i = 0; i < 8; i++) after(i * 0.48, () => api.sounds.drum());
    W.folk.forEach((npc) => !npc.isBusy && npc.setPose?.('dance'));
    api.talk(rudi, oneOf(['Cek, satu dua tiga! Joget dulu!', 'Semua warga goyang!', 'Volume dinaikkan sedikit']), 2.6);
  });
  const feast = put(M.buildFeast(), [4.35, -1.35, -0.6]);
  [-0.55, 0, 0.55].forEach((k) => W.obstacles.push({ x: 4.35 + Math.cos(0.6) * k, z: -1.35 + Math.sin(0.6) * k, r: 0.56 }));
  tap('merdekaTumpeng', feast.userData.tumpeng, (api) => {
    if (!hop(feast.userData.tumpeng, { height: 0.2, dur: 0.9, spin: 1 })) return;
    sprinkle(4, 1.5, -1.2, PARTY, 22);
    api.sounds.gift();
    api.say(oneOf(['Tumpeng merah putih, potong bersama', 'Puncaknya untuk Mama dan Bapak', 'Anjing-anjing kebagian ayam suwir']), 2300);
  });
  let medals = 0;
  feast.userData.cups.forEach((cup, i) => tap('merdekaPiala', cup, (api) => {
    if (!play(cup, 1.4, (t) => {
      cup.position.y = 0.62 + Math.sin(clamp01(t / 1.4) * Math.PI) * 0.4;
      cup.rotation.y = smooth(t / 1.4) * Math.PI * 4;
    })) return;
    medals += 1;
    api.sounds.applause(2);
    sprinkle(4.6, 1.7, -1.2, [GOLD, 0xffffff], 20);
    if (medals % 3 === 1) api.giveHat(['ikatMerdeka', 'topiKertas', 'caping']);
    else api.say(['Juara dua, hebat!', 'Juara satu! Merdeka!', 'Juara tiga, tetap semangat!'][i], 2000);
  }));

  // ---------- Mainan lain di lapangan ----------
  const bottle = put(M.buildBottle(), [1.55, 5.7, -0.15], { r: 0.4 });
  let tries = 0;
  tap('merdekaBotol', bottle, (api) => {
    const { pen } = bottle.userData;
    const goal = tries % 2 === 1;
    const started = play(bottle, 3.2, (t) => {
      const u = clamp01((t - 1.7) / 0.5);
      const back = smooth(clamp01((t - 2.6) / 0.6));
      pen.rotation.z = Math.sin(t * 5) * 0.4 * (goal ? 1 - smooth(clamp01(t / 1.6)) : 1 - t / 3.2);
      pen.position.y = 1.38 - (goal ? smooth(u) * 0.3 * (1 - back) : 0);
    });
    if (!started) return;
    tries += 1;
    api.sounds.tick();
    after(1.9, () => {
      if (goal) sprinkle(1.55, 1, 5.7, PARTY, 22);
      (goal ? api.sounds.chime : api.sounds.boop)();
      api.say(goal ? 'Plung! Pensilnya masuk botol' : 'Meleset! Goyang pinggulnya pelan-pelan', 2100);
    });
  });
  const snare = put(M.buildSnare(), [-3.7, 2.95, 0.4], { r: 0.45 });
  tap('merdekaDrum', snare, (api) => {
    const { sticks } = snare.userData;
    const started = play(snare, 1.9, (t) => sticks.forEach((stick, i) => (stick.rotation.z = Math.max(0, Math.sin(t * 20 + i * Math.PI)) * 0.5 * (i ? -1 : 1))));
    if (!started) return;
    [0, 0.2, 0.4, 0.5, 0.6, 0.9, 1.1, 1.3, 1.4, 1.5].forEach((t) => after(t, () => api.sounds.drum()));
    api.say(oneOf(['Tam taram tam tam!', 'Drum band lewat, beri jalan', 'Kaki kanan, kaki kiri!']), 1900);
  });
  const bunch = put(M.buildBalloons(), [-4.75, -2.3], { r: 0.34 });
  tap('merdekaBalon', bunch, (api) => {
    const { balloons } = bunch.userData;
    const started = play(bunch, 5, (t) => balloons.forEach((balloon, i) => {
      const up = smooth(clamp01((t - i * 0.12) / 2.6));
      const reset = t > 4.2;
      balloon.position.y = reset ? 0.2 : 0.2 + up * up * 7;
      balloon.scale.setScalar(reset ? smooth((t - 4.2) / 0.8) || 0.001 : 1);
    }));
    if (!started) return;
    api.sounds.pop();
    api.say('Balon merah putih terbang tinggi!', 2200);
  });
  every((dt, now) => bunch.userData.balloons.forEach((balloon, i) => {
    balloon.rotation.z = Math.sin(now * 1.2 + i) * 0.06;
    balloon.rotation.x = Math.cos(now * 0.9 + i * 2) * 0.05;
  }));

  const coop = put(M.buildCoop(), [-1.5, 5.9], { r: 0.55 });
  const doves = [[-0.2, 0.05, 0.5], [0.2, 0.1, -0.5], [0, -0.18, 2.6]].map(([x, z, yaw]) => add(coop, M.buildDove(), x, 0.22, z, yaw));
  pad(coop, [1.1, 0.7, 1.1]);
  tap('merdekaMerpati', coop, (api) => {
    const started = play(coop, 6.5, (t) => doves.forEach((dove, i) => {
      const u = swell(t, 6.5, 1.3);
      const a = t * 1.9 + i * 2.1;
      const [hx, hz, yaw] = [[-0.2, 0.05, 0.5], [0.2, 0.1, -0.5], [0, -0.18, 2.6]][i];
      dove.position.set(hx + Math.cos(a) * 2.6 * u, 0.22 + u * (2.6 + i * 0.3), hz + Math.sin(a) * 1.3 * u - u * 1.5);
      dove.rotation.y = u > 0.02 ? -a : yaw;
      dove.userData.wings.forEach((wing, w) => (wing.rotation.z = (w ? 1 : -1) * (u > 0.02 ? Math.sin(t * 17 + i) * 0.8 : -1.2)));
    }), () => doves.forEach((dove, i) => (dove.rotation.y = [0.5, -0.5, 2.6][i])));
    if (!started) return;
    api.sounds.chirp();
    api.sounds.rustle();
    api.say('Merpati terbang bebas, lalu pulang lagi', 2400);
  });
  doves.forEach((dove) => dove.userData.wings.forEach((wing, w) => (wing.rotation.z = (w ? -1 : 1) * 1.2)));

  const monas = put(M.buildMonas(), [-7.4, -6.3, 0.3], { r: 1.35, hide: 0.9 });
  tap('merdekaMonas', monas, (api) => {
    const { flame } = monas.userData;
    if (!play(flame, 2.6, (t) => flame.scale.set(1 + Math.sin(t * 13) * 0.12, 1 + swell(t, 2.6, 0.3) * 0.5 + Math.sin(t * 17) * 0.1, 1))) return;
    sprinkle(-7.4, 5, -6.3, [GOLD, 0xfff0b0], 26, { gravity: 0.5, life: 2.4 });
    api.sounds.chime();
    api.say(oneOf(['Api Monas menyala emas', 'Halo dari Jakarta kecil', 'Semangat yang tidak pernah padam']), 2200);
  });

  // ---------- Langit ----------
  const planes = [[RED, 0xf2ebe0], [0xf2efe6, 0x9a5a34], [RED, 0xe08a3c]].map(([color, pilot], i) => {
    const plane = put(M.buildPlane(color, pilot), [0, 0]);
    plane.scale.setScalar(1.15);
    pad(plane, [2, 0.8, 1.7], [0, 0.1, 0]);
    plane.userData.lane = i;
    return plane;
  });
  let boost = 0;
  let flown = 0;
  let trail = 0;
  planes.forEach((plane) => tap('merdekaPesawat', plane, (api) => {
    if (boost > 0) return;
    boost = 4;
    api.sounds.rumble?.();
    api.say(oneOf(['Wuus! Asapnya merah putih', 'Pilotnya Kitty, Jenges, dan Pompom', 'Terbang rendah, dadah!']), 2200);
  }));
  every((dt, now) => {
    boost = Math.max(0, boost - dt);
    flown += dt * (boost ? 0.5 : 0.16);
    trail -= dt;
    planes.forEach((plane, i) => {
      const a = flown - Math.abs(i - 1) * 0.1;
      plane.position.set(Math.sin(a) * 8.5, 4.7 + Math.sin(a * 2) * 0.35 + (i - 1) * 0.1, -9.6 - Math.cos(a) * 2.2 + (i - 1) * 0.9);
      plane.rotation.set(0, Math.atan2(Math.cos(a) * 8.5, Math.sin(a) * 2.2), 0);
      plane.rotateZ(boost ? smooth(clamp01((4 - boost) / 1.6)) * Math.PI * 2 : Math.sin(now * 1.3 + i) * 0.1);
      plane.userData.prop.rotation.z = now * 22;
      if (boost && trail <= 0) W.burst.emit({ x: plane.position.x, y: plane.position.y, z: plane.position.z, amount: 3, colors: [i === 1 ? WHITE : RED], speed: 0.12, up: 0, gravity: 0.05, life: 2.2, size: 0.16 });
    });
    if (trail <= 0) trail = 0.06;
    wave(flag.userData.strips, now);
    wave(pinang.userData.flag.userData.strips, now + 1, 1.2);
  });
  [[-5.2, 5.6, 1.3], [1.4, 6.1, 1.2], [8.8, 5.3, 1.3]].forEach(([x, y, size], i) => {
    const cloud = put(buildCloud(size, 0xffffff, 0xe2f0ee), [x, -13.4, 0, y]);
    every((dt, now) => (cloud.position.x = x + Math.sin(now * 0.12 + i * 2) * 0.6));
    tap('merdekaAwan', cloud, (api) => {
      squish(W.tasks, cloud, { amount: 0.25 });
      api.sounds.boop();
      api.say('Awan kapas, cuacanya cerah untuk lomba', 1800);
    });
  });
  const crate = put(buildFireworkBox([RED, 0xfdfaf2, GOLD], 0xa3222a), [1.75, -7.0, -0.2], { r: 0.42 });
  let shows = 0;
  tap('merdekaKembang', crate, (api) => {
    if (crate.userData.playing) return;
    play(crate, 3.4, (t) => (crate.position.y = Math.abs(Math.sin(t * 16)) * 0.03 * (1 - t / 3.4)));
    shows += 1;
    for (let i = 0; i < 4; i++) {
      fireworks.launch({ x: -4.2 + i * 2.8, y: 4 + (i % 2) * 0.7, z: -8.8, shape: ['ball', 'star', 'ring', 'heart'][(i + shows) % 4], colors: i % 2 ? [0xffffff, 0xfff0c0] : [0xff4a4a, 0xff8a7a], delay: i * 0.5, size: 1.5 });
      api.sounds.firework(i * 0.5);
    }
    api.say('Kembang api merah putih!', 2200);
  });

  // ---------- Warga ----------
  const jali = person('jali', [8.6, -2.6, -0.7]);
  greet('merdekaRudi', rudi, ['Selamat datang di lomba tujuh belasan!', 'Peserta balap karung, siap di garis', 'Hadiahnya banyak, semangatnya lebih banyak', 'Merdeka!'], { pose: 'cheer', extra: () => after(0.2, () => sprinkle(SOUND[0], 2.2, SOUND[1], PARTY, 14)) });
  greet('merdekaYati', yati, ['Es campurnya manis seperti kamu', 'Gorengan baru diangkat', 'Mama, Bapak, mampir dulu']);
  greet('merdekaJali', jali, ['Becaknya saya hias semalam', 'Ban depan dua, belakang satu', 'Antar Mama keliling kampung? Siap!']);
  greet('merdekaUcok', ucok, ['Tanganku di belakang, janji', 'Kerupuknya lari terus', 'Aku latihan dari kemarin']);
  greet('merdekaWati', wati, ['Aku ikut balap karung juga', 'Tim anjing kuat sekali ya', 'Pitaku merah putih'], { pose: 'clap' });

  [[-9.0, -4.0, 2.7], [9.0, -3.9, 2.9], [-9.1, 6.6, 2.3], [4.6, -7.1, 2.8]].forEach(([x, z, height], i) => {
    const palm = put(buildPalm(height), [x, z, i * 1.7], { r: 0.28 });
    const { crown, nut } = palm.userData;
    every((dt, now) => (crown.rotation.z = Math.sin(now * 0.9 + i) * 0.05));
    tap('merdekaPalem', palm, (api) => {
      if (!play(nut, 2.4, (t) => {
        const drop = clamp01((t - 0.3) / 0.6);
        nut.position.y = -0.12 - drop * drop * (height - 0.3);
        nut.scale.setScalar(t > 1.7 ? smooth((t - 1.7) / 0.7) || 0.001 : 1);
        if (t > 1.7) nut.position.y = -0.12;
      })) return;
      wobble(W.tasks, crown, { amp: 0.14, freq: 7, dur: 1.4 });
      after(0.9, () => api.sounds.boing());
      api.say(oneOf(['Plok! Kelapa muda jatuh', 'Kelapanya untuk es Bu Yati']), 1800);
    });
  });
  [[-5.6, -7.0, 0.36], [9.3, 2.7, 0.3], [8.9, 7.0, 0.34], [-9.3, 2.9, 0.28], [4.4, 7.1, 0.32]].forEach(([x, z, r], i) => put(buildBush(r, 0x5fa24f, i % 2 ? WHITE : RED), [x, z, i], { r: r + 0.1 }));
  put(buildBlooms(Array.from({ length: 44 }, () => {
    const a = rand() * Math.PI * 2;
    return { x: Math.cos(a) * (8.2 + rand() * 1.3), z: 0.4 + Math.sin(a) * (6.3 + rand() * 0.9), size: 0.9 + rand() * 0.5, color: [RED, WHITE, 0xf7d36a][Math.floor(rand() * 3)] };
  })), [0, 0]);
  W.drift({ colors: [RED, 0xffffff], count: 46, size: 0.05, speed: 0.26 });
  W.homeDoor([-8.75, 4.2, 1.1], 0xb8303a, (deco) => add(deco, M.copyOfFlag(), -0.1, -0.35, 0));

  return W.finish({
    layout: FAMILY_LAYOUT,
    hideSpots: [{ x: -9.1, z: -5.0 }, { x: 3.9, z: -6.2 }, { x: 9.2, z: -5.2 }, { x: -9.2, z: -0.9 }, { x: -2.6, z: -6.9 }],
  });
}
