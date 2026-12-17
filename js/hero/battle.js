// Pertarungan Pasukan Tapak: bergiliran seperti permainan peran. Yang paling cepat jalan duluan.
// Tiap giliran anjing tinggal pilih Serang, Jurus, Bertahan, atau Panggil (Bervy, Oklat, Mama).
// Jalannya pertarungan ditulis sebagai satu naskah (generator) yang menunggu animasi dan pilihan pemain.

import * as THREE from 'three';
import { ARENAS } from './city.js';
import { STAGES, buildParcel, ratFoe } from './enemies.js';
import { HERO_LOOKS } from './progress.js';
import { createEffects } from './effects.js';
import { Person } from '../people/people.js';
import { Dog } from '../dog/dog.js';
import { GUARDS } from '../dog/breeds.js';
import { GUESTS, guestFor } from '../people/guests.js';

/** Kekuatan tiap pahlawan. type: jenis serangan, yang ampuh melawan musuh dengan kelemahan yang sama. */
export const HEROES = {
  // move: cara pergi menyerang. 'float' melayang (hanya Kitty), 'bolt' berlari secepat kilat, 'spring' melompat tinggi, 'stretch' memanjang.
  // hover: tinggi melayang saat diam (0 berarti berdiri di tanah).
  kitty: { move: 'float', hover: 0.32, hp: 120, atk: 9, spd: 3, type: 'kapas', skill: { name: 'Rebahan Super', cost: 3, about: 'Perisai kapas: serangan musuh berkurang separuh dan mengarah ke Kitty' } },
  jenges: { move: 'spring', hover: 0, hp: 95, atk: 12, spd: 5, type: 'keriting', skill: { name: 'Badai Keriting', cost: 3, about: 'Tiga pukulan bulu keriting beruntun' } },
  gemoy: { move: 'stretch', hover: 0, hp: 110, atk: 8, spd: 2, type: 'tubruk', skill: { name: 'Pelukan Gemoy', cost: 3, about: 'Memulihkan semua, dan membangunkan yang pingsan' } },
  pompom: { move: 'bolt', hover: 0, hp: 80, atk: 10, spd: 8, type: 'petir', skill: { name: 'Petir Bulu', cost: 4, about: 'Menyetrum semua musuh' } },
};
const ORDER = ['kitty', 'jenges', 'gemoy', 'pompom'];
const SUMMONS = {
  bervy: { label: 'Gonggongan Bervy', about: 'Musuh gemetar dan tidak menyerang satu giliran' },
  oklat: { label: 'Seruduk Oklat', about: 'Oklat menyeruduk semua musuh. Kadang malah kabur' },
  mama: { label: 'Omelan Mama', about: 'Jurus pamungkas: semua musuh kena omel' },
};
const SP_MAX = 6;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const ease = (u) => u * u * (3 - 2 * u);

