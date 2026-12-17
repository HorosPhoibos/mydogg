// Cuaca sungguhan: kalau di kota kami sedang hujan, di Taman juga hujan, lengkap dengan genangan dan kodok.
// Datanya dari Open-Meteo (gratis, tanpa akun). Letaknya sengaja dibulatkan ke tingkat kota Depok,
// jadi alamat rumah tidak ikut tersimpan di sini. Kalau internetnya gagal, Taman cerah seperti biasa.
//
// Mencoba hujan kapan saja: buka situs dengan ?hujan

import * as THREE from 'three';

const PLACE = { latitude: -6.4, longitude: 106.83 };
const CACHE_KEY = 'jovidog-cuaca';
const CACHE_MINUTES = 30;
/** Kode cuaca WMO yang berarti gerimis, hujan, atau badai. */
const RAINY = (code) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;

/** true kalau sedang hujan. Hasilnya disimpan setengah jam supaya tidak bertanya terus. */
export async function isRainingNow() {
  if (new URLSearchParams(location.search).has('hujan')) return true;
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
    if (saved && Date.now() - saved.at < CACHE_MINUTES * 60e3) return saved.rain;
  } catch {
    // Penyimpanan ditutup: tanya langsung.
  }
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${PLACE.latitude}&longitude=${PLACE.longitude}&current=weather_code,precipitation`;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const { current } = await response.json();
    const rain = RAINY(current.weather_code) || current.precipitation > 0.2;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rain }));
    } catch {
      // Tidak apa-apa.
    }
    return rain;
  } catch {
    return false;
  }
}

/** Butir hujan di sekitar kamera, hanya di Taman. */
export function createWeather({ scene, sounds, lights }) {
  let raining = false;
  let here = false;
  let stopSound = null;
  let dimmed = null;
  const count = 520;
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.005, 0.005, 0.2, 4), new THREE.MeshBasicMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.5 }), count);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.raycast = () => {};
  scene.add(mesh);
  const drops = Array.from({ length: count }, () => ({ x: (Math.random() - 0.5) * 18, y: Math.random() * 7, z: (Math.random() - 0.5) * 15 }));
  const m = new THREE.Matrix4();

  function refresh(worldData) {
    const on = raining && here;
    mesh.visible = on;
    worldData?.setRain?.(on);
    if (on && !dimmed) {
      dimmed = [lights.hemi.intensity, lights.key.intensity];
      lights.hemi.intensity *= 0.78;
      lights.key.intensity *= 0.65;
    }
    if (on && !stopSound) stopSound = sounds.rain(3600);
    if (!on) {
      stopSound?.();
      stopSound = null;
      dimmed = null;
    }
  }

  return {
    get raining() {
      return raining && here;
    },
    /** Dipanggil sesudah dunia berganti dan lampunya sudah diatur ulang. */
    setTheme(id, worldData) {
      here = id === 'garden';
      dimmed = null;
      refresh(worldData);
    },
    setRaining(on, worldData) {
      raining = on;
      refresh(worldData);
    },
    update(dt) {
      if (!mesh.visible) return;
      // Permainan "Hujan di taman" punya hujannya sendiri.
      mesh.material.opacity = document.documentElement.dataset.game === 'rain' ? 0 : 0.5;
      drops.forEach((drop, i) => {
        drop.y -= dt * 7;
        if (drop.y < 0) {
          drop.y = 6 + Math.random();
          drop.x = (Math.random() - 0.5) * 18;
          drop.z = (Math.random() - 0.5) * 15;
        }
        m.makeTranslation(drop.x, drop.y, drop.z);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
