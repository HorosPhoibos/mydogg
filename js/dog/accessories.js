// Aksesori yang dipakai bersama oleh anjing, Mama, dan Bapak: topi, kacamata, dan kalung manik.

import * as THREE from 'three';
import { Loft, coreMesh, knit, knitBall } from '../yarn/loft.js';
import { EVENT_HEADWEAR, EVENT_HATS } from './event-wear.js';

export const HEADWEAR = [
  { id: 'none', label: 'Tanpa topi' },
  { id: 'beanie', label: 'Kupluk' },
  { id: 'cap', label: 'Topi bisbol' },
  { id: 'straw', label: 'Topi jerami' },
  { id: 'party', label: 'Topi pesta' },
  { id: 'santa', label: 'Topi Santa' },
  { id: 'antlers', label: 'Tanduk rusa' },
  { id: 'elf', label: 'Topi elf' },
  { id: 'tree', label: 'Pohon Natal' },
  { id: 'crown', label: 'Mahkota' },
  { id: 'flower', label: 'Bunga' },
  { id: 'bow', label: 'Pita' },
  ...EVENT_HEADWEAR,
];

export const EYEWEAR = [
  { id: 'none', label: 'Tanpa kacamata' },
  { id: 'sun', label: 'Kacamata hitam' },
  { id: 'round', label: 'Kacamata bulat' },
  { id: 'hitam', label: 'Kacamata bingkai hitam' },
  { id: 'heart', label: 'Kacamata hati' },
  // Hadiah tahap 2 Pasukan Tapak (hero/progress.js).
  { id: 'topeng', label: 'Topeng hero', hero: 2 },
];

/** Satu benda rajut: isian + jahitan. */
export function piece(parent, loft, paint, quality, extra = {}) {
  const group = new THREE.Group();
  group.add(coreMesh(loft, { paint, darken: extra.darken ?? 0.6, inset: 0.004, rows: extra.coreRows ?? 26, sides: 18, castShadow: extra.castShadow ?? true }));
  const { darken, coreRows, castShadow, ...stitches } = extra;
  group.add(knit(loft, { stitch: 'v', w: 0.028, h: 0.024, depth: 0.022, paint, quality, ...stitches }));
  parent.add(group);
  return group;
}

const dome = (r, height, ry = r) =>
  new Loft(
    [
      { p: [0, 0, 0], rx: r, ry },
      { p: [0, height * 0.5, 0], rx: r * 0.97, ry: ry * 0.97 },
      { p: [0, height, 0], rx: r * 0.72, ry: ry * 0.72 },
    ],
    { capStart: 0, capEnd: 0.82, side: [1, 0, 0] },
  );

const brim = (rx, depth, front = 0) =>
  new Loft(
    [
      { p: [0, 0, front - depth * 0.4], rx: rx * 0.8, ry: 0.008 },
      { p: [0, 0, front], rx, ry: 0.008 },
      { p: [0, 0, front + depth * 0.4], rx: rx * 0.8, ry: 0.008 },
    ],
    { capStart: 2, capEnd: 2, side: [1, 0, 0] },
  );

/**
 * Topi di atas kepala berukuran hx, hy, hz.
 * `fit` memperbesar topi untuk kepala berambut.
 */
