// Perkakas bersama untuk dunia acara (Imlek, Lebaran, Valentine, Paskah, 17 Agustus).
// Isinya dua: bahan benda rajut yang hemat gambar, dan `createFestival`, yaitu kerangka dunia
// (menaruh benda, ketukan, animasi, warga, kembang api) supaya berkas tiap acara cukup berisi acaranya.

import * as THREE from 'three';
import { Loft, knit, knitPlane, coreMesh, seededRandom } from '../yarn/loft.js';
import { stitchGeometry } from '../yarn/stitches.js';
import { yarnMaterial, coreMaterial } from '../yarn/material.js';
import { buildDoor, createBurst, createTasks, noise, patchFloor, scatter, squish, wobble } from './common.js';
import { Person, FOLK } from '../people/people.js';

export { Loft, noise, scatter, seededRandom, squish, wobble };

export const GOLD = 0xf0b92a;
export const CREAM = 0xf8f0dd;
export const smooth = (u) => u * u * (3 - 2 * u);
export const clamp01 = (u) => Math.max(0, Math.min(1, u));
/** Naik lalu turun lagi: 0 di awal dan akhir, 1 di tengah. `edge` detik untuk naik dan turun. */
export const swell = (t, seconds, edge = 0.4) => smooth(clamp01(Math.min(t, seconds - t) / edge));
export const oneOf = (list) => list[Math.floor(Math.random() * list.length)];
export const striped = (...colors) => ({ row }) => colors[Math.floor(row / 2) % colors.length];
const painter = (paint) => (typeof paint === 'function' ? paint : () => paint);

// Bahan polos bersama. Warnanya disimpan di titik geometri, jadi semua benda polos dalam satu
// kelompok bisa dijahit menjadi satu gambar saja.
const plain = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  gloss: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, clearcoat: 1 }),
  metal: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.78 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};

