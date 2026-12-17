// Pose ditulis sebagai fungsi murni dari waktu dan ukuran badan, dan kaki selalu lewat IK.
// Jadi Gemoy yang berkaki pendek dan Pompom yang tinggi memakai definisi pose yang sama,
// dan telapak kaki tidak pernah mengambang atau menembus lantai.

const NUMERIC = ['y', 'z', 'pitch', 'spine', 'neck', 'look', 'headYaw', 'headRoll', 'jaw', 'tongue', 'ear', 'tailLift', 'tailWag', 'roll', 'spin', 'hop', 'eyeL', 'eyeR', 'lookWeight', 'brow', 'bend', 'sway', 'tilt'];
const PAWS = ['fl', 'fr', 'hl', 'hr'];

export function createPoseState() {
  const o = {};
  for (const key of NUMERIC) o[key] = 0;
  for (const key of PAWS) o[key] = [0, 0, 0];
  return o;
}

export function copyPose(out, from) {
  for (const key of NUMERIC) out[key] = from[key];
  for (const key of PAWS) for (let i = 0; i < 3; i++) out[key][i] = from[key][i];
}

export function blendPose(out, a, b, k) {
  for (const key of NUMERIC) out[key] = a[key] + (b[key] - a[key]) * k;
  for (const key of PAWS) {
    for (let i = 0; i < 3; i++) out[key][i] = a[key][i] + (b[key][i] - a[key][i]) * k;
  }
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (a, b, t) => {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const set = (arr, x, y, z) => {
  arr[0] = x;
  arr[1] = y;
  arr[2] = z;
};

function standY(m) {
  return m.hind * 0.93 + m.pawH + m.hipDrop;
}

// Kemiringan badan agar bahu pas di atas kaki depan.
function levelPitch(m, pelvisY, shoulderHeight) {
  const shoulderInPelvis = -m.shoulderDrop + 0.012;
  return Math.asin(clamp((shoulderHeight - (pelvisY + shoulderInPelvis)) / m.L, -0.98, 0.98));
}

function base(o, m, t) {
  o.y = standY(m);
  o.z = 0;
  o.pitch = levelPitch(m, o.y, m.fore * 0.95 + m.pawH);
  o.spine = 0;
  o.neck = 0;
  o.look = 0.05;
  o.headYaw = 0;
  o.headRoll = 0;
  o.jaw = 0.22 + Math.sin(t * 9) * 0.06;
  o.tongue = 0.9;
  o.ear = 0;
  o.tailLift = 0.3;
  o.tailWag = Math.sin(t * 4.2) * 0.28;
  o.roll = 0;
  o.spin = 0;
  o.hop = 0;
  o.eyeL = 1;
  o.eyeR = 1;
  o.lookWeight = 1;
  o.brow = 0;
  o.bend = 0;
  o.sway = 0;
  o.tilt = 0;
  const hz = -m.L / 2;
  const fz = m.L / 2;
  set(o.fl, -m.shoulderX, 0, fz);
  set(o.fr, m.shoulderX, 0, fz);
  set(o.hl, -m.hipX, 0, hz);
  set(o.hr, m.hipX, 0, hz);
}

// Posisi bahu pada kerangka badan, dipakai pose yang mengangkat kaki depan.
function shoulderAt(o, m) {
  const c = Math.cos(o.pitch);
  const s = Math.sin(o.pitch);
  const dropY = -m.shoulderDrop + 0.012;
  return {
    y: o.y + s * m.L + c * dropY,
    z: -m.L / 2 + o.z + c * m.L - s * dropY,
  };
}

function poseSit(o, m, t) {
  base(o, m, t);
  o.y = m.rumpY * 0.96 + 0.002;
  o.z = -m.L * 0.02;
  o.pitch = clamp(levelPitch(m, o.y, m.fore * 0.98 + m.pawH), 0.1, 1.05);
  o.spine = o.pitch * 0.08;
  o.neck = -o.pitch * 0.5;
  const breath = Math.sin(t * 2.1) * 0.006;
  o.pitch += breath;
  const shoulder = shoulderAt(o, m);
  set(o.fl, -m.shoulderX, 0, shoulder.z + 0.012);
  set(o.fr, m.shoulderX, 0, shoulder.z + 0.012);
  const hz = -m.L / 2 + o.z + m.hind * 0.5;
  set(o.hl, -m.hipX - 0.026, 0, hz);
  set(o.hr, m.hipX + 0.026, 0, hz);
  o.tailLift = -0.5;
  o.tailWag = Math.sin(t * 5) * 0.24;
}

function poseStand(o, m, t) {
  base(o, m, t);
  o.y += Math.sin(t * 2.1) * 0.003;
}

// Jalan, derap, dan kebut memakai pose yang sama. Titik pijaknya dihitung di steps.js dari gerak badan
// yang sebenarnya; di sini hanya gerak tubuhnya: naik turun, punggung melentur, pinggul bergoyang.
function poseWalk(o, m, t, ctx) {
  base(o, m, t);
  const { feet, phase, kind, reach, effort, style } = ctx.walk;
  const trot = 1 - Math.abs(kind - 1);
  const walk = Math.max(0, 1 - kind);
  const run = Math.max(0, kind - 1);
  const turn = phase * Math.PI * 2;

  // Langkah panjang butuh badan sedikit lebih rendah supaya kaki tetap sampai ke lantai.
  const tall = (leg, part) => Math.min(leg * part, Math.sqrt(Math.max(0, (leg * 0.99) ** 2 - (reach * effort) ** 2)));
  o.y = tall(m.hind, 0.93) + m.pawH + m.hipDrop;
  const bounce = m.fore * style.bounce * effort;
  o.y += Math.cos(turn * 2) * bounce * (walk * 0.014 + trot * 0.045) + Math.cos(turn * 2 - 5.8) * bounce * run * 0.07;
  o.pitch = levelPitch(m, o.y, tall(m.fore, 0.95) + m.pawH);

  // Kebut: punggung melengkung saat kaki terkumpul, lalu meregang saat menolak.
  const drive = Math.sin(turn - 1.25) * run * effort;
  o.pitch += drive * 0.06;
  o.spine = drive * 0.13 + Math.sin(turn * 2) * trot * 0.012;
  o.hop = run * effort * m.fore * 0.16 * Math.max(0, Math.sin(turn * 2 - 4.5));

  set(o.fl, -m.shoulderX + feet[0].x, feet[0].y, m.L / 2 + feet[0].z);
  set(o.fr, m.shoulderX + feet[1].x, feet[1].y, m.L / 2 + feet[1].z);
  set(o.hl, -m.hipX + feet[2].x, feet[2].y, -m.L / 2 + feet[2].z);
  set(o.hr, m.hipX + feet[3].x, feet[3].y, -m.L / 2 + feet[3].z);

  const sway = Math.sin(turn + 0.6) * style.sway * effort * (walk + trot * 0.45);
  o.sway = -sway * 0.009;
  o.tilt = sway * 0.022;
  o.bend = Math.cos(turn + 0.6) * style.sway * effort * (walk * 0.06 + trot * 0.03);

  // Kepala mengangguk pelan mengikuti kaki depan saat berjalan, dan condong ke depan saat kebut.
  o.neck = style.head + Math.cos(turn * 2 + 0.9) * effort * (walk * 0.035 + trot * 0.02) - run * 0.2;
  o.look = 0.03 + style.head * 0.4 + Math.sin(turn * 2) * effort * 0.014;
  o.tailLift = 0.42 + style.tail + run * 0.12;
  o.tailWag = Math.sin(turn) * 0.3 * (1 - run * 0.6);
  o.ear = Math.sin(turn * 2 + 0.4) * effort * (0.05 + trot * 0.1) + run * (0.35 + Math.sin(turn) * 0.25);
  o.jaw = 0.24 + Math.sin(t * 11) * 0.05;
  o.lookWeight = 0.45 - run * 0.25;
  if (ctx.float) o.hop = Math.abs(Math.sin(turn)) * 0.09 * effort;
}

function poseSploot(o, m, t) {
  base(o, m, t);
  o.y = m.bellyY * 0.9 + 0.006;
  o.pitch = 0.035;
  o.neck = 0.02;
  o.look = 0.02;
  o.y += Math.sin(t * 1.8) * 0.0025;
  const shoulder = shoulderAt(o, m);
  const fz = shoulder.z + m.fore * 0.74;
  set(o.fl, -m.shoulderX - 0.012, 0, fz);
  set(o.fr, m.shoulderX + 0.012, 0, fz);
  const hz = -m.L / 2 - m.hind * 0.86;
  set(o.hl, -m.hipX - 0.05, 0, hz);
  set(o.hr, m.hipX + 0.05, 0, hz);
  o.tailLift = -0.35;
  o.tailWag = Math.sin(t * 3.6) * 0.2;
}

function poseSleep(o, m, t) {
  poseSploot(o, m, t);
  o.y = m.bellyY * 0.88 + 0.004 + Math.sin(t * 1.3) * 0.004;
  o.neck = -0.46;
  o.look = -0.22;
  o.headRoll = 0.14;
  const hz = -m.L / 2 + m.hind * 0.42;
  set(o.hl, -m.hipX - 0.05, 0, hz);
  set(o.hr, m.hipX + 0.05, 0, hz);
  o.jaw = 0;
  o.tongue = 0;
  o.eyeL = 0;
  o.eyeR = 0;
  o.tailWag = 0;
  o.tailLift = -0.6;
  o.ear = 0.2;
  o.lookWeight = 0;
}

function poseBow(o, m, t) {
  base(o, m, t);
  const bounce = Math.sin(t * 7.5);
  o.y = standY(m) * 0.98 + bounce * 0.008;
  const chestLow = m.chestY * 0.82 + m.shoulderDrop * 0.2;
  o.pitch = levelPitch(m, o.y, chestLow) + bounce * 0.01;
  o.neck = -o.pitch * 0.8;
  o.look = 0.06;
  const shoulder = shoulderAt(o, m);
  const fz = shoulder.z + m.fore * 0.74;
  set(o.fl, -m.shoulderX - 0.01, 0, fz);
  set(o.fr, m.shoulderX + 0.01, 0, fz);
  o.tailLift = 0.75;
  o.tailWag = Math.sin(t * 15) * 0.6;
  o.ear = -0.15;
  o.jaw = 0.34;
}

function poseBeg(o, m, t) {
  base(o, m, t);
  const sway = Math.sin(t * 4.6);
  o.y = m.hind * 0.68 + m.pawH + m.hipDrop + Math.abs(Math.sin(t * 4.6)) * 0.012;
  o.z = -m.L * 0.34;
  o.pitch = 1.12;
  o.spine = -0.08;
  o.neck = -0.72;
  o.look = 0.12;
  o.headRoll = sway * 0.1;
  o.roll = sway * 0.055;
  const shoulder = shoulderAt(o, m);
  const reachY = shoulder.y - m.fore * 0.62;
  const reachZ = shoulder.z + m.fore * 0.46;
  set(o.fl, -m.shoulderX, reachY - m.pawH + sway * 0.022, reachZ);
  set(o.fr, m.shoulderX, reachY - m.pawH - sway * 0.022, reachZ);
  const hz = -m.L / 2 + o.z + 0.02;
  set(o.hl, -m.hipX - 0.02, 0, hz);
  set(o.hr, m.hipX + 0.02, 0, hz);
  o.tailLift = -0.3;
  o.tailWag = Math.sin(t * 13) * 0.45;
  o.jaw = 0.34 + sway * 0.06;
}

function poseShake(o, m, t) {
  poseSit(o, m, t);
  const shoulder = shoulderAt(o, m);
  const wave = Math.sin(t * 7);
  set(o.fr, m.shoulderX, shoulder.y - m.fore * 0.5 - m.pawH + wave * 0.02, shoulder.z + m.fore * 0.68);
  o.headRoll = -0.2;
  o.look = 0.2;
  o.tailWag = Math.sin(t * 11) * 0.42;
}

function poseRoll(o, m, t) {
  base(o, m, t);
  const k = smooth(0.15, 0.95, t) * (1 - smooth(3.0, 3.8, t));
  const lying = m.bellyY * 0.94;
  const settle = smooth(0, 0.4, t) * (1 - smooth(3.5, 3.9, t));
  o.y = standY(m) + (lying - standY(m)) * settle;
  o.pitch = 0.03;
  o.roll = k * Math.PI;
  o.hop = o.y * (1 - Math.cos(o.roll));

  const wiggle = Math.sin(t * 13) * k;
  const fy = o.y - m.fore * 0.68 - m.pawH;
  const hy = o.y - m.hind * 0.68 - m.pawH;
  const shoulder = shoulderAt(o, m);
  const fz = shoulder.z + m.fore * 0.3;
  const hz = -m.L / 2 + m.hind * 0.2;
  const tuck = 1 - settle;
  set(o.fl, -m.shoulderX - 0.015, fy * settle + wiggle * 0.022, fz);
  set(o.fr, m.shoulderX + 0.015, fy * settle - wiggle * 0.022, fz);
  set(o.hl, -m.hipX - 0.025, hy * settle - wiggle * 0.022, hz - tuck * m.hind * 0.2);
  set(o.hr, m.hipX + 0.025, hy * settle + wiggle * 0.022, hz - tuck * m.hind * 0.2);

  o.neck = -0.18 * k;
  o.look = 0.2 * k;
  o.headRoll = -k * 0.9 + Math.sin(t * 6) * 0.1 * k;
  o.jaw = 0.22 + 0.2 * k;
  o.tailWag = Math.sin(t * 15) * 0.5;
  o.tailLift = -0.5;
  o.lookWeight = 0;
}

function poseJump(o, m, t, ctx) {
  base(o, m, t);
  const crouch = smooth(0, 0.28, t) * (1 - smooth(0.28, 0.42, t));
  const land = smooth(1.08, 1.2, t) * (1 - smooth(1.2, 1.6, t));
  const air = clamp((t - 0.36) / 0.76, 0, 1);
  // Di bulan gravitasinya rendah, jadi lompatannya jauh lebih tinggi.
  const height = (0.34 + m.hind * 0.5) * (ctx?.float ? 2.6 : 1);
  o.y -= (crouch + land) * m.hind * 0.26;
  o.hop = t > 0.36 && t < 1.12 ? 4 * air * (1 - air) * height : 0;
  o.spin = smooth(0.36, 1.12, t) * Math.PI * 2;
  const tuck = t > 0.36 && t < 1.12 ? Math.sin(air * Math.PI) * m.fore * 0.32 : 0;
  o.fl[1] = o.fr[1] = o.hl[1] = o.hr[1] = tuck;
  o.tailLift = 0.5;
  o.tailWag = Math.sin(t * 14) * 0.55;
  o.jaw = 0.42;
  o.ear = -0.4 * Math.sin(air * Math.PI);
  o.lookWeight = t > 0.3 && t < 1.2 ? 0 : 1;
}

function poseEat(o, m, t) {
  poseSit(o, m, t);
  o.neck = -o.pitch * 0.5 - 0.4;
  o.look = -0.42;
  o.jaw = 0.1 + Math.abs(Math.sin(t * 11)) * 0.32;
  o.tongue = 0.2;
  o.tailWag = Math.sin(t * 14) * 0.5;
  o.lookWeight = 0;
  o.eyeL = 0.25;
  o.eyeR = 0.25;
}

function poseAngry(o, m, t) {
  base(o, m, t);
  const shiver = Math.sin(t * 47);
  const bark = Math.pow(Math.abs(Math.sin(t * 5.2)), 4);
  o.y *= 0.93;
  o.pitch -= 0.08;
  o.neck = -0.2;
  o.look = -0.1 + bark * 0.1;
  o.roll = shiver * 0.006;
  o.jaw = 0.12 + bark * 0.72;
  o.tongue = 0;
  o.ear = 0.9;
  o.tailLift = 0.95;
  o.tailWag = shiver * 0.05;
  o.eyeL = 0.72;
  o.eyeR = 0.72;
  o.brow = 1;
  o.lookWeight = 0.7;
  o.fl[2] += m.fore * 0.14;
  o.fr[2] += m.fore * 0.14;
  o.fl[0] -= 0.012;
  o.fr[0] += 0.012;
}

// Melompat naik atau turun sofa: merunduk dulu mengumpulkan tenaga, lalu kaki depan menjulur.
export const LEAP_CROUCH = 0.24;
function poseLeap(o, m, t) {
  base(o, m, t);
  const crouch = smooth(0, LEAP_CROUCH * 0.8, t) * (1 - smooth(LEAP_CROUCH * 0.8, LEAP_CROUCH + 0.08, t));
  const air = smooth(LEAP_CROUCH, LEAP_CROUCH + 0.14, t);
  const land = smooth(LEAP_CROUCH + 0.36, LEAP_CROUCH + 0.6, t);
  o.y -= crouch * m.hind * 0.3;
  o.pitch += 0.16 * air * (1 - land * 1.4) - crouch * 0.02;
  o.spine = 0.1 * air * (1 - land * 1.6);
  o.look = 0.1 * crouch;
  o.fl[2] += m.fore * 0.5 * air;
  o.fr[2] += m.fore * 0.5 * air;
  o.fl[1] = o.fr[1] = m.fore * 0.25 * air * (1 - land);
  o.hl[2] -= m.hind * 0.35 * air * (1 - land);
  o.hr[2] -= m.hind * 0.35 * air * (1 - land);
  o.hl[1] = o.hr[1] = m.hind * 0.2 * air * (1 - land);
  o.tailLift = 0.3 + 0.5 * air;
  o.ear = 0.2 * crouch - 0.6 * air * (1 - land);
  o.jaw = 0.4 * air;
  o.lookWeight = 1 - air;
}

// Mengendus lantai: kepala turun, moncong menyapu kiri dan kanan.
function poseSniff(o, m, t) {
  base(o, m, t);
  const down = smooth(0, 0.6, t) * (1 - smooth(3, 3.6, t));
  o.y -= down * m.hind * 0.04;
  o.pitch = levelPitch(m, o.y, m.fore * (0.95 - 0.16 * down) + m.pawH);
  o.neck = -1.12 * down;
  o.look = 0.05 - 0.92 * down;
  o.headYaw = Math.sin(t * 2.1) * 0.3 * down;
  o.bend = Math.sin(t * 2.1 - 0.5) * 0.07 * down;
  o.jaw = 0.22 * (1 - down) + 0.04 * down;
  o.tongue = 0.9 * (1 - down);
  o.fl[2] += m.fore * 0.16 * down;
  o.tailLift = 0.4;
  o.tailWag = Math.sin(t * 6) * 0.24;
  o.ear = -0.16 * down;
  o.lookWeight = 1 - down;
}

// Makan dari mangkuk sambil berdiri. Tidak ada batas waktu; lamanya diatur squad.js.
function poseMunch(o, m, t) {
  base(o, m, t);
  const down = smooth(0, 0.5, t);
  const chew = Math.abs(Math.sin(t * 8));
  const dip = 0.9 + Math.sin(t * 1.3) * 0.1;
  o.pitch = levelPitch(m, o.y, m.fore * (0.95 - 0.2 * down) + m.pawH);
  o.neck = -0.85 * down * dip;
  o.look = 0.05 - 0.72 * down * dip;
  o.jaw = 0.06 + chew * 0.22;
  o.tongue = 0.25;
  o.fl[2] += m.fore * 0.12 * down;
  o.fr[2] += m.fore * 0.06 * down;
  o.tailWag = Math.sin(t * 10) * 0.38;
  o.eyeL = o.eyeR = 1 - 0.5 * down;
  o.ear = 0.12 * down;
  o.lookWeight = 1 - down;
}

// Menggeliat: dada turun kaki depan lurus, lalu badan maju dan kaki belakang yang ditarik.
function poseStretch(o, m, t) {
  base(o, m, t);
  const front = smooth(0, 0.7, t) * (1 - smooth(1.5, 2.1, t));
  const back = smooth(1.7, 2.3, t) * (1 - smooth(2.8, 3.3, t));
  o.y -= back * m.hind * 0.1;
  o.z = back * m.hind * 0.28 - front * m.fore * 0.1;
  o.pitch = levelPitch(m, o.y, m.fore * 0.95 + m.pawH + (m.chestY * 0.86 + m.shoulderDrop * 0.2 - m.fore * 0.95 - m.pawH) * front) + back * 0.05;
  o.spine = 0.1 * front;
  o.neck = -o.pitch * 0.7 * front + 0.12 * back;
  o.look = 0.05 + 0.2 * front + 0.1 * back;
  const shoulder = shoulderAt(o, m);
  const ahead = Math.max(m.L / 2, shoulder.z + m.fore * 0.74);
  o.fl[2] = o.fr[2] = m.L / 2 + (ahead - m.L / 2) * front;
  // Kaki belakang ditarik bergantian, kiri lebih dulu.
  o.hl[2] -= back * m.hind * 0.42;
  o.hr[2] -= back * m.hind * 0.14;
  o.jaw = 0.18 + 0.55 * smooth(0.5, 0.9, t) * (1 - smooth(1.3, 1.7, t));
  o.eyeL = o.eyeR = 1 - 0.8 * Math.max(front, back * 0.6);
  o.ear = 0.3 * front;
  o.tailLift = 0.3 + 0.35 * front;
  o.tailWag = Math.sin(t * 5) * 0.14;
  o.lookWeight = 1 - Math.max(front, back);
}

// Menggaruk belakang telinga dengan kaki belakang sambil duduk.
function poseScratch(o, m, t) {
  poseSit(o, m, t);
  const up = smooth(0.15, 0.55, t) * (1 - smooth(2.2, 2.7, t));
  const beat = Math.sin(t * 24) * smooth(0.4, 0.6, t) * (1 - smooth(2, 2.25, t));
  const hind = o.hr;
  const toX = m.hipX + m.hind * 0.34;
  // Dihitung menurut miring badan: kaki hampir lurus ke depan, supaya telapaknya keluar di samping bulu.
  const along = m.hind * (0.84 + beat * 0.05);
  const below = m.hipDrop + m.hind * (0.16 - beat * 0.2);
  const toY = o.y + Math.sin(o.pitch) * along - Math.cos(o.pitch) * below;
  const toZ = -m.L / 2 + o.z + Math.cos(o.pitch) * along + Math.sin(o.pitch) * below;
  set(hind, hind[0] + (toX - hind[0]) * up, (toY - m.pawH) * up, hind[2] + (toZ - hind[2]) * up);
  o.sway = -0.02 * up;
  o.roll = 0.1 * up;
  o.bend = 0.2 * up;
  o.headRoll = -0.3 * up;
  o.headYaw = 0.3 * up + beat * 0.03;
  o.look = -0.04 * up + 0.05;
  o.ear = beat * 0.25;
  o.eyeL = o.eyeR = 1 - 0.75 * up;
  o.jaw = 0.2 + 0.12 * up;
  o.tailWag *= 1 - up;
  o.lookWeight = 1 - up;
}

// Melayang di tempat (Kapten Kapas): kaki menggantung lemas dan berayun pelan, badan bergoyang seperti awan.
function poseHover(o, m, t) {
  base(o, m, t);
  const sway = Math.sin(t * 1.3);
  o.pitch += 0.05 + Math.sin(t * 1.7) * 0.035;
  o.roll = Math.sin(t * 1.1) * 0.05;
  o.spine = 0.04 + sway * 0.02;
  // Kaki tidak menapak: lutut sedikit tertekuk, telapak menggantung dan berayun bergantian.
  o.fl[1] = m.fore * (0.2 + Math.sin(t * 2.2) * 0.05);
  o.fr[1] = m.fore * (0.2 + Math.sin(t * 2.2 + 1.6) * 0.05);
  o.fl[2] += m.fore * (0.1 + Math.sin(t * 2.2) * 0.04);
  o.fr[2] += m.fore * (0.1 + Math.sin(t * 2.2 + 1.6) * 0.04);
  o.hl[1] = m.hind * (0.26 + Math.sin(t * 2 + 0.8) * 0.05);
  o.hr[1] = m.hind * (0.26 + Math.sin(t * 2 + 2.4) * 0.05);
  o.hl[2] -= m.hind * (0.12 + Math.sin(t * 2 + 0.8) * 0.04);
  o.hr[2] -= m.hind * (0.12 + Math.sin(t * 2 + 2.4) * 0.04);
  o.tailLift = 0.2 + Math.sin(t * 1.5) * 0.1;
  o.tailWag = Math.sin(t * 2.4) * 0.35;
  o.ear = 0.1 + Math.sin(t * 1.9) * 0.12;
  o.jaw = 0.18;
}

// Terbang seperti pahlawan: badan mendatar, kaki depan menjulur ke depan, kaki belakang lurus ke belakang,
// telinga dan ekor tertiup angin. Kepala tetap menatap arah terbang.
function poseFly(o, m, t) {
  base(o, m, t);
  o.pitch += 0.1 + Math.sin(t * 3) * 0.025;
  o.spine = 0.14;
  o.neck = 0.18;
  o.look = 0.12;
  const flutter = Math.sin(t * 11);
  o.fl[2] += m.fore * 0.8;
  o.fr[2] += m.fore * 0.7;
  o.fl[1] = m.fore * (0.55 + flutter * 0.03);
  o.fr[1] = m.fore * (0.48 - flutter * 0.03);
  o.hl[2] -= m.hind * 0.75;
  o.hr[2] -= m.hind * 0.72;
  o.hl[1] = m.hind * (0.48 + flutter * 0.04);
  o.hr[1] = m.hind * (0.5 - flutter * 0.04);
  o.tailLift = 0.05;
  o.tailWag = Math.sin(t * 16) * 0.22;
  o.ear = -0.75 + Math.sin(t * 18) * 0.12;
  o.jaw = 0.32;
  o.lookWeight = 0;
}

// duration: pose selesai sendiri. blend: lama peralihan dari pose sebelumnya, kalau bukan yang biasa.
export const POSES = {
  stand: { fn: poseStand },
  walk: { fn: poseWalk, blend: 0.36 },
  sit: { fn: poseSit },
  sploot: { fn: poseSploot },
  sleep: { fn: poseSleep },
  bow: { fn: poseBow },
  beg: { fn: poseBeg },
  shake: { fn: poseShake },
  roll: { fn: poseRoll, duration: 3.9 },
  jump: { fn: poseJump, duration: 1.65, blend: 0.2 },
  eat: { fn: poseEat, duration: 1.8 },
  angry: { fn: poseAngry, duration: 3.2 },
  leap: { fn: poseLeap, blend: 0.18 },
  hover: { fn: poseHover, blend: 0.5 },
  fly: { fn: poseFly, blend: 0.3 },
  sniff: { fn: poseSniff, duration: 3.6 },
  munch: { fn: poseMunch },
  stretch: { fn: poseStretch, duration: 3.4 },
  scratch: { fn: poseScratch, duration: 2.8 },
};

// Tampilan singkat di wajah, ditumpuk di atas pose apa pun.
export const EXPRESSIONS = {
  // Mengibaskan badan setelah kehujanan: badan bergoyang cepat dari kepala sampai ekor.
  shakeOff: { duration: 1.3, apply: (o, e, t) => { o.roll += Math.sin(t * 34) * 0.26 * e; o.bend += Math.sin(t * 34 + 0.9) * 0.16 * e; o.headYaw += Math.sin(t * 34 + 1.8) * 0.4 * e; o.headRoll += Math.sin(t * 34 + 1.8) * 0.3 * e; o.ear += Math.sin(t * 34) * 0.9 * e; o.tailWag = Math.sin(t * 34) * 0.9 * e; o.eyeL *= 1 - 0.8 * e; o.eyeR *= 1 - 0.8 * e; } },
  boop: { duration: 0.55, apply: (o, e) => { o.eyeL *= 1 - 0.75 * e; o.eyeR *= 1 - 0.75 * e; o.look += 0.1 * e; o.ear -= 0.2 * e; } },
  annoyed: { duration: 1.3, apply: (o, e, t) => { o.brow += 0.6 * e; o.headYaw += Math.sin(t * 15) * 0.1 * e; o.jaw += 0.14 * e; o.tailWag *= 1 - e; } },
  sulk: { duration: 2.8, apply: (o, e) => { o.headYaw += 0.75 * e; o.look += 0.14 * e; o.brow += 0.55 * e; o.eyeL *= 1 - 0.45 * e; o.eyeR *= 1 - 0.45 * e; o.tailWag *= 1 - e; o.lookWeight *= 1 - e; } },
  tilt: { duration: 1.6, apply: (o, e) => { o.headRoll += 0.48 * e; o.ear -= 0.25 * e; } },
  yawn: { duration: 2.2, apply: (o, e) => { o.jaw += 0.75 * e; o.look += 0.22 * e; o.eyeL *= 1 - 0.85 * e; o.eyeR *= 1 - 0.85 * e; } },
  wink: { duration: 0.9, apply: (o, e) => { o.eyeR *= 1 - e; o.headRoll -= 0.12 * e; } },
  no: { duration: 1.4, apply: (o, e, t) => { o.headYaw += Math.sin(t * 14) * 0.42 * e; o.ear += Math.sin(t * 14) * 0.3 * e; } },
  happy: { duration: 1.6, apply: (o, e, t) => { o.eyeL *= 1 - 0.8 * e; o.eyeR *= 1 - 0.8 * e; o.jaw += 0.2 * e; o.tailWag = Math.sin(t * 19) * (0.3 + 0.5 * e); o.tailLift += 0.3 * e; o.look += 0.08 * e; } },
  bark: { duration: 0.42, apply: (o, e) => { o.jaw += 0.72 * e; o.look += 0.14 * e; o.ear -= 0.3 * e; o.y += 0.012 * e; } },
  // Ulah kecil yang muncul sendiri saat santai (lihat #fidget di dog.js). fade: lama muncul dan hilangnya.
  glanceLeft: { duration: 2.2, fade: 0.5, apply: (o, e) => { o.headYaw -= 0.5 * e; o.look += 0.04 * e; o.bend -= 0.05 * e; o.lookWeight *= 1 - e; } },
  glanceRight: { duration: 2.2, fade: 0.5, apply: (o, e) => { o.headYaw += 0.5 * e; o.look += 0.04 * e; o.bend += 0.05 * e; o.lookWeight *= 1 - e; } },
  sniffAir: { duration: 2, fade: 0.4, apply: (o, e, t) => { o.look += (0.26 + Math.sin(t * 9) * 0.03) * e; o.neck += 0.08 * e; o.jaw *= 1 - 0.9 * e; o.tongue *= 1 - e; o.eyeL *= 1 - 0.3 * e; o.eyeR *= 1 - 0.3 * e; } },
  lick: { duration: 1.2, fade: 0.3, apply: (o, e, t) => { const k = Math.max(0, Math.sin(t * 11)); o.jaw += (0.1 * k - 0.1) * e; o.tongue *= 1 - 0.75 * e * (1 - k); o.look += 0.05 * e; } },
  shift: { duration: 2.6, fade: 0.7, apply: (o, e) => { o.sway += 0.014 * e; o.roll -= 0.03 * e; o.headRoll += 0.07 * e; } },
  flap: { duration: 0.8, apply: (o, e, t) => { o.headRoll += Math.sin(t * 30) * 0.24 * e; o.ear += Math.sin(t * 30 + 0.8) * 0.8 * e; o.eyeL *= 1 - 0.8 * e; o.eyeR *= 1 - 0.8 * e; o.lookWeight *= 1 - e; } },
  drowsy: { duration: 4, fade: 1, apply: (o, e) => { o.eyeL *= 1 - 0.7 * e; o.eyeR *= 1 - 0.7 * e; o.look -= 0.1 * e; o.neck -= 0.06 * e; o.tailWag *= 1 - e; } },
  // Salam antar anjing: moncong dijulurkan pelan ke arah teman sambil ekor sibuk.
  nuzzle: { duration: 2.2, fade: 0.45, apply: (o, e, t) => { o.neck -= 0.42 * e; o.look -= 0.14 * e; o.headYaw += Math.sin(t * 3) * 0.1 * e; o.jaw *= 1 - 0.8 * e; o.tongue *= 1 - e; o.tailWag = Math.sin(t * 14) * 0.5 * e + o.tailWag * (1 - e); o.tailLift += 0.15 * e; } },
  // Telinga tegak mendengarkan sesuatu.
  perk: { duration: 1.8, fade: 0.25, apply: (o, e) => { o.ear -= 0.35 * e; o.neck += 0.08 * e; o.look += 0.05 * e; o.tailWag *= 1 - 0.7 * e; } },
  talk: { duration: Infinity, apply: (o, e, t, amp) => { o.jaw += (amp ?? 0) * 0.6; o.look += 0.08; } },
};
