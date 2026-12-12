// Satu anjing yang hidup: memadukan pose, menyelesaikan IK kaki, dan menambah gerak sekunder.

import * as THREE from 'three';
import { buildRig } from './rig.js';
import { solveTwoBone, Spring } from './ik.js';
import { Wardrobe } from './wardrobe.js';
import { buildHelmet } from './accessories.js';
import { POSES, EXPRESSIONS, createPoseState, copyPose, blendPose } from './poses.js';
import { Steps, STYLES, dogGait } from './steps.js';

const BLEND_TIME = 0.5;
const DOG_SCALE = 1.04;
const NOSE_MEMORY = 4;
/** Ulah kecil saat santai, makin sering disebut makin sering muncul. */
const FIDGETS = ['glanceLeft', 'glanceRight', 'sniffAir', 'lick', 'shift', 'shift', 'flap', 'ear', 'ear', 'tilt'];
const CALM_POSES = new Set(['sit', 'stand', 'sploot']);
const { clamp, smoothstep } = THREE.MathUtils;
const tmpV = new THREE.Vector3();
const tmpW = new THREE.Vector3();

const easeInOut = (t) => t * t * (3 - 2 * t);

export class Dog {
  constructor(breed, quality) {
    this.breed = breed;
    this.id = breed.id;
    this.name = breed.name;
    this.isDog = true;
    this.idlePose = 'sit';
    this.favourites = breed.favourites;
    this.rig = buildRig(breed, quality);
    this.root = this.rig.root;
    // Tiap ras boleh punya pengali ukuran sendiri (mis. Jenges lebih mungil).
    const scale = DOG_SCALE * (breed.scale ?? 1);
    this.root.scale.setScalar(scale);
    this.m = this.rig.measures;
    this.wardrobe = new Wardrobe(this.rig, breed, quality);

    this.position = this.root.position;
    this.yaw = 0;
    this.speed = 0;
    this.radius = breed.size.bodyLen * 0.5 * scale + 0.1;
    this.scale = scale;
    this.walkSpeed = 0.42 * (0.8 + this.m.fore * 0.9);
    this.runSpeed = 0.95 * (0.7 + this.m.fore);

    this.poseName = 'sit';
    this.poseTime = Math.random() * 10;
    this.prevName = 'sit';
    this.prevTime = 0;
    this.blend = 1;
    this.a = createPoseState();
    this.b = createPoseState();
    this.o = createPoseState();
    /** Pose yang terakhir terlihat, sebelum ekspresi dan kedipan. */
    this.shown = createPoseState();
    this.held = false;
    // Cara melangkah: 0 jalan, 1 derap, 2 kebut. Berganti sendiri menurut kecepatan sebenarnya (steps.js).
    this.style = STYLES[breed.id] ?? STYLES.kitty;
    const { L, shoulderX, hipX } = this.m;
    this.steps = new Steps([{ x: -shoulderX, z: L / 2 }, { x: shoulderX, z: L / 2 }, { x: -hipX, z: -L / 2 }, { x: hipX, z: -L / 2 }], Math.random());
    this.gait = { touch: [0, 0, 0, 0], duty: 0.6, reach: 0.1, lift: 0.05 };
    this.gaitKind = 0;
    this.velocity = { x: 0, z: 0, yaw: 0, lastX: 0, lastZ: 0, lastYaw: 0, ready: false };
    /** Seberapa terengah, 0 sampai 1. Naik saat berlari, turun pelan saat istirahat. */
    this.tired = 0;
    this.breath = Math.random() * 6;
    /** Ulah kecil saat santai. Dimatikan untuk pengguna yang meminta gerak seminimal mungkin. */
    this.lively = true;
    this.fidgetTimer = 3 + Math.random() * 6;

    this.expression = null;
    this.expressionTime = 0;
    this.talking = false;
    this.mouth = 0;

    this.blinkTimer = 1 + Math.random() * 4;
    this.blinkT = 1;

    this.lookPoint = null;
    this.lookOverride = null;
    this.headFollow = 1;
    this.lookYaw = new Spring(26, 8);
    this.lookPitch = new Spring(26, 8);
    this.eyeYaw = new Spring(170, 22);
    this.eyePitch = new Spring(170, 22);
    this.earSprings = [new Spring(90, 7), new Spring(90, 7)];
    this.tailSpring = new Spring(70, 8);
    this.noseSpring = new Spring(240, 11, 1);
    this.noseBase = this.rig.nose.scale.clone();
    this.nosePresses = 0;
    this.noseTimer = 0;
    this.prevHeadPitch = 0;
    this.prevSpeed = 0;
    // Berat badan: jongkok kecil saat berganti gerak, condong saat belok, dan mengerem.
    this.dipSpring = new Spring(150, 15);
    this.heave = new Spring(60, 11);
    this.leanSpring = new Spring(50, 11);
    this.bendSpring = new Spring(40, 10);

    this.ctx = { walk: { feet: this.steps.feet, phase: 0, kind: 0, reach: 0.1, effort: 0, style: this.style } };
    this.brain = { mode: 'rest', timer: 1 + Math.random() * 2, target: new THREE.Vector3(), then: null, faceYaw: 0, manual: false };
  }