export function buildHat(id, parent, { hx, hy, hz, quality, fit = 1, color }) {
  const group = new THREE.Group();
  parent.add(group);
  const r = hx * 0.82 * fit;
  const q = quality;

  if (EVENT_HATS[id]) {
    EVENT_HATS[id]({
      group, hx, hy, hz, r, fit, quality, color,
      piece: (loft, paint, extra, target = group) => piece(target, loft, typeof paint === 'function' ? paint : () => paint, q, extra),
    });
  } else if (id === 'beanie') {
    group.position.set(0, hy * 0.5 * fit, -hz * 0.1);
    group.rotation.x = -0.12;
    const paint = ({ row }) => (row < 5 ? 0xf5c518 : Math.floor(row / 4) % 2 ? 0x1d8a7e : 0xf6efe0);
    piece(group, dome(r, 0.1, r * 0.94), paint, q);
    const pom = knitBall(0.05, { stitch: 'curl', color: 0xf5c518, w: 0.03, h: 0.026, depth: 0.03, scatter: true, quality: q });
    pom.position.set(0, 0.2, 0);
    group.add(pom);
  } else if (id === 'cap') {
    group.position.set(0, hy * 0.56 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    const paint = ({ row }) => (row < 2 ? 0xf6efe0 : 0x24508f);
    piece(group, dome(r, 0.08, r * 0.96), paint, q);
    piece(group, brim(r * 0.76, r * 0.5, r * 0.82), () => 0xf6efe0, q, { w: 0.022, h: 0.018, depth: 0.01 });
  } else if (id === 'straw') {
    group.position.set(0, hy * 0.56 * fit, -hz * 0.06);
    group.rotation.x = -0.1;
    const straw = ({ row }) => (row % 2 ? 0xe1c382 : 0xd2b06a);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.75, r * 1.82, 0.012, 32), new THREE.MeshStandardMaterial({ color: 0xc9a65e, roughness: 1 }));
    disc.castShadow = true;
    group.add(disc);
    const ring = new Loft(
      [
        { p: [0, 0.008, 0], rx: r * 1.8 },
        { p: [0, 0.014, 0], rx: r * 1.22 },
        { p: [0, 0.018, 0], rx: r * 0.95 },
      ],
      { capStart: 0, capEnd: 0, side: [1, 0, 0] },
    );
    group.add(knit(ring, { stitch: 'bar', w: 0.034, h: 0.018, depth: 0.012, paint: straw, quality: q }));
    piece(group, dome(r, 0.085, r * 0.96), ({ row }) => (row < 4 ? 0xc62c33 : straw({ row })), q, { stitch: 'bar', w: 0.03, h: 0.016, depth: 0.014 });
  } else if (id === 'party') {
    group.position.set(hx * 0.2, hy * 0.82 * fit, -hz * 0.05);
    group.rotation.z = -0.2;
    const paint = ({ row }) => (Math.floor(row / 4) % 2 ? 0xf0aeb4 : 0x7c5cc4);
    piece(group, new Loft(
      [
        { p: [0, 0, 0], rx: 0.085 },
        { p: [0, 0.08, 0], rx: 0.054 },
        { p: [0, 0.17, 0], rx: 0.012 },
      ],
      { capStart: 0, capEnd: 1, side: [1, 0, 0] },
    ), paint, q, { w: 0.024, h: 0.02, depth: 0.018 });
    const pom = knitBall(0.032, { stitch: 'curl', color: 0xf5c518, w: 0.022, h: 0.02, depth: 0.022, scatter: true, quality: q });
    pom.position.set(0, 0.19, 0);
    group.add(pom);
  } else if (id === 'santa') {
    group.position.set(0, hy * 0.56 * fit, -hz * 0.08);
    group.rotation.x = -0.14;
    piece(group, new Loft(
      [
        { p: [0, 0.02, 0], rx: r * 0.98 },
        { p: [0, 0.11, -0.01], rx: r * 0.68 },
        { p: [hx * 0.28, 0.17, -0.05], rx: r * 0.3 },
        { p: [hx * 0.56, 0.1, -0.09], rx: r * 0.1 },
      ],
      { capStart: 0, capEnd: 0.8, side: [0, 0, 1] },
    ), () => 0xc8232c, q);
    piece(group, new Loft(
      [
        { p: [0, -0.012, 0], rx: r * 1.05 },
        { p: [0, 0.012, 0], rx: r * 1.08 },
        { p: [0, 0.034, 0], rx: r * 1.02 },
      ],
      { capStart: 0, capEnd: 0, side: [1, 0, 0] },
    ), () => 0xf8f4ea, q, { stitch: 'curl', w: 0.03, h: 0.024, depth: 0.024, scatter: true });
    const pom = knitBall(0.04, { stitch: 'curl', color: 0xf8f4ea, w: 0.026, h: 0.022, depth: 0.024, scatter: true, quality: q });
    pom.position.set(hx * 0.6, 0.075, -0.1);
    group.add(pom);
  } else if (id === 'elf') {
    group.position.set(0, hy * 0.56 * fit, -hz * 0.08);
    group.rotation.x = -0.14;
    piece(group, new Loft(
      [
        { p: [0, 0.02, 0], rx: r * 0.98 },
        { p: [0, 0.12, -0.01], rx: r * 0.6 },
        { p: [0, 0.22, -0.04], rx: r * 0.24 },
        { p: [0, 0.27, -0.1], rx: r * 0.07 },
      ],
      { capStart: 0, capEnd: 0.8, side: [1, 0, 0] },
    ), ({ row }) => (Math.floor(row / 3) % 2 ? 0x2f8a4a : 0x3fa35c), q);
    piece(group, new Loft(
      [
        { p: [0, -0.01, 0], rx: r * 1.04 },
        { p: [0, 0.014, 0], rx: r * 1.08 },
        { p: [0, 0.036, 0], rx: r * 1.0 },
      ],
      { capStart: 0, capEnd: 0, side: [1, 0, 0] },
    ), ({ col }) => (col % 4 < 2 ? 0xd9352c : 0xf8f4ea), q, { w: 0.026, h: 0.018, depth: 0.016 });
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), new THREE.MeshPhysicalMaterial({ color: 0xf0b92a, roughness: 0.25, metalness: 0.8 }));
    bell.position.set(0, 0.265, -0.13);
    group.add(bell);
  } else if (id === 'antlers') {
    group.position.set(0, hy * 0.78 * fit, -hz * 0.05);
    const brown = ({ row }) => (row % 5 === 0 ? 0x8a5a30 : 0x74481f);
    const branch = (from, to, thick) => piece(group, new Loft(
      [
        { p: from, rx: thick },
        { p: from.map((v, i) => (v + to[i]) / 2), rx: thick * 0.95 },
        { p: to, rx: thick * 0.75 },
      ],
      { capStart: 0.4, capEnd: 1, side: [0, 0, 1] },
    ), brown, q, { w: 0.02, h: 0.018, depth: 0.012 });
    [-1, 1].forEach((sign) => {
      const x = hx * 0.36;
      branch([sign * x, -0.02, 0], [sign * (x + 0.05), 0.1, -0.01], 0.017);
      branch([sign * (x + 0.05), 0.1, -0.01], [sign * (x + 0.04), 0.2, -0.02], 0.014);
      branch([sign * (x + 0.035), 0.07, 0], [sign * (x + 0.12), 0.13, 0.02], 0.012);
      branch([sign * (x + 0.05), 0.14, -0.01], [sign * (x + 0.11), 0.2, -0.01], 0.01);
    });
    const berry = knitBall(0.02, { color: 0xd9352c, w: 0.014, h: 0.012, depth: 0.01, quality: q });
    berry.position.set(0, 0.016, hz * 0.26);
    group.add(berry);
    [-1, 1].forEach((sign) => {
      const leaf = knitBall(0.03, { color: 0x2f8a4a, w: 0.016, h: 0.014, depth: 0.012, quality: q, ry: 0.016 });
      leaf.position.set(sign * 0.04, 0.012, hz * 0.22);
      leaf.rotation.z = sign * -0.3;
      group.add(leaf);
    });
  } else if (id === 'tree') {
    group.position.set(0, hy * 0.8 * fit, -hz * 0.04);
    [[0, 0.1, 0.075], [0.06, 0.078, 0.07], [0.12, 0.054, 0.07]].forEach(([y, rx, h]) => {
      piece(group, new Loft(
        [
          { p: [0, y, 0], rx },
          { p: [0, y + h * 0.5, 0], rx: rx * 0.6 },
          { p: [0, y + h, 0], rx: rx * 0.16 },
        ],
        { capStart: 0.1, capEnd: 0.8, side: [1, 0, 0] },
      ), ({ row, col }) => (row % 4 === 1 && col % 4 === 0 ? [0xd9352c, 0xf5c518, 0xf8f4ea][(row + col) % 3] : 0x2f7d46), q, { w: 0.022, h: 0.018, depth: 0.018 });
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.026), new THREE.MeshStandardMaterial({ color: 0xf5c518, emissive: 0xd99a10, emissiveIntensity: 0.7 }));
    star.position.y = 0.21;
    group.add(star);
  } else if (id === 'crown') {
    group.position.set(0, hy * 0.8 * fit, -hz * 0.02);
    const R = r * 0.64;
    piece(group, new Loft(
      [
        { p: [0, 0, 0], rx: R },
        { p: [0, 0.04, 0], rx: R * 1.04 },
        { p: [0, 0.075, 0], rx: R * 1.1 },
      ],
      { capStart: 0, capEnd: 0, side: [1, 0, 0] },
    ), ({ row }) => (row < 2 ? 0xc62c33 : 0xf0b92a), q, { w: 0.022, h: 0.016, depth: 0.012 });
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xf0b92a, roughness: 0.35, metalness: 0.5 });
    const ruby = new THREE.MeshPhysicalMaterial({ color: 0xd11f3a, roughness: 0.15, clearcoat: 1 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 8), gold);
      tip.position.set(Math.sin(a) * R * 1.1, 0.102, Math.cos(a) * R * 1.1);
      group.add(tip);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), ruby);
      gem.position.set(Math.sin(a) * R * 1.13, 0.132, Math.cos(a) * R * 1.13);
      group.add(gem);
    }
  } else if (id === 'flower') {
    group.position.set(hx * 0.56 * fit, hy * 0.7 * fit, hz * 0.2);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const petal = knitBall(0.03, { color: 0xf48aa2, w: 0.018, h: 0.016, depth: 0.012, quality: q, ry: 0.024 });
      petal.position.set(Math.cos(angle) * 0.04, Math.sin(angle) * 0.04, 0);
      group.add(petal);
    }
    const center = knitBall(0.024, { color: 0xf5c518, w: 0.016, h: 0.014, depth: 0.012, quality: q });
    center.position.z = 0.016;
    group.add(center);
  } else if (id === 'bow') {
    group.position.set(0, hy * 0.92 * fit, hz * 0.02);
    const paint = () => 0xef6f94;
    [-1, 1].forEach((sign) => {
      piece(group, new Loft(
        [
          { p: [sign * 0.006, 0, 0], rx: 0.018, ry: 0.016 },
          { p: [sign * 0.05, 0.004, 0], rx: 0.04, ry: 0.016 },
          { p: [sign * 0.092, 0.012, 0], rx: 0.05, ry: 0.016 },
        ],
        { capStart: 0.2, capEnd: 0.9, side: [0, 1, 0] },
      ), paint, q, { w: 0.02, h: 0.017, depth: 0.014 });
    });
    const knot = knitBall(0.024, { color: 0xd94e78, w: 0.014, h: 0.012, depth: 0.01, quality: q });
    group.add(knot);
  }
  return group;
}

