// Kegiatan Bang Josh, Bang Muel, dan Ka Uti di luar rumah: duduk di tikar, ngobrol, minum es teh, melempar bola,
// mengelus anjing, memotret, dan joget. Tiap orang menjalankan satu naskah (lihat story.js) yang tidak pernah habis.

import * as THREE from 'three';
import { Person } from './people.js';
import { GUESTS, guestFor } from './guests.js';
import { TALKS, GREETINGS, pick } from '../lines.js';
import { createMoves } from '../story.js';
import { fuse } from '../yarn/fuse.js';
import { knitPlane, knitBall } from '../world/common.js';

/** Tempat duduk di tikar, dihitung dari tengah tikar. Semuanya menghadap ke tengah atau ke depan. */
const SEATS = [
  { x: -0.66, z: 0.06, yaw: Math.PI / 2 - 0.55 },
  { x: 0.68, z: 0.06, yaw: -Math.PI / 2 + 0.55 },
  { x: 0.0, z: -0.46, yaw: 0 },
];
/** Warna tikar tiap dunia: dua warna kotak-kotak. */
const MATS = {
  night: [0x6a78c8, 0xf0ecff], natal: [0xb8232f, 0xf8f4ea], imlek: [0xc8232c, 0xf0b92a], lebaran: [0x2f8f7c, 0xf0dfae],
  valentine: [0xe58aa5, 0xfdf3ea], paskah: [0x9fd68a, 0xfdf8f0], merdeka: [0xd8222f, 0xfdfaf2],
};
/** Seberapa sering tiap orang memilih satu kegiatan. */
const HABITS = {
  josh: { sit: 3, chat: 4, ball: 4, pet: 3, stroll: 2, pose: 2 },
  muel: { sit: 5, chat: 4, drink: 4, pet: 3, stroll: 1, dance: 1 },
  uti: { sit: 3, chat: 4, photo: 5, pet: 4, stroll: 2, dance: 1 },
};
const BALL_REST = 34;

const wait = (from, to) => from + Math.random() * (to - from);
const draw = (weights) => {
  let dice = Math.random() * Object.values(weights).reduce((a, b) => a + b, 0);
  return Object.keys(weights).find((key) => (dice -= weights[key]) < 0);
};

