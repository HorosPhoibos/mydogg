// Desa Natal: pohon besar, Santa dan elf, kereta salju, rumah kue jahe, kolam es, dan banyak kejutan.
// Semua benda di sini bisa diketuk. Bentuk bendanya ada di christmas-props.js.

import * as THREE from 'three';
import { fuse, Loft, knitBall, plush, placed, scatter, patchFloor, noise, seededRandom, createTasks, wobble, squish, createBurst, buildDoor } from './common.js';
import { Person, FOLK } from '../people/people.js';
import * as P from './christmas-props.js';

export const CHRISTMAS = { width: 20, depth: 16 };

const TREE = { x: 0, z: -4 };
const HOUSE_AT = { x: -6, z: -4.9 };
const POND = { x: 5.1, z: 3.7, r: 1.75 };
const FIRE = { x: -4.9, z: 2.9 };
const SLEIGH = { x: 5.7, z: -4.3 };
const SANTA = { x: -2.45, z: -1.75, yaw: 0.35 };
const DOOR = { x: -8.1, z: 0.6, yaw: 0.7 };
const PATHS = [
  [0, 1, HOUSE_AT.x, HOUSE_AT.z + 1.4], [0, 1, FIRE.x, FIRE.z], [0, 1, POND.x, POND.z], [0, 1, SLEIGH.x, SLEIGH.z + 1], [0, 1, DOOR.x, DOOR.z],
];
const SNOW_BITS = [0xffffff, 0xe6effb, 0xd3e4f7];
const oneOf = (list) => list[Math.floor(Math.random() * list.length)];
const smooth = (u) => u * u * (3 - 2 * u);

function pathDistance(x, z) {
  let best = 9;
  for (const [ax, az, bx, bz] of PATHS) {
    const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u));
  }
  return best;
}

function floorPaint(x, z) {
  const pond = Math.hypot(x - POND.x, (z - POND.z) * 1.15);
  if (pond < POND.r) return Math.abs(noise(x * 2.2, z * 2.2)) < 0.05 ? 0xe8f6ff : 0x9fd0ee;
  if (pond < POND.r + 0.22) return 0xffffff;
  // Alas pohon dan jalan setapak dari karpet merah putih.
  const tree = Math.hypot(x - TREE.x, z - TREE.z);
  if (tree < 2.35) return tree > 2.2 ? P.GOLD : tree > 1.95 || tree < 1.55 ? P.RED : 0x8d6a4c;
  const wobbleEdge = pathDistance(x, z) + noise(x, z) * 0.07;
  if (wobbleEdge < 0.36) return 0xd9c3a4;
  if (wobbleEdge < 0.46) return 0xeee4d6;
  const n = noise(x * 0.8, z * 0.8);
  return n > 0.25 ? 0xffffff : n > -0.2 ? 0xf0f5fb : 0xe0e9f5;
}

/** Cahaya aurora: tiga pita tembus pandang di langit. */
function buildAurora() {
  const group = new THREE.Group();
  const materials = [];
  [[0x55f0b0, 0], [0x67b7ff, 1.3], [0xc58bff, 2.4]].forEach(([color, phase], k) => {
    const geometry = new THREE.PlaneGeometry(30, 4.2, 60, 6);
    const pos = geometry.attributes.position;
    const tint = new THREE.Color(color);
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const v = pos.getY(i) / 4.2 + 0.5;
      pos.setZ(i, Math.sin(x * 0.35 + phase) * 1.4);
      pos.setY(i, pos.getY(i) + Math.sin(x * 0.28 + phase * 2) * 0.8);
      const a = Math.sin(Math.min(1, v * 1.15) * Math.PI) * Math.cos((x / 30) * Math.PI);
      colors.push(tint.r * a, tint.g * a, tint.b * a);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 5.4 + k * 1.1, -13 - k);
    group.add(mesh);
    materials.push(material);
  });
  group.visible = false;
  return { group, materials };
}

function buildBells() {
  const group = new THREE.Group();
  const wood = ({ row }) => ((row >> 1) % 2 ? P.RED : P.SNOW);
  const post = (a, b) => plush(group, new Loft([a, a.map((v, i) => (v + b[i]) / 2), b].map((p) => ({ p, rx: 0.05 })), { side: [0, 0, 1], capStart: 0.5, capEnd: 0.5 }), wood, { w: 0.045, h: 0.038 });
  post([-1.25, 0, 0], [-1.25, 1.3, 0]);
  post([1.25, 0, 0], [1.25, 1.3, 0]);
  post([-1.35, 1.3, 0], [1.35, 1.3, 0]);
  const colors = [0xd9352c, 0xf08a2c, 0xf5c518, 0x3fa35c, 0x3f9bd0, 0x4c62c0, 0x9a5cc4, 0xf08ab0];
  const bells = colors.map((color, i) => {
    const bell = new THREE.Group();
    bell.position.set(-1.0 + i * 0.286, 1.26, 0);
    const size = 1.15 - i * 0.05;
    plush(bell, new Loft([
      { p: [0, -0.4 * size, 0], rx: 0.125 * size }, { p: [0, -0.26 * size, 0], rx: 0.085 * size }, { p: [0, -0.14, 0], rx: 0.05 },
    ], { side: [1, 0, 0], capStart: 0.1, capEnd: 0.9 }), () => color, { w: 0.034, h: 0.028, depth: 0.018 });
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), new THREE.MeshPhysicalMaterial({ color: P.GOLD, metalness: 0.8, roughness: 0.3 }));
    clapper.position.y = -0.43 * size;
    bell.add(clapper);
    group.add(bell);
    return bell;
  });
  return { group, bells };
}

