// Bervy dan Oklat, dua penjaga kebun. Mereka tinggal di Taman dan sesekali main ke Rumah (tanpa berburu), tidak ikut
// main dengan empat anjing lain, dan selalu berdua: berpatroli, berjaga di pos, tidur berdampingan, dan berburu burung, kucing, atau tikus.
// Berburunya versi boneka: yang tertangkap rebah bermata X dan arwah kecilnya terbang. Tidak dimakan, lalu ditinggal.

import * as THREE from 'three';
import { Dog } from './dog.js';
import { GUARDS } from './breeds.js';
import { GUARD_LINES, GREETINGS, pick } from '../lines.js';
import { createMoves, patient } from '../story.js';
import { fuse } from '../yarn/fuse.js';
import { createBurst } from '../world/common.js';
import { add, ball, bake, box, bead, eyes, pad, part, plush, rod, solid, textBoard } from '../world/festival.js';

const { clamp } = THREE.MathUtils;
const ease = (u) => u * u * (3 - 2 * u);

// ---------- Pos jaga ----------

/** Dua rumah anjing yang menyatu di bawah satu atap, dengan papan nama dan dua mangkuk. */
export function buildGuardPost() {
  const group = new THREE.Group();
  const wood = ({ row, col }) => ((row + col) % 5 === 0 ? 0x8a5a34 : 0xa87242);
  box(group, [1.9, 0.08, 1.05], 0x6b4426, { gauge: 0.1, rows: 3 });
  box(group, [1.7, 0.72, 0.8], wood, { at: [0, 0.08, -0.06], gauge: 0.075 });
  // Atap pelana hijau, dari dua papan rajut yang miring.
  [-1, 1].forEach((side) => {
    const slope = part(group, 0, 1.04, -0.06 + side * 0.27);
    slope.rotation.x = side * 0.62;
    box(slope, [2.0, 0.07, 0.72], ({ row }) => (row % 2 ? 0x2f7d55 : 0x3a9266), { at: [0, -0.04, 0], gauge: 0.08, rows: 3 });
  });
  [-0.95, 0.95].forEach((x) => {
    const gable = solid(group, new THREE.CylinderGeometry(0.02, 0.47, 0.34, 4, 1).rotateY(Math.PI / 4).scale(0.02, 1, 1), 0xa87242, [x * 0.88, 0.96, -0.06]);
    gable.scale.z = 0.95;
  });
  // Dua pintu lengkung gelap dengan bingkai krem
  [-0.43, 0.43].forEach((x) => {
    solid(group, new THREE.CapsuleGeometry(0.22, 0.2, 4, 16).scale(1, 1, 0.08), 0x2a1a12, [x, 0.36, 0.375]);
    rod(group, [[x - 0.24, 0.1, 0.36], [x - 0.22, 0.46, 0.36], [x, 0.63, 0.36], [x + 0.22, 0.46, 0.36], [x + 0.24, 0.1, 0.36]], 0.03, 0xf6efe0, { gauge: 0.05 });
  });
  const sign = textBoard(['Pos Jaga', 'Bervy & Oklat'], { width: 1.0, height: 0.36, back: '#1f5a3c', ink: '#ffe9a8', size: 0.6 });
  add(group, sign, 0, 1.46, -0.04);
  [-0.36, 0.36].forEach((x) => solid(group, new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), 0x6b4426, [x, 1.2, -0.1]));
  [[-0.62, 0xd9403b], [0.62, 0x3f78b5]].forEach(([x, color]) => {
    add(group, ball(0.13, color, { ry: 0.06, gauge: 0.05 }), x, 0.06, 0.78);
    add(group, ball(0.095, 0x8a5a34, { ry: 0.03, gauge: 0.05 }), x, 0.11, 0.78);
  });
  bake(group, [], {});
  return group;
}

// ---------- Hewan buruan ----------