  setPose(name) {
    if (this.poseName === name) {
      if (POSES[name].duration) this.poseTime = 0;
      return;
    }
    // Pose yang sedang ditinggal tetap dievaluasi selama blend, jadi tak ada lompatan.
    // Kalau peralihan sebelumnya belum selesai, mulai dari bentuk badan yang terakhir terlihat.
    this.held = this.blend < 1;
    if (this.held) copyPose(this.a, this.shown);
    this.prevName = this.poseName;
    this.prevTime = this.poseTime;
    this.poseName = name;
    this.poseTime = 0;
    this.blend = 0;
    if (name === 'walk') this.steps.reset();
    this.dipSpring.v -= 0.12;
  }

  /** Menekuk kaki sebentar, misalnya saat mendarat. */
  land(power = 0.4) {
    this.dipSpring.v -= power;
  }

  express(name) {
    this.expression = name;
    this.expressionTime = 0;
  }

  get poseFinished() {
    const duration = POSES[this.poseName].duration;
    return duration ? this.poseTime >= duration : false;
  }

  get isAngry() {
    return this.poseName === 'angry';
  }

  /** Hidung dipencet. Mengembalikan jumlah pencetan beruntun, 3 berarti marah. */
  boop() {
    this.noseSpring.v = -9;
    if (this.isAngry) return 3;
    this.nosePresses += 1;
    this.noseTimer = NOSE_MEMORY;
    const count = this.nosePresses;
    if (count >= 3) {
      this.nosePresses = 0;
      this.expression = null;
      this.setPose('angry');
    } else {
      this.express(count === 1 ? 'boop' : 'annoyed');
    }
    return count;
  }

  /** Helm astronaut untuk dunia bulan. */
  setHelmet(on) {
    if (on && !this.helmet) {
      const [hx, hy, hz] = this.breed.size.head;
      const upright = this.breed.ear.type === 'upright';
      const radius = Math.max(hx, hy, hz + this.breed.size.snoutLen * 0.55) * 1.45 + (upright ? 0.06 : 0);
      this.helmet = buildHelmet(this.rig.head, radius, new THREE.Vector3(0, upright ? 0.05 : 0.01, hz * 0.25));
    }
    if (this.helmet) this.helmet.visible = on;
  }

  /** Telinga bergoyang saat kepala diusap. */
  tickle() {
    this.earSprings[0].v += 3.5;
    this.earSprings[1].v -= 3.5;
  }

  update(dt, time) {
    this.poseTime += dt;
    this.prevTime += dt;
    this.blend = Math.min(1, this.blend + dt / (POSES[this.poseName].blend ?? BLEND_TIME));
    if (this.noseTimer > 0) {
      this.noseTimer -= dt;
      if (this.noseTimer <= 0) this.nosePresses = 0;
    }

    this.#walkCycle(dt);
    this.#fidget(dt);

    POSES[this.poseName].fn(this.b, this.m, this.poseTime, this.ctx);
    let o = this.b;
    if (this.blend < 1) {
      if (!this.held) POSES[this.prevName].fn(this.a, this.m, this.prevTime, this.ctx);
      blendPose(this.o, this.a, this.b, easeInOut(this.blend));
      o = this.o;
    }

    copyPose(this.shown, o);
    this.#applyExpression(o, dt, time);
    this.#blink(o, dt);
    this.#apply(o, dt, time);
  }