const tint = new THREE.Color();
function colorize(geometry, color) {
  tint.set(color);
  const { count } = geometry.attributes.position;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** Benda polos tanpa jahitan: mata, lonceng, kaca, kue. kind: matte, gloss, metal, atau glow. */
export function solid(parent, geometry, color, [x, y, z] = [0, 0, 0], kind = 'matte') {
  const mesh = new THREE.Mesh(colorize(geometry, color), plain[kind]);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
export const bead = (parent, r, color, at, kind = 'gloss') => solid(parent, new THREE.SphereGeometry(r, 10, 8), color, at, kind);
export const disc = (parent, r, h, color, at, kind = 'matte', top = r) => solid(parent, new THREE.CylinderGeometry(top, r, h, 20), color, at, kind);

/**
 * Loft bersudut yang jahitannya tersebar rata. Kelilingnya persegi bersudut tumpul yang diukur
 * menurut panjang sisi, jadi bidang lebar seperti dinding dan atap tidak botak di tengah.
 */
class SquareLoft extends Loft {
  surface(s, a, target = new THREE.Vector3(), inset = 0) {
    const f = clamp01(s) * (this.profile.length - 1);
    const i = Math.min(Math.floor(f), this.profile.length - 2);
    const u = f - i;
    const p0 = this.profile[i];
    const p1 = this.profile[i + 1];
    const rx = Math.max(p0.rx + (p1.rx - p0.rx) * u - inset, 0.0004);
    const ry = Math.max(p0.ry + (p1.ry - p0.ry) * u - inset, 0.0004);
    const round = Math.min(rx, ry) * 0.22;
    const arc = (round * Math.PI) / 2;
    const tall = ry - round;
    const wide = rx - round;
    // Satu putaran: setengah sisi kanan, sudut, sisi atas, dan seterusnya sampai kembali ke awal.
    let left = (((a / (Math.PI * 2)) % 1) + 1) % 1 * (4 * (tall + wide) + 4 * arc);
    let x = rx;
    let y = 0;
    const walk = [[tall, 0], [arc, 1], [2 * wide, 2], [arc, 3], [2 * tall, 4], [arc, 5], [2 * wide, 6], [arc, 7], [tall, 8]];
    for (const [length, side] of walk) {
      if (left > length && side < 8) {
        left -= length;
        continue;
      }
      if (side % 2) {
        const turn = ((side - 1) / 2) * (Math.PI / 2) + left / round;
        x = (side === 1 || side === 7 ? wide : -wide) + Math.cos(turn) * round;
        y = (side < 4 ? tall : -tall) + Math.sin(turn) * round;
      } else if (side === 0) y = left;
      else if (side === 2) [x, y] = [wide - left, ry];
      else if (side === 4) [x, y] = [-rx, tall - left];
      else if (side === 6) [x, y] = [left - wide, -ry];
      else y = left - tall;
      break;
    }
    const mix = (key, axis) => p0[key][axis] + (p1[key][axis] - p0[key][axis]) * u;
    return target.set(
      mix('c', 'x') + mix('b', 'x') * x + mix('n', 'x') * y,
      mix('c', 'y') + mix('b', 'y') * x + mix('n', 'y') * y,
      mix('c', 'z') + mix('b', 'z') * x + mix('n', 'z') * y,
    );
  }
}

// Satu angka untuk membuat semua benda dunia acara lebih halus (turunkan) atau lebih ringan (naikkan).
const COARSE = 1.1;

/** Benda rajut dari titik-titik tulang punggung. gauge = lebar jahitan; makin besar makin hemat. */
export function plush(parent, stations, paint, { gauge: fine = 0.07, rows = 12, sides = 12, darken = 0.66, stitch = 'v', variance = 0.06, seed = 19, side = [1, 0, 0], capStart = 0.4, capEnd = 0.4, square, bump, scatter: mixed, flip, droop, depth, mask } = {}) {
  const gauge = fine * COARSE;
  const loft = new Loft(stations, { side, capStart, capEnd, square, bump });
  const color = painter(paint);
  const group = new THREE.Group();
  group.add(coreMesh(loft, { paint: color, darken, rows, sides, inset: gauge * 0.1 }));
  const cover = square > 2 ? new SquareLoft(stations, { side, capStart, capEnd, bump }) : loft;
  group.add(knit(cover, { stitch, w: gauge, h: gauge * 0.85, depth: depth ?? gauge * 0.55, paint: color, quality: 'low', variance, seed, scatter: mixed, flip, droop, mask }));
  parent.add(group);
  return group;
}

/** Batang lurus atau melengkung lewat tiga titik atau lebih. */
export function rod(parent, points, radius, paint, extra = {}) {
  const line = points.length === 2 ? [points[0], points[0].map((v, i) => (v + points[1][i]) / 2), points[1]] : points;
  const radii = line.map((_, i) => (Array.isArray(radius) ? radius[Math.min(i, radius.length - 1)] : radius));
  const r = Math.max(...radii);
  return plush(parent, line.map((p, i) => ({ p, rx: radii[i] })), paint, { gauge: Math.max(r * 0.8, 0.03), sides: 8, side: [0, 0, 1], capStart: 0.5, capEnd: 0.7, ...extra });
}

/** Kotak empuk. Pusat alasnya di `at`. */
export function box(parent, [width, height, depth], paint, { at = [0, 0, 0], ...extra } = {}) {
  const [x, y, z] = at;
  const s = (h) => ({ p: [x, y + h, z], rx: width / 2, ry: depth / 2 });
  return plush(parent, [s(0), s(height / 2), s(height)], paint, { side: [1, 0, 0], square: 6, capStart: 0.08, capEnd: 0.08, sides: 16, rows: 10, ...extra });
}

/** Bola atau bulatan pipih (ry). Mengembalikan grup yang belum ditaruh. */
export function ball(r, paint, { ry = r, rz = ry, gauge = Math.max(r * 0.3, 0.02), ...extra } = {}) {
  const group = new THREE.Group();
  plush(group, [-0.001, 0, 0.001].map((y) => ({ p: [0, y, 0], rx: r, ry: rz })), paint, { gauge, capStart: ry / Math.min(r, rz), capEnd: ry / Math.min(r, rz), ...extra });
  return group;
}

export function at(object, x = 0, y = 0, z = 0, yaw = 0) {
  object.position.set(x, y, z);
  if (yaw) object.rotation.y = yaw;
  return object;
}
export const add = (parent, object, x, y, z, yaw) => {
  parent.add(at(object, x, y, z, yaw));
  return object;
};
/** Grup kosong di satu titik, untuk bagian yang bergerak sendiri. */
export const part = (parent, x = 0, y = 0, z = 0) => add(parent, new THREE.Group(), x, y, z);

/** Sepasang mata kancing. */
export function eyes(parent, x, y, z, r = 0.025) {
  [-1, 1].forEach((sign) => {
    bead(parent, r, 0x14121a, [sign * x, y, z]);
    bead(parent, r * 0.3, 0xffffff, [sign * x + r * 0.3, y + r * 0.4, z + r * 0.8], 'glow');
  });
}

/** Papan tulisan. Teksnya dilukis ke kanvas setelah huruf hiasnya termuat. */
export function textBoard(lines, { width = 2, height = 0.5, back = '#a3222a', ink = '#ffd95a', size = 0.5, border = true, depth = 0.05 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  let content = [].concat(lines);
  const draw = () => {
    const ctx = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h);
    if (border) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.setLineDash([15, 9]);
      ctx.strokeRect(11, 11, w - 22, h - 22);
    }
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = (h - 30) / content.length;
    content.forEach((line, i) => {
      let px = step * size * 1.5;
      do ctx.font = `${px}px Caprasimo, Georgia, serif`;
      while (ctx.measureText(line).width > w - 54 && (px -= 2) > 12);
      ctx.fillText(line, w / 2, 15 + step * (i + 0.53));
    });
    texture.needsUpdate = true;
  };
  (document.fonts?.load('40px Caprasimo') ?? Promise.resolve()).then(draw, draw);
  const board = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.18 }));
  board.userData.write = (next) => {
    content = [].concat(next);
    draw();
  };
  return board;
}