function buildWorkshop() {
  const group = new THREE.Group();
  plush(group, new Loft([-0.8, 0, 0.8].map((x) => ({ p: [x, 0.46, 0], rx: 0.34, ry: 0.04 })), { side: [0, 0, 1], square: 5, capStart: 0.1, capEnd: 0.1 }), ({ row }) => (row % 6 ? 0x8a5129 : 0x6d3c1c), { w: 0.06, h: 0.05 });
  [-0.68, 0.68].forEach((x) => [-0.22, 0.22].forEach((z) => plush(group, new Loft([0, 0.22, 0.44].map((y) => ({ p: [x, y, z], rx: 0.04 })), { side: [1, 0, 0] }), () => 0x6d3c1c, { w: 0.04, h: 0.034 })));
  const toys = [
    placed(knitBall(0.11, { paint: ({ row }) => P.CANDY[row % 5], w: 0.03, h: 0.026, depth: 0.018, quality: 'low' }), -0.55, 0.61, 0.02),
    placed(P.buildGift(0.2, 0x4c9fd8, P.GOLD), -0.2, 0.5, 0.02),
    placed(P.buildGingerman(), 0.2, 0.5, 0.02),
    placed(P.buildPenguin(P.RED), 0.56, 0.5, 0.02),
  ];
  toys[2].scale.setScalar(0.55);
  toys[3].scale.setScalar(0.5);
  toys.forEach((toy) => group.add(toy));
  return { group, toys };
}

function buildCocoa() {
  const group = new THREE.Group();
  plush(group, new Loft([0, 0.17, 0.34].map((y) => ({ p: [0, y, 0], rx: 0.24 })), { side: [1, 0, 0], capStart: 0.05, capEnd: 0.05 }), ({ row, n }) => (n.y > 0.6 ? 0xc99a66 : row % 5 ? 0x7a4a28 : 0x5f3718), { w: 0.055, h: 0.046 });
  const mug = new THREE.Group();
  mug.position.y = 0.36;
  plush(mug, new Loft([{ p: [0, 0, 0], rx: 0.12 }, { p: [0, 0.1, 0], rx: 0.13 }, { p: [0, 0.22, 0], rx: 0.135 }], { side: [1, 0, 0], capStart: 0.1, capEnd: 0 }), ({ row }) => (row % 5 < 2 ? P.SNOW : P.RED), { w: 0.034, h: 0.028, depth: 0.018 });
  const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.01, 20), new THREE.MeshStandardMaterial({ color: 0x5a2d14, roughness: 0.35 }));
  drink.position.y = 0.2;
  mug.add(drink);
  [[-0.04, 0.03], [0.05, -0.02], [0, 0.07]].forEach(([x, z]) => mug.add(placed(knitBall(0.034, { color: P.SNOW, w: 0.016, h: 0.014, depth: 0.01, quality: 'low' }), x, 0.215, z)));
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 18), new THREE.MeshStandardMaterial({ color: P.RED, roughness: 0.8 }));
  handle.position.set(0.17, 0.11, 0);
  mug.add(handle);
  group.add(mug);
  group.userData.mug = mug;
  return group;
}