function heartShape(size) {
  const s = size;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s);
  shape.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 1.1, s * 1, 0, s * 0.42);
  shape.bezierCurveTo(s * 1.1, s * 1, s * 1.4, -s * 0.2, 0, -s);
  return shape;
}

/** Kacamata dipasang tepat di depan kedua mata. `eyes` berisi dua grup mata. */
export function buildGlasses(id, parent, eyes, eyeR) {
  const group = new THREE.Group();
  parent.add(group);
  const front = eyes[0].position.z + eyeR * 1.05;
  const y = eyes[0].position.y;
  const halfGap = Math.abs(eyes[0].position.x);
  const R = eyeR * 1.42;

  if (id === 'topeng') {
    // Topeng pahlawan: kain merah melengkung menutupi kedua mata, dengan lubang mata dan tali di belakang.
    const width = halfGap + R * 1.5;
    const shape = new THREE.Shape();
    shape.moveTo(-width, R * 0.2);
    shape.quadraticCurveTo(-width * 0.6, R * 1.35, 0, R * 0.7);
    shape.quadraticCurveTo(width * 0.6, R * 1.35, width, R * 0.2);
    shape.quadraticCurveTo(width * 0.85, -R * 1.25, R * 0.25, -R * 0.75);
    shape.quadraticCurveTo(0, -R * 0.45, -R * 0.25, -R * 0.75);
    shape.quadraticCurveTo(-width * 0.85, -R * 1.25, -width, R * 0.2);
    [-1, 1].forEach((sign) => {
      const hole = new THREE.Path();
      hole.absellipse(sign * halfGap, 0, R * 0.62, R * 0.5, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    });
    const cloth = new THREE.MeshStandardMaterial({ color: 0xc8232c, roughness: 0.75 });
    const mask = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: R * 0.18, bevelEnabled: true, bevelSize: R * 0.06, bevelThickness: R * 0.06, bevelSegments: 2, curveSegments: 14 }), cloth);
    // Sedikit melengkung mengikuti wajah: dua sisi ditarik ke belakang.
    const pos = mask.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - (pos.getX(i) / width) ** 2 * R * 0.9);
    mask.geometry.computeVertexNormals();
    mask.position.set(0, y, front - R * 0.05);
    group.add(mask);
    [-1, 1].forEach((sign) => {
      const tie = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.12, front * 0.7, 3, 6), cloth);
      tie.rotation.x = Math.PI / 2;
      tie.position.set(sign * width * 0.98, y + R * 0.1, front * 0.45);
      group.add(tie);
    });
    return group;
  }
  const frameColor = { sun: 0x15110f, round: 0xd3a43a, hitam: 0x16141a, heart: 0xe64a7c }[id];
  const frame = new THREE.MeshPhysicalMaterial({ color: frameColor, roughness: 0.35, metalness: id === 'round' ? 0.7 : 0.1 });
  const lens = {
    sun: new THREE.MeshPhysicalMaterial({ color: 0x0b0a0c, roughness: 0.08, clearcoat: 1 }),
    round: new THREE.MeshPhysicalMaterial({ color: 0xdff2f8, roughness: 0.05, transparent: true, opacity: 0.22 }),
    hitam: new THREE.MeshPhysicalMaterial({ color: 0xeaf4f8, roughness: 0.05, transparent: true, opacity: 0.14 }),
    heart: new THREE.MeshPhysicalMaterial({ color: 0xf0407c, roughness: 0.1, transparent: true, opacity: 0.88 }),
  }[id];

  [-1, 1].forEach((sign) => {
    const x = sign * halfGap;
    if (id === 'heart') {
      const geometry = new THREE.ExtrudeGeometry(heartShape(R * 0.96), { depth: 0.006, bevelEnabled: false, curveSegments: 12 });
      const mesh = new THREE.Mesh(geometry, lens);
      mesh.position.set(x, y, front);
      group.add(mesh);
    } else {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 24), lens);
      disc.position.set(x, y, front);
      group.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.13, 8, 28), frame);
      rim.position.set(x, y, front);
      group.add(rim);
    }
    // Gagang
    const temple = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.09, front * 0.72, 3, 6), frame);
    temple.rotation.x = Math.PI / 2;
    temple.position.set(sign * (halfGap + R * 0.96), y, front * 0.56);
    group.add(temple);
  });
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.1, Math.max(halfGap * 2 - R * 2, 0.002), 3, 6), frame);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, y + R * 0.16, front);
  group.add(bridge);
  return group;
}

/** Helm astronaut: gelembung bening dengan cincin di bawahnya. */
export function buildHelmet(parent, radius, center) {
  const group = new THREE.Group();
  group.position.copy(center);
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xe6f6ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.24, depthWrite: false }),
  );
  glass.renderOrder = 2;
  group.add(glass);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.74, radius * 0.06, 8, 36),
    new THREE.MeshStandardMaterial({ color: 0xf2f2f6, roughness: 0.45, metalness: 0.2 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -radius * 0.68;
  group.add(ring);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }));
  shine.position.set(-radius * 0.45, radius * 0.5, radius * 0.6);
  group.add(shine);
  parent.add(group);
  return group;
}

/** Kalung manik mengelilingi sumbu tertentu. */
export function beadRing(parent, center, axis, radius, count, beadRadius, material, sizeAt = null) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), material, count);
  const u = new THREE.Vector3(1, 0, 0);
  const v = new THREE.Vector3().crossVectors(axis, u).normalize();
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    p.copy(center).addScaledVector(u, Math.cos(a) * radius).addScaledVector(v, Math.sin(a) * radius);
    const size = beadRadius * (sizeAt ? sizeAt(i / count) : 1);
    s.setScalar(size);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
  }
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