// ---------- Menjahit banyak bagian menjadi sedikit gambar ----------

function bucketOf(mesh) {
  const { material } = mesh;
  if (!mesh.visible || mesh.userData.keep || Array.isArray(material)) return null;
  if (mesh.isInstancedMesh) return material === yarnMaterial ? 'yarn' : null;
  if (material === coreMaterial) return 'core';
  const own = Object.keys(plain).find((kind) => plain[kind] === material);
  if (own) return own;
  if (material.map || material.transparent || material.side === THREE.DoubleSide || material.vertexColors) return null;
  if (material.isMeshBasicMaterial) return 'glow';
  if (!material.isMeshStandardMaterial || material.emissive.getHex()) return null;
  return material.metalness > 0.4 ? 'metal' : material.roughness < 0.3 ? 'gloss' : 'matte';
}

function mergeMeshes(entries, material) {
  let vertices = 0;
  let corners = 0;
  entries.forEach(({ mesh: { geometry } }) => {
    vertices += geometry.attributes.position.count;
    corners += geometry.index ? geometry.index.count : geometry.attributes.position.count;
  });
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const color = new Float32Array(vertices * 3);
  const index = new Uint32Array(corners);
  const point = new THREE.Vector3();
  const turn = new THREE.Matrix3();
  let v = 0;
  let c = 0;
  entries.forEach(({ mesh, matrix }) => {
    const { attributes, index: order } = mesh.geometry;
    turn.getNormalMatrix(matrix);
    for (let i = 0; i < attributes.position.count; i++) {
      point.fromBufferAttribute(attributes.position, i).applyMatrix4(matrix).toArray(position, (v + i) * 3);
      point.fromBufferAttribute(attributes.normal, i).applyMatrix3(turn).normalize().toArray(normal, (v + i) * 3);
      if (attributes.color) tint.fromBufferAttribute(attributes.color, i);
      else tint.copy(mesh.material.color);
      tint.toArray(color, (v + i) * 3);
    }
    const total = order ? order.count : attributes.position.count;
    for (let i = 0; i < total; i++) index[c++] = v + (order ? order.getX(i) : i);
    v += attributes.position.count;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

const noRaycast = () => {};

function mergeStitches(entries, geometry) {
  const total = entries.reduce((sum, { mesh }) => sum + mesh.count, 0);
  const merged = new THREE.InstancedMesh(geometry, yarnMaterial, total);
  merged.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3).fill(1), 3);
  const m = new THREE.Matrix4();
  let next = 0;
  entries.forEach(({ mesh, matrix }) => {
    if (mesh.instanceColor) merged.instanceColor.array.set(mesh.instanceColor.array.subarray(0, mesh.count * 3), next * 3);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      merged.setMatrixAt(next++, m.premultiply(matrix));
    }
  });
  merged.receiveShadow = true;
  // Isian di bawahnya sudah mengikuti bentuk yang sama, jadi ketukan cukup diuji ke isian.
  merged.raycast = noRaycast;
  return merged;
}