/** Mata silang untuk hewan yang sudah "is dead". */
function crossEyes(parent, x, y, z, size) {
  const group = part(parent, 0, 0, 0);
  [-1, 1].forEach((side) => [-1, 1].forEach((tilt) => {
    const bar = solid(group, new THREE.BoxGeometry(size * 2.4, size * 0.6, size * 0.5), 0x16131a, [side * x, y, z]);
    bar.rotation.z = (tilt * Math.PI) / 4;
  }));
  group.visible = false;
  return group;
}

/** userData: wings, alive (mata biasa), dead (mata silang). */
function buildBird() {
  const root = new THREE.Group();
  add(root, ball(0.1, ({ n }) => (n.z > 0.35 ? 0xf2dcc0 : 0x8a6242), { ry: 0.09, rz: 0.13, gauge: 0.034 }), 0, 0.12, 0);
  const head = part(root, 0, 0.235, 0.085);
  add(head, ball(0.07, ({ n }) => (n.y > 0.35 ? 0x5e3f2a : 0xc08a5c), { gauge: 0.028 }));
  solid(head, new THREE.ConeGeometry(0.018, 0.05, 6).rotateX(Math.PI / 2), 0xf2a12c, [0, -0.005, 0.085]);
  const alive = part(head);
  eyes(alive, 0.036, 0.015, 0.056, 0.013);
  const dead = crossEyes(head, 0.034, 0.018, 0.066, 0.013);
  const wings = [-1, 1].map((side) => {
    const wing = part(root, side * 0.085, 0.15, -0.01);
    plush(wing, [{ p: [side * 0.005, 0, 0.05], rx: 0.018, ry: 0.04 }, { p: [side * 0.02, -0.015, -0.02], rx: 0.02, ry: 0.055 }, { p: [side * 0.02, -0.02, -0.12], rx: 0.012, ry: 0.03 }], 0x6a4830, { gauge: 0.03 });
    return wing;
  });
  plush(root, [{ p: [0, 0.12, -0.1], rx: 0.035, ry: 0.014 }, { p: [0, 0.135, -0.17], rx: 0.04, ry: 0.012 }, { p: [0, 0.145, -0.23], rx: 0.045, ry: 0.01 }], 0x5e3f2a, { gauge: 0.03 });
  [-0.03, 0.03].forEach((x) => solid(root, new THREE.CylinderGeometry(0.006, 0.006, 0.06, 5), 0xe08a2a, [x, 0.028, 0.02]));
  bake(root, [head, alive, dead, ...wings]);
  pad(root, [0.4, 0.4, 0.5]);
  root.userData = { head, alive, dead, wings, side: 0.1 };
  return root;
}

function buildCat() {
  const root = new THREE.Group();
  const fur = ({ row }) => (row % 4 === 0 ? 0xc4641c : 0xf0974a);
  plush(root, [{ p: [0, 0.2, -0.16], rx: 0.095, ry: 0.1 }, { p: [0, 0.2, 0], rx: 0.1, ry: 0.105 }, { p: [0, 0.21, 0.15], rx: 0.09, ry: 0.095 }], fur, { gauge: 0.045, capStart: 0.8, capEnd: 0.8 });
  [[-0.06, 0.13], [0.06, 0.13], [-0.06, -0.14], [0.06, -0.14]].forEach(([x, z]) => rod(root, [[x, 0.17, z], [x, 0.09, z], [x, 0.03, z + 0.015]], [0.036, 0.032, 0.036], ({ row }) => (row > 5 ? 0xfdf6ea : 0xf0974a), { gauge: 0.035 }));
  const head = part(root, 0, 0.36, 0.22);
  add(head, ball(0.12, fur, { ry: 0.105, gauge: 0.042 }));
  [-1, 1].forEach((side) => solid(head, new THREE.ConeGeometry(0.042, 0.09, 4), 0xf0974a, [side * 0.066, 0.115, 0]));
  add(head, ball(0.045, 0xfdf6ea, { ry: 0.03, gauge: 0.024 }), 0, -0.03, 0.098);
  bead(head, 0.011, 0xd9657f, [0, -0.012, 0.142]);
  const alive = part(head);
  eyes(alive, 0.044, 0.018, 0.1, 0.017);
  const dead = crossEyes(head, 0.044, 0.02, 0.116, 0.018);
  const tail = part(root, 0, 0.25, -0.22);
  rod(tail, [[0, 0, 0], [0, 0.11, -0.09], [0, 0.26, -0.07]], [0.03, 0.03, 0.024], fur, { gauge: 0.034 });
  bake(root, [head, alive, dead, tail]);
  pad(root, [0.4, 0.55, 0.8]);
  root.userData = { head, alive, dead, tail, side: 0.12 };
  return root;
}

