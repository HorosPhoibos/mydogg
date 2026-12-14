// Langkah kaki. Dipakai anjing dan manusia.
// Telapak yang menapak ditahan tepat di tempatnya di lantai walau badan maju, menyamping, atau berputar,
// jadi kaki tidak pernah terlihat meluncur. Kaki yang terangkat mengayun ke titik pijak berikutnya.

const STILL = 0.03;
const frac = (v) => v - Math.floor(v);

/** Lengkung halus dari a ke b dengan kecepatan awal dan akhir yang sama dengan lantai. */
const glide = (a, b, slope, u) => {
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * slope + (3 * u2 - 2 * u3) * b + (u3 - u2) * slope;
};

export class Steps {
  /** rest: titik berdiri tiap kaki [{x, z}] dalam kerangka badan. */
  constructor(rest, phase = 0) {
    this.phase = phase;
    this.rate = 0;
    this.effort = 0;
    // Kecepatan yang dihaluskan, untuk menentukan titik pijak berikutnya. Berhenti mendadak tidak membuat kaki menyentak.
    this.soft = { x: 0, z: 0, w: 0 };
    this.feet = rest.map(({ x, z }) => ({ restX: x, restZ: z, x: 0, y: 0, z: 0, fromX: 0, fromZ: 0, down: true, flex: 0 }));
  }

  /** Semua kaki kembali ke titik berdiri, dipakai saat mulai berjalan dari pose lain. */
  reset() {
    this.feet.forEach((foot) => Object.assign(foot, { x: 0, y: 0, z: 0, down: true, flex: 0 }));
  }

  /**
   * vx, vz kecepatan badan dan w kecepatan putar, semuanya dalam kerangka badan.
   * touch: saat tiap kaki mendarat dalam satu putaran (0..1). duty: bagian putaran saat kaki menapak.
   * reach: setengah panjang langkah. lift: tinggi angkatan kaki.
   */
  update(dt, vx, vz, w, { touch, duty, reach, lift }) {
    const { soft } = this;
    const ease = 1 - Math.exp(-14 * dt);
    soft.x += (vx - soft.x) * ease;
    soft.z += (vz - soft.z) * ease;
    soft.w += (w - soft.w) * ease;
    let fastest = 0;
    for (const foot of this.feet) fastest = Math.max(fastest, Math.hypot(soft.x + soft.w * foot.restZ, soft.z - soft.w * foot.restX));
    const moving = fastest > STILL;
    const busy = this.feet.some((foot) => !foot.down);
    this.rate = moving ? Math.min(4.2, Math.max(0.8, (fastest * duty) / (2 * reach))) : busy ? 1.6 : 0;
    this.phase = frac(this.phase + this.rate * dt);
    this.effort = Math.min(1, fastest / 0.16);
    if (!this.rate) return;

    const stance = duty / this.rate;
    const swing = (1 - duty) / this.rate;
    this.feet.forEach((foot, i) => {
      const p = frac(this.phase - touch[i]);
      if (p < duty) {
        // Yang menapak mengikuti gerak badan yang sebenarnya, jadi tidak bergeser sedikit pun di lantai.
        foot.down = true;
        foot.y = 0;
        foot.flex = 0;
        foot.x -= (vx + w * foot.restZ) * dt;
        foot.z -= (vz - w * foot.restX) * dt;
        // Kalau badan terdorong jauh sekaligus, kaki ikut terseret daripada terentang aneh.
        const far = Math.hypot(foot.x, foot.z) / (reach * 1.7);
        if (far > 1) {
          foot.x /= far;
          foot.z /= far;
        }
        return;
      }
      if (foot.down) {
        if (!moving) return;
        foot.down = false;
        foot.fromX = foot.x;
        foot.fromZ = foot.z;
      }
      const u = (p - duty) / (1 - duty);
      const gx = soft.x + soft.w * foot.restZ;
      const gz = soft.z - soft.w * foot.restX;
      foot.x = glide(foot.fromX, (gx * stance) / 2, -gx * swing, u);
      foot.z = glide(foot.fromZ, (gz * stance) / 2, -gz * swing, u);
      foot.y = Math.sin(Math.pow(u, 0.85) * Math.PI) * lift * Math.max(0.35, this.effort);
      // Ujung kaki menekuk saat terangkat, lalu terbuka lagi sebelum mendarat.
      foot.flex = Math.sin(u * Math.PI * 2) * this.effort;
    });
  }
}

/**
 * Saat mendarat tiap kaki anjing, urutannya depan kiri, depan kanan, belakang kiri, belakang kanan.
 *   0 jalan    satu per satu, empat ketukan: belakang kiri, depan kiri, belakang kanan, depan kanan
 *   1 derap    berpasangan menyilang
 *   2 kebut    kaki belakang menolak hampir bersamaan, lalu kaki depan mendarat
 */
const TOUCH = [
  [0.25, 0.75, 0, 0.5],
  [0.5, 1, 0, 0.5],
  [0.5, 0.63, 0, 0.12],
];
const DUTY = [0.62, 0.48, 0.3];

/** Campuran halus di antara ketiga gaya jalan. kind boleh pecahan. */
export function dogGait(kind, out) {
  const i = kind >= 1 ? 1 : 0;
  const u = Math.min(1, Math.max(0, kind - i));
  for (let k = 0; k < 4; k++) out.touch[k] = TOUCH[i][k] + (TOUCH[i + 1][k] - TOUCH[i][k]) * u;
  out.duty = DUTY[i] + (DUTY[i + 1] - DUTY[i]) * u;
  return out;
}

/**
 * Pembawaan tiap anjing saat bergerak.
 *   bounce pantulan badan, sway goyang pinggul, lift tinggi langkah, head leher tegak, tail tinggi ekor,
 *   wag lebar kibasan ekor, calm seberapa malas (makin besar makin jarang berulah kecil).
 */
export const STYLES = {
  kitty: { bounce: 0.8, sway: 1, lift: 0.9, head: 0, tail: 0.05, wag: 0.85, calm: 1.5 },
  jenges: { bounce: 1.6, sway: 0.7, lift: 1.35, head: 0.05, tail: 0.1, wag: 1.2, calm: 0.75 },
  gemoy: { bounce: 0.7, sway: 1.9, lift: 1.1, head: -0.04, tail: 0, wag: 1.1, calm: 1.2 },
  bervy: { bounce: 0.9, sway: 0.9, lift: 1, head: 0.02, tail: 0.08, wag: 1, calm: 1.1 },
  oklat: { bounce: 1.5, sway: 1.3, lift: 1.3, head: 0.06, tail: 0.18, wag: 1.5, calm: 0.7 },
  pompom: { bounce: 1, sway: 0.6, lift: 1.1, head: 0.1, tail: 0.2, wag: 0.9, calm: 1 },
};