/**
 * Menjahit semua bagian diam di dalam `root` menjadi beberapa gambar saja.
 * `moving` berisi grup yang nanti digerakkan sendiri; masing-masing dijahit terpisah.
 * `whole` berisi grup yang dibiarkan apa adanya, misalnya mata tokoh.
 */
export function bake(root, moving = [], { shadow = true, whole = [] } = {}) {
  const loose = new Set([...moving, ...whole]);
  const buckets = new Map();
  const kept = [];
  const walk = (node, matrix) => {
    node.children.forEach((child) => {
      child.updateMatrix();
      const own = new THREE.Matrix4().multiplyMatrices(matrix, child.matrix);
      const bucket = loose.has(child) || !child.isMesh ? null : bucketOf(child);
      if (loose.has(child) || (child.isMesh && !bucket) || child.isLight) {
        kept.push({ child, matrix: node === root ? null : own });
        return;
      }
      if (bucket) {
        const key = bucket === 'yarn' ? child.geometry : bucket;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ mesh: child, matrix: own });
      }
      walk(child, own);
    });
  };
  walk(root, new THREE.Matrix4());
  root.clear();
  buckets.forEach((entries, key) => {
    if (typeof key !== 'string') {
      root.add(mergeStitches(entries, key));
      return;
    }
    const mesh = mergeMeshes(entries, key === 'core' ? coreMaterial : plain[key]);
    mesh.castShadow = shadow && key !== 'glow';
    root.add(mesh);
  });
  kept.forEach(({ child, matrix }) => {
    if (matrix) matrix.decompose(child.position, child.quaternion, child.scale);
    root.add(child);
    if (moving.includes(child)) bake(child, moving, { shadow, whole });
  });
  return root;
}

/** Salinan benda yang sudah dijahit. Geometrinya dipakai bersama, jadi sangat ringan. */
export function copyOf(object) {
  const { userData } = object;
  object.userData = {};
  const copy = object.clone();
  object.userData = userData;
  copy.traverse((o) => {
    if (o.isInstancedMesh) o.raycast = noRaycast;
  });
  return copy;
}

/** Bidang tak terlihat yang memperbesar daerah ketuk benda kecil atau tipis. */
export function pad(object, [w, h, d], [x, y, z] = [0, h / 2, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plain.matte);
  mesh.visible = false;
  mesh.position.set(x, y, z);
  object.add(mesh);
  return mesh;
}

/** Tali melengkung di antara dua titik, dengan hiasan di sepanjangnya. make(i, u) mengembalikan benda hiasan. */
export function garland(parent, from, to, { sag = 0.4, count = 6, color = 0x5c3a22, radius = 0.012, make }) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const point = (u) => a.clone().lerp(b, u).setY(a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * sag);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => point(i / 8)));
  solid(parent, new THREE.TubeGeometry(curve, 24, radius, 5), color);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const p = point(u);
    const item = make(i, u);
    item.position.add(p);
    item.rotation.y += Math.atan2(-(b.z - a.z), b.x - a.x);
    parent.add(item);
  }
}

// ---------- Kembang api ----------

const FIREWORK_SPARKS = 110;
/** Bentuk letusan: arah percikan ke-i dari n. */
const SHELLS = {
  ball(i, n, out) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return out.set(Math.cos(i * 2.399) * r, y, Math.sin(i * 2.399) * r);
  },
  ring: (i, n, out) => out.set(Math.cos((i / n) * 12.566) * (i % 2 ? 1 : 0.55), Math.sin((i / n) * 12.566) * (i % 2 ? 1 : 0.55), 0),
  heart(i, n, out) {
    const t = (i / n) * Math.PI * 2;
    const k = i % 4 ? 1 : 0.6;
    return out.set(((16 * Math.sin(t) ** 3) / 15) * k, ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15) * k, 0);
  },
  star(i, n, out) {
    const t = (i / n) * 5;
    const k = Math.floor(t) * 2 * ((Math.PI * 2) / 5) + Math.PI / 2;
    const next = k + 2 * ((Math.PI * 2) / 5);
    const u = t % 1;
    return out.set(Math.cos(k) * (1 - u) + Math.cos(next) * u, Math.sin(k) * (1 - u) + Math.sin(next) * u, 0);
  },
};

