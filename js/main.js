// Titik masuk: menyiapkan panggung, kamera, interaksi, dan putaran gambar.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { createRoom, THEMES } from './world/room.js';
import { loadRoomEnvironment } from './world/baked.js';
import { createBall } from './world/ball.js';
import { Squad } from './dog/squad.js';
import { coreMaterial, setFuzz, setYarnQuality } from './yarn/material.js';
import { knitBall } from './yarn/loft.js';
import { sounds, createVoiceRepeater, setMuted } from './audio.js';
import { createUI } from './ui.js';
import { createFx } from './world/fx.js';
import { createBubbles } from './bubbles.js';
import { composePhoto, PHOTO_SIZE } from './photo.js';
import { EGGS as BASE_EGGS, EVENT_EGGS } from './eggs.js';
import { currentEvent } from './events.js';
import { BIRTHDAYS, birthdayDate, birthdayToday, nextBirthday } from './birthdays.js';
import { calendarEntries, specialToday, SPECIAL_DAYS, stamp, stamps, STAMP_IDS } from './calendar.js';
import { PHOTO_STYLES } from './people/people.js';
import { textBoard } from './world/festival.js';
import { createMusic } from './music.js';
import { createGuests } from './guests.js';
import { createGames, GAMES } from './games.js';
import { createWeather, isRainingNow } from './weather.js';
import { createBattle } from './hero/battle.js';
import { createNews } from './hero/news.js';
import { HERO_LOOKS, STAGE_REWARDS, clearStage, cleared, suitsUnlocked } from './hero/progress.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const stage = document.getElementById('stage');
const ROOM_TARGET_Y = 0.42;
const PARK_FOLLOW_DISTANCE = 8.5;
const CLOSE_DISTANCE = { dog: 2.05, person: 4.3 };
const PET_DISTANCE = 1.85;
const PETS_TO_FULL = 5;

function pickQuality() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (coarse || cores <= 4) return 'medium';
  return 'high';
}