function buildMouse() {
  const root = new THREE.Group();
  add(root, ball(0.085, 0x9a94a0, { ry: 0.07, rz: 0.12, gauge: 0.03 }), 0, 0.075, 0);
  const head = part(root, 0, 0.09, 0.12);
  add(head, ball(0.058, 0xa8a2ae, { rz: 0.07, gauge: 0.025 }));
  [-1, 1].forEach((side) => solid(head, new THREE.SphereGeometry(0.038, 12, 8).scale(1, 1, 0.3), 0xe8a9b4, [side * 0.05, 0.055, -0.01]));
  bead(head, 0.012, 0xd9657f, [0, 0, 0.07]);
  const alive = part(head);
  eyes(alive, 0.028, 0.02, 0.052, 0.011);
  const dead = crossEyes(head, 0.028, 0.022, 0.06, 0.012);
  const tail = part(root, 0, 0.06, -0.11);
  rod(tail, [[0, 0, 0], [0.03, 0, -0.1], [-0.02, 0.02, -0.2]], [0.012, 0.01, 0.007], 0xe8a9b4, { gauge: 0.02 });
  bake(root, [head, alive, dead, tail]);
  pad(root, [0.4, 0.35, 0.5]);
  root.userData = { head, alive, dead, tail, side: 0.085 };
  return root;
}

/** Arwah kecil: gumpalan benang putih bersayap dengan lingkaran emas. */
function buildSpirit() {
  const root = new THREE.Group();
  plush(root, [{ p: [0, -0.1, 0], rx: 0.05 }, { p: [0, 0, 0], rx: 0.085 }, { p: [0, 0.08, 0], rx: 0.07 }], 0xffffff, { gauge: 0.035, capStart: 0.4, capEnd: 0.9 });
  eyes(root, 0.03, 0.06, 0.07, 0.012);
  solid(root, new THREE.TorusGeometry(0.06, 0.009, 8, 24).rotateX(Math.PI / 2), 0xffd23f, [0, 0.21, 0], 'glow');
  const wings = [-1, 1].map((side) => {
    const wing = part(root, side * 0.07, 0.02, -0.03);
    plush(wing, [{ p: [0, 0, 0], rx: 0.014, ry: 0.03 }, { p: [side * 0.07, 0.05, 0], rx: 0.016, ry: 0.05 }, { p: [side * 0.13, 0.08, 0], rx: 0.008, ry: 0.02 }], 0xf4f8ff, { side: [0, 0, 1], gauge: 0.026 });
    return wing;
  });
  bake(root, wings);
  root.userData = { wings };
  root.visible = false;
  return root;
}

const PREY = [
  { id: 'burung', build: buildBird, flies: true, call: 'chirp', pace: 0 },
  { id: 'kucing', build: buildCat, call: 'meow', pace: 0.8 },
  { id: 'tikus', build: buildMouse, call: 'squeak', pace: 1.1 },
];
/** Peluang hewannya tertangkap. Sisanya berhasil kabur. */
const CATCH = 0.62;

// ---------- Penjaga ----------

