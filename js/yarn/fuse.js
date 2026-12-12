// Menyatukan bagian-bagian yang selalu bergerak bersama menjadi sedikit mesh saja.
// Satu boneka rajut tersusun dari puluhan isian dan jahitan; kalau digambar satu per satu, kartu grafis HP
// kewalahan. Bagian yang bisa bergerak sendiri (pintu, kepala, lengan, tutup kado) tetap dipisah.

import * as THREE from 'three';

/** Kumpulkan semua Object3D yang disebut di dalam data, misalnya userData atau daftar sendi. */
function collect(value, found, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 4) return;
  if (value.isObject3D) {
    found.add(value);
    return;
  }
  if (value.isMaterial || value.isBufferGeometry || value.isTexture) return;
  const items = value instanceof Map || value instanceof Set || Array.isArray(value) ? value : Object.getPrototypeOf(value) === Object.prototype ? Object.values(value) : [];
  items.forEach?.((item) => collect(item, found, depth + 1));
}

function fuseStitches(items) {
  const first = items[0].mesh;
  const total = items.reduce((sum, item) => sum + item.mesh.count, 0);
  const out = new THREE.InstancedMesh(first.geometry, first.material, total);
  const m = new THREE.Matrix4();
  const color = new THREE.Color(0xffffff);
  let index = 0;
  for (const { mesh, matrix } of items) {
    for (let i = 0; i < mesh.count; i++, index++) {
      mesh.getMatrixAt(i, m);
      out.setMatrixAt(index, m.premultiply(matrix));
      if (mesh.instanceColor) mesh.getColorAt(i, color);
      out.setColorAt(index, color);
    }
    mesh.dispose();
  }
  return out;
}

function fuseSolids(items) {
  const first = items[0].mesh;
  const names = Object.keys(first.geometry.attributes);
  const data = Object.fromEntries(names.map((name) => [name, []]));
  const index = [];
  let base = 0;
  for (const { mesh, matrix } of items) {
    const geometry = mesh.geometry.clone().applyMatrix4(matrix);
    names.forEach((name) => {
      const { array } = geometry.attributes[name];
      for (let i = 0; i < array.length; i++) data[name].push(array[i]);
    });
    const { count } = geometry.attributes.position;
    const order = geometry.index ? geometry.index.array : Array.from({ length: count }, (_, i) => i);
    const mirrored = matrix.determinant() < 0;
    for (let i = 0; i < order.length; i += 3) {
      index.push(base + order[i], base + order[i + (mirrored ? 2 : 1)], base + order[i + (mirrored ? 1 : 2)]);
    }
    base += count;
    mesh.geometry.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  names.forEach((name) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(data[name], first.geometry.attributes[name].itemSize)));
  geometry.setIndex(index);
  return new THREE.Mesh(geometry, first.material);
}

/**
 * Satukan mesh di dalam root. Simpul yang disebut di keep, atau di userData mana pun di dalam root,
 * dianggap bisa bergerak, disembunyikan, atau diwarnai sendiri, jadi isinya disatukan terpisah.
 * still: true kalau tidak ada yang bergerak selain isi keep (misalnya kado yang cuma jadi hiasan).
 */
export function fuse(root, keep = null, { still = false } = {}) {
  const movers = new Set([root]);
  collect(keep, movers);
  if (!still) root.traverse((o) => collect(o.userData, movers));
  root.updateMatrixWorld(true);

  const gather = (mover) => {
    const groups = new Map();
    const visit = (node, matrix) => {
      for (const child of [...node.children]) {
        if (movers.has(child) || !child.visible || child.isLight || child.isSprite) continue;
        if (child.matrixAutoUpdate) child.updateMatrix();
        const local = new THREE.Matrix4().multiplyMatrices(matrix, child.matrix);
        if (child.isMesh && !Array.isArray(child.material) && child.children.length === 0) {
          const parts = child.isInstancedMesh ? ['i', child.geometry.uuid] : ['m', Object.keys(child.geometry.attributes).join()];
          const key = [...parts, child.material.uuid, child.castShadow, child.receiveShadow, child.renderOrder].join('|');
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push({ mesh: child, matrix: local });
        } else {
          visit(child, local);
        }
      }
    };
    visit(mover, new THREE.Matrix4());
    for (const items of groups.values()) {
      if (items.length < 2) continue;
      const { castShadow, receiveShadow, renderOrder } = items[0].mesh;
      items.forEach(({ mesh }) => mesh.removeFromParent());
      const merged = items[0].mesh.isInstancedMesh ? fuseStitches(items) : fuseSolids(items);
      Object.assign(merged, { castShadow, receiveShadow, renderOrder });
      mover.add(merged);
    }
  };
  movers.forEach((mover) => gather(mover));

  // Group kosong yang tersisa dibuang, kecuali yang masih dipegang orang lain.
  const empty = [];
  root.traverse((o) => {
    if (o.type === 'Group' && !movers.has(o) && o.children.length === 0) empty.push(o);
  });
  while (empty.length) {
    const node = empty.pop();
    const { parent } = node;
    node.removeFromParent();
    if (parent && parent !== root && parent.type === 'Group' && !movers.has(parent) && parent.children.length === 0) empty.push(parent);
  }
  return root;
}
