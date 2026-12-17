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

/** Baju hero terbuka di dunia biasa. Bisa dicoba dengan ?hero-terbuka */
export const suitsUnlocked = () => cleared().size > 0 || new URLSearchParams(location.search).has('hero-terbuka');

/** Baju hero tiap anjing: baju, jubah, dan nama pahlawannya. */
export const HERO_LOOKS = {
  kitty: { hero: 'Kapten Kapas', outfit: 'heroKapas', back: 'jubahBiru', neck: 'none', head: 'none', face: 'none' },
  jenges: { hero: 'Si Kribo', outfit: 'heroKribo', back: 'jubahKuning', neck: 'none', head: 'none', face: 'none' },
  gemoy: { hero: 'Gemoy Raksasa', outfit: 'heroGemoy', back: 'jubahPink', neck: 'none', head: 'none', face: 'none' },
  pompom: { hero: 'Kilat Pom', outfit: 'heroKilat', back: 'jubahEmas', neck: 'none', head: 'none', face: 'none' },
};
