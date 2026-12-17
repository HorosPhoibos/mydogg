// Kemajuan Pasukan Tapak: tahap yang sudah dimenangkan, disimpan di HP atau laptop masing-masing.
// Baju hero bisa dipakai di dunia biasa setelah tahap 1 dimenangkan.

const KEY = 'jovidog-pahlawan';
const memory = new Set();

export function cleared() {
  try {
    return new Set([...JSON.parse(localStorage.getItem(KEY) ?? '[]'), ...memory]);
  } catch {
    return new Set(memory);
  }
}

/** Menandai tahap selesai. Mengembalikan true kalau baru pertama kali. */
export function clearStage(id) {
  const all = cleared();
  if (all.has(id)) return false;
  all.add(id);
  memory.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...all]));
  } catch {
    // Penyimpanan ditutup: hanya berlaku sampai halaman ditutup.
  }
  return true;
}

/**
 * Hadiah hero terbuka di dunia biasa. `level` adalah nomor tahap yang harus dimenangkan
 * (true atau 1: baju hero dari tahap 1). Semua bisa dicoba dengan ?hero-terbuka
 */
export const suitsUnlocked = (level = 1) => new URLSearchParams(location.search).has('hero-terbuka') || cleared().has(`tahap${level === true ? 1 : level}`);

/** Hadiah tiap tahap, ditampilkan setelah pertama kali menang. */
export const STAGE_REWARDS = {
  1: 'Hadiah: baju hero Pasukan Tapak terbuka! Bisa dipakai di mana saja lewat tab Baju.',
  2: 'Hadiah: topeng hero terbuka di tab Baju, bagian Kacamata!',
};

/** Baju hero tiap anjing: baju, jubah, dan nama pahlawannya. */
export const HERO_LOOKS = {
  kitty: { hero: 'Kapten Kapas', outfit: 'heroKapas', back: 'jubahBiru', neck: 'none', head: 'none', face: 'none' },
  jenges: { hero: 'Si Kribo', outfit: 'heroKribo', back: 'jubahKuning', neck: 'none', head: 'none', face: 'none' },
  gemoy: { hero: 'Gemoy Raksasa', outfit: 'heroGemoy', back: 'jubahPink', neck: 'none', head: 'none', face: 'none' },
  pompom: { hero: 'Kilat Pom', outfit: 'heroKilat', back: 'jubahEmas', neck: 'none', head: 'none', face: 'none' },
};