export function createBattle({ squad, sounds, bubbles, fx, scene, say, onEnd, music }) {
  let state = null;
  let task = null;
  let wait = 0;
  let until = null;
  let tweens = [];
  let arena = ARENAS.wide;
  const effects = createEffects(scene);
  let set = null;
  const hud = buildHud();

  // ---------- Penjadwal naskah ----------

  function run(generator) {
    task = generator;
    wait = 0;
    until = null;
  }

  function step(dt) {
    tweens = tweens.filter((tween) => !tween(dt));
    for (let guard = 0; task && guard < 50; guard++) {
      if (wait > 0) {
        wait -= dt;
        return;
      }
      if (until) {
        if (!until(dt)) return;
        until = null;
      }
      const { value, done } = task.next();
      if (done) {
        task = null;
        return;
      }
      if (typeof value === 'number') wait = value;
      else if (typeof value === 'function') until = value;
    }
  }

  /** Efek kecil yang berjalan sendiri di samping naskah. */
  const animate = (seconds, fn, done) => {
    let t = 0;
    tweens.push((dt) => {
      t = Math.min(seconds, t + dt);
      fn(t / seconds);
      if (t >= seconds) done?.();
      return t >= seconds;
    });
  };

  /** Berjalan ke suatu tempat. Selesai saat sampai, atau setelah batas waktu kalau jalannya terhalang. */
  function walk(actor, x, z, speed = actor.runSpeed * 1.4) {
    let arrived = false;
    let spent = 0;
    squad.moveTo(actor, x, z, { speed, then: () => (arrived = true) });
    return (dt) => (spent += dt) > 3.5 || arrived;
  }
  function face(actor, yaw, pose = 'stand') {
    let turned = false;
    squad.faceTo(actor, yaw, () => {
      turned = true;
      squad.perform(actor, pose, { hold: 1e9 });
    });
    let spent = 0;
    return (dt) => (spent += dt) > 1.5 || turned;
  }

  /** Kilatan putih sekejap di layar untuk jurus besar. */
  function flash() {
    hud.flash.classList.remove('is-on');
    void hud.flash.offsetWidth;
    hud.flash.classList.add('is-on');
  }

  /** Kartu besar wajah bos saat ia muncul (gambar dari folder art/). */
  let bossTimer = 0;
  function showBoss(art, name) {
    const img = hud.boss.querySelector('img');
    const src = new URL(`../../art/${art}`, import.meta.url).href;
    hud.boss.querySelector('figcaption').textContent = name;
    // Kartunya baru muncul setelah gambarnya termuat. Kalau gagal, pertarungan tetap jalan tanpa kartu.
    img.onload = () => reveal();
    img.onerror = null;
    if (img.src === src && img.complete && img.naturalWidth) reveal();
    else img.src = src;
  }

  function reveal() {
    if (!state) return;
    hud.boss.querySelector('img').onload = null;
    hud.boss.hidden = false;
    hud.boss.classList.remove('is-on');
    void hud.boss.offsetWidth;
    hud.boss.classList.add('is-on');
    clearTimeout(bossTimer);
    bossTimer = setTimeout(() => (hud.boss.hidden = true), 2900);
  }

  // ---------- Papan di layar ----------

  function buildHud() {
    const root = document.createElement('section');
    root.id = 'hero-hud';
    root.hidden = true;
    root.innerHTML = `
      <header class="hero-top"><strong class="hero-wave"></strong><span class="hero-foes"></span><button type="button" class="hero-quit">Pulang</button></header>
      <div class="hero-team"></div>
      <div class="hero-menu"><p class="hero-turn"></p><div class="hero-actions"></div></div>
      <div class="hero-flash" aria-hidden="true"></div>
      <figure class="hero-boss" hidden><img alt=""><figcaption></figcaption></figure>`;
    document.body.appendChild(root);
    root.querySelector('.hero-quit').addEventListener('click', () => finish({ won: false, quit: true }));
    return {
      root,
      wave: root.querySelector('.hero-wave'),
      foes: root.querySelector('.hero-foes'),
      team: root.querySelector('.hero-team'),
      menu: root.querySelector('.hero-menu'),
      turn: root.querySelector('.hero-turn'),
      actions: root.querySelector('.hero-actions'),
      flash: root.querySelector('.hero-flash'),
      boss: root.querySelector('.hero-boss'),
    };
  }

  function drawTeam() {
    hud.team.replaceChildren(...state.heroes.map((hero) => {
      const card = document.createElement('div');
      card.className = 'hero-card';
      card.classList.toggle('is-turn', hero === state.current);
      card.classList.toggle('is-down', hero.hp <= 0);
      const pips = Array.from({ length: SP_MAX }, (_, i) => `<i class="${i < hero.sp ? 'on' : ''}"></i>`).join('');
      card.innerHTML = `<b></b><span class="hero-hp"><span style="width:${(hero.hp / hero.max) * 100}%"></span></span><small>${Math.max(0, Math.ceil(hero.hp))}/${hero.max}</small><span class="hero-sp" title="Semangat">${pips}</span>`;
      card.querySelector('b').textContent = hero.title;
      return card;
    }));
    hud.foes.replaceChildren(...state.foes.filter((foe) => foe.hp > 0).map((foe) => {
      const chip = document.createElement('span');
      chip.className = 'hero-foe';
      chip.innerHTML = '<b></b><span class="hero-hp"><span></span></span>';
      chip.querySelector('b').textContent = foe.name;
      chip.querySelector('.hero-hp span').style.width = `${(foe.hp / foe.max) * 100}%`;
      return chip;
    }));
  }

  /** Tombol pilihan. `choices` berisi { label, about, disabled, run }. */
  function showMenu(title, choices, back) {
    hud.turn.textContent = title;
    hud.actions.replaceChildren(...choices.map((choice) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hero-action';
      button.disabled = Boolean(choice.disabled);
      button.innerHTML = '<strong></strong><span></span>';
      button.querySelector('strong').textContent = choice.label;
      button.querySelector('span').textContent = choice.about ?? '';
      button.addEventListener('click', () => {
        sounds.click();
        choice.run();
      });
      return button;
    }));
    if (back) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hero-action is-back';
      button.textContent = 'Kembali';
      button.addEventListener('click', back);
      hud.actions.appendChild(button);
    }
    hud.menu.hidden = false;
  }
  const hideMenu = () => (hud.menu.hidden = true);

  // ---------- Musuh ----------

  function spawn(makers, boss) {
    const spots = boss ? [arena.boss] : arena.foes;
    return makers.map((make, i) => {
      const foe = make();
      const spot = spots[i % spots.length];
      foe.max = foe.hp;
      foe.stun = 0;
      foe.turns = 0;
      foe.home = { x: spot.x, z: spot.z };
      // Masuk dari kejauhan, dari arah seberang pahlawan.
      foe.root.position.set(spot.x - arena.toward[0] * 7, 0, spot.z - arena.toward[1] * 7);
      foe.root.rotation.y = Math.atan2(arena.toward[0], arena.toward[1]);
      foe.root.traverse((o) => (o.castShadow = o.isMesh));
      scene.add(foe.root);
      // Supaya gelembung kata bisa menempel di atas kepalanya.
      foe.isDog = false;
      foe.poseName = 'idle';
      foe.headWorld = (target) => foe.root.getWorldPosition(target).add(new THREE.Vector3(0, foe.height, 0));
      foe.time = Math.random() * 6;
      return foe;
    });
  }

  function idleFoes(dt) {
    state?.foes.forEach((foe) => {
      if (foe.hp <= 0) return;
      foe.time += dt;
      const { parts } = foe;
      if (foe.kind === 'box') parts.legs.forEach((leg, k) => (leg.rotation.x = Math.sin(foe.time * 8 + k * Math.PI) * 0.3));
      if (foe.kind === 'box') parts.body.position.y = 0.12 + Math.abs(Math.sin(foe.time * 4)) * 0.03;
      if (foe.kind === 'drone') {
        parts.body.position.y = 1.05 + Math.sin(foe.time * 2.4) * 0.08;
        parts.rotors.forEach((rotor) => (rotor.rotation.y += dt * 40));
      }
      if (foe.kind === 'boss') parts.bike.position.y = Math.abs(Math.sin(foe.time * 18)) * 0.012;
      if (foe.kind === 'rat' || foe.kind === 'ratKing') {
        const fast = foe.kind === 'rat' ? 1 : 0.5;
        parts.tail.rotation.y = Math.sin(foe.time * 5 * fast) * 0.5;
        parts.body.position.y = parts.body.userData.y ?? (parts.body.userData.y = parts.body.position.y);
        parts.body.position.y += Math.abs(Math.sin(foe.time * 6 * fast)) * 0.015;
        parts.head.rotation.x = Math.sin(foe.time * 9 * fast) * 0.06;
        parts.legs.forEach((leg, k) => (leg.position.z = (leg.userData.z ?? (leg.userData.z = leg.position.z)) + Math.sin(foe.time * 12 * fast + k * 1.6) * 0.015));
        if (parts.staff) parts.staff.rotation.z = Math.sin(foe.time * 1.4) * 0.12;
      }
      if (foe.kind === 'roach') {
        parts.body.position.y = 0.9 + Math.sin(foe.time * 3) * 0.1;
        parts.body.rotation.z = Math.sin(foe.time * 2.2) * 0.12;
        parts.wings.forEach((wing, k) => (wing.rotation.z = (k ? -1 : 1) * (0.3 + Math.sin(foe.time * 60) * 0.35)));
      }
    });
  }

  function hitFoe(foe, base, type) {
    const weak = foe.weak === type;
    const amount = Math.round(base * rand(0.9, 1.1) * (weak ? 1.6 : 1));
    foe.hp = Math.max(0, foe.hp - amount);
    bubbles.say(foe, weak ? `-${amount} Kena kelemahan!` : `-${amount}`, 1.2);
    sounds.crunch();
    const p = foe.root.position;
    effects.hit(p.x, Math.min(foe.height * 0.55, 1.2), p.z, weak);
    if (type === 'petir') effects.lightning(p.x, p.z, { top: 2.6 });
    if (type === 'kapas') effects.puff(p.x, foe.height * 0.5, p.z, 5, 0.3);
    const { x } = foe.root.position;
    animate(0.35, (u) => (foe.root.position.x = x + Math.sin(u * Math.PI * 6) * 0.06 * (1 - u)), () => (foe.root.position.x = x));
    if (foe.hp <= 0) unravel(foe);
    drawTeam();
  }

  /** Musuh kalah: berputar, mengecil, dan terurai jadi benang. */
  function unravel(foe) {
    const { position } = foe.root;
    sounds.pop();
    const spin = foe.root.rotation.y;
    animate(0.9, (u) => {
      foe.root.rotation.y = spin + u * 8;
      foe.root.scale.setScalar(Math.max(0.01, 1 - ease(u)));
      foe.root.position.y = Math.sin(u * Math.PI) * 0.4;
    }, () => scene.remove(foe.root));
  }

  // ---------- Pahlawan ----------

  function hurtHero(hero, base) {
    if (hero.hp <= 0) return;
    const amount = Math.round(base * rand(0.85, 1.15) * (hero.guard ? 0.5 : 1) * (state.shield > 0 ? 0.5 : 1));
    hero.hp = Math.max(0, hero.hp - amount);
    bubbles.say(hero.actor, `-${amount}`, 1.1);
    sounds.whimper?.();
    if (hero.hp <= 0) {
      squad.perform(hero.actor, 'sleep', { hold: 1e9 });
      bubbles.say(hero.actor, 'Aduh... pusing', 1.6);
    } else {
      // Terpental sedikit lalu menggeleng kesal.
      hop(hero, 0.18, 0.3);
      effects.hit(hero.actor.position.x, 0.45 + hero.actor.position.y, hero.actor.position.z);
      hero.actor.express('annoyed');
    }
    drawTeam();
  }

  const alive = (list) => list.filter((unit) => unit.hp > 0);

  /** Pose diam tiap pahlawan: Kitty melayang, yang lain berdiri. */
  const restPose = (hero) => (HEROES[hero.id].hover ? 'hover' : 'stand');
  const rest = (hero) => squad.perform(hero.actor, restPose(hero), { hold: 1e9 });

  function* strike(hero, foe, power, type, hits = 1) {
    const { actor, spot } = hero;
    const { move } = HEROES[hero.id];
    const stop = (target) => [target.root.position.x + arena.toward[0] * 0.8, target.root.position.z + arena.toward[1] * 0.8];
    if (move === 'stretch') {
      // Gemoy tidak perlu pergi: badannya memanjang seperti karet sampai ke musuh.
      for (let i = 0; i < hits && foe.hp > 0; i++) {
        yield* stretchTo(hero, foe.root.position, () => hitFoe(foe, power, type));
        if (foe.hp <= 0) foe = alive(state.foes)[0] ?? foe;
      }
      return;
    }
    yield go(hero, ...stop(foe));
    for (let i = 0; i < hits && foe.hp > 0; i++) {
      sounds.bark(actor.breed.voice);
      if (move === 'float') {
        // Kitty menyundul dengan badan kapasnya: maju sedikit di udara lalu mundur.
        squad.perform(actor, 'fly', { hold: 1e9 });
        yield* nudge(hero, foe, 0.35);
      } else {
        squad.perform(actor, 'leap', { hold: 2 });
        // Jenges memantul tinggi seperti per; pusaran keritingnya ikut berputar.
        if (move === 'spring') {
          hop(hero, 0.9, 0.5);
          effects.curl(actor.position.x, actor.position.z);
        }
        yield 0.32;
      }
      hitFoe(foe, power, type);
      yield 0.3;
      if (foe.hp <= 0 && i < hits - 1) {
        const next = alive(state.foes)[0];
        if (!next) break;
        foe = next;
        yield go(hero, ...stop(foe));
      }
    }
    yield go(hero, spot.x, spot.z);
    actor.yaw = arena.face;
    rest(hero);
  }

  // ---------- Gerak pahlawan: Kitty melayang, Pompom berlari kilat, Jenges melompat, Gemoy memanjang ----------

  /** Ketinggian tambahan sesaat (lompatan), di atas tinggi melayang biasa. */
  function hop(hero, height, seconds) {
    animate(seconds, (u) => (hero.air = Math.sin(u * Math.PI) * height), () => (hero.air = 0));
  }

  /** Maju sedikit ke arah musuh lalu kembali, untuk sundulan di udara. */
  function* nudge(hero, foe, reach) {
    const { actor } = hero;
    const from = { x: actor.position.x, z: actor.position.z };
    const dx = foe.root.position.x - from.x;
    const dz = foe.root.position.z - from.z;
    const length = Math.hypot(dx, dz) || 1;
    let done = false;
    animate(0.32, (u) => {
      const k = Math.sin(u * Math.PI) * reach;
      actor.position.x = from.x + (dx / length) * k;
      actor.position.z = from.z + (dz / length) * k;
    }, () => (done = true));
    yield () => done;
  }

  /** Pergi ke suatu titik sesuai gaya masing-masing. Mengembalikan penanda selesai untuk naskah. */
  function go(hero, x, z) {
    const { actor } = hero;
    const { move } = HEROES[hero.id];
    if (move === 'bolt') {
      // Pompom berlari secepat kilat di tanah, meninggalkan jejak percikan listrik.
      hero.trail = true;
      sounds.boing();
      const arrived = walk(actor, x, z, actor.runSpeed * 3.2);
      return (dt) => {
        const done = arrived(dt);
        if (done) hero.trail = false;
        return done;
      };
    }
    if (move === 'spring' || move === 'stretch') {
      if (move === 'spring') hop(hero, 0.7, 0.55);
      return walk(actor, x, z);
    }
    // Kitty terbang: badan condong mendatar, naik sedikit di tengah jalan, lalu melambat sebelum berhenti.
    const from = { x: actor.position.x, z: actor.position.z };
    const distance = Math.hypot(x - from.x, z - from.z);
    const seconds = 0.6 + distance * 0.22;
    let done = false;
    const yaw = Math.atan2(x - from.x, z - from.z);
    squad.perform(actor, 'fly', { hold: 1e9 });
    effects.puff(from.x, 0.25, from.z, 4, 0.25);
    let turned = actor.yaw;
    animate(seconds, (u) => {
      // Berbelok pelan ke arah tujuan, tidak langsung patah.
      turned += Math.atan2(Math.sin(yaw - turned), Math.cos(yaw - turned)) * Math.min(1, u * 6);
      actor.yaw = turned;
      const e = ease(u);
      actor.position.x = from.x + (x - from.x) * e;
      actor.position.z = from.z + (z - from.z) * e;
      hero.air = Math.sin(u * Math.PI) * Math.min(0.35, distance * 0.12);
    }, () => {
      hero.air = 0;
      done = true;
    });
    return () => done;
  }

  /** Gemoy memanjang ke arah sasaran, menjalankan `hit` di ujungnya, lalu kembali seperti semula. */
  function* stretchTo(hero, target, hit) {
    const { actor } = hero;
    const half = actor.breed.size.bodyLen * actor.scale * 0.7;
    const dx = target.x - hero.spot.x;
    const dz = target.z - hero.spot.z;
    const distance = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    actor.yaw = yaw;
    squad.perform(actor, 'stand', { hold: 1e9 });
    const long = Math.max(1, (distance - 0.35 + half) / (2 * half));
    const pull = (k) => {
      // Ekornya tetap di tempat, kepalanya yang maju: badan memanjang lalu digeser setengahnya.
      actor.root.scale.z = actor.scale * k;
      // Badan yang memanjang sedikit menipis, seperti karet yang ditarik.
      const thin = 1 / Math.sqrt(Math.max(1, k * 0.6));
      actor.root.scale.x = actor.scale * thin;
      actor.root.scale.y = actor.scale * (0.35 + 0.65 * thin);
      const shift = half * (k - 1);
      actor.position.x = hero.spot.x + Math.sin(yaw) * shift;
      actor.position.z = hero.spot.z + Math.cos(yaw) * shift;
    };
    let done = false;
    bubbles.say(actor, pick(['Molooor!', 'Tangan karet!', 'Gemoy memanjang!']), 1.2);
    sounds.boing();
    animate(0.35, (u) => pull(1 + (long - 1) * ease(u)), () => (done = true));
    yield () => done;
    hit?.();
    yield 0.25;
    done = false;
    animate(0.45, (u) => pull(long + (1 - long) * ease(u) + Math.sin(u * Math.PI * 3) * 0.15 * (1 - u)), () => {
      pull(1);
      done = true;
    });
    yield () => done;
    actor.yaw = arena.face;
  }

  /** Tinggi melayang tiap pahlawan dan jejak kilat Pompom, diterapkan setiap gambar. */
  function lift() {
    state?.heroes.forEach((hero) => {
      const { hover } = HEROES[hero.id];
      hero.float += ((hero.hp > 0 ? hover : 0) - hero.float) * 0.06;
      // Naik-turun pelan seperti awan, dengan dua gelombang supaya tidak terlihat seperti mesin.
      const now = performance.now() / 1000;
      const bob = hero.float > 0.05 ? Math.sin(now * 1.6 + hero.spot.x * 3) * 0.035 + Math.sin(now * 0.9) * 0.015 : 0;
      hero.actor.position.y = Math.max(0, hero.float + bob + hero.air);
      if (hero.trail && Math.random() < 0.8) effects.trail(hero.actor.position.x, 0.15, hero.actor.position.z);
    });
  }

  /** Pilihan pemain untuk satu giliran pahlawan. */
  function choose(hero) {
    return new Promise((resolve) => {
      const foes = alive(state.foes);
      const skill = HEROES[hero.id].skill;
      const target = (then) => {
        if (foes.length === 1) then(foes[0]);
        else showMenu('Pilih musuh', foes.map((foe) => ({ label: foe.name, about: `${Math.ceil(foe.hp)}/${foe.max}`, run: () => then(foe) })), main);
      };
      // Anjing penjaga yang sedang ditawan tidak bisa dipanggil sampai diselamatkan.
      const captive = hostage && !hostage.freed ? hostage.plan.id : null;
      const summonsLeft = Object.keys(SUMMONS).filter((id) => !state.used.has(id) && id !== captive);
      function main() {
        showMenu(`Giliran ${hero.title}`, [
          { label: 'Serang', about: 'Pukulan biasa, menambah semangat', run: () => target((foe) => resolve({ kind: 'attack', foe })) },
          { label: skill.name, about: `${skill.about} (semangat ${skill.cost})`, disabled: hero.sp < skill.cost, run: () => resolve({ kind: 'skill' }) },
          { label: 'Bertahan', about: 'Serangan berkurang separuh sampai giliran berikut', run: () => resolve({ kind: 'guard' }) },
          { label: 'Panggil', about: summonsLeft.length ? 'Minta bantuan Bervy, Oklat, atau Mama' : 'Semua bantuan sudah dipakai', disabled: !summonsLeft.length, run: () => showMenu('Panggil siapa?', summonsLeft.map((id) => ({ ...SUMMONS[id], run: () => resolve({ kind: 'summon', id }) })), main) },
        ]);
      }
      main();
    });
  }

  function* heroTurn(hero) {
    hero.guard = false;
    hero.sp = Math.min(SP_MAX, hero.sp + 1);
    state.current = hero;
    drawTeam();
    bubbles.say(hero.actor, pick(['Giliranku!', 'Serahkan padaku!', 'Siap beraksi!']), 1.4);
    let choice = null;
    choose(hero).then((picked) => (choice = picked));
    yield () => choice || !state;
    if (!state) return;
    hideMenu();
    const { atk, type } = HEROES[hero.id];
    if (choice.kind === 'attack') {
      hero.sp = Math.min(SP_MAX, hero.sp + 1);
      yield* strike(hero, choice.foe, atk, type);
    } else if (choice.kind === 'guard') {
      hero.guard = true;
      hero.sp = Math.min(SP_MAX, hero.sp + 1);
      squad.perform(hero.actor, HEROES[hero.id].hover ? 'hover' : 'bow', { hold: 1e9 });
      effects.puff(hero.actor.position.x, 0.3, hero.actor.position.z, 4, 0.25);
      bubbles.say(hero.actor, 'Bertahan!', 1.4);
      yield 0.9;
    } else if (choice.kind === 'summon') {
      yield* summon(choice.id);
    } else {
      hero.sp -= HEROES[hero.id].skill.cost;
      yield* skill(hero);
    }
    state.current = null;
    drawTeam();
  }

  function* skill(hero) {
    const { actor } = hero;
    const { name } = HEROES[hero.id].skill;
    say(`${hero.title}: ${name}!`, 1800);
    if (hero.id === 'kitty') {
      squad.perform(actor, 'sploot', { hold: 1e9 });
      hop(hero, 0.25, 1.4);
      sounds.bell(4);
      state.shield = 2;
      effects.shield(state.heroes.map((each) => each.actor.position));
      bubbles.say(actor, 'Rebahan dulu, semua aman!', 2);
      yield 1.6;
      rest(hero);
    } else if (hero.id === 'jenges') {
      const foes = alive(state.foes);
      yield* strike(hero, pick(foes), HEROES.jenges.atk * 0.85, 'keriting', 3);
    } else if (hero.id === 'gemoy') {
      bubbles.say(actor, 'Sini, peluk dulu semuanya!', 2);
      sounds.chime();
      // Badannya memanjang sampai ke teman yang paling jauh, seperti memeluk satu barisan.
      const far = state.heroes.reduce((a, b) => (Math.hypot(b.spot.x - hero.spot.x, b.spot.z - hero.spot.z) > Math.hypot(a.spot.x - hero.spot.x, a.spot.z - hero.spot.z) ? b : a));
      yield* stretchTo(hero, far.spot, null);
      squad.perform(actor, 'beg', { hold: 1e9 });
      state.heroes.forEach((each) => {
        effects.hearts(each.actor.position.x, each.actor.position.z);
        const waking = each.hp <= 0;
        each.hp = Math.min(each.max, Math.max(each.hp, 0) + (waking ? 25 : 32));
        bubbles.say(each.actor, waking ? 'Bangun! Makasih, Gemoy!' : `+${waking ? 25 : 32}`, 1.4);
        if (waking) rest(each);
      });
      drawTeam();
      yield 1.2;
      rest(hero);
    } else {
      // Pompom melompat, bulunya berdiri penuh listrik, lalu petir menyambar setiap musuh.
      squad.perform(actor, 'jump', { hold: 2 });
      bubbles.say(actor, 'Bulu penuh listrik!', 1.2);
      hop(hero, 0.6, 0.7);
      for (let i = 0; i < 8; i++) effects.trail(actor.position.x, 0.2 + i * 0.05, actor.position.z);
      sounds.firework(0);
      yield 0.8;
      flash();
      alive(state.foes).forEach((foe, i) => setTimeout(() => {
        if (!state || foe.hp <= 0) return;
        effects.lightning(foe.root.position.x, foe.root.position.z);
        sounds.firecrackers?.();
        hitFoe(foe, 14, 'petir');
      }, i * 200));
      bubbles.say(actor, 'Bzzzt! Petir Bulu!', 1.6);
      yield 1.4;
      rest(hero);
    }
  }

  function* summon(id) {
    state.used.add(id);
    const foes = alive(state.foes);
    if (id === 'bervy') {
      say('Bervy datang: GUK GUK GUK! Musuh gemetar ketakutan.', 2600);
      [0, 0.3, 0.6].forEach((delay) => setTimeout(() => sounds.bark(0.85), delay * 1000));
      foes.forEach((foe) => (foe.stun = 1));
      foes.forEach((foe) => bubbles.say(foe, 'Gemetar...', 1.5));
      yield 2;
    } else if (id === 'oklat') {
      if (Math.random() < 0.7) {
        say('Oklat datang dan menyeruduk semua musuh!', 2400);
        sounds.bark(1.1);
        yield 0.6;
        foes.forEach((foe, i) => setTimeout(() => state && foe.hp > 0 && hitFoe(foe, 18, 'tubruk'), i * 180));
        yield 1.4;
      } else {
        say('Oklat datang... lalu malah kabur mengejar kucing. Dasar Oklat!', 3000);
        yield 2.2;
      }
    } else {
      const mama = squad.byId('mama');
      say('Jurus pamungkas: Omelan Mama!', 2400);
      bubbles.say(mama, 'KALIAN INI YA! Jangan nakal sama anak-anakku!', 2.6);
      sounds.gong?.();
      yield 1.2;
      flash();
      foes.forEach((foe, i) => setTimeout(() => {
        if (!state || foe.hp <= 0) return;
        foe.stun = 1;
        hitFoe(foe, 30, 'omelan');
      }, i * 200));
      yield 1.6;
    }
  }

  // ---------- Giliran musuh ----------

  function* lunge(foe, hero, then) {
    const from = { ...foe.home };
    const to = hero.actor.position;
    const t = { x: from.x + (to.x - from.x) * 0.7, z: from.z + (to.z - from.z) * 0.7 };
    let done = false;
    animate(0.3, (u) => foe.root.position.set(from.x + (t.x - from.x) * ease(u), Math.sin(u * Math.PI) * 0.2, from.z + (t.z - from.z) * ease(u)), () => (done = true));
    yield () => done;
    then();
    done = false;
    animate(0.35, (u) => foe.root.position.set(t.x + (from.x - t.x) * ease(u), 0, t.z + (from.z - t.z) * ease(u)), () => (done = true));
    yield () => done;
  }

  /** Paket melayang melengkung dari bos ke pahlawan. */
  function* throwParcel(foe, hero, damage) {
    const parcel = buildParcel();
    scene.add(parcel);
    const from = foe.root.position.clone().add(new THREE.Vector3(0, 1.4, 0));
    const to = hero.actor.position.clone().add(new THREE.Vector3(0, 0.3, 0));
    let done = false;
    sounds.boing();
    animate(0.6, (u) => {
      parcel.position.lerpVectors(from, to, u);
      parcel.position.y += Math.sin(u * Math.PI) * 1.2;
      parcel.rotation.set(u * 6, u * 4, 0);
    }, () => (done = true));
    yield () => done;
    scene.remove(parcel);
    hurtHero(hero, damage);
    yield 0.3;
  }

  function targetFor() {
    const heroes = alive(state.heroes);
    const kitty = heroes.find((hero) => hero.id === 'kitty');
    return state.shield > 0 && kitty ? kitty : pick(heroes);
  }

  function* foeTurn(foe) {
    if (foe.stun > 0) {
      foe.stun -= 1;
      bubbles.say(foe, 'Masih gemetar...', 1.2);
      yield 0.8;
      return;
    }
    foe.turns += 1;
    if (foe.kind === 'boss') {
      if (!foe.raged && foe.hp < foe.max / 2) {
        foe.raged = true;
        foe.spd = 11;
        foe.atk = 18;
        say('Kurir Oren Kilat ngebut! Dia jadi lebih cepat!', 2400);
        bubbles.say(foe, 'Paket harus sampai hari ini juga!', 2.4);
        sounds.honk();
        yield 1.4;
      }
      if (foe.turns % 3 === 0) {
        bubbles.say(foe, 'Paket beruntun! Semua dapat kiriman!', 2);
        yield 0.6;
        for (const hero of alive(state.heroes)) yield* throwParcel(foe, hero, foe.atk * 0.7);
        return;
      }
      bubbles.say(foe, pick(['Paket COD! Bayar di tempat!', 'Tanda tangan di sini!', 'Kirimaaan!']), 1.6);
      yield 0.4;
      yield* throwParcel(foe, targetFor(), foe.atk);
      return;
    }
    if (foe.kind === 'ratKing') {
      yield* ratKingTurn(foe);
      return;
    }
    const hero = targetFor();
    if (!hero) return;
    bubbles.say(foe, foe.kind === 'roach' ? pick(['Bzzzt! Aku terbang!', 'Hihihi, geli kan?']) : foe.kind === 'rat' ? pick(['Ciit! Gigit!', 'Ciit ciit!', 'Selokan milik kami!']) : foe.kind === 'drone' ? 'Bzzz! Jatuhkan paket!' : pick(['Tabrak!', 'Rasakan ini!', 'Hiyaa!']), 1.2);
    yield 0.3;
    yield* lunge(foe, hero, () => hurtHero(hero, foe.atk));
  }

  /** Raja Tikus Got: pukulan ekor, Banjir Got yang mengenai semua, dan memanggil anak buah saat terdesak. */
  function* ratKingTurn(foe) {
    if (!foe.raged && foe.hp < foe.max / 2) {
      foe.raged = true;
      foe.atk = 19;
      say('Raja Tikus Got memanggil anak buahnya!', 2400);
      bubbles.say(foe, 'Pasukaaan! Keluar dari gorong-gorong!', 2.4);
      sounds.squeak?.();
      yield 1;
      const helpers = spawn([ratFoe, ratFoe], false);
      helpers.forEach((helper, i) => {
        helper.home = { x: arena.foes[i * 2].x, z: arena.foes[i * 2].z };
      });
      state.foes.push(...helpers);
      drawTeam();
      yield* slideIn(helpers);
      return;
    }
    if (foe.turns % 3 === 0) {
      bubbles.say(foe, 'Rasakan BANJIR GOT!', 2);
      sounds.splash?.();
      yield 0.6;
      alive(state.heroes).forEach((hero, i) => setTimeout(() => {
        if (!state) return;
        effects.splash(hero.actor.position.x, hero.actor.position.z);
        hurtHero(hero, foe.atk * 0.65);
      }, i * 150));
      effects.splash(foe.root.position.x, foe.root.position.z, 24);
      yield 1.4;
      return;
    }
    const hero = targetFor();
    if (!hero) return;
    bubbles.say(foe, pick(['Tunduk pada Raja!', 'Sabetan ekor raja!', 'Ciiit! Ini selokanku!']), 1.6);
    yield 0.3;
    yield* lunge(foe, hero, () => hurtHero(hero, foe.atk));
  }

  // ---------- Misi penyelamatan ----------
  // Tamu yang disandera dirajut sekali saja, lalu dipakai lagi tiap kali tahapnya dimainkan.
  const hostages = new Map();
  let hostage = null;

  function bring(plan) {
    if (!hostages.has(plan.id)) {
      // Tawanan bisa tamu (orang) atau anjing penjaga (Bervy, Oklat).
      let person;
      if (plan.dog) {
        const breed = GUARDS.find((g) => g.id === plan.id);
        person = new Dog(breed, 'low');
        person.wardrobe.apply({ neck: plan.id === 'bervy' ? 'tag' : 'bandana' });
      } else {
        person = new Person(guestFor(GUESTS.find((g) => g.id === plan.id), 'harian'), 'low');
      }
      person.root.traverse((o) => (o.castShadow = o.isMesh));
      hostages.set(plan.id, person);
    }
    const person = hostages.get(plan.id);
    const spot = arena.hostage;
    person.position.set(spot.x, 0, spot.z);
    person.yaw = Math.atan2(arena.toward[0], arena.toward[1]);
    person.root.rotation.y = person.yaw;
    person.setPose(plan.dog ? 'beg' : 'wave');
    person.lookPoint = null;
    scene.add(person.root);
    hostage = { person, plan, timer: 1.5, line: 0, freed: false };
  }

  function updateHostage(dt, time) {
    if (!hostage) return;
    const { person, plan } = hostage;
    person.update(dt, time);
    if (person.isDog) person.root.rotation.y = person.yaw;
    if (person.poseFinished) person.setPose(plan.dog ? (hostage.freed ? 'sit' : 'beg') : hostage.freed ? 'clap' : 'wave');
    if (hostage.freed) return;
    hostage.timer -= dt;
    if (hostage.timer <= 0) {
      hostage.timer = 6 + Math.random() * 3;
      bubbles.say(person, plan.help[hostage.line++ % plan.help.length], 2.4);
    }
  }

  function* rescue() {
    if (!hostage) return;
    const { person, plan } = hostage;
    hostage.freed = true;
    person.setPose(plan.dog ? 'jump' : 'dance');
    if (plan.dog) {
      sounds.bark(person.breed.voice);
      // Anjing penjaga yang bebas bisa dipanggil lagi untuk membantu.
      state.used.delete(plan.id);
    }
    bubbles.say(person, plan.thanks, 3);
    sounds.hello?.();
    yield 1.6;
    const { reward } = plan;
    if (reward) {
      say(reward.text, 2600);
      sounds.chime();
      state.heroes.forEach((hero) => {
        if (reward.heal) {
          const waking = hero.hp <= 0;
          hero.hp = Math.min(hero.max, Math.max(hero.hp, 0) + reward.heal);
          if (waking) rest(hero);
        }
        if (reward.sp) hero.sp = Math.min(SP_MAX, hero.sp + reward.sp);
      });
      drawTeam();
      yield 1.8;
    }
  }

  function dismiss() {
    if (hostage) scene.remove(hostage.person.root);
    hostage = null;
  }

  // ---------- Jalannya tahap ----------

  function* slideIn(foes) {
    let done = 0;
    foes.forEach((foe, i) => {
      const start = foe.root.position.clone();
      animate(1.1 + i * 0.15, (u) => {
        foe.root.position.x = start.x + (foe.home.x - start.x) * ease(u);
        foe.root.position.z = start.z + (foe.home.z - start.z) * ease(u);
      }, () => (done += 1));
    });
    yield () => done === foes.length;
  }

  function* fight(stage) {
    hud.wave.textContent = stage.title;
    drawTeam();
    yield 1.2;
    for (const wave of stage.waves) {
      dismiss();
      state.foes = spawn(wave.foes, wave.boss);
      if (wave.hostage) bring(wave.hostage);
      drawTeam();
      hud.wave.textContent = wave.label;
      say(wave.label, 2200);
      if (wave.boss) {
        sounds.honk();
        music?.('heroBoss');
        squad.byId('bapak') && bubbles.say(squad.byId('bapak'), 'Hati-hati, itu bosnya!', 2.4);
        if (wave.art) showBoss(wave.art, state.foes[0].name);
      }
      yield* slideIn(state.foes);
      hud.wave.textContent = wave.label;
      if (wave.boss) {
        bubbles.say(state.foes[0], wave.taunt ?? 'Minggir! Paket COD lewat!', 2.4);
        yield 2;
      }
      for (;;) {
        const order = [...alive(state.heroes), ...alive(state.foes)].sort((a, b) => b.spd - a.spd);
        for (const unit of order) {
          if (unit.hp <= 0) continue;
          if (unit.isHero) yield* heroTurn(unit);
          else yield* foeTurn(unit);
          if (!state) return;
          if (!alive(state.heroes).length) {
            yield* lose();
            return;
          }
          if (!alive(state.foes).length) break;
        }
        if (!alive(state.foes).length) break;
        if (state.shield > 0) state.shield -= 1;
      }
      // Yang disandera bebas dan memberi hadiah; lalu jeda sebentar: sedikit pulih dan bertambah semangat.
      yield 0.8;
      yield* rescue();
      sounds.chime();
      state.heroes.forEach((hero) => {
        if (hero.hp > 0) hero.hp = Math.min(hero.max, hero.hp + hero.max * 0.15);
        hero.sp = Math.min(SP_MAX, hero.sp + 1);
      });
      drawTeam();
    }
    yield* win();
  }

  function* win() {
    hideMenu();
    say(STAGES[state.stageId].win, 3200);
    fx.celebrate(6);
    sounds.applause(3);
    state.heroes.forEach((hero, i) => {
      if (hero.hp <= 0) hero.hp = 1;
      setTimeout(() => {
        if (!state) return;
        squad.perform(hero.actor, 'jump', { hold: 2 });
        sounds.bark(hero.actor.breed.voice);
      }, i * 300);
    });
    yield 2.4;
    // Ka Uti memotret para pahlawan: jepret!
    if (hostage?.plan.id === 'uti') {
      hostage.person.setPose('foto');
      yield 0.8;
      sounds.shutter();
      flash();
      say('Jepret! Foto Pasukan Tapak pertama!', 2400);
      yield 1.6;
    }
    finish({ won: true });
  }

  function* lose() {
    say('Pasukan Tapak kalah... Istirahat dulu, lalu coba lagi!', 3000);
    yield 1.5;
    let picked = null;
    showMenu('Coba lagi?', [
      { label: 'Coba lagi', about: 'Mulai tahap ini dari awal', run: () => (picked = 'again') },
      { label: 'Pulang', about: 'Kembali ke Kota Benang', run: () => (picked = 'home') },
    ]);
    yield () => picked || !state;
    if (!state) return;
    const { stageId } = state;
    if (picked === 'again') {
      clear();
      begin(stageId);
    } else finish({ won: false });
  }

  // ---------- Mulai dan selesai ----------

  function clear() {
    state?.foes.forEach((foe) => scene.remove(foe.root));
    if (set) scene.remove(set);
    set = null;
    dismiss();
    effects.clear();
    tweens = [];
    task = null;
  }

  function begin(stageId) {
    arena = innerWidth >= innerHeight ? ARENAS.wide : ARENAS.tall;
    const stage = STAGES[stageId];
    const heroes = ORDER.map((id, i) => {
      const actor = squad.byId(id);
      const stats = HEROES[id];
      return { id, actor, isHero: true, title: HERO_LOOKS[id].hero, hp: stats.hp, max: stats.hp, spd: stats.spd, sp: 2, guard: false, spot: arena.heroes[i], float: 0, air: 0 };
    });
    state = { stageId, heroes, foes: [], shield: 0, used: new Set(), current: null };
    // Hiasan arena khas tiap tahap (tumpukan paket, gorong-gorong, dan seterusnya).
    if (set) scene.remove(set);
    set = stage.set?.(arena) ?? null;
    if (set) {
      set.traverse((o) => (o.receiveShadow = o.castShadow = o.isMesh));
      scene.add(set);
    }
    squad.arrange([
      ...heroes.map((hero) => ({ actor: hero.actor, ...hero.spot, yaw: arena.face, pose: restPose(hero) })),
      ...['mama', 'bapak'].map((id) => squad.byId(id)).filter(Boolean).map((actor) => ({ actor, ...arena[actor.id], pose: 'clap', loop: true })),
    ]);
    hud.root.hidden = false;
    hideMenu();
    run((function* opening() {
      let spent = 0;
      yield (dt) => squad.allPlaced || (spent += dt) > 4;
      squad.snapToSpots();
      squad.strikePoses();
      yield* fight(stage);
    })());
  }

  function finish(result) {
    if (!state) return;
    result.stageId = state.stageId;
    music?.('hero');
    hud.boss.hidden = true;
    state.heroes.forEach(({ actor }) => {
      actor.position.y = 0;
      actor.root.scale.setScalar(actor.scale);
    });
    clear();
    state = null;
    hud.root.hidden = true;
    onEnd(result);
  }

  return {
    get active() {
      return Boolean(state);
    },
    /** Musuh yang masih berdiri, supaya gelembung katanya ikut tampil. */
    get speakers() {
      return state ? [...alive(state.foes), ...(hostage ? [hostage.person] : [])] : [];
    },
    /** Untuk kamera: titik yang dilihat, tinggi kamera, dan setengah lebar arena yang harus masuk layar. */
    get view() {
      return arena.camera;
    },
    start: (stageId) => begin(stageId),
    stop: () => finish({ won: false, quit: true }),
    update(dt) {
      if (!state && !tweens.length) {
        effects.update(dt);
        return;
      }
      idleFoes(dt);
      updateHostage(dt, performance.now() / 1000);
      step(dt);
      lift();
      effects.update(dt);
    },
    /** Untuk tes: menyelesaikan gelombang sekarang juga. */
    debugWin() {
      state?.foes.forEach((foe) => foe.hp > 0 && hitFoe(foe, 999, 'x'));
    },
  };
}
