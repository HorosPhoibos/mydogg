// Efek jurus Pasukan Tapak: bintang benturan, petir, pusaran bulu keriting, perisai kapas, hati, dan cipratan.
// Semua efek berjalan sendiri lalu menghapus dirinya. Panggil update(dt) setiap gambar.

import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);

/** Gambar kecil di kanvas, dipakai ulang oleh banyak sprite. */
function spriteTexture(draw, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function star(ctx, s, color, points = 5, inner = 0.42) {
  ctx.fillStyle = color;
  ctx.strokeStyle = '#fff8e0';
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 ? inner : 0.92) * s * 0.5;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

const TEXTURES = {
  star: spriteTexture((c, s) => star(c, s, '#f5c518')),
  burst: spriteTexture((c, s) => star(c, s, '#ff7a3a', 8, 0.55)),
  heart: spriteTexture((c, s) => {
    c.fillStyle = '#f06292';
    c.strokeStyle = '#fff3f6';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(s / 2, s * 0.85);
    c.bezierCurveTo(s * 0.05, s * 0.55, s * 0.12, s * 0.12, s / 2, s * 0.32);
    c.bezierCurveTo(s * 0.88, s * 0.12, s * 0.95, s * 0.55, s / 2, s * 0.85);
    c.fill();
    c.stroke();
  }),
  puff: spriteTexture((c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.6, 'rgba(250,246,238,0.85)');
    g.addColorStop(1, 'rgba(250,246,238,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  }),
  spark: spriteTexture((c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(160,230,255,0.9)');
    g.addColorStop(1, 'rgba(80,160,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  }),
  drop: spriteTexture((c, s) => {
    c.fillStyle = '#7fb86a';
    c.beginPath();
    c.moveTo(s / 2, s * 0.08);
    c.quadraticCurveTo(s * 0.9, s * 0.62, s / 2, s * 0.92);
    c.quadraticCurveTo(s * 0.1, s * 0.62, s / 2, s * 0.08);
    c.fill();
  }),
};

export function createEffects(scene) {
  const group = new THREE.Group();
  scene.add(group);
  let live = [];

  /** Partikel sprite: bergerak, berputar, mengecil, memudar. */
  function particle(kind, { at, vel = [0, 0, 0], size = 0.2, life = 0.8, gravity = 0, spin = 0, grow = 0, fade = true, additive = false }) {
    const material = new THREE.SpriteMaterial({ map: TEXTURES[kind], transparent: true, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(...at);
    sprite.scale.setScalar(size);
    group.add(sprite);
    const v = new THREE.Vector3(...vel);
    let t = 0;
    live.push((dt) => {
      t += dt;
      v.y -= gravity * dt;
      sprite.position.addScaledVector(v, dt);
      material.rotation += spin * dt;
      const u = t / life;
      sprite.scale.setScalar(size * (1 + grow * u) * (u < 0.15 ? u / 0.15 : 1));
      if (fade) material.opacity = Math.min(1, (1 - u) * 2);
      if (u >= 1) {
        group.remove(sprite);
        material.dispose();
        return true;
      }
      return false;
    });
  }

  /** Benda biasa yang dihapus setelah `life` detik; `step(u)` mengatur tampilannya. */
  function timed(object, life, step) {
    group.add(object);
    let t = 0;
    live.push((dt) => {
      t += dt;
      const u = Math.min(1, t / life);
      step(u, t);
      if (u >= 1) {
        group.remove(object);
        object.traverse((o) => {
          o.geometry?.dispose();
          o.material?.dispose?.();
        });
        return true;
      }
      return false;
    });
  }

  return {
    /** Pukulan kena: bintang memercik dan semburat jingga. `big` untuk serangan kelemahan. */
    hit(x, y, z, big = false) {
      particle('burst', { at: [x, y, z], size: big ? 0.55 : 0.38, life: 0.28, grow: 0.8 });
      for (let i = 0; i < (big ? 9 : 6); i++) {
        const a = rand(0, Math.PI * 2);
        particle('star', { at: [x, y, z], vel: [Math.cos(a) * rand(1, 2.2), rand(0.6, 2.4), Math.sin(a) * rand(0.6, 1.6)], size: rand(0.09, 0.16), life: rand(0.5, 0.8), gravity: 4.5, spin: rand(-8, 8) });
      }
    },
    /** Petir zig-zag dari langit ke sasaran, dengan kilau biru di ujungnya. */
    lightning(x, z, { top = 5, color = 0xbfeaff } = {}) {
      const points = [];
      const steps = 9;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const wobble = i === 0 || i === steps ? 0 : 0.28;
        points.push(new THREE.Vector3(x + rand(-wobble, wobble), top * (1 - u) + 0.3, z + rand(-wobble, wobble) * 0.5));
      }
      const bolt = new THREE.Group();
      const core = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0), 40, 0.035, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true }));
      const glow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0), 40, 0.11, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      bolt.add(glow, core);
      timed(bolt, 0.45, (u, t) => {
        const flicker = Math.sin(t * 90) > -0.2 ? 1 : 0.2;
        core.material.opacity = (1 - u) * flicker;
        glow.material.opacity = 0.45 * (1 - u) * flicker;
      });
      for (let i = 0; i < 10; i++) {
        const a = rand(0, Math.PI * 2);
        particle('spark', { at: [x, 0.35, z], vel: [Math.cos(a) * rand(0.8, 2), rand(0.5, 2), Math.sin(a) * rand(0.5, 1.4)], size: rand(0.12, 0.22), life: rand(0.3, 0.6), gravity: 3, additive: true });
      }
    },
    /** Jejak kilat di belakang Pompom yang berlari. */
    trail(x, y, z) {
      particle('spark', { at: [x + rand(-0.06, 0.06), y + rand(0, 0.2), z + rand(-0.06, 0.06)], vel: [0, rand(0.1, 0.4), 0], size: rand(0.14, 0.24), life: 0.35, additive: true });
    },
    /** Pusaran bulu keriting: gulungan benang cokelat berputar naik di sekitar Jenges. */
    curl(x, z) {
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32 + i * 0.07, 0.03, 6, 26, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: [0x8a5530, 0xa86a3c, 0x6e4226][i], roughness: 0.9, transparent: true }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 0.15 + i * 0.22, z);
        timed(ring, 0.9, (u, t) => {
          ring.rotation.z = t * (10 + i * 3);
          ring.position.y = 0.15 + i * 0.22 + u * 0.4;
          ring.scale.setScalar(1 + u * 0.6);
          ring.material.opacity = 1 - u;
        });
      }
    },
    /** Perisai kapas: kubah lembut di atas seluruh pasukan, lalu awan-awan kecil. */
    shield(spots) {
      const cx = spots.reduce((a, s) => a + s.x, 0) / spots.length;
      const cz = spots.reduce((a, s) => a + s.z, 0) / spots.length;
      const radius = Math.max(...spots.map((s) => Math.hypot(s.x - cx, s.z - cz))) + 0.7;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      dome.position.set(cx, 0, cz);
      timed(dome, 1.6, (u) => {
        dome.material.opacity = 0.32 * Math.sin(u * Math.PI);
        dome.scale.setScalar(0.85 + 0.15 * Math.min(1, u * 3));
      });
      spots.forEach((s) => {
        for (let i = 0; i < 4; i++) particle('puff', { at: [s.x + rand(-0.3, 0.3), rand(0.2, 0.7), s.z + rand(-0.3, 0.3)], vel: [0, rand(0.2, 0.5), 0], size: rand(0.3, 0.5), life: rand(1, 1.5), grow: 0.6 });
      });
    },
    /** Hati beterbangan dari tiap pahlawan saat Pelukan Gemoy. */
    hearts(x, z, amount = 5) {
      for (let i = 0; i < amount; i++) particle('heart', { at: [x + rand(-0.2, 0.2), rand(0.4, 0.7), z + rand(-0.2, 0.2)], vel: [rand(-0.2, 0.2), rand(0.6, 1.1), rand(-0.2, 0.2)], size: rand(0.13, 0.2), life: rand(1, 1.4) });
    },
    /** Awan kapas kecil (Kitty melayang, debu benturan). */
    puff(x, y, z, amount = 6, size = 0.3) {
      for (let i = 0; i < amount; i++) particle('puff', { at: [x + rand(-0.15, 0.15), y, z + rand(-0.15, 0.15)], vel: [rand(-0.5, 0.5), rand(0.1, 0.5), rand(-0.5, 0.5)], size: rand(size * 0.7, size), life: rand(0.6, 1), grow: 0.8 });
    },
    /** Cipratan air got (bos tahap 2) atau tetesan. */
    splash(x, z, amount = 14) {
      for (let i = 0; i < amount; i++) {
        const a = rand(0, Math.PI * 2);
        particle('drop', { at: [x, 0.2, z], vel: [Math.cos(a) * rand(0.6, 1.8), rand(1.5, 3), Math.sin(a) * rand(0.4, 1.2)], size: rand(0.08, 0.14), life: rand(0.6, 0.9), gravity: 7 });
      }
    },
    update(dt) {
      live = live.filter((step) => !step(dt));
    },
    clear() {
      live.forEach((step) => step(1e3));
      live = [];
    },
  };
}
