// Padang Paskah di musim semi: berburu sepuluh telur hias, kelinci, anak ayam menetas, kebun wortel,
// domba melompat, pelangi, dan gereja kecil berlonceng di bukit.

import * as THREE from 'three';
import { GOLD, FAMILY_LAYOUT, add, bake, clamp01, copyOf, createFestival, noise, oneOf, pad, smooth, squish, swell, wobble } from './festival.js';
import { buildBlooms, buildBush, buildChicken, buildCloud, buildFence } from './festival-props.js';
import * as P from './paskah-props.js';

export const PASKAH = { width: 20, depth: 16 };

const { PASTEL } = P;
const CONFETTI = [...PASTEL, 0xffffff];

function floorPaint(x, z) {
  // Panggung berbentuk telur hias
  const dz = z - 1;
  const egg = Math.hypot(x / 2.5, dz / (dz < 0 ? 2.75 : 2.3));
  if (egg < 1) {
    if (egg > 0.93) return 0xfdf8f0;
    const band = Math.floor((dz + 3) / 0.62);
    const zig = Math.abs(((x + 20) % 0.8) - 0.4) * 0.8;
    if (band % 2) return (dz + 3) % 0.62 < zig ? 0xfdf8f0 : PASTEL[band % 6];
    return (Math.abs(((x + 20) % 0.7) - 0.35) < 0.12 && Math.abs(((dz + 3) % 0.62) - 0.31) < 0.12) ? 0xfdf8f0 : PASTEL[(band + 2) % 6];
  }
  const path = Math.abs(x - Math.sin(z * 0.5) * 0.4);
  if (z < 0 && path < 0.75) return path > 0.6 ? 0xcdb98f : noise(x * 3, z * 3) > 0.2 ? 0xeddcb4 : 0xe0cc9f;
  // Jalan kecil ke gereja
  if (z < -3.2 && x < 0 && Math.abs(z + 4.5 + (x + 3) * 0.12) < 0.4 && x > -6) return 0xe0cc9f;
  const n = noise(x * 1.4, z * 1.4);
  if (n > 0.82) return 0xc9e68a;
  return n > 0.1 ? 0x93cf6e : 0x84c262;
}