export function buildChristmas(quality) {
  const group = new THREE.Group();
  const rand = seededRandom(1225);
  const tasks = createTasks();
  const burst = createBurst(group, 200);
  const interactives = [];
  const obstacles = [];
  const blockers = [];
  const npcs = [];
  let lastTime = 0;
  let now = 0;

  group.add(patchFloor({ width: CHRISTMAS.width, depth: CHRISTMAS.depth, size: 4, paint: floorPaint, quality, base: 0x8fa6c4, fringeColor: 0xffffff, loose: quality === 'high' ? 1.17 : 1 }));

  /**
   * Menaruh benda. Bagian yang diam disatukan dulu supaya ringan digambar; keep berisi bagian yang bergerak
   * sendiri dan tidak tercatat di userData. r untuk rintangan jalan, hide untuk benda besar yang disembunyikan saat menghalangi kamera.
   */
  const put = (object, { x, z, yaw = 0, y = 0 }, { r = 0, hide = 0, keep = null, still = false } = {}) => {
    fuse(object, keep, { still });
    object.position.set(x, y, z);
    object.rotation.y = yaw;
    group.add(object);
    if (r) obstacles.push({ x, z, r });
    if (hide) blockers.push({ object, x, z, r: hide });
    return object;
  };
  const tap = (id, object, onTap) => interactives.push({ id, object, onTap });
  const snowPuff = (x, y, z, amount = 14) => burst.emit({ x, y, z, amount, colors: SNOW_BITS, speed: 0.7, up: 0.8, spread: 0.5, gravity: 2.2, life: 1.8, size: 0.07 });
  const sparkle = (x, y, z, amount = 16) => burst.emit({ x, y, z, amount, colors: [P.GOLD, 0xfff3c4, P.RED, 0x3fa35c], speed: 0.9, up: 1.8, gravity: 2.4, life: 1.7, size: 0.055 });

  /** Menjalankan animasi berdurasi tetap; ketukan berikutnya diabaikan sampai selesai. */
  const play = (object, seconds, step, done) => {
    if (object.userData.playing) return false;
    object.userData.playing = true;
    let t = 0;
    tasks.add((dt) => {
      t = Math.min(seconds, t + dt);
      step(t, dt);
      if (t < seconds) return false;
      object.userData.playing = false;
      done?.();
      return true;
    });
    return true;
  };
  const hop = (object, { height = 0.25, dur = 0.6, hops = 1, spin = 0 } = {}) => {
    const y = object.position.y;
    const yaw = object.rotation.y;
    return play(object, dur, (t) => {
      const u = t / dur;
      object.position.y = y + Math.abs(Math.sin(u * Math.PI * hops)) * height;
      object.rotation.y = yaw + spin * Math.PI * 2 * smooth(u);
    }, () => {
      object.position.y = y;
      object.rotation.y = yaw;
    });
  };
  /** Benda yang bisa bicara lewat gelembung, walau bukan tokoh utama. */
  const speaker = (id, root, height) => {
    const actor = { id, root, isDog: false, poseName: 'idle', headWorld(target) {
        root.getWorldPosition(target);
        target.y += height - 0.35;
        return target;
      } };
    npcs.push(actor);
    return actor;
  };

  // ---------- Pohon Natal, lampu, bintang, dan kereta mainan ----------
  const tree = put(P.buildChristmasTree(rand), TREE, { r: 1.45, hide: 1.1 });
  const { lights, star, starMaterial } = tree.userData;
  const LIGHT_MODES = [
    { name: 'Lampu warna-warni', colors: [0xff5148, 0xffd23f, 0x52e07c, 0x56b8ff, 0xff86c2], speed: 2.2 },
    { name: 'Lampu emas', colors: [0xffd27a, 0xffe9b8], speed: 1.2 },
    { name: 'Lampu salju', colors: [0xffffff, 0x9fd8ff], speed: 4 },
    { name: 'Lampu kejar-kejaran', colors: [0xff3b30, 0x35c759], speed: 7 },
  ];
  let mode = 0;
  let glow = 0;
  const lightColor = new THREE.Color();
  const paintLights = (time) => {
    const { colors, speed } = LIGHT_MODES[mode];
    for (let i = 0; i < lights.count; i++) {
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * speed + i * 1.7));
      lights.setColorAt(i, lightColor.set(colors[i % colors.length]).multiplyScalar(pulse + glow));
    }
    lights.instanceColor.needsUpdate = true;
  };
  paintLights(0);
  tap('natalStar', star, (api) => {
    const started = play(star, 11, (t, dt) => {
      star.rotation.y += dt * (t < 10 ? 5 : 5 * (11 - t));
      glow = Math.min(1, t) * (t > 10 ? 11 - t : 1);
      starMaterial.emissiveIntensity = 0.9 + glow * 1.6;
      if (Math.random() < dt * 6) sparkle(TREE.x + (Math.random() - 0.5) * 2.4, 1 + Math.random() * 2.6, TREE.z + 1, 3);
    }, () => {
      star.rotation.y = 0;
      glow = 0;
    });
    if (!started) return;
    api.carol();
    api.celebrate(9);
    api.say('Selamat Natal, semuanya!', 5000);
    folk.forEach((person) => person.setPose('dance'));
  });
  tap('natalTree', tree, (api) => {
    mode = (mode + 1) % LIGHT_MODES.length;
    wobble(tasks, tree, { amp: 0.025, freq: 12 });
    sparkle(TREE.x, 2.2, TREE.z + 0.9, 18);
    api.sounds.sleighBells();
    api.say(LIGHT_MODES[mode].name, 1600);
  });

  const train = P.buildTrain();
  put(train, TREE);
  let trainAngle = 0;
  let trainSpeed = 0.35;
  tap('natalTrain', train, (api) => {
    trainSpeed = 2.4;
    api.sounds.toot();
    const [x, , z] = train.userData.cars[0].position;
    burst.emit({ x: TREE.x + (x || 0), y: 0.45, z: TREE.z + (z || 0), amount: 10, colors: [0xffffff, 0xdfe3ea], speed: 0.3, up: 0.9, gravity: -0.4, life: 1.8, size: 0.08 });
    api.say('Tuut tuut! Keretanya ngebut!', 1800);
  });

  // ---------- Kado: tiap kado berisi kejutan kecil ----------
  const PRIZES = [
    ['Isinya permen tongkat!', () => P.buildCandyCane(0.42)],
    ['Isinya kue jahe!', () => P.buildGingerman()],
    ['Isinya boneka pinguin!', () => P.buildPenguin(P.GREEN)],
    ['Isinya kelinci salju!', () => P.buildBunny()],
    ['Isinya... kado lagi!', () => P.buildGift(0.24, P.GOLD, P.RED)],
    ['Isinya rusa kecil!', () => P.buildReindeer({ red: true })],
  ];
  [
    [1.75, -1.75, 0.5, P.GREEN, P.GOLD], [2.35, -2.15, 0.38, 0x4c9fd8, P.SNOW], [1.3, -1.35, 0.3, 0xf08ab0, P.SNOW],
    [-1.3, -1.45, 0.42, P.RED, P.SNOW], [2.75, -1.65, 0.28, P.GOLD, P.RED], [-1.75, -2.35, 0.34, 0x8a5cc4, P.GOLD],
  ].forEach(([x, z, size, color, ribbon], i) => {
    const gift = put(P.buildGift(size, color, ribbon), { x, z, yaw: i * 0.7 }, { r: size * 0.62 });
    const { lid } = gift.userData;
    const [text, make] = PRIZES[i];
    let prize = null;
    tap('natalGift', gift, (api) => {
      if (!prize) {
        prize = fuse(make());
        prize.scale.setScalar(i === 5 ? 0.4 : 0.8);
        gift.add(prize);
      }
      const base = size * 0.78;
      const started = play(gift, 3.4, (t) => {
        const open = smooth(Math.min(1, t / 0.4)) * (1 - smooth(Math.max(0, (t - 3) / 0.4)));
        lid.position.set(open * size * 0.7, base + open * size * 0.35, 0);
        lid.rotation.z = -open * 1.1;
        prize.visible = open > 0.1;
        prize.position.y = base - 0.3 + open * 0.42 + Math.abs(Math.sin(t * 5)) * 0.06 * open;
        prize.rotation.y = -gift.rotation.y + t * 2.2;
      });
      if (!started) return;
      api.sounds.gift();
      sparkle(x, 0.6, z, 14);
      api.say(text, 2200);
    });
  });

  // ---------- Santa dan para elf ----------
  const person = (data, at) => {
    const npc = new Person(data, 'low');
    put(npc.root, at, { r: npc.radius + 0.08, keep: npc.joints });
    npc.yaw = at.yaw;
    npc.home = at;
    npc.root.traverse((o) => (o.castShadow = o.isMesh && o.castShadow));
    npcs.push(npc);
    return npc;
  };
  const santa = person(FOLK.santa, SANTA);
  const elfA = person(FOLK.elfHijau, { x: -4.05, z: -1.0, yaw: 0.55 });
  const elfB = person(FOLK.elfMerah, { x: 3.35, z: -2.35, yaw: -0.5 });
  const folk = [santa, elfA, elfB];
  let flying = false;
  let santaTaps = 0;
  const SANTA_SAYS = ['Ho ho ho! Selamat Natal!', 'Anjing baik dapat kado!', 'Sudah tulis surat untukku?', 'Ketuk karungku, ada hadiahnya', 'Rudolf, hidungmu jangan redup ya'];
  tap('natalSanta', santa.root, (api) => {
    if (flying) return;
    api.talk(santa, SANTA_SAYS[santaTaps % SANTA_SAYS.length], 3);
    santa.setPose(santaTaps % 3 === 2 ? 'dance' : 'wave');
    santaTaps += 1;
    api.sounds.hoho();
  });
  const elfTap = (elf, lines) => (api) => {
    // Arah badan elf diatur Person lewat yaw, jadi putarannya juga lewat yaw.
    play(elf.root, 1.1, (t) => {
      const u = t / 1.1;
      elf.root.position.y = Math.abs(Math.sin(u * Math.PI * 3)) * 0.4;
      elf.yaw = elf.home.yaw + Math.PI * 2 * smooth(u);
    }, () => {
      elf.root.position.y = 0;
      elf.yaw = elf.home.yaw;
    });
    elf.setPose('wave');
    api.talk(elf, oneOf(lines), 2.6);
    api.sounds.boing();
    sparkle(elf.position.x, 1, elf.position.z, 8);
  };
  tap('natalElf', elfA.root, elfTap(elfA, ['Mainan ini hampir jadi!', 'Aku elf paling cepat!', 'Psst, kadonya jangan dikocok']));
  tap('natalElf', elfB.root, elfTap(elfB, ['Aku yang bungkus semua kado', 'Pitanya masih kurang satu', 'Anjingnya boleh kubawa pulang?']));

  // Karung Santa memberi topi Natal acak untuk tokoh yang sedang dipilih.
  const sack = new THREE.Group();
  sack.add(placed(knitBall(0.36, { color: 0x9a6238, w: 0.08, h: 0.068, depth: 0.045, quality: 'low' }), 0, 0.31, 0));
  plush(sack, new Loft([{ p: [0, 0.6, 0], rx: 0.17 }, { p: [0, 0.68, 0], rx: 0.13 }, { p: [0, 0.8, 0], rx: 0.21 }], { side: [1, 0, 0], capStart: 0, capEnd: 0.2 }), ({ p }) => (p.y < 0.7 ? P.GOLD : 0xa96e42), { w: 0.055, h: 0.045 });
  sack.add(placed(P.buildCandyCane(0.36), 0.04, 0.68, 0.04), placed(P.buildGift(0.17, P.GREEN, P.GOLD), -0.1, 0.76, 0));
  put(sack, { x: -3.15, z: -2.05 }, { r: 0.4, still: true });
  tap('natalSack', sack, (api) => {
    squish(tasks, sack, { amount: 0.25 });
    sparkle(-3.15, 0.9, -2.05, 16);
    api.sounds.gift();
    api.giveHat(['santa', 'elf', 'antlers', 'tree']);
  });

  const workshop = buildWorkshop();
  put(workshop.group, { x: -4.5, z: -1.75, yaw: 0.35 }, { r: 0.7, keep: workshop.toys, still: true });
  let nextToy = 0;
  tap('natalWorkshop', workshop.group, (api) => {
    const toy = workshop.toys[nextToy % workshop.toys.length];
    nextToy += 1;
    hop(toy, { height: 0.35, dur: 0.9, hops: 2, spin: 1 });
    api.sounds.hammer();
    api.talk(elfA, oneOf(['Tok tok tok!', 'Satu mainan lagi selesai!', 'Yang ini buat Kitty']), 2);
  });

  // ---------- Kereta salju, Rudolf, dan terbang keliling desa ----------
  const team = put(new THREE.Group(), { ...SLEIGH, yaw: -Math.PI / 2 });
  const sleigh = fuse(P.buildSleigh(), null, { still: true });
  sleigh.position.z = -1.5;
  sleigh.scale.setScalar(1.12);
  team.add(sleigh);
  const deer = [[-0.36, 0.35], [0.36, 0.35], [0, 1.75]].map(([x, z], i) => {
    const animal = fuse(P.buildReindeer({ red: i === 2 }));
    animal.position.set(x, 0, z);
    animal.userData.home = { x, z };
    team.add(animal);
    return animal;
  });
  const rudolf = deer[2];
  const rudolfTalk = speaker('rudolf', rudolf, 1.35);
  const reins = new THREE.MeshStandardMaterial({ color: 0x7a2a22, roughness: 0.8 });
  [-1, 1].forEach((sign) => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(sign * 0.22, 0.85, -0.85), new THREE.Vector3(sign * 0.3, 0.72, 0), new THREE.Vector3(sign * 0.28, 0.8, 0.7), new THREE.Vector3(sign * 0.14, 0.8, 2.05)]);
    team.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.012, 5), reins));
  });
  [-1.7, -0.6, 0.5, 1.5].forEach((dx) => obstacles.push({ x: SLEIGH.x - dx, z: SLEIGH.z, r: 0.62 }));
  blockers.push({ object: team, x: SLEIGH.x, z: SLEIGH.z, r: 1.6 });

  const route = new THREE.CatmullRomCurve3([
    [SLEIGH.x, 0, SLEIGH.z], [2.8, 1.9, -5.6], [-0.4, 3.6, -6.4], [-4.5, 4.1, -4.4], [-6.2, 3.1, -0.4], [-3, 2.3, 2.5], [1.4, 2.2, 3.1], [5.6, 2.7, 2.6], [8.8, 2.7, -0.6], [8.9, 1.3, -3.7],
  ].map((p) => new THREE.Vector3(...p)), true, 'centripetal');
  const at = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const FLIGHT = 15;
  tap('natalSleigh', sleigh, (api) => {
    if (flying) return;
    flying = true;
    team.add(santa.root);
    santa.root.position.set(0, 0.4, -1.62);
    santa.yaw = 0;
    santa.setPose('sofa');
    api.sounds.sleighBells(10);
    api.sounds.hoho();
    api.talk(santa, 'Ho ho ho! Terbang, Rudolf!', 3.5);
    play(team, FLIGHT, (t) => {
      const u = smooth(t / FLIGHT);
      route.getPointAt(u % 1, at);
      route.getTangentAt(u % 1, ahead);
      const settle = Math.min(1, t / 1.2, (FLIGHT - t) / 1.2);
      team.position.copy(at);
      team.rotation.order = 'YXZ';
      const heading = Math.atan2(ahead.x, ahead.z);
      const turn = Math.atan2(Math.sin(heading + Math.PI / 2), Math.cos(heading + Math.PI / 2));
      team.rotation.y = -Math.PI / 2 + turn * (settle < 1 ? smooth(settle) : 1);
      team.rotation.x = -Math.asin(THREE.MathUtils.clamp(ahead.y, -0.6, 0.6)) * settle;
      deer.forEach((animal, i) => {
        animal.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.14 * settle;
        animal.userData.legs.forEach((leg, k) => (leg.rotation.x = Math.sin(t * 9 + i + (k % 3 ? Math.PI : 0)) * 0.7 * settle));
      });
      if (Math.random() < 0.5) burst.emit({ x: at.x, y: at.y + 0.2, z: at.z, amount: 2, colors: [P.GOLD, 0xffffff, 0xfff3c4], speed: 0.4, up: 0.1, spread: 0.6, gravity: 0.8, life: 1.8, size: 0.06 });
    }, () => {
      team.position.set(SLEIGH.x, 0, SLEIGH.z);
      team.rotation.set(0, -Math.PI / 2, 0);
      deer.forEach((animal) => {
        animal.position.y = 0;
        animal.userData.legs.forEach((leg) => (leg.rotation.x = 0));
      });
      group.add(santa.root);
      santa.root.position.set(SANTA.x, 0, SANTA.z);
      santa.yaw = SANTA.yaw;
      santa.setPose('wave');
      snowPuff(SLEIGH.x, 0.2, SLEIGH.z, 24);
      flying = false;
    });
  });
  let noseBoost = 0;
  tap('natalRudolf', rudolf, (api) => {
    noseBoost = 4;
    if (!flying) hop(rudolf, { height: 0.35, dur: 1, hops: 2 });
    api.sounds.sleighBells();
    api.talk(rudolfTalk, oneOf(['Hidungku menyala!', 'Siap terbang malam ini!', 'Kabut? Serahkan padaku']), 2.6);
  });
  deer.slice(0, 2).forEach((animal) => tap('natalDeer', animal, (api) => {
    if (!flying) hop(animal, { height: 0.28, dur: 0.8, hops: 2 });
    wobble(tasks, animal.userData.head, { amp: 0.25, freq: 11, axis: 'z' });
    api.sounds.sleighBells();
  }));

  // ---------- Manusia salju ----------
  const snowman = put(P.buildSnowman(), { x: 3.75, z: -0.35, yaw: -0.55 }, { r: 0.48, hide: 0.4 });
  const snowmanTalk = speaker('snowman', snowman, 1.65);
  let snowmanTaps = 0;
  tap('natalSnowman', snowman, (api) => {
    const { head, hat, arms } = snowman.userData;
    const big = snowmanTaps % 3 === 2;
    const started = play(snowman, big ? 2 : 1.5, (t) => {
      const u = t / (big ? 2 : 1.5);
      const lift = Math.sin(u * Math.PI);
      hat.position.y = 0.17 + lift * 0.3;
      arms[1].rotation.z = lift * 0.9 + Math.sin(t * 14) * 0.15 * lift;
      if (big) {
        head.rotation.y = smooth(u) * Math.PI * 4;
        head.position.y = 1.36 + lift * 0.35;
      }
    });
    if (!started) return;
    snowmanTaps += 1;
    if (big) snowPuff(3.75, 1.2, -0.35, 22);
    api.sounds[big ? 'boing' : 'hello']();
    api.talk(snowmanTalk, big ? 'Kepalaku berputar!' : oneOf(['Halo! Dingin itu asyik', 'Wortelku jangan digigit ya', 'Peluk aku, tapi jangan lama-lama']), 2.6);
  });

  // ---------- Rumah kue jahe, si kue jahe yang kabur, dan prajurit kayu ----------
  const cottage = put(P.buildGingerHouse(), { ...HOUSE_AT, yaw: 0.28 }, { r: 1.35, hide: 1.3 });
  const gingerman = fuse(P.buildGingerman());
  gingerman.visible = false;
  // Larinya kencang, jadi bidang ketuknya dibuat lebih besar dari badannya.
  const reach = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  reach.position.y = 0.35;
  gingerman.add(reach);
  group.add(gingerman);
  const gingerTalk = speaker('gingerman', gingerman, 0.6);
  const runner = new THREE.CatmullRomCurve3([[-5.75, -4.05], [-5.3, -2.9], [-3.4, -0.2], [-0.8, 2.2], [1.7, 1.9], [1.6, 0.1], [-0.6, -0.6], [-3.3, 0.4], [-6, -1.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), true);
  tap('natalCottage', cottage, (api) => {
    const { door } = cottage.userData;
    const started = play(cottage, 12, (t, dt) => {
      door.rotation.y = -1.7 * smooth(Math.min(1, t / 0.5)) * (1 - smooth(Math.max(0, (t - 11.4) / 0.6)));
      const u = Math.max(0, Math.min(1, (t - 0.5) / 10.8));
      gingerman.visible = u > 0 && u < 1;
      if (!gingerman.visible) return;
      runner.getPointAt(u, at);
      runner.getTangentAt(u, ahead);
      gingerman.position.set(at.x, Math.abs(Math.sin(t * 11)) * 0.09, at.z);
      gingerman.rotation.y = Math.atan2(ahead.x, ahead.z);
      gingerman.userData.legs.forEach((leg, k) => (leg.rotation.x = Math.sin(t * 11 + k * Math.PI) * 0.9));
      gingerman.userData.arms.forEach((arm, k) => (arm.rotation.y = Math.sin(t * 11 + k * Math.PI) * 0.8));
    });
    if (!started) return;
    api.sounds.creak();
    setTimeout(() => gingerman.visible && api.talk(gingerTalk, 'Kejar aku kalau bisa!', 3), 1500);
  });
  tap('natalGinger', gingerman, (api) => {
    api.sounds.squeak();
    sparkle(gingerman.position.x, 0.5, gingerman.position.z, 20);
    api.talk(gingerTalk, oneOf(['Aduh, ketangkap!', 'Jangan dimakan ya!']), 2);
  });
  [[-7.75, -3.35, P.RED], [-4.2, -3.75, 0x2f5fa8]].forEach(([x, z, coat]) => {
    const soldier = put(P.buildNutcracker(coat), { x, z, yaw: 0.3 }, { r: 0.28 });
    tap('natalSoldier', soldier, (api) => {
      const { arms, jaw } = soldier.userData;
      play(soldier, 2, (t) => {
        const up = Math.min(1, t * 4, (2 - t) * 4);
        arms[1].rotation.x = -2.3 * up;
        arms[1].rotation.z = 0.35 * up;
        jaw.position.y = -0.06 - Math.abs(Math.sin(t * 12)) * 0.05 * up;
      });
      api.sounds.drum();
      api.say('Hormat, grak!', 1500);
    });
  });

  // ---------- Lonceng: tiap ketukan memainkan nada Jingle Bells berikutnya ----------
  const chime = buildBells();
  put(chime.group, { x: 5.95, z: -1.75, yaw: -0.45 }, { r: 0.5, keep: chime.bells });
  [-0.9, 0.9].forEach((dx) => obstacles.push({ x: 5.95 + dx * 0.9, z: -1.75 + dx * 0.43, r: 0.35 }));
  const TUNE = [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, 7];
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
  let played = 0;
  tap('natalBells', chime.group, (api) => {
    const pitch = TUNE[played % TUNE.length];
    const bell = chime.bells[SCALE.indexOf(pitch)];
    bell.userData.wobbling = false;
    bell.rotation.x = 0;
    wobble(tasks, bell, { amp: 0.5, freq: 13, dur: 0.9, axis: 'x' });
    api.sounds.bell(pitch);
    played += 1;
    if (played === 1) api.say('Ketuk terus loncengnya, jadi lagu!', 2600);
    if (played % TUNE.length === 0) {
      sparkle(5.95, 1.4, -1.75, 40);
      api.celebrate(3);
      api.say('Hebat! Kamu memainkan Jingle Bells!', 3500);
      api.discover('natalSong');
    }
  });

  // ---------- Iglo dan pinguin yang berselancar ----------
  const igloo = put(P.buildIgloo(), { x: 8.1, z: 1.1, yaw: -0.75 }, { r: 1.15, hide: 1 });
  tap('natalIgloo', igloo, (api) => {
    const { bear } = igloo.userData;
    const started = play(igloo, 3.2, (t) => {
      const out = smooth(Math.min(1, t / 0.5)) * (1 - smooth(Math.max(0, (t - 2.7) / 0.5)));
      bear.visible = out > 0.02;
      bear.position.z = 1.2 + out * 0.42;
      bear.rotation.z = Math.sin(t * 7) * 0.16 * out;
    });
    if (!started) return;
    api.sounds.pop();
    api.say(oneOf(['Anak beruang: Halo! Aku lagi bobok', 'Anak beruang: Punya ikan?', 'Anak beruang: Di dalam hangat lho']), 2400);
  });
  const penguins = [P.RED, P.GREEN, P.GOLD].map((scarf, i) => {
    const penguin = fuse(P.buildPenguin(scarf));
    group.add(penguin);
    penguin.userData.lane = 0.65 + i * 0.36;
    penguin.userData.angle = i * 2.1;
    penguin.userData.twirl = 0;
    tap('natalPenguin', penguin, (api) => {
      penguin.userData.twirl = 1.6;
      api.sounds.quack();
      snowPuff(penguin.position.x, 0.1, penguin.position.z, 8);
      api.say(oneOf(['Wiiii, licin!', 'Putaran tiga kali!', 'Nilai sepuluh dari juri!']), 1600);
    });
    return penguin;
  });
  obstacles.push({ x: POND.x, z: POND.z, r: POND.r * 0.92 });
  const ice = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 28), new THREE.MeshBasicMaterial());
  ice.rotation.x = -Math.PI / 2;
  ice.visible = false;
  put(ice, { x: POND.x, z: POND.z, y: 0.05 });
  ice.rotation.set(-Math.PI / 2, 0, 0);
  tap('natalPond', ice, (api) => {
    snowPuff(POND.x, 0.1, POND.z, 18);
    penguins.forEach((penguin) => (penguin.userData.twirl = 1.6));
    api.sounds.chirp();
    api.say('Kolamnya membeku. Pinguinnya pamer!', 2000);
  });

  // ---------- Api unggun, marshmallow, dan cokelat panas ----------
  const fire = put(P.buildCampfire(), FIRE, { r: 0.55 });
  [[-0.98, 0.15], [0.98, 0.15]].forEach(([dx, dz]) => obstacles.push({ x: FIRE.x + dx, z: FIRE.z + dz, r: 0.36 }));
  const fireLight = new THREE.PointLight(0xff9a3d, 5, 5.5, 1.5);
  fireLight.position.set(FIRE.x, 0.8, FIRE.z);
  group.add(fireLight);
  let flare = 0;
  let toasted = 0;
  const toast = new THREE.Color();
  tap('natalFire', fire, (api) => {
    flare = 1.6;
    toasted = Math.min(3, toasted + 1);
    const { marshmallow } = fire.userData;
    marshmallow.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      o.material.color.copy(toast.set([0xffffff, 0xf3d3a0, 0xc98a4b, 0x6b4022][toasted]));
    });
    burst.emit({ x: FIRE.x, y: 0.5, z: FIRE.z, amount: 16, colors: [0xffc23a, 0xff8a1f], speed: 0.5, up: 2, gravity: 0.6, life: 1.4, size: 0.04 });
    api.sounds.crackle();
    api.say(['', 'Marshmallow mulai hangat', 'Marshmallow-nya matang, harum!', 'Yah, marshmallow-nya gosong'][toasted], 2000);
    if (toasted === 3) toasted = 0;
  });
  const cocoa = put(buildCocoa(), { x: -3.35, z: 3.55 }, { r: 0.3 });
  tap('natalCocoa', cocoa, (api) => {
    squish(tasks, cocoa.userData.mug, { amount: 0.25 });
    burst.emit({ x: -3.35, y: 0.7, z: 3.55, amount: 8, colors: [0xffffff, 0xece5dd], speed: 0.15, up: 0.7, spread: 0.1, gravity: -0.3, life: 1.8, size: 0.05 });
    api.sounds.slurp();
    api.say('Slurp... cokelat panas untuk Mama dan Bapak', 2200);
  });

  // ---------- Kotak surat untuk Santa ----------
  const mailbox = put(P.buildMailbox(), { x: -5.9, z: 0.75, yaw: 0.5 }, { r: 0.26 });
  const WISHES = ['Kitty minta: elusan setiap hari', 'Jenges minta: camilan satu karung', 'Gemoy minta: bola yang tidak lari', 'Pompom minta: lonceng baru', 'Mama minta: semua sehat dan bahagia', 'Bapak minta: sandal yang tidak digigit'];
  let wish = 0;
  tap('natalMail', mailbox, (api) => {
    const { flag, letter } = mailbox.userData;
    const started = play(mailbox, 2.8, (t) => {
      flag.rotation.x = -1.3 * (1 - smooth(Math.min(1, t / 0.4))) - 1.3 * smooth(Math.max(0, (t - 2.4) / 0.4));
      letter.visible = t < 2.6;
      letter.position.set(0, 0.9 + smooth(Math.min(1, t / 0.8)) * 0.5, 0.3 + Math.sin(t * 3) * 0.03);
      letter.rotation.y = Math.sin(t * 4) * 0.3;
    });
    if (!started) return;
    api.sounds.rustle();
    api.say(WISHES[wish++ % WISHES.length], 2800);
  });

  // ---------- Lampu jalan, permen tongkat, pinus, dan gundukan salju ----------
  [[-2.7, 1.65], [2.9, 1.75], [-7.1, -2.3], [7.4, -1.05]].forEach(([x, z]) => {
    const lamp = put(P.buildLamp(), { x, z }, { r: 0.16 });
    tap('natalLamp', lamp, (api) => {
      lamp.userData.lit = !lamp.userData.lit;
      lamp.userData.glass.material.color.set(lamp.userData.lit ? 0xffdc8f : 0x5b6478);
      api.sounds.click();
      snowPuff(x, 2, z, 6);
    });
  });
  [[-4.95, -2.85], [-3.55, 1.05], [-1.9, 4.5], [1.9, 4.5], [3.25, 2.75], [4.6, -2.7], [7.1, 5.3], [-7.4, 4.6]].forEach(([x, z], i) => {
    const cane = put(P.buildCandyCane(0.95 + (i % 3) * 0.12), { x, z, yaw: i * 0.9 }, { r: 0.14 });
    tap('natalCane', cane, (api) => {
      wobble(tasks, cane, { amp: 0.2, freq: 15 });
      api.sounds.bell(SCALE[i]);
    });
  });
  const bunny = fuse(P.buildBunny());
  bunny.visible = false;
  group.add(bunny);
  [
    [-9, -6.6, 1.15], [-7.7, -7.1, 0.9], [-3.4, -6.9, 1.1], [-1.9, -7.3, 0.85], [2.3, -7.2, 1.0], [4.4, -6.8, 1.2], [6.6, -7.2, 0.9], [8.9, -6.4, 1.15],
    [9.1, -3.4, 0.95], [-9.2, -2.6, 1.05], [-9.1, 3.4, 1.1], [-8.3, 6.4, 0.95], [9.1, 4.3, 1.05], [8.2, 6.9, 0.85], [-5.3, 6.9, 0.8], [3.6, 7.1, 0.75],
  ].forEach(([x, z, size], i) => {
    const pine = put(P.buildPine(size, rand), { x, z, yaw: i }, { r: 0.42 * size, hide: 0.8 });
    tap('natalPine', pine, (api) => {
      wobble(tasks, pine, { amp: 0.06, freq: 15 });
      snowPuff(x, 1.4 * size, z, 26);
      api.sounds.rustle();
    });
  });
  const MOUNDS = [[1.2, 5.9], [-6.9, 2.3], [7.0, -2.65], [-1.0, -6.4], [4.1, 6.0]];
  MOUNDS.forEach(([x, z], i) => {
    const mound = put(knitBall(0.42 + (i % 2) * 0.1, { color: P.SNOW, stitch: 'curl', scatter: true, w: 0.09, h: 0.075, depth: 0.08, quality: 'low', ry: 0.28, darken: 0.85 }), { x, z, y: 0.05 }, { r: 0.4 });
    tap('natalBunny', mound, (api) => {
      squish(tasks, mound, { amount: 0.3 });
      snowPuff(x, 0.4, z, 20);
      const started = play(bunny, 2.6, (t) => {
        const out = Math.min(1, t * 3, (2.6 - t) * 3);
        bunny.visible = true;
        bunny.position.set(x, -0.35 + out * 0.6 + Math.abs(Math.sin(t * 6)) * 0.08, z + 0.1);
        bunny.rotation.y = Math.sin(t * 3) * 0.6;
      }, () => (bunny.visible = false));
      api.sounds[started ? 'squeak' : 'splash']();
      if (started) api.say('Ada kelinci salju!', 1600);
    });
  });

  // ---------- Langit: bulan, aurora, dan bintang ----------
  const aurora = buildAurora();
  group.add(aurora.group);
  let auroraOn = false;
  let auroraLevel = 0;
  const moon = placed(knitBall(1.25, { paint: ({ p }) => (noise(p.x * 2.6, p.y * 2.6) > 0.35 ? 0xe9dfb8 : 0xfff4cf), w: 0.17, h: 0.145, depth: 0.09, quality: 'low', darken: 0.95 }), 6.2, 7, -13.5);
  group.add(moon);
  tap('natalAurora', moon, (api) => {
    auroraOn = !auroraOn;
    squish(tasks, moon, { amount: 0.12 });
    api.sounds.chirp();
    api.say(auroraOn ? 'Aurora menari di langit!' : 'Aurora tidur lagi', 2000);
  });
  const stars = Array.from({ length: 60 }, () => ({ x: (rand() - 0.5) * 28, y: 4 + rand() * 7, z: -11 - rand() * 4, spin: rand() * 6, flip: rand() * 6, size: rand() }));
  group.add(scatter('curl', stars, (s) => 0.06 + s.size * 0.09, () => 0xfff3c4));

  // Pintu ajaib untuk pulang
  const door = put(buildDoor('Pulang'), DOOR, { r: 0.5, hide: 0.6 });
  tap('door', door, (api) => {
    door.userData.open(tasks);
    api.sounds.creak();
    api.travel('room');
  });

  const look = new THREE.Vector3();
  const busyTimers = folk.map(() => 3 + Math.random() * 5);

  return {
    group,
    interactives,
    npcs,
    obstacles,
    blockers,
    hideSpots: [{ x: -6.9, z: -6.4 }, { x: 8.2, z: -5.6 }, { x: 8.3, z: 3 }, { x: -7.9, z: 5 }],
    stage: { x: 0, z: 1 },
    layout: {
      kitty: { x: -1.35, z: 1.2, yaw: 0.3, pose: 'sit' },
      jenges: { x: -0.45, z: 0.75, yaw: 0.1, pose: 'sit' },
      gemoy: { x: 0.5, z: 1.3, yaw: -0.15, pose: 'sit' },
      pompom: { x: 1.4, z: 0.85, yaw: -0.35, pose: 'sit' },
      mama: { x: -0.85, z: -0.35, yaw: 0.15, pose: 'idle' },
      bapak: { x: 0.75, z: -0.4, yaw: -0.15, pose: 'idle' },
    },
    update(time, target) {
      const dt = Math.min(Math.max(time - lastTime, 0), 0.1);
      lastTime = time;
      now += dt;
      tasks.update(dt);
      burst.update(dt);
      paintLights(now);

      trainSpeed += (0.35 - trainSpeed) * Math.min(1, dt * 0.5);
      trainAngle += trainSpeed * dt;
      train.userData.cars.forEach((car, i) => {
        const a = trainAngle - i * 0.21;
        car.position.set(Math.cos(a) * 1.75, 0.02, -Math.sin(a) * 1.75);
        car.rotation.y = a + Math.PI;
      });

      noseBoost = Math.max(0, noseBoost - dt);
      rudolf.userData.noseMaterial.emissiveIntensity = 1 + Math.sin(now * 3) * 0.3 + (noseBoost ? 1.5 + Math.sin(now * 20) : 0);
      if (!flying) {
        deer.forEach((animal, i) => {
          if (!animal.userData.head.userData.wobbling) animal.userData.head.rotation.x = Math.sin(now * 0.8 + i * 2) * 0.12;
        });
      }

      penguins.forEach((penguin) => {
        const u = penguin.userData;
        u.angle += dt * (0.9 - u.lane * 0.3);
        u.twirl = Math.max(0, u.twirl - dt);
        penguin.position.set(POND.x + Math.cos(u.angle) * u.lane, 0.02, POND.z + Math.sin(u.angle) * u.lane * 0.86);
        penguin.rotation.set(0, -u.angle + smooth(u.twirl / 1.6) * Math.PI * 6, 0.1);
        u.wings.forEach((wing, k) => (wing.rotation.z = (k ? 1 : -1) * (0.35 + (u.twirl ? 0.9 : Math.sin(now * 4) * 0.15))));
      });

      flare = Math.max(0, flare - dt);
      fire.userData.flames.forEach((flame, i) => flame.scale.set(1, 1 + Math.sin(now * (9 + i * 2) + i) * 0.16 + flare * 0.5, 1));
      fireLight.intensity = 5 + Math.sin(now * 11) * 0.8 + flare * 4;

      auroraLevel += ((auroraOn ? 1 : 0) - auroraLevel) * Math.min(1, dt * 1.4);
      aurora.group.visible = auroraLevel > 0.01;
      aurora.materials.forEach((material, i) => (material.opacity = auroraLevel * (0.55 + Math.sin(now * 0.7 + i * 2) * 0.2)));
      aurora.group.position.x = Math.sin(now * 0.12) * 1.5;

      // Santa dan elf menoleh ke tokoh yang sedang dimainkan, dan sesekali melambaikan tangan.
      if (target) look.copy(target);
      folk.forEach((npc, i) => {
        npc.lookPoint = look;
        busyTimers[i] -= dt;
        const resting = !(flying && npc === santa);
        if (resting && npc.poseFinished) npc.setPose('idle');
        if (resting && busyTimers[i] <= 0) {
          busyTimers[i] = 5 + Math.random() * 7;
          npc.setPose(oneOf(['wave', 'dance', 'idle', 'thumbs', 'clap']));
        }
        npc.update(dt, now);
      });
    },
  };
}