  /** Kecepatan diambil dari perpindahan yang sebenarnya, jadi kaki tetap pas walau badan terdorong teman. */
  #walkCycle(dt) {
    const v = this.velocity;
    const { x, z } = this.position;
    let vx = 0;
    let vz = 0;
    let turn = 0;
    if (v.ready && dt > 0) {
      const dx = (x - v.lastX) / dt / this.scale;
      const dz = (z - v.lastZ) / dt / this.scale;
      const s = Math.sin(this.yaw);
      const c = Math.cos(this.yaw);
      turn = Math.atan2(Math.sin(this.yaw - v.lastYaw), Math.cos(this.yaw - v.lastYaw)) / dt;
      vx = dx * c - dz * s;
      vz = dx * s + dz * c;
      // Dipindahkan seketika (ganti dunia, foto), bukan berjalan.
      if (Math.hypot(vx, vz) > 5 || Math.abs(turn) > 12) vx = vz = turn = 0;
    }
    Object.assign(v, { x: vx, z: vz, yaw: turn, lastX: x, lastZ: z, lastYaw: this.yaw, ready: true });

    const pace = Math.hypot(vx, vz) * this.scale;
    this.tired = clamp(this.tired + (smoothstep(pace, this.walkSpeed * 1.3, this.runSpeed * 1.5) * 0.3 - 0.07) * dt, 0, 1);
    if (this.poseName !== 'walk' && this.prevName !== 'walk') return;