function createFireworks(parent, shells = 4) {
  const total = shells * FIREWORK_SPARKS;
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), total);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.raycast = noRaycast;
  parent.add(mesh);
  const color = new THREE.Color();
  for (let i = 0; i < total; i++) mesh.setColorAt(i, color.set(0xffffff));
  const slots = Array.from({ length: shells }, () => ({ t: -1 }));
  const m = new THREE.Matrix4();
  const dir = new THREE.Vector3();
  let next = 0;
  return {
    launch({ x, y = 4.2, z = -8.5, from = 0.4, colors = [0xff5148, 0xffd23f, 0xfff3c4], shape = 'ball', size = 1.5, delay = 0 }) {
      const slot = slots[next];
      const first = next * FIREWORK_SPARKS;
      next = (next + 1) % shells;
      Object.assign(slot, { t: -delay, x, y, z, from, shape, size, alive: true });
      for (let i = 0; i < FIREWORK_SPARKS; i++) mesh.setColorAt(first + i, color.set(colors[i % colors.length]));
      mesh.instanceColor.needsUpdate = true;
      mesh.visible = true;
    },
    update(dt) {
      if (!mesh.visible) return;
      let alive = false;
      slots.forEach((slot, k) => {
        if (slot.alive) slot.t += dt;
        const rise = clamp01(slot.t / 0.9);
        const open = slot.t - 0.9;
        if (open > 2) slot.alive = false;
        alive ||= slot.alive;
        for (let i = 0; i < FIREWORK_SPARKS; i++) {
          let s = 0;
          if (slot.alive && slot.t > 0 && open < 0) {
            s = i < 6 ? 0.08 - i * 0.011 : 0;
            dir.set(slot.x, slot.from + (slot.y - slot.from) * smooth(clamp01(rise - i * 0.025)), slot.z);
          } else if (slot.alive && open >= 0) {
            SHELLS[slot.shape](i, FIREWORK_SPARKS, dir);
            const spread = slot.size * (1 - Math.exp(-open * 3.2));
            dir.multiplyScalar(spread);
            dir.x += slot.x;
            dir.y += slot.y - open * open * 0.28;
            dir.z += slot.z;
            s = 0.07 * (1 - open / 2) * (0.75 + 0.45 * Math.sin(open * 26 + i));
          }
          m.makeScale(Math.max(s, 0.0001), Math.max(s, 0.0001), Math.max(s, 0.0001));
          if (s) m.setPosition(dir);
          mesh.setMatrixAt(k * FIREWORK_SPARKS + i, m);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = alive;
    },
  };
}

/** Kelopak, daun, atau hati kecil yang melayang turun di sekitar pusat pandang. */
function createDrift(parent, { count = 70, colors, size = 0.05, speed = 0.35, height = 5, geometry = null }) {
  const mesh = new THREE.InstancedMesh(geometry ?? stitchGeometry('curl', 'low'), geometry ? new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }) : yarnMaterial, count);
  mesh.frustumCulled = false;
  mesh.raycast = noRaycast;
  parent.add(mesh);
  const color = new THREE.Color();
  const bits = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, color.set(colors[i % colors.length]));
    return { x: Math.random() * 15, y: Math.random() * height, z: Math.random() * 13, phase: Math.random() * 6.28, speed: speed * (0.6 + Math.random() * 0.8), size: size * (0.7 + Math.random() * 0.6) };
  });
  const wrap = (value, range) => ((value % range) + range) % range;
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  return (dt, now, center) => {
    bits.forEach((bit, i) => {
      bit.y = wrap(bit.y - bit.speed * dt, height);
      const sway = Math.sin(now * 0.9 + bit.phase);
      p.set(center.x - 7.5 + wrap(bit.x + sway * 0.35 - center.x, 15), bit.y, center.z - 7 + wrap(bit.z - center.z, 13));
      q.setFromEuler(e.set(now * 0.9 + bit.phase, now * 0.5 + bit.phase * 2, sway * 0.6));
      mesh.setMatrixAt(i, m.compose(p, q, s.setScalar(bit.size)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

/** Lantai rajut berpetak seperti dunia lain, dengan jahitan sedikit lebih besar supaya hemat. */
function buildFloor({ width, depth }, paint, base, fringeColor) {
  const PATCH = 4;
  const group = patchFloor({ width, depth, size: 1e4, base, fringeColor });
  for (let ix = 0; ix < width / PATCH; ix++) {
    for (let iz = 0; iz < depth / PATCH; iz++) {
      const cx = -width / 2 + PATCH * (ix + 0.5);
      const cz = -depth / 2 + PATCH * (iz + 0.5);
      const { mesh } = knitPlane({ width: PATCH, depth: PATCH, w: 0.18, h: 0.154, seed: 5 + ix * 13 + iz, paint: (x, z) => paint(x + cx, z + cz) });
      mesh.position.set(cx, 0, cz);
      mesh.raycast = noRaycast;
      group.add(mesh);
    }
  }
  return group;
}

/** Warga dunia acara: rangkanya sama dengan Mama dan Bapak, tapi dijahit supaya ringan. */
function buildPerson(data) {
  const npc = new Person(data, 'low');
  const joints = [npc.body, npc.hips, npc.torso, npc.head, ...npc.arms.flatMap((arm) => [arm.shoulder, arm.elbow]), ...npc.legs.flatMap((leg) => [leg.hip, leg.knee, leg.ankle])];
  if (!npc.hair.visible) npc.hair.removeFromParent();
  bake(npc.root, joints, { whole: npc.eyes });
  npc.root.traverse((o) => (o.castShadow = o.isMesh && !o.isInstancedMesh && [npc.torso, npc.head].includes(o.parent)));
  return npc;
}

/**
 * Kerangka satu dunia acara.
 * @param {object} o
 * @param {{width:number, depth:number}} o.size
 * @param {(x:number, z:number)=>number} o.floor lukisan lantai
 * @param {number} o.base warna alas, @param {number} o.fringe warna rumbai tepi
 */
export function createFestival({ size, floor, base, fringe, seed = 7 }) {
  const group = new THREE.Group();
  const tasks = createTasks();
  const burst = createBurst(group, 160);
  const fireworks = createFireworks(group);
  const interactives = [];
  const obstacles = [];
  const blockers = [];
  const npcs = [];
  const folk = [];
  const steps = [];
  let drift = null;

  group.add(buildFloor(size, floor, base, fringe));

  /** Menaruh benda. r untuk rintangan jalan, hide untuk benda besar yang disembunyikan saat menghalangi kamera. */
  const put = (object, [x, z, yaw = 0, y = 0], { r = 0, hide = 0 } = {}) => {
    object.position.set(x, y, z);
    object.rotation.y = yaw;
    group.add(object);
    if (r) obstacles.push({ x, z, r });
    if (hide) blockers.push({ object, x, z, r: hide });
    return object;
  };
  const tap = (id, object, onTap) => interactives.push({ id, object, onTap });

  /** Animasi berdurasi tetap; ketukan berikutnya diabaikan sampai selesai. */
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
  /** Menunda dalam waktu dunia, jadi ikut berhenti kalau dunianya tidak dibuka. */
  const after = (seconds, fn) => {
    let t = 0;
    tasks.add((dt) => {
      t += dt;
      if (t < seconds) return false;
      fn();
      return true;
    });
  };
  const hop = (object, { height = 0.25, dur = 0.7, hops = 1, spin = 0 } = {}) => {
    const { y } = object.position;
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
  /** Benda yang bisa bicara lewat gelembung. Kata-katanya sendiri ada di lines.js. */
  const speaker = (id, root, height) => {
    const actor = { id, root, isDog: false, poseName: 'idle', headWorld(target) {
        root.getWorldPosition(target);
        target.y += height - 0.35;
        return target;
      } };
    npcs.push(actor);
    return actor;
  };
  const person = (id, [x, z, yaw = 0]) => {
    const npc = buildPerson(FOLK[id]);
    put(npc.root, [x, z, yaw], { r: npc.radius + 0.08 });
    npc.yaw = yaw;
    npc.home = { x, z, yaw };
    npc.busy = 3 + Math.random() * 6;
    npcs.push(npc);
    folk.push(npc);
    return npc;
  };
  /** Ketukan pada warga: bergaya lalu mengucapkan kalimat berikutnya. */
  const greet = (id, npc, lines, { pose = 'wave', sound = 'hello', extra } = {}) => {
    let count = 0;
    tap(id, npc.root, (api) => {
      if (npc.setPose && !npc.isBusy) npc.setPose(count % 3 === 2 ? 'dance' : pose);
      api.talk(npc, lines[count % lines.length], 3);
      api.sounds[sound]();
      extra?.(api, count);
      count += 1;
    });
  };
  const sprinkle = (x, y, z, colors, amount = 16, extra = {}) => burst.emit({ x, y, z, amount, colors, speed: 0.9, up: 1.8, gravity: 2.4, life: 1.7, size: 0.055, ...extra });
  const puff = (x, y, z, amount = 10, colors = [0xffffff, 0xece5dd]) => burst.emit({ x, y, z, amount, colors, speed: 0.2, up: 0.7, spread: 0.15, gravity: -0.3, life: 1.8, size: 0.06 });

  const look = new THREE.Vector3();
  const FREE_POSES = ['wave', 'idle', 'thumbs', 'clap', 'idle'];
  let lastTime = 0;
  let now = 0;

  return {
    group, tasks, burst, fireworks, obstacles, blockers, npcs, folk, rand: seededRandom(seed),
    put, tap, play, after, hop, speaker, person, greet, sprinkle, puff,
    every: (fn) => steps.push(fn),
    drift(options) {
      drift = createDrift(group, options);
    },
    /** Pintu untuk pulang ke Rumah. */
    homeDoor([x, z, yaw], leafColor, decorate) {
      const door = buildDoor('Pulang', { leafColor, wreath: false });
      const leaf = door.children.find((child) => child.position.x === -0.44);
      decorate?.(part(leaf, 0.44, 1.18, 0.07));
      bake(door, [leaf]);
      put(door, [x, z, yaw], { r: 0.5, hide: 0.6 });
      tap('door', door, (api) => {
        door.userData.open(tasks);
        api.sounds.creak();
        api.travel('room');
      });
    },
    /** Bintang benang di langit malam. */
    stars(count, color = 0xfff3c4) {
      const rand = seededRandom(seed + 3);
      const spots = Array.from({ length: count }, () => ({ x: (rand() - 0.5) * 30, y: 2.6 + rand() * 7, z: -10.5 - rand() * 4, spin: rand() * 6, flip: rand() * 6, size: rand() }));
      const mesh = scatter('curl', spots, (s) => 0.06 + s.size * 0.09, () => color);
      mesh.raycast = noRaycast;
      group.add(mesh);
    },
    finish({ stage = { x: 0, z: 1 }, layout, hideSpots }) {
      // Benda di dalam benda lain (kucing di atap rumah) diuji lebih dulu daripada wadahnya.
      const depth = (object) => (object.parent ? 1 + depth(object.parent) : 0);
      interactives.sort((a, b) => depth(b.object) - depth(a.object));
      return {
        group, interactives, npcs, obstacles, blockers, hideSpots, stage, layout,
        update(time, target) {
          const dt = Math.min(Math.max(time - lastTime, 0), 0.1);
          lastTime = time;
          now += dt;
          tasks.update(dt);
          burst.update(dt);
          fireworks.update(dt);
          if (target) look.copy(target);
          drift?.(dt, now, look);
          steps.forEach((step) => step(dt, now, look));
          // Warga menoleh ke tokoh yang sedang dimainkan dan sesekali bergaya.
          folk.forEach((npc) => {
            npc.lookPoint = look;
            npc.busy -= dt;
            if (!npc.isBusy && npc.poseFinished) npc.setPose('idle');
            if (!npc.isBusy && npc.busy <= 0) {
              npc.busy = 5 + Math.random() * 8;
              npc.setPose(oneOf(FREE_POSES));
            }
            npc.update(dt, now);
          });
        },
      };
    },
  };
}

/** Susunan awal yang sama untuk semua dunia acara: anjing di depan, Mama dan Bapak di belakang. */
export const FAMILY_LAYOUT = {
  kitty: { x: -1.35, z: 1.2, yaw: 0.3, pose: 'sit' },
  jenges: { x: -0.45, z: 1.55, yaw: 0.1, pose: 'sit' },
  gemoy: { x: 0.5, z: 1.3, yaw: -0.15, pose: 'sit' },
  pompom: { x: 1.4, z: 1.0, yaw: -0.35, pose: 'sit' },
  mama: { x: -0.75, z: 0.1, yaw: 0.15, pose: 'idle' },
  bapak: { x: 0.7, z: 0, yaw: -0.15, pose: 'idle' },
};