export function createGuards({ squad, sounds, stories, say, discover, quality }) {
  const { go, face, bearing, gap } = createMoves(squad);
  const KEY = 'guards';
  let dogs = null;
  let prey = null;
  let spirit = null;
  let burst = null;
  let post = null;
  /** Sedang main ke Rumah: tidak berburu, dan pos jaganya hanya titik duduk. */
  let visiting = false;
  let hunting = null;
  let nextHunt = 0;
  let lastPrey = null;
  /** Pos jaga baru diketuk saat jalan-jalan sendiri dimatikan: mereka boleh berburu satu kali. */
  let called = false;

  function build() {
    dogs = GUARDS.map((breed) => {
      const dog = new Dog(breed, quality === 'high' ? 'medium' : 'low');
      dog.wardrobe.apply({ neck: breed.id === 'bervy' ? 'tag' : 'bandana' });
      fuse(dog.root, [dog.rig]);
      return dog;
    });
  }

  /** Hewan buruan hanya dibuat di dunia yang punya pos jaga sungguhan. */
  function buildPrey(data) {
    prey = PREY.map((kind) => {
      const root = kind.build();
      root.visible = false;
      root.traverse((o) => (o.castShadow = o.isMesh && !o.isInstancedMesh));
      data.group.add(root);
      const { userData } = root;
      const animal = { ...kind, root, parts: userData, position: root.position, isDog: false, poseName: 'idle', headWorld: (target) => userData.head.getWorldPosition(target).add(new THREE.Vector3(0, -0.22, 0)) };
      data.interactives.push({ id: 'prey', object: root, onTap: (api) => shoo(animal, api) });
      return animal;
    });
    spirit = buildSpirit();
    data.group.add(spirit);
    burst = createBurst(data.group, 60);
  }

  const bervy = () => dogs[0];
  const oklat = () => dogs[1];
  const both = (fn) => dogs.forEach(fn);

  /** Satu baris dari Bervy lalu satu dari Oklat. */
  function* banter(lines, pause = 1.7) {
    say(bervy(), lines[0], 2.2);
    yield pause;
    if (lines[1]) say(oklat(), lines[1], 2.2);
    yield pause;
  }

  /** Dua naskah jalan berjalan bersamaan: selesai kalau keduanya sudah sampai. */
  function* goBoth(spots, speed) {
    let arrived = 0;
    dogs.forEach((dog, i) => squad.moveTo(dog, spots[i].x, spots[i].z, {
      speed: speed ?? dog.walkSpeed * 1.15,
      then: () => {
        arrived += 1;
        squad.perform(dog, 'stand', { hold: 60 });
      },
    }));
    const far = Math.max(...dogs.map((dog, i) => gap(dog.position, spots[i])));
    yield patient(() => arrived === 2, far / (speed ?? bervy().walkSpeed * 1.15));
  }

  /** Dua tempat bersebelahan di sekitar satu titik, menghadap ke `yaw`. */
  const sideBySide = (x, z, yaw, width = 0.4) => [-1, 1].map((side) => squad.openSpot(x + Math.cos(yaw) * side * width, z - Math.sin(yaw) * side * width, 0.3));
  const homeSpots = () => {
    const reach = post.reach ?? 1.45;
    return sideBySide(post.x + Math.sin(post.yaw) * reach, post.z + Math.cos(post.yaw) * reach, post.yaw, 0.46);
  };

  // ---------- Kegiatan berdua ----------

  function* patrol() {
    const { walkX, walkZ } = squad.world;
    const start = Math.floor(Math.random() * 8);
    const way = Math.random() < 0.5 ? 1 : -1;
    for (let k = 0; k < 3; k++) {
      const a = ((start + k * way) / 8) * Math.PI * 2;
      const x = Math.sin(a) * walkX * 0.8;
      const z = Math.cos(a) * walkZ * 0.72;
      const heading = bearing(bervy().position, { x, z });
      yield* goBoth(sideBySide(x, z, heading, 0.42));
      both((dog) => squad.perform(dog, 'sniff', { hold: 8 }));
      yield 1.8;
      both((dog) => squad.perform(dog, 'stand', { hold: 20 }));
      if (k === 1) yield* banter(pick(GUARD_LINES.patrol));
    }
  }

  function* guardPost() {
    yield* goBoth(homeSpots());
    yield* face(bervy(), post.yaw);
    yield* face(oklat(), post.yaw);
    both((dog) => squad.perform(dog, 'sit', { hold: 40 }));
    yield 3;
    yield* banter(pick(visiting ? GUARD_LINES.house : GUARD_LINES.post));
    yield 4 + Math.random() * 5;
  }

  function* nap() {
    yield* goBoth(homeSpots());
    yield* face(oklat(), bervy().yaw);
    both((dog) => squad.perform(dog, 'sploot', { hold: 40 }));
    bervy().express('yawn');
    yield* banter(GUARD_LINES.nap[0]);
    both((dog) => squad.perform(dog, 'sleep', { hold: 40 }));
    yield 9 + Math.random() * 5;
    both((dog) => squad.perform(dog, 'stretch', { hold: 6 }));
    yield 3.2;
  }

  function* chaseTail() {
    squad.perform(bervy(), 'sit', { hold: 30 });
    const dog = oklat();
    squad.look(bervy(), dog, 8);
    squad.perform(dog, 'walk', { hold: 20 });
    // Berputar di lingkaran kecil, makin kencang lalu melambat, seperti benar-benar mengejar ekornya.
    const radius = 0.2;
    const from = dog.yaw - Math.PI / 2;
    const cx = dog.position.x - Math.sin(from) * radius;
    const cz = dog.position.z - Math.cos(from) * radius;
    yield* glide(4.2, (u) => {
      const a = from + ease(u) * Math.PI * 8;
      dog.position.x = cx + Math.sin(a) * radius;
      dog.position.z = cz + Math.cos(a) * radius;
      dog.yaw = a + Math.PI / 2;
      dog.speed = 0.9 * Math.sin(u * Math.PI);
    });
    squad.perform(dog, 'bow', { hold: 8 });
    dog.express('happy');
    bervy().express('tilt');
    yield* banter(GUARD_LINES.tail[0]);
    yield 1.5;
  }

  function* playTogether() {
    let done = false;
    oklat().express('happy');
    squad.zoomies(oklat(), { radius: 1.1, laps: 1, speed: 1.25, shout: 'Kejar aku, Bervy!', onDone: () => (done = true) });
    squad.tagAlong(bervy(), oklat(), bervy().runSpeed * 1.2);
    yield () => done;
    squad.perform(bervy(), 'bow', { hold: 5 });
    yield 2;
  }

  // ---------- Berburu ----------

  /** Gerakan berdurasi untuk hewan buruan. */
  function* glide(seconds, step) {
    let t = 0;
    yield (dt) => {
      t = Math.min(seconds, t + dt);
      step(t / seconds, t);
      return t >= seconds;
    };
  }

  function wake(animal) {
    animal.parts.alive.visible = true;
    animal.parts.dead.visible = false;
    animal.root.rotation.set(0, animal.root.rotation.y, 0);
    animal.root.scale.setScalar(1);
    animal.root.visible = true;
    animal.state = 'alive';
  }

  const flap = (animal, t) => animal.parts.wings?.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * (0.5 + Math.sin(t * 34) * 0.8)));
  const fold = (animal) => animal.parts.wings?.forEach((wing) => (wing.rotation.z = 0));

  function* arrive(animal, spot) {
    const { root } = animal;
    const { walkX } = squad.world;
    const side = spot.x > 0 ? 1 : -1;
    const from = animal.flies ? { x: spot.x + side * 2.5, y: 2.8, z: spot.z - 2.5 } : { x: clamp(spot.x + side * 2.4, -walkX, walkX), y: 0, z: spot.z - 0.6 };
    root.position.set(from.x, from.y, from.z);
    root.rotation.y = bearing(from, spot);
    wake(animal);
    yield* glide(animal.flies ? 1.7 : 2.2, (u, t) => {
      const e = ease(u);
      root.position.set(from.x + (spot.x - from.x) * e, from.y * (1 - e) + (animal.flies ? 0 : Math.abs(Math.sin(t * 9)) * 0.035), from.z + (spot.z - from.z) * e);
      flap(animal, t);
    });
    fold(animal);
  }

  /** Mematuk, menjilat, atau mengendus sambil tidak tahu sedang diintai. */
  const idle = (animal, time) => {
    animal.parts.head.rotation.x = Math.max(0, Math.sin(time * (animal.flies ? 5 : 2.4))) * 0.5;
    if (animal.parts.tail) animal.parts.tail.rotation.y = Math.sin(time * 2.2) * 0.4;
  };

  function* flee(animal) {
    const { root } = animal;
    animal.state = 'gone';
    const from = root.position.clone();
    const near = dogs.reduce((a, b) => (gap(a.position, from) < gap(b.position, from) ? a : b));
    const heading = bearing(near.position, from) + (Math.random() - 0.5) * 0.6;
    root.rotation.set(0, heading, 0);
    animal.parts.head.rotation.x = 0;
    if (animal.flies) {
      yield* glide(1.8, (u, t) => {
        root.position.set(from.x + Math.sin(heading) * u * 5, u * u * 4.5, from.z + Math.cos(heading) * u * 5);
        flap(animal, t);
      });
    } else {
      const { halfX, halfZ } = squad.world;
      yield* glide(1.7, (u, t) => {
        root.position.set(clamp(from.x + Math.sin(heading) * u * 6, -halfX, halfX), Math.abs(Math.sin(t * 16)) * 0.1, clamp(from.z + Math.cos(heading) * u * 6, -halfZ, halfZ));
        root.scale.setScalar(Math.max(0.01, 1 - Math.max(0, u - 0.75) * 4));
      });
    }
    root.visible = false;
  }

  /** Rebah kaku ke samping, mata silang, wajah menghadap kamera. */
  function* collapse(animal) {
    const { root, parts } = animal;
    animal.state = 'dead';
    parts.alive.visible = false;
    parts.dead.visible = true;
    parts.head.rotation.x = 0;
    fold(animal);
    const { y } = root.position;
    const yaw = Math.atan2(Math.sin(root.rotation.y), Math.cos(root.rotation.y));
    burst.emit({ x: root.position.x, y: 0.2, z: root.position.z, amount: 16, colors: [0xe9dcc0, 0xf8f4ea, 0xc9b48a], speed: 0.8, up: 1, gravity: 2.6, life: 1, size: 0.05 });
    yield* glide(0.5, (u) => {
      const e = ease(u);
      root.rotation.z = 1.75 * e;
      root.rotation.y = yaw * (1 - e) + 0.35 * e;
      root.position.y = y * (1 - e) + parts.side * e + Math.sin(u * Math.PI) * 0.22;
    });
  }

  function* ascend(animal) {
    const { x, z } = animal.position;
    spirit.visible = true;
    spirit.scale.setScalar(1);
    yield* glide(3.2, (u, t) => {
      spirit.position.set(x + Math.sin(t * 2.4) * 0.1, 0.35 + u * 2.6, z);
      spirit.rotation.y = Math.sin(t * 1.4) * 0.3;
      spirit.userData.wings.forEach((wing, i) => (wing.rotation.z = (i ? -1 : 1) * Math.sin(t * 13) * 0.35));
      spirit.scale.setScalar(u > 0.8 ? Math.max(0.01, (1 - u) * 5) : 1);
    });
    spirit.visible = false;
  }

  /** Tempat terbuka yang tidak terlalu dekat dengan orang dan anjing lain, tapi masih kelihatan. */
  function huntingGround() {
    const { walkX, walkZ } = squad.world;
    const focus = squad.active?.position ?? bervy().position;
    let best = null;
    for (let k = 0; k < 40; k++) {
      const x = (Math.random() * 2 - 1) * (walkX - 1.2);
      const z = (Math.random() * 2 - 1) * (walkZ - 1.2);
      const clear = squad.obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + 0.9);
      const alone = squad.crowd.every((other) => gap(other.position, { x, z }) > 1.5);
      if (!clear || !alone) continue;
      const cost = Math.abs(Math.hypot(x - focus.x, z - focus.z) - 2.8) + Math.hypot(x - bervy().position.x, z - bervy().position.z) * 0.3;
      if (!best || cost < best.cost) best = { x, z, cost };
    }
    return best;
  }

  function* hunt() {
    const spot = huntingGround();
    if (!spot) return;
    const animal = pick(prey.filter((other) => other !== lastPrey));
    hunting = { animal };
    lastPrey = animal;
    both((dog) => (dog.occupied = true));
    let time = 0;
    try {
      yield* arrive(animal, spot);
      // Mengintai: berhenti, telinga tegak, lalu mengendap-endap dari dua sisi.
      both((dog) => {
        squad.perform(dog, 'stand', { hold: 30 });
        squad.look(dog, animal, 30);
        dog.express('perk');
      });
      yield* banter(GUARD_LINES.spot[animal.id], 1.2);
      const away = bearing(animal.position, bervy().position);
      let set = 0;
      dogs.forEach((dog, i) => {
        const a = away + (i ? 0.55 : -0.55);
        const at = squad.openSpot(spot.x + Math.sin(a) * 1.75, spot.z + Math.cos(a) * 1.75, 0.3);
        squad.moveTo(dog, at.x, at.z, { speed: dog.walkSpeed * 1.25, then: () => squad.faceTo(dog, bearing(dog.position, spot), () => {
          set += 1;
          squad.perform(dog, 'bow', { hold: 20 });
          squad.look(dog, animal, 20);
        }) });
      });
      yield (dt) => {
        idle(animal, (time += dt));
        return set === 2 || animal.state !== 'alive';
      };
      const pounceAt = time + 1.3;
      yield (dt) => {
        idle(animal, (time += dt));
        return time > pounceAt || animal.state !== 'alive';
      };

      // Terkam!
      const caught = animal.state === 'alive' && Math.random() < CATCH;
      if (animal.state === 'alive') {
        dogs.forEach((dog, i) => {
          const a = bearing(animal.position, dog.position);
          squad.moveTo(dog, spot.x + Math.sin(a) * (0.45 + i * 0.08), spot.z + Math.cos(a) * (0.45 + i * 0.08), { speed: dog.runSpeed * 1.9, then: () => squad.perform(dog, 'stand', { hold: 20 }) });
        });
        yield () => dogs.some((dog) => gap(dog.position, spot) < (caught ? 0.72 : 1.15));
      }
      // Bisa jadi ia diselamatkan pengguna tepat saat diterkam.
      if (!caught || animal.state !== 'alive') {
        if (animal.state === 'alive') yield* flee(animal);
        both((dog) => {
          squad.perform(dog, 'stand', { hold: 10 });
          dog.express('bark');
          squad.look(dog, animal, 3);
        });
        sounds.bark(bervy().breed.voice);
        yield* banter(pick(GUARD_LINES.missed));
        return;
      }
      yield* collapse(animal);
      dogs.forEach((dog) => {
        squad.faceTo(dog, bearing(dog.position, spot), () => squad.perform(dog, 'sit', { hold: 30 }));
        dog.express('happy');
      });
      yield* banter(pick(GUARD_LINES.caught));
      yield* ascend(animal);
      // Orang terdekat yang melihat ikut protes.
      const witness = squad.folks.filter((person) => !person.occupied && gap(person.position, spot) < 9).sort((a, b) => gap(a.position, spot) - gap(b.position, spot))[0];
      if (witness) {
        squad.look(witness, bervy(), 4);
        say(witness, pick(GUARD_LINES.scold), 2.8);
        both((dog) => squad.look(dog, witness, 2.5));
        yield 2.4;
      }
      // Tidak dimakan: diendus sebentar, bosan, lalu ditinggal.
      both((dog) => squad.perform(dog, 'sniff', { hold: 8 }));
      yield 1.6;
      yield* banter(pick(GUARD_LINES.bored));
      hunting.leaveBehind = true;
    } finally {
      both((dog) => (dog.occupied = false));
      spirit.visible = false;
      if (!hunting.leaveBehind) animal.root.visible = false;
    }
  }

  /** Yang ditinggal mengecil jadi gumpalan benang setelah mereka pergi. */
  function* tidy(animal) {
    yield 7;
    yield* glide(0.6, (u) => animal.root.scale.setScalar(Math.max(0.01, 1 - u)));
    burst.emit({ x: animal.position.x, y: 0.12, z: animal.position.z, amount: 10, colors: [0xffffff, 0xf2dcc0], speed: 0.3, up: 0.8, gravity: -0.2, life: 1.6, size: 0.05 });
    animal.root.visible = false;
  }

  /** Pengguna mengetuk hewannya: yang masih hidup kabur dan selamat. */
  function shoo(animal, api) {
    sounds[animal.call]();
    if (animal.state !== 'alive' || !stories.has(KEY)) {
      if (animal.state === 'dead') api.say('Sudah is dead. Turut berduka.', 2200);
      return;
    }
    say(animal, { burung: 'Cit! Makasih sudah diingatkan!', kucing: 'Meong! Kabur!', tikus: 'Cit cit! Selamat!' }[animal.id], 1.8);
    animal.state = 'gone';
    discover('rescue');
    stories.run(animal, flee(animal));
  }

  function* life(soon = 14 + Math.random() * 8) {
    nextHunt = soon;
    yield 3;
    for (;;) {
      if (!squad.autoRoam && !(called && nextHunt <= 0)) {
        yield 2;
        continue;
      }
      if (visiting) yield* pick([patrol, guardPost, guardPost, nap, chaseTail, playTogether])();
      else if (nextHunt <= 0) {
        called = false;
        yield* hunt();
        if (hunting?.leaveBehind) stories.run(hunting.animal, tidy(hunting.animal));
        hunting = null;
        nextHunt = 26 + Math.random() * 22;
      } else {
        yield* pick([patrol, patrol, guardPost, guardPost, nap, chaseTail, playTogether])();
      }
      yield 1 + Math.random() * 2;
    }
  }

  function* standBy() {
    yield* goBoth(homeSpots());
    both((dog) => squad.perform(dog, 'sit', { hold: 1e9 }));
  }

  function* answer(dog) {
    const buddy = dog === bervy() ? oklat() : bervy();
    dog.greeted = (dog.greeted ?? 0) + 1;
    squad.perform(dog, dog === oklat() && dog.greeted % 3 === 0 ? 'roll' : 'sit', { hold: 12 });
    dog.express('bark');
    sounds.bark(dog.breed.voice);
    say(dog, GREETINGS[dog.id][(dog.greeted - 1) % 3], 2.6);
    yield 0.9;
    // Selalu berdua: yang satu disapa, yang lain ikut menyahut.
    sounds.bark(buddy.breed.voice);
    buddy.express('bark');
    squad.look(buddy, dog, 3);
    yield 3.4;
    yield* life();
  }

  const clearPrey = () => {
    prey?.forEach((animal) => {
      stories.stop(animal);
      animal.root.visible = false;
      animal.state = 'gone';
    });
    if (spirit) spirit.visible = false;
  };

  return {
    enter(data) {
      if (!dogs) build();
      post = data.guardPost;
      visiting = Boolean(post.visit);
      if (!visiting && !prey) buildPrey(data);
      clearPrey();
      const spots = homeSpots();
      dogs.forEach((dog) => (dog.occupied = false));
      return { dogs, layout: Object.fromEntries(dogs.map((dog, i) => [dog.id, { ...spots[i], yaw: post.yaw, pose: 'sit' }])) };
    },
    start: () => stories.run(KEY, life()),
    pause(invited) {
      clearPrey();
      if (!dogs.some((dog) => invited.has(dog))) stories.run(KEY, standBy());
    },
    /** Ketuk pos jaga: mereka lari pulang lalu menggonggong. */
    alarm() {
      stories.run(KEY, (function* alarm() {
        clearPrey();
        yield* goBoth(homeSpots(), 1.5);
        dogs.forEach((dog, i) => {
          squad.faceTo(dog, post.yaw, () => squad.perform(dog, 'sit', { hold: 20 }));
          dog.express('bark');
          sounds.bark(dog.breed.voice + i * 0.1);
        });
        yield* banter(['Siap, Komandan!', 'Siap! Eh, siapa komandannya?']);
        yield 4;
        called = !squad.autoRoam;
        yield* life(called ? 2 : undefined);
      })());
    },
    greet: (dog) => stories.run(KEY, answer(dog)),
    /** Untuk tes: langsung mulai berburu. */
    huntNow: () => (nextHunt = 0),
    update(dt) {
      nextHunt -= dt;
      burst?.update(dt);
    },
  };
}