export function createHangout({ squad, sounds, stories, say, quality }) {
  const { go, face, pose, bearing, gap } = createMoves(squad);
  const casts = new Map();
  const mats = new Map();
  let people = [];
  let mat = null;
  let ballRest = 12;

  // ---------- Menyiapkan dunia ----------

  /** Tiga orang dengan baju dunia ini. Dirajut sekali, lalu dijahit jadi sedikit mesh supaya ringan. */
  function castFor(theme) {
    if (!casts.has(theme)) {
      casts.set(theme, GUESTS.map((guest) => {
        const person = new Person(guestFor(guest, theme), quality === 'high' ? 'medium' : 'low');
        fuse(person.root, person.joints);
        person.favourites = ['idle'];
        return person;
      }));
    }
    return casts.get(theme);
  }

  /** Tempat lapang untuk tikar: dekat panggung, tidak di depan kamera, dan tidak menimpa benda. */
  function findMatSpot(data, world) {
    if (data.mat) return data.mat;
    const { stage } = data;
    const taken = [...data.obstacles, ...Object.values(data.layout).map(({ x, z }) => ({ x, z, r: 0.25 }))];
    let best = null;
    for (let ring = 2.4; ring < 6; ring += 0.3) {
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * Math.PI * 2;
        const x = stage.x + Math.sin(a) * ring;
        const z = stage.z + Math.cos(a) * ring;
        if (Math.abs(x) > world.walkX - 0.9 || Math.abs(z) > world.walkZ - 0.9) continue;
        const room = Math.min(...taken.map((o) => Math.hypot(o.x - x, o.z - z) - o.r));
        if (room < 1.05) continue;
        // Makin dekat makin baik; yang di depan panggung menutupi kamera, jadi dihindari.
        // Yang tepat di belakang tertutup Mama dan Bapak, dan sisi kanan tertutup panel di layar lebar.
        const side = x - stage.x;
        const cost = ring + Math.max(0, z - stage.z - 0.4) * 2.2 + Math.max(0, 2.5 - Math.abs(side)) * 1.8 + (side > 0 ? 0.8 : 0) - Math.min(room, 1.6) * 0.5;
        if (!best || cost < best.cost) best = { x, z, cost };
      }
    }
    const spot = best ?? { x: stage.x - 2.6, z: stage.z - 1 };
    return { ...spot, yaw: THREE.MathUtils.clamp((stage.x - spot.x) * 0.12, -0.35, 0.35) };
  }

  function matFor(theme, data, world) {
    if (mats.has(theme)) return mats.get(theme);
    const spot = findMatSpot(data, world);
    const group = new THREE.Group();
    group.position.set(spot.x, 0, spot.z);
    group.rotation.y = spot.yaw ?? 0;
    if (!spot.ready) {
      const [a, b] = MATS[theme] ?? MATS.natal;
      const { mesh } = knitPlane({ width: 2, depth: 1.5, w: 0.08, h: 0.068, y: 0.062, seed: 9, paint: (x, z) => ((Math.floor((x + 9) / 0.34) + Math.floor((z + 9) / 0.34)) % 2 ? a : b) });
      mesh.raycast = () => {};
      // Alas polos di bawahnya menutup jahitan tanah dan karpet yang menonjol.
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.05, 1.52), new THREE.MeshStandardMaterial({ color: a, roughness: 1 }));
      base.position.y = 0.032;
      base.receiveShadow = true;
      base.raycast = () => {};
      group.add(base, mesh);
    }
    // Camilan di tengah: semangkuk popcorn dan dua gelas es teh.
    const bowl = knitBall(0.12, { color: 0xc8452f, w: 0.036, h: 0.03, depth: 0.02, quality: 'low', ry: 0.075 });
    bowl.position.set(0.02, 0.07, 0.34);
    const corn = knitBall(0.1, { stitch: 'curl', color: 0xfff1c4, w: 0.05, h: 0.045, depth: 0.04, scatter: true, quality: 'low', ry: 0.06 });
    corn.position.set(0.02, 0.125, 0.34);
    group.add(bowl, corn);
    [-0.2, 0.24].forEach((x) => {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.12, 14), new THREE.MeshPhysicalMaterial({ color: 0xd98a3a, roughness: 0.1, transparent: true, opacity: 0.78 }));
      glass.position.set(x, 0.09, 0.4);
      group.add(glass);
    });
    data.group.add(group);
    const c = Math.cos(group.rotation.y);
    const s = Math.sin(group.rotation.y);
    const built = {
      x: spot.x,
      z: spot.z,
      seats: SEATS.map((seat) => ({ x: spot.x + seat.x * c + seat.z * s, z: spot.z - seat.x * s + seat.z * c, yaw: seat.yaw + group.rotation.y, by: null })),
    };
    mats.set(theme, built);
    return built;
  }

  // ---------- Naskah ----------

  const stand = (person) => {
    if (person.seat) person.seat.by = null;
    person.seat = null;
    person.idlePose = 'idle';
  };
  /** Menggeser sisa jarak ke tempat duduknya, supaya pas di tikar. */
  function* nudge(person, seat) {
    const { x, z } = person.position;
    let t = 0;
    yield (dt) => {
      t = Math.min(1, t + dt / 0.4);
      person.position.x = x + (seat.x - x) * t;
      person.position.z = z + (seat.z - z) * t;
      return t >= 1;
    };
  }
  const sitNow = (person, seat) => {
    seat.by = person;
    person.seat = seat;
    person.idlePose = 'lesehan';
  };
  /** Pose yang sama punya versi duduk dan berdiri. */
  const styled = (person, up, down) => (person.seat ? down : up);
  const companions = (person) => people.filter((other) => other !== person && !other.occupied);

  function* sit(person) {
    if (!person.seat) {
      const free = mat.seats.filter((seat) => !seat.by).sort((a, b) => gap(person.position, a) - gap(person.position, b))[0];
      if (!free) return;
      // Dipesan dulu, supaya tidak direbut orang lain di tengah jalan.
      free.by = person;
      person.toMat = true;
      try {
        if (!(yield* go(person, free.x, free.z))) return;
        yield* face(person, free.yaw);
        yield* nudge(person, free);
        sitNow(person, free);
      } finally {
        person.toMat = false;
        if (person.seat !== free && free.by === person) free.by = null;
      }
    }
    squad.perform(person, 'lesehan', { hold: 1e9 });
    for (let k = 0; k < 3; k++) {
      yield wait(4, 8);
      const friend = companions(person).find((other) => other.seat);
      if (friend && Math.random() < 0.6) yield* talk(person, friend);
      else if (Math.random() < 0.5) yield* pose(person, 'lesehanMinum', 5.2);
      squad.perform(person, 'lesehan', { hold: 1e9 });
    }
    if (Math.random() < 0.45) return;
    stand(person);
  }

  /** Percakapan dua arah. Lawan bicara berhenti dari naskahnya sampai obrolan selesai. */
  function* talk(a, b) {
    const fits = TALKS.filter(({ who }) => who.includes(a.id) && who.includes(b.id));
    if (!fits.length) return;
    const script = pick(fits.filter((t) => t !== a.lastTalk)) ?? fits[0];
    a.lastTalk = script;
    const order = script.who[0] === a.id ? [a, b] : [b, a];
    const isGuest = people.includes(b);
    if (isGuest) stories.stop(b);
    a.occupied = true;
    b.occupied = true;
    try {
      if (!b.seat && (isGuest || ready(b))) yield* face(b, a.position);
      for (let i = 0; i < script.say.length; i++) {
        const [speaker, listener] = i % 2 ? [order[1], order[0]] : order;
        // Lawan bicaranya dipanggil pengguna atau pergi: obrolannya berhenti di situ.
        if (isGuest ? stories.has(b) : !ready(b)) return;
        squad.look(speaker, listener, 3.4);
        squad.look(listener, speaker, 3.4);
        squad.perform(speaker, styled(speaker, 'cerita', 'lesehanCerita'), { hold: 12 });
        squad.perform(listener, listener.idlePose, { hold: 12 });
        say(speaker, script.say[i], 2.6);
        yield 2.5;
      }
      if (!isGuest && !ready(b)) return;
      [a, b].forEach((person) => squad.perform(person, styled(person, 'ketawa', 'lesehanKetawa'), { hold: 8 }));
      yield 1.8;
    } finally {
      a.occupied = false;
      b.occupied = false;
      // Saat foto atau permainan mulai, semua sudah diberi tempat. Jangan dibatalkan.
      if (!squad.locked) squad.perform(a, a.idlePose, { hold: 3 });
      if (isGuest) {
        if (!stories.has(b)) stories.run(b, life(b, 2));
      } else if (ready(b) || (!squad.locked && ['cerita', 'ketawa'].includes(b.poseName))) squad.perform(b, b.idlePose, { hold: 3 });
    }
  }

  /** Mama atau Bapak yang sedang santai atau sedang kita ajak bicara. */
  const ready = (person) => person !== squad.active && !squad.focus && !squad.locked && person.brain.mode === 'rest' && !person.brain.seat;

  function* chat(person) {
    const free = [...companions(person), ...squad.people.filter((elder) => squad.isFree(elder) && !elder.occupied)];
    if (!free.length) return;
    const friend = pick(free);
    if (!(person.seat && friend.seat)) {
      stand(person);
      const away = friend.seat ? friend.seat.yaw : bearing(friend.position, person.position);
      const reach = person.radius + friend.radius + (friend.seat ? 0.75 : 0.4);
      const spot = squad.openSpot(friend.position.x + Math.sin(away) * reach, friend.position.z + Math.cos(away) * reach, 0.2);
      yield* go(person, spot.x, spot.z);
      if (friend.occupied || gap(person.position, friend.position) > reach + 0.9) return;
      yield* face(person, friend.position);
    }
    yield* talk(person, friend);
  }

  function* pet(person) {
    stand(person);
    if (!squad.petFree(person)) return;
    yield () => person.brain.mode === 'rest';
    if (Math.random() < 0.5) yield* pose(person, 'ketawa', 1.8);
  }

  function* throwBall(person, polite = true) {
    const { ball, chase } = squad;
    if (polite && (ballRest > 0 || chase.active || squad.dogs.filter((dog) => squad.isFree(dog)).length < 1)) return;
    ballRest = BALL_REST;
    stand(person);
    const { walkX, walkZ } = squad.world;
    // Lempar ke arah yang lapang, menuju tengah dunia.
    const heading = bearing(person.position, { x: (Math.random() - 0.5) * 3, z: (Math.random() - 0.5) * 3 });
    const far = 2.4 + Math.random() * 1.2;
    const x = THREE.MathUtils.clamp(person.position.x + Math.sin(heading) * far, -walkX, walkX);
    const z = THREE.MathUtils.clamp(person.position.z + Math.cos(heading) * far, -walkZ, walkZ);
    yield* face(person, { x, z });
    say(person, pick(['Siap... tangkap!', 'Siapa cepat dia dapat!', 'Ayo, kejar!']), 2);
    squad.perform(person, 'lempar', { hold: 6 });
    yield 0.72;
    const hand = person.arms[1].elbow.localToWorld(new THREE.Vector3(0, -0.17, 0));
    squad.throwBall(x, z, { from: { x: hand.x, y: hand.y, z: hand.z }, politely: polite });
    ball.mesh.visible = true;
    yield 1;
    yield* pose(person, pick(['clap', 'thumbs', 'ketawa']), 3);
  }

  function* photo(person) {
    const models = [...squad.dogs.filter((dog) => squad.isFree(dog) || dog === squad.active), ...squad.people.filter((elder) => !elder.brain.seat), ...companions(person)]
      .filter((model) => model.brain.mode === 'rest' && gap(model.position, person.position) < 7);
    if (!models.length) return;
    stand(person);
    const model = pick(models);
    const reach = model.isDog ? 1.15 : 1.5;
    const spot = squad.openSpot(model.position.x + Math.sin(model.yaw) * reach, model.position.z + Math.cos(model.yaw) * reach, 0.2);
    yield* go(person, spot.x, spot.z);
    yield* face(person, model.position);
    yield* snap(person, model);
  }

  function* snap(person, model = null) {
    squad.look(person, model ?? squad.active, 4);
    if (model) squad.look(model, person, 4);
    squad.perform(person, 'foto', { hold: 8 });
    say(person, model?.isDog ? `${model.name}, lihat sini!` : 'Senyum!', 1.6);
    yield 1.75;
    say(person, 'Cekrek!', 1.4);
    if (model?.isDog) model.express('happy');
    yield 1.7;
  }

  const ACTIVITIES = {
    sit,
    chat,
    pet,
    photo,
    ball: throwBall,
    *drink(person) {
      yield* pose(person, styled(person, 'minum', 'lesehanMinum'), 5.2);
    },
    *pose(person) {
      stand(person);
      yield* pose(person, pick(['thumbs', 'wave']), 3.4);
    },
    *dance(person) {
      stand(person);
      yield* pose(person, 'dance', 6, true);
    },
    *stroll(person) {
      stand(person);
      squad.wander(person);
      yield () => person.brain.mode === 'rest';
    },
  };

  /** Keseharian: memilih kegiatan, istirahat sebentar, lalu memilih lagi. */
  function* life(person, pause = 1) {
    yield wait(pause, pause + 2);
    for (;;) {
      // Pengguna yang meminta gerak seminimal mungkin: mereka tetap di tempat.
      if (squad.autoRoam) yield* ACTIVITIES[draw(HABITS[person.id])](person);
      squad.perform(person, person.idlePose, { hold: 60 });
      yield wait(1.5, 4);
    }
  }

  /** Semua sedang ditata untuk permainan: yang tidak ikut menunggu di tikar. */
  function* stepAside(person, seat) {
    if (person.seat) return;
    person.toMat = true;
    try {
      yield* go(person, seat.x, seat.z, { speed: person.runSpeed });
      yield* face(person, seat.yaw);
      if (gap(person.position, seat) < 1) yield* nudge(person, seat);
      sitNow(person, seat);
    } finally {
      person.toMat = false;
      if (person.seat !== seat && seat.by === person) seat.by = null;
    }
    squad.perform(person, 'lesehan', { hold: 1e9 });
  }

  function* greet(person, count) {
    person.greeted = count + 1;
    say(person, GREETINGS[person.id][count % 3], 2.6);
    sounds.hello();
    if (person.id === 'josh' && count % 3 === 2 && !squad.locked) yield* throwBall(person, false);
    else if (person.id === 'uti' && !person.seat) {
      yield 0.5;
      squad.perform(person, 'foto', { hold: 8 });
      yield 1.75;
      sounds.shutter();
      yield 1.7;
    } else if (person.id === 'muel') {
      sounds.slurp();
      yield* pose(person, styled(person, 'minum', 'lesehanMinum'), 5);
    } else {
      yield* pose(person, styled(person, 'thumbs', 'lesehanKetawa'), 3.2);
    }
    squad.perform(person, person.idlePose, { hold: 4 });
    yield* life(person);
  }

  return {
    /** Menyiapkan orang dan tikar untuk dunia ini. Mengembalikan posisi awalnya. */
    enter(theme, data, world) {
      people = castFor(theme);
      mat = matFor(theme, data, world);
      mat.seats.forEach((seat) => (seat.by = null));
      const layout = {};
      people.forEach((person, i) => {
        person.occupied = false;
        person.toMat = false;
        const seat = mat.seats[i];
        sitNow(person, seat);
        layout[person.id] = { x: seat.x, z: seat.z, yaw: seat.yaw, pose: 'lesehan' };
      });
      return { people, layout, obstacles: [...data.obstacles, { x: mat.x, z: mat.z, r: 0.82, mat: true }] };
    },
    start() {
      mat.seats.forEach((seat) => (seat.by = people.find((person) => person.seat === seat) ?? null));
      people.forEach((person, i) => stories.run(person, life(person, 4 + i * 3)));
    },
    /** Dipanggil saat permainan, foto, atau pesta dimulai. `invited` berisi yang ikut ditata. */
    pause(invited) {
      people.forEach((person) => {
        person.occupied = false;
        if (invited.has(person)) stand(person);
      });
      mat.seats.forEach((seat) => (seat.by = people.find((person) => person.seat === seat) ?? null));
      people.filter((person) => !invited.has(person)).forEach((person) => {
        const seat = person.seat ?? mat.seats.find((free) => !free.by);
        seat.by = person;
        stories.run(person, stepAside(person, seat));
      });
    },
    greet(person) {
      stories.run(person, greet(person, person.greeted ?? 0));
    },
    update(dt) {
      ballRest -= dt;
    },
  };
}