export function buildPaskah() {
  const W = createFestival({ size: PASKAH, floor: floorPaint, base: 0x5a7a3c, fringe: 0xbfe08a, seed: 22 });
  const { put, tap, play, after, hop, speaker, person, greet, sprinkle, puff, group, rand, every } = W;
  const where = new THREE.Vector3();

  const gate = put(P.buildFlowerArch(), [0, -5.3]);
  [-1.75, 1.75].forEach((x) => W.obstacles.push({ x, z: -5.3, r: 0.3 }));
  tap('paskahGate', gate, (api) => {
    const { egg } = gate.userData;
    hop(egg, { height: 0.5, dur: 1.2, hops: 2, spin: 1 });
    sprinkle(0, 3, -5, CONFETTI, 28, { gravity: 1, life: 2.6 });
    api.sounds.chime();
    api.say('Selamat Paskah! Damai dan sukacita untuk semua.', 2800);
  });

  // ---------- Berburu telur ----------
  const SPOTS = [
    [-2.75, -3.75, 0.04, 'di sarang dekat gapura'], [-8.9, 0.35, 0.02, 'di samping rumah jamur'], [-5.1, -0.1, 0.02, 'di bawah meja lukis'], [1.55, -5.75, 0.02, 'di balik gapura bunga'],
    [5.1, -3.4, 0.02, 'di dekat kebun wortel'], [7.9, -5.2, 0.02, 'di kaki kincir angin'], [9.0, 4.5, 0.02, 'di kandang domba'], [2.6, 6.4, 0.02, 'di rumput paling depan'],
    [-5.6, 6.5, 0.02, 'di antara tulip'], [-3.85, -5.35, 0.02, 'di jalan ke gereja'],
  ];
  const basket = put(P.buildHuntBasket(SPOTS.length), [3.75, 1.3, -0.5], { r: 0.55 });
  const { eggs: kept, gold, sign } = basket.userData;
  const stock = PASTEL.map((color, i) => P.buildEgg(0.36, i, color, i % 2 ? 0xfdf8f0 : PASTEL[(i + 3) % 6], 0.15));
  let found = 0;
  let resting = false;
  const hunted = SPOTS.map(([x, z, y, hint], i) => {
    const egg = put(copyOf(stock[i % 6]), [x, z, i, y]);
    egg.rotation.z = Math.sin(i * 5) * 0.25;
    pad(egg, [0.5, 0.5, 0.5]);
    add(kept[i], copyOf(stock[i % 6]), 0, 0, 0).scale.setScalar(0.75);
    tap('paskahEgg', egg, (api) => {
      const started = play(egg, 1.5, (t) => {
        const u = smooth(t / 1.5);
        egg.position.set(x + (3.75 - x) * u, y + Math.sin(u * Math.PI) * 2 + u * 0.5, z + (1.3 - z) * u);
        egg.rotation.x = u * Math.PI * 4;
      }, () => {
        egg.visible = false;
        egg.position.set(x, y, z);
        egg.rotation.x = 0;
        kept[i].visible = true;
        squish(W.tasks, basket, { amount: 0.16 });
        sprinkle(3.75, 0.9, 1.3, [PASTEL[i % 6], 0xffffff], 10);
      });
      if (!started) return;
      found += 1;
      api.sounds.gift();
      sign.userData.write(`${found} dari ${SPOTS.length}`);
      if (found < SPOTS.length) {
        const next = hunted.findIndex((other, k) => k !== i && other.visible && !other.userData.playing);
        api.say(`Telur ke-${found} ketemu! Berikutnya, coba cari ${SPOTS[next]?.[3] ?? 'di sekitar sini'}`, 3600);
        return;
      }
      after(1.8, () => {
        api.discover('paskahHunt');
        api.sounds.applause(3);
        api.celebrate(5);
        api.giveHat(['telingaKelinci', 'topiAnakAyam', 'mahkotaDaisy']);
        after(2.9, () => api.say('Semua telur ketemu! Lihat, ada telur emas di keranjang', 4200));
        sign.userData.write('Hebat!');
        for (let k = 0; k < 5; k++) after(k * 0.4, () => sprinkle(3.75, 1.6, 1.3, CONFETTI, 22));
        resting = true;
        gold.visible = true;
      });
    });
    return egg;
  });
  every((dt, now) => {
    hunted.forEach((egg, i) => {
      // Telur yang belum ditemukan sesekali bergoyang kecil sebagai petunjuk.
      if (!egg.userData.playing) egg.rotation.z = Math.sin(i * 5) * 0.2 + Math.max(0, Math.sin(now * 0.9 + i * 1.7)) ** 12 * Math.sin(now * 18) * 0.25;
    });
    if (gold.visible) {
      gold.rotation.y = now * 1.2;
      gold.position.y = 0.62 + Math.sin(now * 2) * 0.06;
    }
  });
  tap('paskahBasket', basket, (api) => {
    squish(W.tasks, basket, { amount: 0.2 });
    if (resting) {
      // Mulai lagi: semua telur kembali ke tempat sembunyinya.
      resting = false;
      found = 0;
      gold.visible = false;
      kept.forEach((egg) => (egg.visible = false));
      hunted.forEach((egg, i) => after(i * 0.08, () => {
        egg.visible = true;
        hop(egg, { height: 0.3, dur: 0.5 });
      }));
      sign.userData.write(`0 dari ${SPOTS.length}`);
      api.sounds.pop();
      api.say('Telurnya disembunyikan lagi. Siap, cari!', 2400);
      return;
    }
    const next = hunted.findIndex((egg) => egg.visible && !egg.userData.playing);
    api.sounds.boop();
    api.say(next < 0 ? 'Semua telur sedang menuju keranjang' : `Sudah ${found} dari ${SPOTS.length}. Petunjuk: ada yang ${SPOTS[next][3]}`, 3000);
    if (next >= 0) {
      const [x, z] = SPOTS[next];
      sprinkle(x, 0.5, z, [GOLD, 0xffffff], 18, { gravity: 0.6, life: 2.4 });
    }
  });

  // ---------- Gereja dan kincir angin ----------
  const church = put(P.buildChurch(), [-6.3, -6.2, 0.3], { hide: 1.2 });
  [[-6.3, -6.4], [-6.1, -5.6]].forEach(([x, z]) => W.obstacles.push({ x, z, r: 1.1 }));
  let chimes = 0;
  tap('paskahChurch', church, (api) => {
    const { bell, windows } = church.userData;
    const started = play(bell, 4, (t) => (bell.rotation.z = Math.sin(t * 4.2) * 0.7 * (1 - t / 4)));
    if (!started) return;
    [0, 0.75, 1.5].forEach((delay, i) => after(delay, () => api.sounds.bell([0, 4, 7][(chimes + i) % 3])));
    chimes += 1;
    windows.forEach((glass, i) => after(i * 0.12, () => glass.material.color.set(PASTEL[(i + chimes) % 6])));
    api.say(oneOf(['Lonceng gereja berdentang, ding dong', 'Dentangnya terdengar sampai ke kebun', 'Selamat Paskah dari bukit kecil']), 2600);
  });
  const mill = put(P.buildWindmill(), [6.5, -6.4, -0.25], { r: 1.05, hide: 1.1 });
  let wind = 0;
  tap('paskahWindmill', mill, (api) => {
    wind = 4;
    puff(5, 2.2, -5.2, 14);
    api.sounds.rustle();
    api.say(oneOf(['Wusss! Kincirnya berputar kencang', 'Anginnya sejuk', 'Pegang topimu, Jenges!']), 1900);
  });
  let turn = 0.6;
  every((dt) => {
    wind = Math.max(0, wind - dt);
    turn += ((wind ? 6 : 0.6) - turn) * Math.min(1, dt * 1.6);
    mill.userData.blades.rotation.z -= turn * dt;
  });

  // ---------- Kelinci ----------
  const BUNNY = { x: 3.85, z: -2.2, yaw: -0.5 };
  const bunny = put(P.buildBunny(1.55, 0xfdf8f0, { vest: 0x8fd0e0 }), [BUNNY.x, BUNNY.z, BUNNY.yaw], { r: 0.5 });
  const bunnyTalk = speaker('kelinci', bunny, 1.6);
  tap('paskahBunny', bunny, (api) => {
    const { paw, ears, body } = bunny.userData;
    const started = play(bunny, 3.2, (t) => {
      const u = swell(t, 3.2, 0.3);
      const ring = smooth(t / 3.2) * Math.PI * 2;
      bunny.position.set(BUNNY.x + Math.sin(ring) * 0.4, Math.abs(Math.sin(t * 5.9)) * 0.42 * u, BUNNY.z + (1 - Math.cos(ring)) * 0.3);
      bunny.rotation.y = BUNNY.yaw + ring;
      body.scale.y = 1 - Math.max(0, Math.cos(t * 11.8)) * 0.12 * u;
      ears.forEach((ear, i) => (ear.rotation.z = Math.sin(t * 11.8 + i) * 0.22 * u));
      paw.rotation.x = -1.6 * u + Math.sin(t * 12) * 0.4 * u;
    }, () => {
      bunny.position.set(BUNNY.x, 0, BUNNY.z);
      bunny.rotation.y = BUNNY.yaw;
      body.scale.y = 1;
    });
    if (!started) return;
    api.sounds.boing();
    api.talk(bunnyTalk, oneOf(['Aku yang menyembunyikan telurnya!', 'Hop hop hop! Ikut aku', 'Wortelnya jangan dihabiskan ya', 'Sudah ketemu berapa telur?']), 2.8);
  });
  every((dt, now) => {
    if (bunny.userData.playing) return;
    bunny.userData.ears.forEach((ear, i) => (ear.rotation.z = Math.sin(now * 1.3 + i * 0.8) * 0.06));
    bunny.userData.head.rotation.z = Math.sin(now * 0.8) * 0.07;
  });
  [[-1.9, 5.6, 0xd9b48a], [0.2, 6.3, 0xb8aea6], [-3.6, 6.5, 0xfdf8f0]].forEach(([x, z, fur], i) => {
    const hole = put(P.buildBurrow(), [x, z], { r: 0.4 });
    const kit = add(hole, P.buildBunny(0.72, fur), 0, -0.6, 0, 0.1 * (i - 1));
    kit.visible = false;
    tap('paskahBurrow', hole, (api) => {
      const started = play(hole, 2.6, (t) => {
        const u = swell(t, 2.6, 0.35);
        kit.visible = u > 0.02;
        kit.position.y = -0.6 + u * 0.72;
        kit.rotation.y = Math.sin(t * 4) * 0.5;
        kit.userData.paw.rotation.x = -1.5 + Math.sin(t * 14) * 0.4;
      }, () => (kit.visible = false));
      if (!started) return;
      sprinkle(x, 0.3, z, [0x8a5a3c, 0x93cf6e], 10);
      api.sounds.pop();
      api.say(oneOf(['Ciluk ba!', 'Ada yang mengintip dari lubang', 'Anak kelinci main petak umpet']), 1700);
    });
  });

  // ---------- Telur menetas dan induk ayam ----------
  [[-3.55, -2.6, 0xf6a9bd, 1], [-4.5, -3.2, 0x8fd0e0, 2], [-3.5, -3.5, 0xb9a2e0, 0]].forEach(([x, z, color, style], i) => {
    const nest = put(P.buildNest(color, style), [x, z, 0.35], { r: 0.36 });
    let open = false;
    tap('paskahChick', nest, (api) => {
      const { egg, shell, chick, wings } = nest.userData;
      const started = play(nest, 1.9, (t) => {
        egg.rotation.z = Math.sin(t * 30) * 0.12 * (1 - smooth(clamp01((t - 0.4) / 0.4)));
        const u = smooth(clamp01((t - 0.7) / 0.5));
        const k = open ? 1 - u : u;
        shell.position.set(0.3 * k, 0.32 + Math.sin(k * Math.PI) * 0.5 - k * 0.28, 0.1 * k);
        shell.rotation.z = -k * 2.4;
        chick.position.y = 0.16 + k * 0.2 + Math.abs(Math.sin(t * 12)) * 0.07 * k;
        wings.forEach((wing, w) => (wing.rotation.z = Math.sin(t * 26) * 0.7 * k * (w ? 1 : -1)));
      }, () => (open = !open));
      if (!started) return;
      if (open) {
        api.sounds.boop();
        api.say('Anak ayamnya tidur lagi di dalam telur', 1800);
        return;
      }
      after(0.7, () => {
        sprinkle(x, 0.7, z, [color, 0xffffff], 14);
        api.sounds.chirp();
      });
      api.sounds.crunch();
      api.say(['Krak! Anak ayam menetas', 'Cip cip! Halo dunia', 'Selamat lahir, si kuning!'][i], 2000);
    });
  });
  const family = [put(buildChicken(0xfdf3e0, { size: 1.2 }), [0, 0]), ...[0, 1, 2].map(() => put(buildChicken(0xf9d648, { size: 0.62, chick: true }), [0, 0]))];
  const henTalk = speaker('indukAyam', family[0], 0.8);
  let walk = 0;
  let rush = 0;
  family.forEach((bird) => tap('paskahHen', bird, (api) => {
    rush = 2.4;
    api.sounds.cluck();
    api.talk(henTalk, oneOf(['Petok! Baris yang rapi, anak-anak', 'Satu, dua, tiga. Lengkap!', 'Petok petok, ikut Ibu']), 2.4);
  }));
  every((dt) => {
    rush = Math.max(0, rush - dt);
    walk += dt * (rush ? 1.3 : 0.4);
    family.forEach((bird, i) => {
      const a = walk - i * 0.24 - (i ? 0.1 : 0);
      bird.position.set(4.6 + Math.sin(a) * 1.5, Math.abs(Math.sin(walk * 12 + i)) * 0.03, 5.5 + Math.sin(a * 2) * 0.62);
      bird.rotation.y = Math.atan2(Math.cos(a) * 1.5, Math.cos(a * 2) * 1.24);
      bird.userData.head.position.z = (i ? 0.087 : 0.168) + Math.sin(walk * 12 + i) * 0.015;
      bird.userData.wings.forEach((wing, w) => (wing.rotation.z = rush ? Math.sin(walk * 22) * 0.9 * (w ? 1 : -1) : 0));
    });
  });

  // ---------- Meja melukis telur ----------
  const table = put(P.buildPaintTable(), [-6.4, -0.8, 0.85]);
  [-0.65, 0, 0.65].forEach((k) => W.obstacles.push({ x: -6.4 + Math.cos(0.85) * k, z: -0.8 - Math.sin(0.85) * k, r: 0.6 }));
  let style = 0;
  tap('paskahPaint', table.userData.easel, (api) => {
    const { easel, eggs } = table.userData;
    const started = play(easel, 1.4, (t) => {
      easel.rotation.y = smooth(t / 1.4) * Math.PI * 4;
      easel.scale.setScalar(1 + Math.sin((t / 1.4) * Math.PI) * 0.14);
    });
    if (!started) return;
    after(0.7, () => {
      eggs[style].visible = false;
      style = (style + 1) % eggs.length;
      eggs[style].visible = true;
      sprinkle(-6.4, 1.2, -0.8, [PASTEL[style], PASTEL[style + 1], 0xffffff], 18);
    });
    api.sounds.chime();
    api.say(['Sekarang motif zigzag', 'Sekarang motif titik-titik', 'Sekarang motif kotak-kotak', 'Kembali ke garis-garis'][style], 1900);
  });
  tap('paskahPots', table.userData.pots, (api) => {
    squish(W.tasks, table.userData.pots, { amount: 0.25 });
    table.userData.pots.getWorldPosition(where);
    for (let i = 0; i < 3; i++) after(i * 0.2, () => sprinkle(where.x, 0.8, where.z, [PASTEL[i * 2], PASTEL[i * 2 + 1]], 12));
    api.sounds.splash();
    api.say(oneOf(['Cipratan cat ke mana-mana!', 'Kitty jadi pelangi? Jangan ya', 'Campur kuning dan biru jadi hijau']), 2000);
  });

  // ---------- Kebun wortel, ulat, kupu-kupu ----------
  const garden = put(P.buildGarden(), [7.5, -2.5, -0.55]);
  [-0.8, 0, 0.8].forEach((k) => W.obstacles.push({ x: 7.5 + Math.cos(0.55) * k, z: -2.5 + Math.sin(0.55) * k, r: 0.85 }));
  garden.userData.carrots.forEach((carrot, i) => tap('paskahCarrot', carrot, (api) => {
    const { y } = carrot.position;
    const started = play(carrot, 2.6, (t) => {
      const strain = t < 0.6 ? Math.sin(t * 40) * 0.1 : 0;
      const u = swell(Math.max(0, t - 0.6), 2, 0.25);
      carrot.rotation.z = strain;
      carrot.position.y = y + u * 0.75;
      carrot.rotation.y = u * 5;
    });
    if (!started) return;
    api.sounds.squeak();
    after(0.6, () => {
      carrot.getWorldPosition(where);
      sprinkle(where.x, 0.3, where.z, [0x7a4e33, 0x5fa24f], 12);
      api.sounds.pop();
    });
    api.say(['Tarik... plop! Wortel besar', 'Wortelnya manis', 'Satu untuk kelinci, satu untuk sup', 'Hati-hati, jangan injak bedengnya'][i % 4], 2000);
  }));
  const { worm, butterfly } = garden.userData;
  const hatchButterfly = (api) => {
    const started = play(butterfly, 8, (t) => {
      const u = clamp01(t / 8);
      worm.visible = t > 7.4;
      butterfly.visible = t < 7.6;
      butterfly.position.set(-0.2 + Math.sin(t * 1.3) * 1.3 * swell(t, 8, 1.5), 0.55 + Math.sin(u * Math.PI) * 1.5 + Math.sin(t * 5) * 0.08, 0.5 + Math.sin(t * 0.9) * 1.1 * swell(t, 8, 1.5));
      butterfly.rotation.y = t * 1.1;
    }, () => (butterfly.visible = false));
    if (!started) return;
    api.sounds.chime();
    api.say('Ulatnya berubah jadi kupu-kupu!', 2200);
  };
  tap('paskahWorm', worm, hatchButterfly);
  const flutter = [[PASTEL[0], PASTEL[2]], [PASTEL[1], 0xffffff], [PASTEL[2], PASTEL[5]]].map(([a, b], i) => {
    const bug = put(P.buildButterfly(a, b), [0, 0]);
    pad(bug, [0.5, 0.4, 0.5], [0, 0, 0]);
    tap('paskahButterfly', bug, (api) => {
      bug.userData.dash = 2;
      sprinkle(bug.position.x, bug.position.y, bug.position.z, [a, b], 10);
      api.sounds.chirp();
      api.say(oneOf(['Kupu-kupunya genit', 'Coba hinggap di hidung Pompom', 'Sayapnya selembut kapas']), 1800);
    });
    bug.userData.center = [[-5.4, 1.1, 5.4], [5.6, 1.2, -1.2], [-2.9, 1.5, -4.6]][i];
    return bug;
  });
  every((dt, now) => [...flutter, butterfly].forEach((bug, i) => {
    bug.userData.wings.forEach((wing, w) => (wing.rotation.z = (w ? 1 : -1) * (0.35 + Math.sin(now * 14 + i) * 0.75)));
    if (!bug.userData.center) return;
    const [x, y, z] = bug.userData.center;
    bug.userData.dash = Math.max(0, (bug.userData.dash ?? 0) - dt);
    bug.userData.t = (bug.userData.t ?? i * 2) + dt * (bug.userData.dash ? 2.4 : 0.7);
    const t = bug.userData.t;
    bug.position.set(x + Math.sin(t) * 0.9, y + Math.sin(t * 2.7) * 0.22, z + Math.cos(t * 1.3) * 0.7);
    bug.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 1.3));
  }));

  // ---------- Domba ----------
  put(buildFence(2.6, 0xfdf8f0), [7.2, 1.25, 0.12]);
  put(buildFence(2.6, 0xfdf8f0), [5.95, 2.6, Math.PI / 2 + 0.12]);
  const lambTalk = [];
  let counted = 0;
  [[7.0, 2.4, -0.8], [8.4, 2.0, -0.6], [7.8, 3.7, -0.9]].forEach(([x, z, yaw], i) => {
    const lamb = put(P.buildLamb([0x4a3a36, 0xe8c9a8, 0x4a3a36][i]), [x, z, yaw], { r: 0.36 });
    lamb.scale.setScalar([1.15, 0.9, 1][i]);
    if (!i) lambTalk.push(speaker('domba', lamb, 1.0));
    tap('paskahLamb', lamb, (api) => {
      const started = play(lamb, 1.3, (t) => {
        const u = t / 1.3;
        lamb.position.y = Math.sin(u * Math.PI) * 0.9;
        lamb.rotation.x = Math.sin(u * Math.PI * 2) * -0.35;
        lamb.userData.legs.forEach((leg, k) => (leg.rotation.x = Math.sin(u * Math.PI) * (k < 2 ? -1 : 1)));
      }, () => (lamb.rotation.x = 0));
      if (!started) return;
      counted += 1;
      api.sounds.baa();
      if (i) api.say(`Domba ke-${counted} melompat${counted > 5 ? '. Hoaam, jadi mengantuk' : ''}`, 2000);
      else api.talk(lambTalk[0], `Mbeee! Lompatan ke-${counted}`, 2);
    });
    every((dt, now) => (lamb.userData.head.rotation.x = Math.max(0, Math.sin(now * 0.7 + i * 2)) ** 3 * 0.6));
  });

  // ---------- Rumah jamur, pohon telur, tulip ----------
  const mushroom = put(P.buildMushroom(), [-8.5, 1.55, 1.0], { r: 0.75, hide: 0.5 });
  const mouseTalk = speaker('tikus', mushroom, 1.7);
  tap('paskahMushroom', mushroom, (api) => {
    const { leaf, mouse } = mushroom.userData;
    const started = play(mushroom, 3, (t) => {
      const u = swell(t, 3, 0.5);
      leaf.rotation.y = -u * 1.9;
      mouse.position.z = 0.36 + u * 0.34;
      mouse.rotation.y = Math.sin(t * 5) * 0.35 * u;
    });
    if (!started) return;
    api.sounds.creak();
    api.talk(mouseTalk, oneOf(['Cit! Mau mampir minum teh?', 'Cit cit, rumahku bertotol', 'Aku lihat telur di samping rumah']), 2.6);
  });
  const tree = put(P.buildEggTree(), [-4.2, 3.35], { r: 0.4, hide: 0.5 });
  tap('paskahTree', tree, (api) => {
    tree.userData.eggs.forEach((egg, i) => after(i * 0.09, () => wobble(W.tasks, egg, { amp: 0.6, freq: 8, dur: 1.8 })));
    api.sounds.chime();
    api.say(oneOf(['Telur gantungnya berdenting', 'Tiap telur satu harapan baik', 'Pohon telur buatan kita sendiri']), 2200);
  });
  const tulips = [];
  const tulipStock = [0xf6a9bd, 0xf7d36a, 0xe8596a, 0xb9a2e0].map((color) => P.buildTulip(color));
  const bed = new THREE.Group();
  // Tiga tulip dalam satu baris digabung, jadi yang bergerak cukup enam benda.
  for (let i = 0; i < 6; i++) {
    const row = add(bed, new THREE.Group(), -1.1 + i * 0.44, 0, 0);
    for (let k = 0; k < 3; k++) add(row, copyOf(tulipStock[(i + k * 3) % 4]), (k % 2) * 0.2, 0, k * 0.42 - 0.42, i + k);
    tulips.push(bake(row, [], { shadow: false }));
  }
  put(bed, [-7.1, 5.9, 0.2]);
  pad(bed, [2.9, 0.6, 1.4]);
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
  tap('paskahTulip', bed, (api) => {
    const started = play(bed, 2.4, (t) => tulips.forEach((tulip, i) => {
      const u = clamp01((t - i * 0.2) / 0.6);
      tulip.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.45);
    }));
    if (!started) return;
    [0, 1, 2, 4, 5, 7].forEach((k, i) => after(i * 0.2, () => api.sounds.bell(SCALE[k] + 5)));
    api.say('Tulipnya bernyanyi do re mi!', 2000);
  });
  every((dt, now) => tulips.forEach((tulip, i) => (tulip.rotation.z = Math.sin(now * 1.4 + i * 0.5) * 0.09)));

  // ---------- Langit: pelangi, matahari, awan, layang-layang ----------
  const rainbow = put(P.buildRainbow(), [1.2, -13.2, 0, -0.6]);
  tap('paskahRainbow', rainbow, (api) => {
    const started = play(rainbow, 2.6, (t) => (rainbow.scale.y = 1 + Math.sin(t * 7) * 0.05 * (1 - t / 2.6)));
    if (!started) return;
    SCALE.forEach((pitch, i) => after(i * 0.16, () => {
      const a = Math.PI - (i / 7) * Math.PI;
      W.burst.emit({ x: 1.2 + Math.cos(a) * 5.4, y: -0.4 + Math.sin(a) * 4.7, z: -12.6, amount: 10, colors: [PASTEL[i % 6], 0xffffff], speed: 0.8, up: 0.4, gravity: 0.6, life: 1.8, size: 0.13 });
      api.sounds.bell(pitch);
    }));
    api.say('Pelangi bernyanyi dari ujung ke ujung', 2400);
  });
  const sun = put(P.buildSun(), [-5.6, -12.4, 0.2, 5.4]);
  tap('paskahSun', sun, (api) => {
    const { glasses } = sun.userData;
    const started = play(sun, 4, (t) => {
      const u = swell(t, 4, 0.6);
      glasses.position.y = 1.1 - u * 0.96;
      sun.rotation.z = Math.sin(t * 3) * 0.12 * u;
    });
    if (!started) return;
    api.sounds.boing();
    api.say(oneOf(['Silau! Pakai kacamata dulu', 'Mataharinya gaya sekali', 'Cerah secerah senyum Mama']), 2200);
  });
  every((dt) => (sun.userData.rays.rotation.z += dt * 0.25));
  [[-1.4, 5.5, 1.2], [5.2, 5.7, 1.4], [-10.4, 3.9, 1.1]].forEach(([x, y, size], i) => {
    const cloud = put(buildCloud(size, 0xffffff, 0xdfeaf2), [x, -12.2, 0, y]);
    every((dt, now) => (cloud.position.x = x + Math.sin(now * 0.12 + i * 2) * 0.6));
    tap('paskahCloud', cloud, (api) => {
      squish(W.tasks, cloud, { amount: 0.25 });
      W.burst.emit({ x: cloud.position.x, y: y - 0.4, z: -12, amount: 20, colors: [0xbfe3ef, 0xffffff], speed: 0.4, up: 0, spread: 0.9, gravity: 2.4, life: 2, size: 0.08 });
      api.sounds.boop();
      api.say('Awan kapas, hujannya cuma setetes', 1800);
    });
  });
  const kite = put(P.buildKite(), [8.6, -6.4, -0.3, 4.1]);
  const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff }));
  string.frustumCulled = false;
  string.raycast = () => {};
  group.add(string);
  let loop = 0;
  tap('paskahKite', kite, (api) => {
    if (loop > 0) return;
    loop = 2.4;
    api.sounds.rustle();
    api.talk(tobi, 'Lihat, layang-layangku jungkir balik!', 2.6);
  });

  // ---------- Warga ----------
  const paman = person('paman', [5.35, -1.15, 0.4]);
  const nina = person('nina', [-7.35, -1.9, 0.8]);
  const tobi = person('tobi', [8.9, -0.4, -1.0]);
  const bibi = person('bibi', [-4.4, -4.35, 0.5]);
  greet('paskahPaman', paman, ['Wortel Paman paling renyah sekampung', 'Cabut satu, boleh kok', 'Kelincinya sopan, selalu minta izin dulu', 'Tanah subur karena disiram tiap pagi']);
  greet('paskahNina', nina, ['Aku melukis telur untuk Mama dan Bapak', 'Pink atau biru ya?', 'Telur emasnya sudah ketemu?'], { pose: 'clap' });
  greet('paskahTobi', tobi, ['Layang-layangku setinggi kincir!', 'Aku sudah cari telur, susah juga', 'Boleh lari bareng Pompom?']);
  greet('paskahBibi', bibi, ['Selamat Paskah, semoga damai di rumah', 'Dengar, loncengnya merdu', 'Bunga di gapura Bibi yang rangkai', 'Mampir ya, ada roti hangat']);
  const hand = new THREE.Vector3();
  every((dt, now) => {
    loop = Math.max(0, loop - dt);
    const a = loop ? (1 - loop / 2.4) * Math.PI * 2 : 0;
    kite.position.set(8.4 + Math.sin(now * 0.8) * 0.5 + Math.sin(a) * 0.9, 4.0 + Math.sin(now * 1.3) * 0.2 + (Math.cos(a) - 1) * 0.6, -6.2);
    kite.rotation.z = Math.sin(now * 0.8) * 0.2 - a;
    kite.userData.tail.rotation.z = Math.sin(now * 3) * 0.3;
    tobi.arms[1].elbow.getWorldPosition(hand);
    const { position } = string.geometry.attributes;
    position.setXYZ(0, hand.x, hand.y, hand.z);
    position.setXYZ(1, kite.position.x, kite.position.y, kite.position.z);
    position.needsUpdate = true;
  });

  [[-9.1, -3.2, 0.36], [9.3, -4.1, 0.32], [-8.9, 6.9, 0.34], [8.9, 6.6, 0.36], [3.6, -7.0, 0.36]].forEach(([x, z, r], i) => put(buildBush(r, 0x77b85c, PASTEL[i]), [x, z, i], { r: r + 0.1 }));
  put(buildBlooms(Array.from({ length: 64 }, (_, i) => {
    const a = rand() * Math.PI * 2;
    const far = i % 3 ? 1 : 0.62;
    return { x: Math.cos(a) * (8.1 + rand() * 1.4) * far, z: 0.6 + Math.sin(a) * (6.2 + rand()) * far, size: 0.9 + rand() * 0.6, color: CONFETTI[Math.floor(rand() * 7)] };
  }).filter(({ z }) => Math.abs(z) < 7.6)), [0, 0]);
  W.drift({ colors: [0xfbd3dd, 0xffffff, 0xf7e7a8], count: 50, size: 0.045, speed: 0.22 });
  W.homeDoor([-8.35, 4.15, 0.9], 0x6fb056, (deco) => add(deco, P.buildEgg(0.42, 1, PASTEL[0], 0xfdf8f0, 0.14), 0, -0.2, 0));

  return W.finish({
    layout: FAMILY_LAYOUT,
    hideSpots: [{ x: -8.7, z: -4.6 }, { x: 8.9, z: -5.1 }, { x: 9.1, z: 5.4 }, { x: -9.0, z: -1.0 }, { x: 2.6, z: -6.3 }],
  });
}