function start() {
  const quality = pickQuality();
  setYarnQuality(quality);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studioEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = studioEnv;
  pmrem.dispose();
  // Rumah memakai panorama ruangan hasil render Blender, supaya pantulannya cocok dengan isi rumah.
  let roomEnv = null;
  const pickEnvironment = () => (scene.environment = themeId === 'room' && roomEnv ? roomEnv : studioEnv);
  loadRoomEnvironment(renderer, (env) => {
    roomEnv = env;
    pickEnvironment();
  });

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minPolarAngle = 0.5;
  controls.maxPolarAngle = 1.42;
  controls.minDistance = 1.2;
  controls.maxDistance = 24;
  controls.target.set(0, ROOM_TARGET_Y, 0);
  camera.position.set(0, 3.2, 7.2);

  // Cahaya. Bayangan mengikuti kamera supaya tetap tajam di taman yang luas.
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  const KEY_OFFSET = new THREE.Vector3(-2.4, 4.6, 3.2);
  key.position.copy(KEY_OFFSET);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 1);
  rim.position.set(3, 2.4, -3.6);
  scene.add(rim);

  const setShadowArea = (half) => {
    const cam = key.shadow.camera;
    cam.left = -half;
    cam.right = half;
    cam.top = half * 0.9;
    cam.bottom = -half * 0.9;
    cam.updateProjectionMatrix();
  };

  // Isi panggung
  const room = createRoom({ quality });
  scene.add(room.group);
  const ball = createBall(quality);
  scene.add(ball.mesh);
  const squad = new Squad(scene, quality, ball, sounds);
  const fx = createFx(scene);
  const weather = createWeather({ scene, sounds, lights: { hemi, key } });
  const bubbles = createBubbles(camera, stage, (actor) => squad.hear(actor));
  const music = createMusic();
  squad.say = bubbles.say;
  // Tamu di luar rumah. Mereka tidak bisa dipilih, jadi tidak ada di squad.actors.
  const guests = createGuests({ squad, sounds, say: bubbles.say, discover: (id) => discover(id), quality });

  let active = squad.byId('kitty');
  squad.active = active;
  const event = currentEvent();
  const birthday = birthdayToday(new Date(), new URLSearchParams(location.search).get('ultah'));
  // Hari Ibu, Hari Ayah, Hari Kartini: kejutannya mulai begitu masuk. Dicoba di luar tanggalnya dengan ?hari=ayah
  const special = birthday ? null : specialToday();
  // Kejutan dunia acara hanya dihitung selama acaranya berlangsung.
  const EGGS = { ...BASE_EGGS, ...(event ? EVENT_EGGS[event.id] : {}) };
  const EGG_COUNT = Object.keys(EGGS).length;
  let dressedForEvent = false;
  let speakers = squad.actors;
  let closeUp = false;
  let themeId = 'room';
  let worldData = null;
  let world = THEMES.room.world;
  let ui = null;

  const goalTarget = new THREE.Vector3(0, ROOM_TARGET_Y, 0);
  let goalDistance = 7;
  let zooming = true;
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const viewInset = { right: 0, bottom: 0 };

  /**
   * Mode layar. Tepat satu yang aktif, dan tertulis di <html data-screen="...">:
   *   free   bermain bebas
   *   pet    mode Elus satu anjing (data di `pet`)
   *   photo  Foto keluarga: berkumpul, hitung mundur, jepret (data di `shot`)
   *   party  Pesta ulang tahun (data di `party`)
   *   game   Permainan dari menu Main; jenisnya tertulis di <html data-game="..."> (lihat games.js)
   * Perpindahan selalu lewat setScreen, dan keluar lewat exitScreen, supaya kamera, tokoh,
   * musik, dan tampilan dari mode sebelumnya pasti dibereskan.
   */
  const SCREEN = Object.freeze({ FREE: 'free', PET: 'pet', PHOTO: 'photo', PARTY: 'party', GAME: 'game', HERO: 'hero' });
  const SCREEN_NAME = { pet: 'mode Elus', photo: 'Foto keluarga', party: 'pestanya', game: 'permainannya', hero: 'pertarungannya' };
  let screen = SCREEN.FREE;

  function setScreen(next, detail) {
    screen = next;
    document.documentElement.dataset.screen = next;
    ui.setScreen(next, detail);
  }

  /** Kembali ke bermain bebas dari mode apa pun. */
  function exitScreen() {
    if (screen === SCREEN.PET) leavePet();
    else if (screen === SCREEN.PHOTO) endPhoto();
    else if (screen === SCREEN.PARTY) endParty();
    else if (screen === SCREEN.GAME) games.stop();
    else if (screen === SCREEN.HERO) battle.stop();
  }

  /** Mode Elus boleh ditinggal kapan saja; foto dan pesta harus selesai dulu, dan pengguna diberi tahu. */
  function canStart() {
    if (trip) arrive();
    if (screen === SCREEN.PET) leavePet();
    if (screen === SCREEN.FREE) return true;
    ui.say(`Tunggu ${SCREEN_NAME[screen]} selesai dulu.`, 2400);
    return false;
  }

  // Mode Elus: kamera menatap wajah anjing dari depan.
  let pet = null;

  function overviewDistance() {
    // Layar tegak lebih sempit, jadi kamera mundur supaya sekelilingnya ikut terlihat.
    if (world.roomy) return (world.view?.distance ?? PARK_FOLLOW_DISTANCE) / Math.min(1, Math.max(0.62, camera.aspect * 1.35));
    const w = Math.max(stage.clientWidth - viewInset.right, 1);
    const h = Math.max(stage.clientHeight - viewInset.bottom, 1);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitHeight = (world.halfZ * 2 * 0.82 + 1.5) / 2 / Math.tan(halfFov);
    // Di layar sempit diberi ruang lebih, supaya Mama di tepi selimut tidak terpotong.
    const fitWidth = (world.halfX * 2 + (w < h ? 1.6 : 0.5)) / 2 / (Math.tan(halfFov) * (w / h));
    return Math.min(Math.max(fitHeight, fitWidth) + world.halfZ * 0.6, 20.5);
  }

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // Tab di latar belakang bisa berukuran nol. Pembagian dengan nol merusak posisi kamera untuk seterusnya.
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Geser pusat gambar agar tokoh berada di tengah area yang tidak tertutup panel.
    camera.setViewOffset(w, h, viewInset.right / 2, viewInset.bottom / 2, w, h);
    camera.updateProjectionMatrix();
    if (!closeUp && !pet) goalDistance = overviewDistance();
    zooming = true;
  }
  new ResizeObserver(resize).observe(stage);

  controls.addEventListener('start', () => {
    zooming = false;
  });

  // Perjalanan antar dunia. Hanya satu yang menunggu: tujuan baru menggantikan yang lama, dan mode layar
  // yang dimulai di tengah jalan membuat perjalanan langsung selesai, supaya tidak terpotong belakangan.
  let trip = null;

  function travel(id, wait = 0) {
    clearTimeout(trip?.timer);
    trip = null;
    ui.syncTheme(id);
    if (id === themeId) {
      ui.curtain(false);
      return;
    }
    trip = { id, timer: 0 };
    const mine = trip;
    mine.timer = setTimeout(() => {
      // Layar menutup sebentar, supaya perpindahan tempat tidak terlihat meloncat.
      ui.curtain(true);
      mine.timer = setTimeout(arrive, 280);
    }, wait);
  }

  function arrive() {
    const { id, timer } = trip;
    clearTimeout(timer);
    visit(id);
    setTimeout(() => !trip && ui.curtain(false), 80);
  }

  /** Pindah dunia sekarang juga, lengkap dengan baju acara dan petunjuknya. */
  function visit(id) {
    setTheme(id);
    scheduleTvAlert();
    if (event && id === event.theme) collect(event.id);
    if (event && id === event.theme && !dressedForEvent) {
      dressedForEvent = true;
      squad.applyLook(event.id);
      ui.showActor(active);
    }
    const tips = {
      ...(event ? { [event.theme]: event.welcome } : {}),
      room: 'Ketuk TV untuk ganti saluran, ketuk mainan supaya anjing datang bermain.',
      garden: `Taman ini luas. Ketuk rumput untuk mengajak jalan${matchMedia('(pointer: fine)').matches ? ', atau pakai tombol panah' : ''}.`,
      night: 'Selamat datang di bulan! Di sini gravitasinya rendah, coba Lompat putar.',
    };
    if (id === 'garden' && weather.raining) tips.garden = 'Di Depok sedang hujan, jadi di Taman juga hujan. Ada kodok yang ikut berteduh, coba ketuk!';
    tips.hero = 'Selamat datang di Kota Benang! Profesor Meong mengurai kota ini. Ketuk papan TAHAP untuk bertarung.';
    if (id === 'room' && worldData.visitors) tips.room = 'Bang Josh, Bang Muel, Ka Uti, Bervy, dan Oklat lagi main ke rumah!';
    if (tips[id]) ui.say(tips[id], 5500);
  }

  function setTheme(id) {
    clearTimeout(trip?.timer);
    trip = null;
    exitScreen();
    clearTreat();
    setTvAlert(false);
    ui.syncTheme(id);
    if (themeId === 'hero' && id !== 'hero') takeOffHeroSuits();
    themeId = id;
    world = THEMES[id].world;
    const { light } = THEMES[id];
    worldData = guests.enter(id, room.setTheme(id), world);
    squad.setTheme(id, worldData);
    fx.setTheme(id);
    music.setWorld(id);
    bubbles.clear();
    mapMeshes();
    speakers = [...squad.crowd, ...(worldData.npcs ?? [])];
    hemi.color.set(light.hemiSky);
    hemi.groundColor.set(light.hemiGround);
    hemi.intensity = light.hemi;
    key.color.set(light.key);
    key.intensity = light.keyI;
    rim.color.set(light.rim);
    rim.intensity = light.rimI;
    scene.environmentIntensity = light.env;
    pickEnvironment();
    setFuzz(light.fuzz);
    weather.setTheme(id, worldData);
    if (id === 'hero') putOnHeroSuits();
    setShadowArea(world.roomy ? 7 : 3.4);
    controls.maxDistance = world.roomy ? 34 : 24;
    document.documentElement.dataset.theme = id;
    if (!closeUp) {
      goalTarget.set(0, ROOM_TARGET_Y, 0);
      goalDistance = overviewDistance();
    }
    // Dunia acara dibuka dari depan dengan sudut lebih rendah.
    if (world.view) camera.position.set(0, Math.sin(world.view.elevation), Math.cos(world.view.elevation)).multiplyScalar(goalDistance).add(controls.target);
    zooming = true;
  }

  function updateCamera(dt) {
    const cinema = screen === SCREEN.GAME ? games.camera : null;
    // Layar tegak (HP) lebih sempit, jadi kamera permainan mundur supaya semuanya tetap masuk.
    const cinemaDistance = cinema ? cinema.distance / Math.min(1, camera.aspect * 1.35) : 0;
    if (cinema?.view) {
      // Pertunjukan: kamera menghadap panggung dari depan, seperti penonton.
      const { azimuth, elevation } = cinema.view;
      tmp.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation));
      tmp.multiplyScalar(cinemaDistance).add(cinema.target);
      const k = 1 - Math.exp(-2.6 * dt);
      controls.target.lerp(cinema.target, k);
      camera.position.lerp(tmp, k);
      controls.update();
      return;
    }
    if (cinema) {
      // Kamera mengikuti permainan, sudut putarnya tetap bisa diubah pengguna.
      goalTarget.copy(cinema.target);
      goalDistance = cinemaDistance;
      zooming = true;
    }
    if (screen === SCREEN.HERO) {
      // Pertarungan: kamera tetap menghadap arena, mundur secukupnya supaya semua petarung masuk layar.
      const { target, height, span } = battle.view;
      goalTarget.set(...target);
      const d = span / (0.231 * Math.min(camera.aspect, 1.8));
      tmp.set(target[0], target[1] + height * (d / 9), target[2] + d);
      const k = 1 - Math.exp(-2.6 * dt);
      controls.target.lerp(goalTarget, k);
      camera.position.lerp(tmp, k);
      controls.update();
      return;
    }
    const lineup = shot ?? party;
    if (lineup) {
      // Foto dan pesta: semua barisan masuk layar. Saat pesta kamera sedikit naik supaya papan ucapannya terlihat.
      const lift = shot ? 0 : 0.55;
      goalTarget.set(lineup.x, 0.68 + lift, lineup.z);
      const d = Math.max(5.6 + lift * 3, lineup.width / (0.231 * Math.min(camera.aspect, 1.3)));
      tmp.set(lineup.x, 1.3 + lift, lineup.z + d);
      const k = 1 - Math.exp(-3 * dt);
      controls.target.lerp(goalTarget, k);
      camera.position.lerp(tmp, k);
      controls.update();
      return;
    }
    if (pet) {
      pet.dog.headWorld(goalTarget);
      goalTarget.y -= 0.01;
      // Layar HP sempit, jadi kamera mundur supaya seluruh kepala tetap masuk.
      const distance = PET_DISTANCE / Math.min(1, camera.aspect * 1.25);
      tmp.set(Math.sin(pet.yaw) * distance, 0.2, Math.cos(pet.yaw) * distance).add(goalTarget);
      const k = 1 - Math.exp(-3.8 * dt);
      controls.target.lerp(goalTarget, k);
      camera.position.lerp(tmp, k);
      controls.update();
      return;
    }
    if (cinema) {
      // Sasaran sudah diatur permainan.
    } else if (closeUp || world.roomy) {
      active.chestWorld(goalTarget);
      goalTarget.y += !closeUp ? 0.12 : active.isDog ? 0.06 : 0.42;
    } else {
      goalTarget.set(0, ROOM_TARGET_Y, 0);
    }
    const before = tmp.copy(controls.target);
    const k = 1 - Math.exp(-3.4 * dt);
    controls.target.lerp(goalTarget, k);
    camera.position.add(tmp2.subVectors(controls.target, before));
    if (zooming) {
      tmp.subVectors(camera.position, controls.target);
      const length = tmp.length();
      const next = length + (goalDistance - length) * k;
      camera.position.copy(controls.target).addScaledVector(tmp.normalize(), next);
      if (Math.abs(next - goalDistance) < 0.005) zooming = false;
    }
    controls.update();
  }

  function updateShadowCenter() {
    if (world.roomy) {
      // Dibulatkan agar tepi bayangan tidak bergetar saat kamera bergerak.
      tmp.copy(controls.target);
      tmp.x = Math.round(tmp.x * 4) / 4;
      tmp.z = Math.round(tmp.z * 4) / 4;
      tmp.y = 0;
    } else {
      tmp.set(0, 0, 0);
    }
    key.target.position.copy(tmp);
    key.position.copy(tmp).add(KEY_OFFSET);
  }

  // Interaksi di kanvas
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const facePlane = new THREE.Plane();
  const lookPoint = new THREE.Vector3(0, 1.2, 6);
  const lookGoal = new THREE.Vector3(0, 1.2, 6);
  const petLook = new THREE.Vector3();
  const floorHit = new THREE.Vector3();
  let press = null;

  const actorMeshes = new Map();
  /** Bagian badan yang bisa disentuh. Dihitung lagi tiap pindah dunia, karena tamunya berganti. */
  function mapMeshes() {
    for (const actor of actorMeshes.keys()) if (!squad.crowd.includes(actor)) actorMeshes.delete(actor);
    squad.crowd.forEach((actor) => {
      if (actorMeshes.has(actor)) return;
      const list = [];
      actor.root.traverse((o) => {
        if (o.isMesh && !o.isInstancedMesh && o.material === coreMaterial) list.push(o);
      });
      if (actor.isDog) list.push(actor.rig.nose);
      actorMeshes.set(actor, list);
    });
  }

  function aim(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }

  /** Tokoh terdekat di bawah kursor. `only` menyaring tokoh mana yang boleh terkena. */
  function actorUnderPointer(only = null) {
    let best = null;
    let bestDistance = Infinity;
    for (const [actor, meshes] of actorMeshes) {
      if (!actor.root.visible || (only && !only(actor))) continue;
      const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit && hit.distance < bestDistance) {
        best = actor;
        bestDistance = hit.distance;
      }
    }
    return best;
  }

  // Hidung kecil di layar, jadi diberi area sentuh lebih longgar dari bentuk aslinya.
  function isOnNose(dog, event) {
    const rect = renderer.domElement.getBoundingClientRect();
    dog.rig.nose.getWorldPosition(tmp);
    const distance = tmp.distanceTo(camera.position);
    const worldRadius = dog.breed.size.snout[0] * 0.5 * dog.scale;
    const pixels = (worldRadius * (rect.height / 2)) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance);
    tmp.project(camera);
    const sx = rect.left + ((tmp.x + 1) / 2) * rect.width;
    const sy = rect.top + ((1 - tmp.y) / 2) * rect.height;
    // Setelah pencetan pertama kepalanya bergerak bereaksi, jadi areanya dilonggarkan.
    const slack = dog.nosePresses > 0 ? 2.4 : 1.25;
    return Math.hypot(event.clientX - sx, event.clientY - sy) < Math.max(pixels * slack, pet ? 22 : 9);
  }

  function boopNose(dog) {
    const count = dog.boop();
    const pitch = dog.breed.voice;
    if (dog.isAngry && count >= 3) {
      sounds.angry(pitch);
      bubbles.say(dog, 'GRRR! GUK GUK!', 3);
      ui.say(`${dog.name} marah! Jangan pencet hidungnya lagi.`, 3400);
      if (pet) ui.setPetHearts(0);
      if (pet) pet.strokes = 0;
    } else if (count === 1) {
      sounds.boop();
      bubbles.say(dog, 'Eh?!', 1.2);
      ui.say('Boop!', 1400);
    } else {
      sounds.boop();
      sounds.growl(pitch, 0.5);
      bubbles.say(dog, 'Hei, geli tau!', 1.8);
      ui.say(`${dog.name} mulai kesal. Sekali lagi, dia marah.`, 2600);
    }
  }

  function strokeDog(dog, x, y) {
    if (dog.isAngry) {
      sounds.growl(dog.breed.voice, 0.4);
      ui.say(`${dog.name} masih marah. Tunggu sebentar.`, 1800);
      return;
    }
    dog.express('happy');
    dog.tickle();
    ui.heart(x, y);
    if (Math.random() < 0.18) bubbles.say(dog, pick(['Enaaak...', 'Lagi dong', 'Di situ, di situ!']), 1.8);
    if (!pet) return;
    pet.strokes += 1;
    if (pet.strokes % 3 === 1) sounds.whimper(dog.breed.voice);
    const hearts = Math.min(PETS_TO_FULL, Math.floor(pet.strokes / 3));
    ui.setPetHearts(hearts);
    if (hearts >= PETS_TO_FULL) {
      pet.strokes = 0;
      ui.setPetHearts(0);
      ui.say(`${dog.name} senang sekali, sampai guling-guling!`, 3000);
      dog.setPose('roll');
    }
  }

  const canvas = renderer.domElement;
  canvas.addEventListener('pointermove', (event) => {
    if (!event.isPrimary) return;
    squad.pointerIdle = 0;
    aim(event);
    if (pet) {
      // Bidang tegak di depan wajah anjing: mata dan kepala mengikuti kursor di bidang ini.
      pet.dog.headWorld(tmp);
      camera.getWorldDirection(tmp2);
      facePlane.setFromNormalAndCoplanarPoint(tmp2, tmp);
      if (raycaster.ray.intersectPlane(facePlane, petLook)) {
        // Sedikit maju ke arah kamera supaya pandangannya terasa menatap kursor.
        petLook.addScaledVector(tmp2, -0.6);
        pet.dog.lookOverride = petLook;
      }
    } else if (raycaster.ray.intersectPlane(floorPlane, floorHit)) {
      lookGoal.set(floorHit.x, 0.45, floorHit.z);
    } else {
      lookGoal.set(0, 1.2, 6);
    }
    if (press) {
      // Dihitung sendiri, karena movementX tidak selalu ada di Safari iPhone.
      press.moved += Math.abs(event.clientX - press.lastX) + Math.abs(event.clientY - press.lastY);
      press.lastX = event.clientX;
      press.lastY = event.clientY;
      if (press.actor?.isDog && press.moved > 22) {
        press.moved = 0;
        press.strokes++;
        strokeDog(press.actor, event.clientX, event.clientY);
      }
    }
  });

  const dropPress = () => {
    controls.enableRotate = true;
    press = null;
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) {
      // Jari kedua berarti mencubit untuk memperbesar, bukan mengetuk atau mengelus.
      dropPress();
      return;
    }
    aim(event);
    // Saat petak umpet, ketukan hanya mencari anjing, jadi Mama dan Bapak tidak menghalangi.
    const actor = actorUnderPointer(screen === SCREEN.GAME && games.id === 'hide' ? (a) => a.isDog && !a.guest : null);
    // Saat foto dan pesta tokoh sedang ditata, jadi ketukan di kanvas diabaikan (kamera tetap bisa diputar).
    if (screen === SCREEN.PHOTO || screen === SCREEN.PARTY) {
      press = null;
      return;
    }
    // Tokoh yang disentuh langsung diam, supaya enak dielus atau diajak main.
    if (actor && !actor.guest && screen === SCREEN.FREE) squad.hold(actor);
    // Saat mengelus, kamera tidak ikut berputar.
    if (actor?.isDog || pet) controls.enableRotate = false;
    press = { actor, moved: 0, strokes: 0, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, time: performance.now() };
  });
  // Sentuhan bisa diambil alih HP (geser notifikasi, telepon masuk), jadi tidak selalu diakhiri pointerup.
  window.addEventListener('pointercancel', dropPress);

  window.addEventListener('pointerup', (event) => {
    if (!event.isPrimary) return;
    controls.enableRotate = true;
    if (!press) return;
    const { actor, strokes, x, y, time } = press;
    const travelled = Math.hypot(event.clientX - x, event.clientY - y);
    press = null;
    if (event.target !== canvas || travelled > 8 || performance.now() - time > 500 || strokes) return;

    if (screen === SCREEN.GAME) {
      if (actor && !actor.guest) games.onActorTap(actor);
      return;
    }
    if (actor?.guest && !pet) {
      guests.greet(actor);
      discover(actor.id);
      return;
    }
    if (actor) {
      // Ketuk berulang-ulang dengan cepat membuka rahasia tokoh.
      const now = performance.now();
      tapStreak = tapStreak.actor === actor && now - tapStreak.time < 650 ? { actor, count: tapStreak.count + 1, time: now } : { actor, count: 1, time: now };
      if (secretTap(actor, tapStreak.count)) return;
      if (actor.isDog && (actor === active || pet) && isOnNose(actor, event)) {
        boopNose(actor);
        return;
      }
      if (pet) {
        if (actor === pet.dog) strokeDog(actor, event.clientX, event.clientY);
        return;
      }
      selectActor(actor);
      if (actor.isDog) {
        actor.express('bark');
        sounds.bark(actor.breed.voice);
      } else {
        squad.command(actor, 'wave');
        sounds.hello();
      }
      return;
    }
    if (pet) return;
    aim(event);
    // Benda di dunia yang bisa diketuk: TV, lampu, pohon, roket, dan lainnya.
    const thing = room.pick(raycaster);
    if (thing) {
      squad.notice(thing.point);
      thing.item.onTap(worldApi, thing.point);
      discover(thing.item.id);
      return;
    }
    if (raycaster.ray.intersectPlane(floorPlane, floorHit) && Math.abs(floorHit.x) < world.halfX && Math.abs(floorHit.z) < world.halfZ) {
      squad.walkTo(active, floorHit.x, floorHit.z);
    }
  });

  // Tombol panah dan WASD menggerakkan tokoh terpilih, arahnya mengikuti sudut kamera.
  const held = new Set();
  const KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' };
  window.addEventListener('keydown', (event) => {
    const dir = KEYS[event.key];
    // Pintasan browser (Cmd+A, Ctrl+S) dan isian teks tidak diganggu. Kotak centang tidak memakai huruf atau panah.
    if (!dir || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input:not([type="checkbox"]), textarea, dialog')) return;
    event.preventDefault();
    held.add(dir);
  });
  window.addEventListener('keyup', (event) => {
    const dir = KEYS[event.key];
    if (dir) held.delete(dir);
  });
  window.addEventListener('blur', () => held.clear());

  function updateSteer() {
    const forward = (held.has('u') ? 1 : 0) - (held.has('d') ? 1 : 0);
    const side = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0);
    if (!forward && !side) {
      squad.steer.x = 0;
      squad.steer.z = 0;
      return;
    }
    camera.getWorldDirection(tmp);
    tmp.y = 0;
    tmp.normalize();
    // Kanan kamera = arah pandang diputar 90 derajat.
    const x = tmp.x * forward - tmp.z * side;
    const z = tmp.z * forward + tmp.x * side;
    const length = Math.hypot(x, z) || 1;
    squad.steer.x = x / length;
    squad.steer.z = z / length;
  }

  // Rahasia: ketuk anjing 5 kali cepat, atau Mama dan Bapak 3 kali cepat.
  let tapStreak = { actor: null, count: 0, time: 0 };
  function secretTap(actor, count) {
    if (screen !== SCREEN.FREE) return false;
    if (actor.isDog && count === 5) {
      // Kitty dan Gemoy satu tim: kalau temannya bebas, mereka lari-larian berdua.
      if (!squad.teamZoomies(actor, { asked: true })) squad.zoomies(actor);
      sounds.whimper(actor.breed.voice);
      discover('zoomies');
      return true;
    }
    if (actor.id === 'mama' && count === 3) {
      squad.command(actor, 'wave');
      squad.callDogs(actor);
      bubbles.say(actor, 'Mama sayang kalian semua!', 3.5);
      for (let i = 0; i < 12; i++) setTimeout(() => ui.heart(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.3 + Math.random() * 0.4)), i * 90);
      discover('mama');
      return true;
    }
    if (actor.id === 'bapak' && count === 3) {
      squad.command(actor, 'cake');
      squad.callDogs(actor);
      bubbles.say(actor, 'Kejutan! Siapa mau kue?', 3.5);
      fx.celebrate(4);
      discover('bapak');
      return true;
    }
    return false;
  }

  // Penghitung kejutan, disimpan di browser supaya tidak hilang saat halaman dibuka lagi.
  const found = new Set();
  // Kejutan dari acara lain tetap disimpan walau sedang tidak dihitung.
  const otherFinds = [];
  try {
    JSON.parse(localStorage.getItem('mydogg-kejutan') ?? '[]').forEach((id) => (EGGS[id] ? found.add(id) : otherFinds.push(id)));
  } catch {
    // Penyimpanan diblokir, penghitung tetap jalan untuk kunjungan ini saja.
  }
  function discover(id) {
    if (!EGGS[id] || found.has(id)) return;
    found.add(id);
    try {
      localStorage.setItem('mydogg-kejutan', JSON.stringify([...otherFinds, ...found]));
    } catch {
      // Abaikan: penghitung tetap jalan tanpa disimpan.
    }
    ui.setFound(found.size, EGG_COUNT);
    if (found.size === EGG_COUNT) {
      fx.celebrate(8);
      // Musik latar berhenti dulu, supaya dua lagu tidak bertabrakan.
      music.pause(true);
      setTimeout(() => screen !== SCREEN.PARTY && screen !== SCREEN.GAME && music.pause(false), (sounds.birthday() + 0.6) * 1000);
      ui.say('Hebat! Semua kejutan sudah ketemu!', 6000);
    } else {
      ui.say(`Kejutan baru: ${EGGS[id]} (${found.size} dari ${EGG_COUNT})`, 3200);
    }
  }

  const worldApi = {
    sounds,
    say: (text, hold) => ui.say(text, hold),
    playWith: (toy) => {
      if (!active.isDog) {
        ui.say('Pilih salah satu anjing dulu, lalu ketuk mainannya.', 2600);
        return;
      }
      squad.playWith(active, toy);
    },
    // Pintunya sempat terbuka dulu sebelum layar berganti.
    travel: (id) => travel(id, 450),
    alarm: () => guests.alarm(),
    heroStage: (stage) => startHero(stage),
    heroNews: () => openNews(),
    talk: (actor, text, hold) => bubbles.say(actor, text, hold),
    celebrate: (seconds) => fx.celebrate(seconds),
    carol: () => sounds.sleighBells(8),
    discover: (id) => discover(id),
    /** Hadiah topi acak untuk tokoh yang sedang dipilih. */
    giveHat: (ids) => {
      const choices = ids.filter((id) => id !== active.wardrobe.state.head);
      const id = choices[Math.floor(Math.random() * choices.length)];
      active.wardrobe.wear('head', id);
      const { label } = active.wardrobe.catalog.find((c) => c.slot === 'head').items.find((item) => item.id === id);
      ui.showActor(active);
      ui.say(`${active.name} dapat hadiah: ${label}!`, 2800);
    },
    feedAtBowl: (x, z) => squad.feedAtBowl(x, z),
    openCalendar: () => {
      discover('calendar');
      ui.openCalendar(calendarEntries());
    },
  };

  // Camilan
  let treat = null;
  let treatTimer = 0;
  const treatMesh = knitBall(0.042, { color: 0xc98a4b, w: 0.024, h: 0.02, depth: 0.012, quality: 'low', ry: 0.022 });
  treatMesh.visible = false;
  scene.add(treatMesh);
  function clearTreat() {
    treat = null;
    treatMesh.visible = false;
    treatMesh.scale.setScalar(1);
  }

  let activeTalker = active;
  const repeater = createVoiceRepeater({
    onStatus: (status) => {
      activeTalker.talking = status === 'speaking';
      ui.voiceStatus(status, activeTalker);
    },
    onMouth: (amount) => {
      activeTalker.mouth = amount;
    },
  });

  function selectActor(actor) {
    if (screen === SCREEN.PET) leavePet();
    active = actor;
    squad.active = actor;
    document.documentElement.dataset.active = actor.id;
    squad.hold(actor);
    ui.showActor(actor);
    if (closeUp) setCloseUp(true);
  }

  function setCloseUp(value) {
    closeUp = value;
    zooming = true;
    goalDistance = value ? CLOSE_DISTANCE[active.isDog ? 'dog' : 'person'] : overviewDistance();
  }

  function unlockCamera(on) {
    controls.enabled = !on;
    controls.minDistance = on ? 0.5 : 1.2;
    controls.minPolarAngle = on ? 0.2 : 0.5;
    controls.maxPolarAngle = on ? Math.PI / 2 + 0.3 : 1.42;
    controls.maxDistance = on ? 40 : world.roomy ? 34 : 24;
  }

  function enterPet() {
    if (!active.isDog || screen === SCREEN.PET || !canStart()) return;
    const yaw = squad.enterPet(active, camera.position);
    pet = { dog: active, yaw, strokes: 0 };
    // Di mode ini yang paling bergerak adalah matanya, kepalanya hanya ikut sedikit.
    active.headFollow = 0.3;
    active.lookOverride = petLook.set(active.position.x + Math.sin(yaw) * 3, 0.6, active.position.z + Math.cos(yaw) * 3);
    unlockCamera(true);
    // Selama mode ini hanya ada dia dan kamu, supaya wajahnya tidak tertutup yang lain.
    squad.crowd.forEach((other) => (other.root.visible = other === active));
    if (ball.mesh.visible) ball.mesh.visible = false;
    setScreen(SCREEN.PET, active);
  }

  function leavePet() {
    if (screen !== SCREEN.PET) return;
    pet.dog.headFollow = 1;
    pet = null;
    squad.leavePet();
    squad.crowd.forEach((other) => (other.root.visible = true));
    unlockCamera(false);
    goalDistance = closeUp ? CLOSE_DISTANCE[active.isDog ? 'dog' : 'person'] : overviewDistance();
    zooming = true;
    setScreen(SCREEN.FREE);
  }

  // Foto keluarga: semua berkumpul, hitung mundur, lalu jepret.
  // Gayanya diacak tiap foto: gagah untuk laki-laki, imut untuk perempuan, dan anjing punya gaya sendiri.
  const STYLE_OF = { bapak: PHOTO_STYLES.gagah, josh: PHOTO_STYLES.gagah, muel: PHOTO_STYLES.gagah, mama: PHOTO_STYLES.imut, uti: PHOTO_STYLES.imut };
  const DOG_STYLES = ['sit', 'sploot', 'shake'];
  const PHOTO_SPOTS = { kitty: [-1.2, 0.38], jenges: [-0.42, 0.5], gemoy: [0.4, 0.66], pompom: [1.2, 0.3], mama: [-0.52, -0.46], bapak: [0.5, -0.5] };
  // Di luar rumah semua ikut: lima orang berderet di belakang, Bervy dan Oklat berdua di kiri depan.
  const GROUP_SPOTS = {
    josh: [-1.35, -0.56], mama: [-0.5, -0.5], uti: [0.24, -0.6], bapak: [1.0, -0.5], muel: [1.86, -0.58],
    bervy: [-2.0, 0.3], oklat: [-1.38, 0.55], kitty: [-0.7, 0.45], jenges: [0.06, 0.5], gemoy: [0.86, 0.66], pompom: [1.64, 0.3],
  };
  let shot = null;
  let captureNow = false;

  const stagePoint = () => worldData.stage;

  let lastStyles = {};

  /** Satu gaya acak untuk tiap tokoh. Orang tidak mengulang gaya fotonya yang terakhir dan tidak saling meniru. */
  function drawStyles() {
    const taken = new Set();
    const styles = {};
    squad.crowd.forEach(({ id, isDog }) => {
      const pool = STYLE_OF[id] ?? DOG_STYLES;
      const fresh = pool.filter((name) => name !== lastStyles[id] && (isDog || !taken.has(name)));
      styles[id] = fresh[Math.floor(Math.random() * fresh.length)];
      if (!isDog) taken.add(styles[id]);
    });
    lastStyles = styles;
    return styles;
  }

  /** Tombol Ganti gaya: semua tetap di tempat, ganti pose, lalu hitung mundur lagi. */
  function restylePhoto() {
    if (screen !== SCREEN.PHOTO || !shot) return;
    squad.restyle(drawStyles());
    sounds.pop();
    if (shot.phase === 'gather') return;
    ui.countdown('');
    captureNow = false;
    squad.strikePoses();
    // Objek baru, supaya foto lama yang masih diproses tidak ikut dibuka.
    shot = { ...shot, phase: 'count', t: 0, count: 0 };
  }

  function takePhoto() {
    if (!canStart()) return;
    const { x, z } = stagePoint();
    setScreen(SCREEN.PHOTO);
    unlockCamera(true);
    const spots = squad.guests.length ? GROUP_SPOTS : PHOTO_SPOTS;
    shot = { x, z, phase: 'gather', t: 0, count: 0, width: squad.guests.length ? 2.45 : 1.85 };
    const styles = drawStyles();
    squad.arrange(squad.crowd.map((actor) => ({
      actor,
      x: x + spots[actor.id][0],
      z: z + spots[actor.id][1],
      yaw: 0,
      pose: styles[actor.id],
    })));
  }

  function updateShot(dt) {
    shot.t += dt;
    if (shot.phase === 'gather' && (squad.allPlaced || shot.t > 6.5)) {
      squad.snapToSpots();
      squad.crowd.forEach((actor) => (actor.lookOverride = camera.position));
      shot.phase = 'count';
      shot.t = 0;
      shot.count = 0;
      squad.strikePoses();
    } else if (shot.phase === 'count') {
      const left = 3 - Math.floor(shot.t);
      if (left !== shot.count && left > 0) {
        shot.count = left;
        ui.countdown(left);
        sounds.tick();
      }
      if (shot.t >= 3) {
        ui.countdown('');
        shot.phase = 'done';
        captureNow = true;
      }
    }
  }

  /** Benda dunia yang berdiri di antara kamera foto dan rombongan, supaya tidak menutupi wajah siapa pun. */
  function inTheWay(view, { x, z, width }) {
    const reach = view.position.z - z;
    const found = [];
    const box = new THREE.Box3();
    const look = (node) => node.children.forEach((child) => {
      if (!child.visible || child.isLight) return;
      box.setFromObject(child);
      if (box.isEmpty() || box.max.z < z + 1.1) return;
      // Tanah dan kumpulan benda besar: periksa isinya satu per satu.
      if (box.max.x - box.min.x > 4 || box.max.z - box.min.z > 4) {
        look(child);
        return;
      }
      const depth = (view.position.z - (box.min.z + box.max.z) / 2) / reach;
      const half = width * depth * 1.15;
      if (depth > 0 && box.min.x < x + half && box.max.x > x - half && box.max.y > view.position.y * (1 - depth) + 0.15) found.push(child);
    });
    look(worldData.group);
    return found;
  }

  /** Foto dirender sekali dengan ukuran bingkainya sendiri, jadi tetap tajam dan pas di layar HP yang sempit. */
  function photograph() {
    const view = new THREE.PerspectiveCamera(camera.fov, PHOTO_SIZE.width / PHOTO_SIZE.height, 0.1, 200);
    view.position.set(shot.x, 1.3, shot.z + Math.max(5.6, shot.width / (0.231 * 1.3)));
    view.lookAt(shot.x, 0.98, shot.z);
    view.updateMatrixWorld();
    const hidden = inTheWay(view, shot);
    hidden.forEach((object) => (object.visible = false));
    renderer.setPixelRatio(1);
    renderer.setSize(PHOTO_SIZE.width, PHOTO_SIZE.height, false);
    renderer.render(scene, view);
    const picture = composePhoto(renderer.domElement, birthday ? `Selamat ulang tahun, ${birthday.name}!` : 'Keluarga Jovi Dog');
    hidden.forEach((object) => (object.visible = true));
    renderer.setPixelRatio(pixelRatio);
    resize();
    renderer.render(scene, camera);
    return picture;
  }

  function capture() {
    captureNow = false;
    const mine = shot;
    const picture = photograph();
    sounds.shutter();
    ui.flash();
    // Fotonya baru siap sesudah kilat; kalau mode Foto keburu ditinggal, dialognya tidak dibuka lagi.
    const stillHere = () => shot === mine;
    setTimeout(() => stillHere() && ui.showPhoto(picture, stillHere), 420);
  }

  function endPhoto() {
    if (screen !== SCREEN.PHOTO) return;
    shot = null;
    captureNow = false;
    ui.countdown('');
    squad.release();
    unlockCamera(false);
    setScreen(SCREEN.FREE);
    goalDistance = closeUp ? CLOSE_DISTANCE[active.isDog ? 'dog' : 'person'] : overviewDistance();
    zooming = true;
  }

  // Pesta: semua pakai topi pesta, yang ulang tahun di tengah membawa kue, konfeti turun, lagu ulang tahun berbunyi.
  const PARTY_SPOTS = {
    bapak: [0, -0.5, 0, 'clap'], mama: [-1, -0.35, 0.3, 'dance'],
    kitty: [-1.15, 0.5, 0.3, 'beg'], jenges: [-0.38, 0.62, 0.1, 'bow'], gemoy: [0.42, 0.72, -0.1, 'beg'], pompom: [1.15, 0.42, -0.3, 'beg'],
    uti: [0.95, -0.6, -0.2, 'dance'], josh: [-1.85, -0.4, 0.5, 'clap'], muel: [1.8, -0.5, -0.45, 'clap'],
    bervy: [-2.35, 0.4, 0.5, 'sit'], oklat: [-1.8, 1.0, 0.4, 'beg'],
  };
  let party = null;

  /** Papan ucapan yang digantung di belakang barisan. */
  function hangBanner({ x, z }, lines, high = 2.66) {
    const banner = new THREE.Group();
    const board = textBoard(lines, { width: 2.5, height: 0.74, back: '#1f6f66', ink: '#ffe08a' });
    board.position.y = high;
    banner.add(board);
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.8 });
    [-1.18, 1.18].forEach((side) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3, 10), wood);
      pole.position.set(side, 1.5, -0.06);
      banner.add(pole);
    });
    banner.position.set(x, 0, z - 1.25);
    scene.add(banner);
    return banner;
  }

  function dropBanner(banner) {
    scene.remove(banner);
    banner.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
  }

  /** Stempel tapak di kalender. Kalau semuanya sudah terkumpul, seisi rumah ikut merayakan. */
  // ---------- Pasukan Tapak ----------
  // Di Kota Benang anjing-anjing otomatis memakai baju hero; baju sebelumnya dikembalikan saat pulang.
  let heroWardrobe = null;
  function putOnHeroSuits() {
    if (heroWardrobe) return;
    heroWardrobe = new Map();
    squad.dogs.forEach((dog) => {
      const look = HERO_LOOKS[dog.id];
      if (!look) return;
      heroWardrobe.set(dog, { ...dog.wardrobe.state });
      dog.wardrobe.apply(look);
    });
    ui.showActor(active);
  }
  function takeOffHeroSuits() {
    heroWardrobe?.forEach((look, dog) => dog.wardrobe.apply(look));
    heroWardrobe = null;
    ui.showActor(active);
  }

  // Siaran darurat: beberapa detik setelah masuk Rumah, TV menyala merah dan tanda seru melompat di atasnya.
  // Mengetuk TV membuka narasi pembuka; pilih Berangkat untuk masuk ke Kota Benang lewat layar TV.
  let tvAlertTimer = 0;
  let tvAlertTold = false;
  // Tombol merah berkedip di atas layar: TV-nya di dinding kiri dan sering tidak terlihat di HP.
  const tvButton = document.createElement('button');
  tvButton.type = 'button';
  tvButton.className = 'tv-alert';
  tvButton.hidden = true;
  tvButton.innerHTML = '<span aria-hidden="true">!</span> Siaran darurat di TV';
  tvButton.addEventListener('click', () => openNews());
  document.body.appendChild(tvButton);
  function setTvAlert(on) {
    worldData?.tvAlert?.(on);
    tvButton.hidden = !on;
  }
  function scheduleTvAlert() {
    clearTimeout(tvAlertTimer);
    if (themeId !== 'room') return;
    tvAlertTimer = setTimeout(function ring() {
      if (themeId !== 'room') return;
      // Tunggu sampai pesta, foto, atau permainan selesai.
      if (screen !== SCREEN.FREE || trip) {
        tvAlertTimer = setTimeout(ring, 4000);
        return;
      }
      setTvAlert(true);
      sounds.bell?.(2);
      if (!tvAlertTold) {
        tvAlertTold = true;
        ui.say('Ada siaran darurat di TV! Ketuk TV-nya.', 6000);
      }
    }, new URLSearchParams(location.search).has('siaran') ? 1500 : 9000);
  }
  const news = createNews({
    sounds,
    onGo: () => {
      setTvAlert(false);
      ui.say('Wuuush! Pasukan Tapak masuk lewat layar TV!', 2400);
      travel('hero', 500);
    },
    onLater: () => {
      setTvAlert(false);
      ui.say('Baik. Siaran daruratnya muncul lagi lain kali di TV.', 3000);
    },
  });
  function openNews() {
    if (!canStart()) return;
    tvButton.hidden = true;
    discover('heroTv');
    // Anjing-anjing menoleh ke TV.
    squad.dogs.forEach((dog) => dog.express('tilt'));
    news.open();
  }

  function startHero(stageId) {
    if (themeId !== 'hero' || !canStart()) return;
    if (stageId > 1 && !cleared().has(`tahap${stageId - 1}`)) {
      ui.say(`Menangkan Tahap ${stageId - 1} dulu, baru Tahap ${stageId} terbuka.`, 3200);
      return;
    }
    setScreen(SCREEN.HERO);
    battle.start(stageId);
  }

  function endHero({ won, quit, stageId }) {
    squad.release();
    setScreen(SCREEN.FREE);
    if (!won) {
      if (!quit) ui.say(`Tidak apa-apa, istirahat dulu. Ketuk papan TAHAP ${stageId} untuk mencoba lagi.`, 4000);
      return;
    }
    const first = clearStage(`tahap${stageId}`);
    ui.showActor(active);
    const next = stageId < 2 ? `Papan TAHAP ${stageId + 1} sekarang terbuka!` : 'Tahap berikutnya segera hadir!';
    setTimeout(() => ui.say(first ? `${STAGE_REWARDS[stageId] ?? ''} ${next}` : `Kota Benang aman lagi. ${next}`, 6500), 600);
  }

  function collect(id) {
    if (!stamp(id)) return;
    worldData?.refreshCalendar?.();
    const got = STAMP_IDS.filter((each) => stamps().has(each)).length;
    if (got < STAMP_IDS.length) {
      ui.say(`Stempel tapak baru di kalender: ${got} dari ${STAMP_IDS.length}`, 2600);
      return;
    }
    setTimeout(() => {
      fx.celebrate(6);
      sounds.applause(3);
      ui.say('Semua stempel kalender terkumpul! Keluarga Jovi Dog sudah merayakan semuanya bersama.', 6000);
    }, 2800);
  }

  /** Gaya peragaan busana Hari Kartini, satu per tokoh. */
  const RUNWAY = {
    kitty: ['beg', 'Kitty, putri keraton!'], jenges: ['bow', 'Jenges, blangkon paling rapi'], gemoy: ['beg', 'Gemoy, gagah berani'],
    pompom: ['bow', 'Pompom, si mungil anggun'], bapak: [PHOTO_STYLES.gagah[0], 'Bapak dengan beskap'], mama: [PHOTO_STYLES.imut[0], 'Mama, bintang malam ini!'],
  };
  /** Baju Hari Kartini: kebaya dan beskap untuk Mama dan Bapak, blangkon untuk semua. */
  const KARTINI_LOOKS = {
    mama: { outfit: 'kebayaKartini', head: 'none', neck: 'pearl' },
    bapak: { outfit: 'beskap', head: 'blangkon', neck: 'none' },
  };

  /** Posisi relatif terhadap titik `at` yang menghadap `at.yaw`: dx ke kanan, dz ke depan. */
  const beside = (at, dx, dz) => ({ x: at.x + dx * Math.cos(at.yaw) + dz * Math.sin(at.yaw), z: at.z - dx * Math.sin(at.yaw) + dz * Math.cos(at.yaw) });
  /** Hari Ayah: semua menemani Bapak memancing. [dx, dz, beda arah, pose] */
  const FISHING_SPOTS = {
    bapak: [0, 0, 0, 'mancing'], mama: [0.55, -0.5, -0.5, 'clap'],
    kitty: [-0.5, 0.22, 0, 'sit'], jenges: [-0.95, 0.0, 0, 'sit'], gemoy: [-0.55, -0.4, 0, 'beg'], pompom: [-1.3, 0.4, 0, 'sit'],
    josh: [1.15, -1.1, -0.5, 'clap'], muel: [0.35, -1.35, -0.4, 'clap'], uti: [1.55, -0.35, -0.6, 'clap'],
    bervy: [1.0, 0.15, 0, 'sit'], oklat: [1.45, 0.55, 0, 'beg'],
  };

  /**
   * `id` siapa yang dirayakan. Kosong berarti yang ulang tahun hari ini, atau yang paling dekat.
   * `kind` 'ultah' untuk ulang tahun, atau id hari istimewa di SPECIAL_DAYS (calendar.js):
   *   ibu      Mama di tengah memeluk bunga, tanpa topi dan lagu ulang tahun
   *   ayah     Bapak memancing di kolam Taman, yang tersangkut malah sandal
   *   kartini  semua pakai kebaya, beskap, dan blangkon, lalu berjalan satu per satu seperti peragaan busana
   */
  function startParty(id, kind = 'ultah') {
    if (!canStart()) return;
    const day = SPECIAL_DAYS.find((special) => special.id === kind) ?? null;
    if (day && themeId !== day.place) setTheme(day.place);
    const star = day ? { id: day.star, name: day.star === 'mama' ? 'Mama' : 'Bapak' } : BIRTHDAYS.find((b) => b.id === id) ?? birthday ?? nextBirthday();
    // Tamu tidak selalu ada di rumah, jadi pesta ulang tahun tamu pindah ke Taman.
    if (!squad.crowd.some((actor) => actor.id === star.id)) setTheme('garden');
    const fishing = kind === 'ayah' ? worldData.fishing : null;
    const { x, z } = fishing ? beside(fishing, -0.45, -0.3) : stagePoint();
    unlockCamera(true);
    const banner = fishing ? hangBanner({ x: fishing.x - 0.3, z: fishing.z - 0.4 }, day.banner, 2.5) : hangBanner({ x, z }, day ? day.banner : ['Selamat Ulang Tahun', star.name], day ? 2.5 : 2.66);
    party = { x, z, width: squad.guests.length ? 2.5 : 2.25, t: 0, length: 0, posed: false, hats: new Map(), looks: new Map(), star, day, kind, banner, script: [] };
    if (!day) squad.crowd.forEach((actor) => {
      party.hats.set(actor, actor.wardrobe.state.head);
      actor.wardrobe.wear('head', 'party');
    });
    if (kind === 'kartini') squad.crowd.forEach((actor) => {
      party.looks.set(actor, { ...actor.wardrobe.state });
      const look = KARTINI_LOOKS[actor.id] ?? { head: 'blangkon' };
      actor.wardrobe.apply({ ...actor.wardrobe.state, ...look });
    });
    setScreen(SCREEN.PARTY);
    squad.arrange(squad.crowd.map((actor) => {
      if (fishing) {
        const [dx, dz, turn, pose] = FISHING_SPOTS[actor.id] ?? [0, -1.8, 0, 'sit'];
        return { actor, ...beside(fishing, dx, dz), yaw: fishing.yaw + turn, pose, loop: pose === 'clap' };
      }
      // Yang dirayakan berdiri di tengah, dan Bapak menempati tempatnya.
      const isStar = actor.id === star.id;
      const [dx, dz, yaw, pose] = PARTY_SPOTS[isStar ? 'bapak' : actor.id === 'bapak' ? star.id : actor.id];
      if (kind === 'kartini') return { actor, x: x + dx, z: z + dz - 0.35, yaw, pose: actor.isDog ? 'sit' : 'clap', loop: !actor.isDog };
      if (day) return { actor, x: x + dx, z: z + dz, yaw, pose: isStar ? 'pelukBunga' : actor.isDog ? pose : 'clap', loop: !isStar && !actor.isDog };
      return { actor, x: x + dx, z: z + dz, yaw, pose: isStar ? 'tiupLilin' : pose, loop: !isStar && ['dance', 'clap'].includes(pose) };
    }));
  }

  /** Menjadwalkan satu langkah pesta, `at` detik sesudah semua sudah di tempat. */
  const cue = (at, fn) => party.script.push({ at: party.t + at, fn });
  const dogsBark = (lines, delay = 0) => squad.dogs.forEach((dog, i) => cue(delay + i * 0.65, () => {
    dog.express('happy');
    sounds.bark(dog.breed.voice);
    bubbles.say(dog, lines[i % lines.length], 2.4);
  }));

  function updateParty(dt) {
    party.t += dt;
    if (!party.posed && (squad.allPlaced || party.t > 4)) {
      party.posed = true;
      squad.snapToSpots();
      squad.strikePoses();
      const say = (id, text, time = 4) => squad.byId(id) && bubbles.say(squad.byId(id), text, time);
      if (party.kind === 'ibu') {
        // Tanpa lagu ulang tahun: tepuk tangan, bunyi lonceng kecil, dan ucapan bergantian.
        collect('ibu');
        party.length = party.t + 9;
        fx.celebrate(9);
        sounds.chime();
        sounds.applause(3);
        say('bapak', 'Selamat Hari Ibu, Ma!');
        say('mama', 'Aduh, terima kasih semuanya!');
        dogsBark(['Sayang Mama!', 'Guk! Mama nomor satu!', 'Peluk Mama!', 'Guk guk!'], 2.6);
      } else if (party.kind === 'ayah') {
        const bapak = squad.byId('bapak');
        party.length = party.t + 12.5;
        say('bapak', 'Ssst... jangan berisik, ikannya mau makan', 3.2);
        cue(3.4, () => say('mama', 'Sudah lama nih, Pak. Dapat belum?', 2.8));
        cue(5.6, () => {
          bapak.setPose('tarikPancing');
          sounds.chime();
          say('bapak', 'Dapat! Besar sekali!', 2.2);
          squad.dogs.forEach((dog) => dog.express('happy'));
        });
        cue(7.6, () => {
          collect('ayah');
          say('bapak', 'Lho... kok sandal?', 2.6);
          sounds.applause(2);
          fx.celebrate(5);
        });
        dogsBark(['Guk! Itu sandal Bang Muel!', 'Hahaha, Bapak dapat sandal!', 'Guk! Masih bagus tuh', 'Yang kiri di mana, Pak?'], 8.4);
        cue(10.6, () => say('mama', 'Selamat Hari Ayah, Pak! Tetap juara kok', 2.6));
      } else if (party.kind === 'kartini') {
        // Peragaan busana: satu per satu maju ke depan, berpose, lalu kembali ke barisan.
        const walkers = ['kitty', 'jenges', 'gemoy', 'pompom', 'bapak', 'mama'].map((id) => squad.byId(id)).filter(Boolean);
        sounds.applause(2);
        ui.say('Peragaan busana Hari Kartini dimulai!', 2400);
        walkers.forEach((actor, i) => {
          const spot = squad.spots.find((each) => each.actor === actor);
          const [pose, line] = RUNWAY[actor.id];
          cue(1.2 + i * 4, () => squad.moveTo(actor, party.x, party.z + 1.05, {
            then: () => squad.faceTo(actor, 0, () => {
              squad.perform(actor, pose, { hold: 30 });
              sounds.shutter();
              bubbles.say(actor, line, 2.4);
            }),
          }));
          cue(4.4 + i * 4, () => squad.moveTo(actor, spot.x, spot.z, { then: () => squad.faceTo(actor, spot.yaw, () => squad.perform(actor, spot.pose, { hold: 1e9, loop: spot.loop })) }));
        });
        const end = 1.2 + walkers.length * 4 + 1.2;
        cue(end, () => {
          collect('kartini');
          fx.celebrate(5);
          sounds.applause(3);
          ui.say('Habis gelap terbitlah terang. Selamat Hari Kartini!', 4000);
          say('mama', 'Semuanya cantik dan ganteng!', 3);
        });
        party.length = party.t + end + 5;
      } else {
        collect(`ultah-${party.star.id}`);
        music.pause(true);
        party.length = party.t + sounds.birthday() + 1;
        fx.celebrate(party.length - party.t);
        const { id } = party.star;
        bubbles.say(squad.byId(id), 'Terima kasih semuanya!', 4);
        if (id !== 'mama') bubbles.say(squad.byId('mama'), 'Hore, tiup lilinnya!', 4);
        if (id !== 'bapak') bubbles.say(squad.byId('bapak'), 'Ayo makan kue!', 4);
        bubbles.say(squad.byId('jenges'), 'Guk guk guk!', 3);
      }
    }
    if (!party) return;
    party.script = party.script.filter((step) => {
      if (party.t < step.at) return true;
      step.fn();
      return false;
    });
    if (party?.posed && party.t > party.length) endParty();
  }

  /** Mengakhiri pesta: topi dan baju dikembalikan, musik latar lanjut, semua bebas lagi. */
  function endParty() {
    if (screen !== SCREEN.PARTY) return;
    // Kalau selama pesta bajunya sudah diganti (misalnya dari Foto asli), topi barunya yang dipakai.
    dropBanner(party.banner);
    const letters = party.day?.letters;
    party.hats.forEach((hat, actor) => actor.wardrobe.state.head === 'party' && actor.wardrobe.wear('head', hat));
    party.looks.forEach((look, actor) => actor.wardrobe.apply(look));
    party = null;
    fx.stopCelebrate();
    sounds.stopSong();
    squad.release();
    music.pause(false);
    unlockCamera(false);
    setScreen(SCREEN.FREE);
    goalDistance = closeUp ? CLOSE_DISTANCE[active.isDog ? 'dog' : 'person'] : overviewDistance();
    zooming = true;
    ui.showActor(active);
    // Sesudah kejutan Hari Ibu atau Hari Ayah, surat-suratnya dibuka.
    if (letters) ui.showLetters(letters.list, letters.title);
  }

  // Permainan dari menu Main
  const games = createGames({
    squad, sounds, bubbles, fx, scene, music,
    get ui() {
      return ui;
    },
    lights: { hemi, key, rim },
    world: () => worldData,
    bounds: () => world,
    onEnd: () => {
      squad.release();
      delete document.documentElement.dataset.game;
      setScreen(SCREEN.FREE);
      goalDistance = closeUp ? CLOSE_DISTANCE[active.isDog ? 'dog' : 'person'] : overviewDistance();
      zooming = true;
      ui.showActor(active);
    },
  });

  const battle = createBattle({
    squad, sounds, bubbles, scene,
    fx: { celebrate: (seconds) => fx.celebrate(seconds) },
    say: (text, hold) => ui.say(text, hold),
    onEnd: (result) => endHero(result),
    music: (id) => music.setWorld(id),
  });

  function play(id, who) {
    if (id === 'party') {
      startParty(who);
      return;
    }
    if (!GAMES.some((g) => g.id === id) || !canStart()) return;
    // Hujan hanya di taman.
    if (id === 'rain' && themeId !== 'garden') {
      setTheme('garden');
    }
    document.documentElement.dataset.game = id;
    setScreen(SCREEN.GAME, GAMES.find((g) => g.id === id));
    games.start(id);
  }

  let chorusUntil = 0;
  const app = {
    squad,
    heroSuits: suitsUnlocked,
    hero: (stage = 1) => startHero(stage),
    tvAlert: () => scheduleTvAlert(),
    news: () => openNews(),
    battle,
    games: GAMES,
    play,
    stopGame: () => games.stop(),
    chorus: () => {
      if (screen !== SCREEN.FREE || performance.now() < chorusUntil) return;
      chorusUntil = performance.now() + 2400;
      squad.dogs.forEach((dog, i) => {
        setTimeout(() => {
          sounds.howl(dog.breed.voice);
          dog.express('happy');
          bubbles.say(dog, 'Auuuu~', 2);
        }, i * 380);
      });
      discover('chorus');
    },
    takePhoto,
    restylePhoto,
    birthdays: BIRTHDAYS.map((b) => ({ ...b, date: birthdayDate(b), today: b === birthday })),
    endPhoto,
    party: startParty,
    calendar: () => calendarEntries(),
    openCalendar: () => worldApi.openCalendar(),
    /** Membuka satu isi kalender: dunia acara dimuat ulang dengan acaranya, sisanya langsung dimulai. */
    openEntry({ kind, id }) {
      if (kind === 'hari') startParty(null, id);
      else if (kind === 'ultah') startParty(id);
      else {
        const query = new URLSearchParams(location.search);
        query.set('acara', id);
        query.delete('ultah');
        query.delete('ibu');
        query.delete('hari');
        location.search = query.toString();
      }
    },
    /** Acara yang sedang diulang lewat kalender, bukan karena tanggalnya. */
    replaying: new URLSearchParams(location.search).has('acara'),
    backToToday() {
      const query = new URLSearchParams(location.search);
      query.delete('acara');
      location.search = query.toString();
    },
    setMusic: (value) => music.set(value),
    setSound: (value) => setMuted(!value),
    setChat: (value) => bubbles.setEnabled(value),
    enter: () => {
      music.set(document.getElementById('music').checked);
      // Masuk dari jauh lalu mendekat, dan semua menyapa.
      tmp.subVectors(camera.position, controls.target).multiplyScalar(1.5);
      camera.position.copy(controls.target).add(tmp);
      zooming = true;
      squad.dogs.forEach((dog, i) => {
        setTimeout(() => {
          dog.express('bark');
          sounds.bark(dog.breed.voice);
          bubbles.say(dog, 'Guk!', 1.6);
        }, 650 + i * 280);
      });
      squad.people.forEach((person) => {
        squad.command(person, 'wave');
        person.brain.timer = 5;
      });
      scheduleTvAlert();
      setTimeout(() => {
        bubbles.say(squad.byId('mama'), 'Halo, sini masuk!', 3);
        if (special) {
          ui.say(special.intro, 3500);
          setTimeout(() => screen === SCREEN.FREE && !trip && startParty(null, special.id), 3600);
          return;
        }
        if (birthday) {
          // Hari ulang tahun: pestanya mulai sendiri, kecuali pengguna sudah keburu bermain.
          ui.say(`Hari ini ${birthday.name} ulang tahun! Pestanya segera mulai.`, 3500);
          setTimeout(() => screen === SCREEN.FREE && !trip && startParty(birthday.id), 3600);
          return;
        }
        ui.say(event?.invite ?? 'Ketuk lantai untuk mengajak jalan. Ketuk TV atau mainan, dan coba suruh anjing naik sofa.', 6500);
      }, 1900);
    },
    event,
    themes: Object.fromEntries(Object.entries(THEMES).filter(([id, theme]) => !theme.hidden && (!theme.event || id === event?.theme))),
    get active() {
      return active;
    },
    select: (id) => selectActor(squad.byId(id)),
    command: (poseId) => {
      if (poseId === 'sofa') {
        const result = squad.climbSofa(active);
        if (result === 'none') ui.say('Sofanya ada di Rumah.', 2400);
        if (result === 'full') ui.say('Sofanya sudah penuh.', 2400);
        return;
      }
      squad.command(active, poseId);
      if (poseId === 'jump') sounds.whimper(active.breed.voice);
    },
    express: (name) => active.express(name),
    wear: (slot, id) => active.wardrobe.wear(slot, id),
    applyLook: (key) => squad.applyLook(key),
    setTheme: visit,
    travel: (id) => travel(id),
    setRoaming: (value) => {
      squad.autoRoam = value;
    },
    setCloseUp,
    enterPet,
    leavePet,
    bark: () => {
      active.express('bark');
      sounds.bark(active.breed.voice);
    },
    throwBall: () => {
      const spread = world.roomy ? 3.2 : 1;
      const center = world.roomy ? active.position : { x: 0, z: 0 };
      const x = THREE.MathUtils.clamp(center.x + (Math.random() - 0.5) * (4.8 - 1.4) * spread, -world.walkX, world.walkX);
      const z = THREE.MathUtils.clamp(center.z + (Math.random() - 0.2) * (3.4 - 1.2) * 0.8 * spread, -world.walkZ, world.walkZ);
      squad.throwBall(x, z);
      sounds.squeak();
    },
    feed: () => {
      const dog = active;
      const spot = squad.feed(dog);
      treat = dog;
      treatTimer = 1.4;
      treatMesh.position.copy(spot);
      treatMesh.position.y += 0.03;
      treatMesh.visible = true;
      sounds.crunch();
    },
    talk: () => {
      activeTalker = active;
      squad.command(active, 'sit');
      repeater.start(active.breed.voice);
    },
    personAction: (id) => {
      const person = active;
      if (id === 'sofa') {
        const result = squad.climbSofa(person);
        if (result === 'none') ui.say('Sofanya ada di Rumah.', 2400);
        if (result === 'full') ui.say('Sofanya sudah penuh.', 2400);
      } else if (id === 'pet') {
        squad.petNearest(person);
      } else if (id === 'walk') {
        squad.command(person, 'walk');
      } else {
        squad.command(person, id);
        if (id === 'cake') squad.callDogs(person);
        sounds.hello();
      }
    },
    order: (dogId, action) => {
      const dogs = dogId === 'all' ? squad.dogs : [squad.byId(dogId)];
      squad.order(active, dogs, action);
      sounds.hello();
      const who = dogId === 'all' ? 'Semua anjing' : dogs[0].name;
      const shout = { come: 'Sini!', sit: 'Duduk!', shake: 'Salam dulu!', bark: 'Gonggong!' }[action];
      bubbles.say(active, dogId === 'all' ? `${shout}` : `${dogs[0].name}, ${shout.toLowerCase()}`, 2.2);
      const text = { come: 'datang', sit: 'duduk', shake: 'salaman', bark: 'menggonggong' }[action];
      ui.say(`${who} ${text} di depan ${active.name}.`);
    },
    setPanelInset: (right, bottom) => {
      viewInset.right = right;
      viewInset.bottom = bottom;
      resize();
    },
  };

  ui = createUI(app);
  // Status yang bisa dibaca dari luar (tes otomatis, alat bantu, agen) tanpa membuka kode.
  document.documentElement.dataset.screen = SCREEN.FREE;
  document.documentElement.dataset.active = active.id;
  const skipIntro = location.search.includes('debug');
  setTheme(themeId);
  isRainingNow().then((on) => weather.setRaining(on, worldData));
  ui.showActor(active);
  resize();
  camera.position.set(0, 3, 6.4).normalize().multiplyScalar(goalDistance).add(controls.target);
  controls.update();
  key.target.updateMatrixWorld();

  // Foto kecil Mama dan Bapak di tombol diambil dari boneka rajutnya sendiri, bukan foto asli.
  function snapshot(person) {
    const source = renderer.domElement;
    if (!source.width || !source.height) return false;
    const portrait = new THREE.PerspectiveCamera(20 / Math.min(1, camera.aspect), camera.aspect, 0.1, 10);
    person.update(0.016, 0);
    person.root.updateMatrixWorld(true);
    person.headWorld(tmp);
    const away = 1.5 * (person.data.height / 1.25);
    portrait.position.set(tmp.x + Math.sin(person.yaw) * away, tmp.y + 0.05, tmp.z + Math.cos(person.yaw) * away);
    portrait.lookAt(tmp);
    const others = squad.crowd.filter((a) => a !== person && a.root.visible);
    const shown = person.root.visible;
    person.root.visible = true;
    others.forEach((a) => (a.root.visible = false));
    room.group.visible = false;
    renderer.render(scene, portrait);
    const size = Math.min(source.width, source.height);
    const crop = document.createElement('canvas');
    crop.width = crop.height = 160;
    crop.getContext('2d').drawImage(source, (source.width - size) / 2, (source.height - size) / 2, size, size, 0, 0, 160, 160);
    others.forEach((a) => (a.root.visible = true));
    person.root.visible = shown;
    room.group.visible = true;
    ui.setAvatar(person.id, crop.toDataURL('image/png'));
    return true;
  }
  // Kalau layar belum punya ukuran (misalnya dibuka di tab latar belakang), coba lagi saat sudah tampil.
  let avatarsReady = squad.people.every(snapshot);

  if (reducedMotion) {
    squad.autoRoam = false;
    squad.setLively(false);
  }
  ui.syncRoaming(squad.autoRoam);
  ui.setFound(found.size, EGG_COUNT);
  if (skipIntro) ui.skipIntro();
  else ui.ready();

  // Pemeriksaan performa: buka situs dengan ?debug
  // Untuk pengujian dan agen: buka situs dengan ?debug. state() memberi gambaran lengkap yang mudah dibaca.
  if (location.search.includes('debug')) {
    window.mydogg = {
      app, renderer, camera, controls, squad, scene, room, worldApi, guests,
      get pet() {
        return pet;
      },
      state: () => ({
        screen,
        game: games.id,
        theme: themeId,
        active: active.id,
        closeUp,
        found: found.size,
        actors: squad.crowd.map((a) => ({
          id: a.id,
          mode: a.brain.mode,
          pose: a.poseName,
          seat: Boolean(a.brain.seat),
          queued: Boolean(a.brain.queued),
          at: [+a.position.x.toFixed(2), +a.position.y.toFixed(2), +a.position.z.toFixed(2)],
        })),
      }),
    };
  }

  // Turunkan resolusi kalau perangkat kewalahan, supaya gerak tetap halus.
  let frameSum = 0;
  let frameCount = 0;
  function watchPerformance(dt) {
    // Jeda panjang berarti tabnya sempat disembunyikan, bukan perangkatnya yang lambat.
    if (dt > 0.25) return;
    frameSum += dt;
    frameCount++;
    if (frameCount < 90) return;
    const average = frameSum / frameCount;
    frameSum = 0;
    frameCount = 0;
    if (average > 1 / 42 && pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      resize();
    }
  }

  const clock = new THREE.Clock();
  let time = 0;
  let shadowTurn = false;
  renderer.shadowMap.autoUpdate = false;

  /** Satu langkah dunia. Putaran animasi memanggilnya setiap gambar; tes bisa memanggilnya langsung. */
  function frame(raw) {
    const dt = Math.min(raw, 1 / 20);
    time += dt;

    if (screen === SCREEN.PHOTO && shot) updateShot(dt);
    if (screen === SCREEN.PARTY) updateParty(dt);
    games.update(dt);
    battle.update(dt);
    lookPoint.lerp(lookGoal, 1 - Math.exp(-6 * dt));
    updateSteer();
    guests.update(dt);
    squad.update(dt, time, lookPoint);
    ball.update(dt);
    ui.syncPose(active.poseName);

    if (treat) {
      treatTimer -= dt;
      treatMesh.scale.setScalar(Math.max(0.01, Math.min(1, treatTimer * 2)));
      if (treatTimer <= 0) {
        treat.express('happy');
        clearTreat();
      }
    }

    updateCamera(dt);
    room.update(time, camera.position, controls.target, (shot ?? party)?.width);
    updateShadowCenter();
    // Bayangan cukup dihitung tiap dua gambar: tidak kelihatan bedanya, tapi jauh lebih ringan di HP.
    shadowTurn = !shadowTurn;
    renderer.shadowMap.needsUpdate = shadowTurn;
    if (!avatarsReady) avatarsReady = squad.people.every(snapshot);
    fx.update(dt, time, active, controls.target, screen === SCREEN.FREE);
    weather.update(dt);
    renderer.render(scene, camera);
    // Jepret menunggu sampai layar benar-benar tampil (misalnya setelah kembali dari aplikasi lain).
    if (captureNow && renderer.domElement.width && renderer.domElement.height) capture();
    bubbles.update(dt, screen === SCREEN.FREE ? speakers : screen === SCREEN.HERO ? [...squad.crowd, ...battle.speakers] : squad.crowd);
  }

  // Satu error tidak boleh menghentikan putaran animasi, karena situs akan membeku selamanya.
  let lastError = '';
  renderer.setAnimationLoop(() => {
    const raw = clock.getDelta();
    watchPerformance(raw);
    try {
      frame(raw);
    } catch (error) {
      if (String(error) !== lastError) console.error(error);
      lastError = String(error);
    }
  });

  // Mode debug: majukan waktu secara pasti, tanpa bergantung pada kecepatan layar.
  if (window.mydogg) {
    window.mydogg.step = (seconds = 1, fps = 30) => {
      for (let i = 0; i < Math.round(seconds * fps); i++) frame(1 / fps);
      return window.mydogg.state();
    };
  }
}

// Tunda sedikit supaya layar pembuka sempat tampil sebelum boneka dirajut.
setTimeout(() => {
  try {
    start();
  } catch (error) {
    console.error(error);
    document.getElementById('intro')?.remove();
    document.getElementById('no-webgl').hidden = false;
  }
}, 40);