    const wanted = pace < this.runSpeed * 0.66 ? 0 : pace < this.runSpeed * 1.2 ? 1 : 2;
    this.gaitKind += clamp(wanted - this.gaitKind, -dt * 3.2, dt * 3.2);
    const { gait, style, m } = this;
    dogGait(this.gaitKind, gait);
    // Langkah memanjang seiring kecepatan; kaki pendek berlangkah pendek dan cepat.
    gait.reach = m.fore * (0.32 + 0.12 * Math.min(1, pace / this.runSpeed)) + 0.01;
    gait.lift = Math.max(m.fore * 0.2, 0.03) * style.lift * (1 + this.gaitKind * 0.25);
    this.steps.update(dt, vx, vz, turn, gait);
    Object.assign(this.ctx.walk, { phase: this.steps.phase, kind: this.gaitKind, reach: gait.reach, effort: this.steps.effort });
  }

  /** Sesekali melirik, mengendus udara, atau menggerakkan telinga, supaya tidak pernah mematung. */
  #fidget(dt) {
    if (!this.lively || this.expression || this.talking || this.headFollow < 1 || !CALM_POSES.has(this.poseName)) return;
    this.fidgetTimer -= dt;
    if (this.fidgetTimer > 0) return;
    this.fidgetTimer = (3.5 + Math.random() * 6) * this.style.calm;
    const kind = this.poseName === 'sploot' && Math.random() < 0.35 ? 'drowsy' : FIDGETS[Math.floor(Math.random() * FIDGETS.length)];
    if (kind === 'ear') this.earSprings[Math.random() < 0.5 ? 0 : 1].v += 5;
    else this.express(kind);
  }

  #applyExpression(o, dt, time) {
    if (this.talking) {
      EXPRESSIONS.talk.apply(o, 1, time, this.mouth);
    }
    if (!this.expression) return;
    const def = EXPRESSIONS[this.expression];
    this.expressionTime += dt;
    const t = this.expressionTime;
    if (t >= def.duration) {
      this.expression = null;
      return;
    }
    const fade = Math.min(def.fade ?? 0.22, def.duration / 2);
    const envelope = Math.min(1, t / fade, (def.duration - t) / fade);
    def.apply(o, easeInOut(Math.max(envelope, 0)), time);
  }

  #blink(o, dt) {
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2 + Math.random() * 5;
      this.blinkT = 0;
    }
    this.blinkT = Math.min(1, this.blinkT + dt / 0.16);
    const closure = 1 - Math.sin(this.blinkT * Math.PI);
    o.eyeL *= closure;
    o.eyeR *= closure;
  }

  #apply(o, dt, time) {
    const r = this.rig;
    const m = this.m;
    this.root.rotation.y = this.yaw;

    // Berat badan. Semua kecil dan lewat pegas, supaya berangkat, berhenti, dan berbelok terasa empuk.
    const v = this.velocity;
    const accel = clamp((this.speed - this.prevSpeed) / Math.max(dt, 1e-3), -4, 4);
    this.prevSpeed = this.speed;
    const walking = this.poseName === 'walk';
    const spinning = walking ? clamp(v.yaw, -3.5, 3.5) : 0;
    const heave = this.heave.step(walking ? accel * 0.02 : 0, dt);
    const lean = this.leanSpring.step(clamp(spinning * v.z * 0.05, -0.1, 0.1), dt);
    const bend = this.bendSpring.step(clamp(spinning * 0.13 * (m.L / 0.42), -0.34, 0.34), dt) + o.bend;
    o.pitch += clamp(heave, -0.06, 0.06);
    o.y += clamp(this.dipSpring.step(0, dt), -0.05, 0.02);

    // Napas: pelan saat santai, lebih dalam saat tidur, dan terengah sehabis berlari.
    const asleep = this.poseName === 'sleep';
    this.breath += dt * (asleep ? 1.5 : 2.2 + this.tired * 13);
    const swell = Math.sin(this.breath);
    r.ribs.scale.setScalar(1 + swell * (asleep ? 0.014 : 0.008 + this.tired * 0.008));
    if (o.tongue > 0.5 && !this.talking) o.jaw += this.tired * (0.12 + swell * 0.07);

    r.body.position.y = o.hop;
    r.body.rotation.set(0, o.spin, o.roll);
    r.pelvis.position.set(o.sway, o.y, -m.L / 2 + o.z);
    r.pelvis.rotation.set(-o.pitch, -bend * 0.35, o.tilt - lean);
    r.chest.rotation.set(-o.spine, bend, 0);
    r.neck.rotation.x = -o.neck;

    // Lihat titik sasaran (kursor atau bola), dibatasi agar lehernya masuk akal.
    let wantYaw = 0;
    let wantPitch = 0;
    const point = this.lookOverride ?? this.lookPoint;
    if (point && o.lookWeight > 0.01) {
      r.head.getWorldPosition(tmpV);
      tmpW.subVectors(point, tmpV);
      const heading = Math.atan2(tmpW.x, tmpW.z) - this.yaw - o.spin;
      const wrapped = Math.atan2(Math.sin(heading), Math.cos(heading));
      wantYaw = clamp(wrapped, -1, 1) * o.lookWeight;
      if (Math.abs(wrapped) > 2.3) wantYaw = 0;
      wantPitch = clamp(Math.atan2(tmpW.y, Math.hypot(tmpW.x, tmpW.z)), -0.45, 0.5) * o.lookWeight;
    }
    // Kepala menoleh lebih dulu ke arah belokan, badan menyusul.
    const ahead = clamp(spinning * 0.16, -0.4, 0.4) * (1 - o.lookWeight * 0.5);
    const yaw = this.lookYaw.step(wantYaw * this.headFollow + ahead, dt);
    const lookPitch = this.lookPitch.step(wantPitch * this.headFollow, dt);

    const absolutePitch = o.pitch + o.spine + o.neck;
    const headPitch = o.look + lookPitch - absolutePitch;
    r.head.rotation.set(-headPitch, yaw * 0.9 + o.headYaw - bend * 0.65, o.headRoll, 'YXZ');

    // Mulut, lidah, hidung
    r.jaw.rotation.x = Math.max(o.jaw, 0) * 0.9;
    r.tongue.rotation.x = 0.1 - (o.jaw - 0.22) * 0.25;
    r.tongue.scale.setScalar(Math.max(0.001, 0.32 + 0.68 * o.tongue));
    r.tongue.scale.z = Math.max(0.001, o.tongue);
    const squish = this.noseSpring.step(1, dt);
    r.nose.scale.set(this.noseBase.x * (2 - squish), this.noseBase.y * (2 - squish), this.noseBase.z * squish);

    // Mata: tutup lewat tinggi kelopak, lirik lewat iris.
    r.eyes[0].scale.y = Math.max(0.08, o.eyeL);
    r.eyes[1].scale.y = Math.max(0.08, o.eyeR);
    let eyeYaw = 0;
    let eyePitch = 0;
    if (point) {
      r.head.worldToLocal(tmpW.copy(point));
      tmpW.sub(r.eyes[0].position);
      tmpW.x += r.eyes[0].position.x;
      eyeYaw = clamp(Math.atan2(tmpW.x, Math.max(tmpW.z, 0.05)), -0.62, 0.62);
      eyePitch = clamp(Math.atan2(tmpW.y, Math.hypot(tmpW.x, tmpW.z)), -0.45, 0.45);
    }
    const eyeX = this.eyeYaw.step(eyeYaw, dt);
    const eyeY = this.eyePitch.step(eyePitch, dt);
    r.eyes.forEach((eye) => eye.userData.iris.rotation.set(-eyeY, eyeX, 0, 'YXZ'));

    // Alis dan tanda marah
    const brow = clamp(o.brow, 0, 1);
    r.brows.forEach((b) => {
      b.visible = brow > 0.03;
      b.rotation.z = Math.PI / 2 + b.userData.side * (0.1 + 0.55 * brow);
      b.scale.setScalar(Math.max(brow, 0.01));
    });
    r.anger.visible = brow > 0.75;
    if (r.anger.visible) {
      r.anger.rotation.set(time * 3, time * 5, 0);
      r.anger.scale.setScalar(0.85 + Math.sin(time * 16) * 0.16);
    }

    // Telinga dan ekor punya pegas sendiri: terlambat sedikit dari kepala, seperti kain sungguhan.
    const headVelocity = (headPitch - this.prevHeadPitch) / Math.max(dt, 1e-3);
    this.prevHeadPitch = headPitch;
    const hopKick = o.hop > 0.01 ? 0.5 : 0;
    const upright = this.breed.ear.type === 'upright';
    r.ears.forEach((ear, i) => {
      const rest = ear.userData.rest;
      const swing = this.earSprings[i].step(o.ear + headVelocity * 0.03 - accel * 0.05 + hopKick * (upright ? 0.1 : 1), dt);
      const limited = clamp(swing, -0.9, 0.9);
      ear.rotation.x = rest.x + limited * (upright ? 0.25 : 0.55);
      ear.rotation.z = rest.z + (i === 0 ? 1 : -1) * limited * (upright ? 0.15 : 0.5);
    });
    // Ekor ikut terayun ke luar saat berbelok, dan ujungnya menyusul pangkalnya.
    const wag = o.tailWag * this.style.wag - bend * 0.7;
    r.tailBase.rotation.set(-o.tailLift, wag, 0);
    r.tailTip.rotation.y = this.tailSpring.step(wag * 0.85, dt);

    r.root.updateMatrixWorld(true);
    const flex = walking ? 0.55 * this.blend : 0;
    [o.fl, o.fr, o.hl, o.hr].forEach((paw, i) => this.#solveLeg(r.legs[i], paw, o, this.steps.feet[i].flex * flex));
  }

  // Target adalah titik telapak dalam kerangka "body".
  #solveLeg(leg, target, o, flex) {
    tmpV.set(target[0], target[1] + this.m.pawH, target[2]);
    this.rig.body.localToWorld(tmpV);
    leg.hip.parent.worldToLocal(tmpV);
    const phi2 = solveTwoBone(leg, tmpV.x, tmpV.y, tmpV.z);
    // Telapak selalu sejajar dengan kerangka badan supaya menapak rata.
    leg.ankle.rotation.x = phi2 + o.pitch + (leg.isFore ? o.spine : 0) + flex;
  }

  headWorld(target) {
    return this.rig.head.getWorldPosition(target);
  }

  chestWorld(target) {
    return this.rig.chest.getWorldPosition(target);
  }
}
