// Kalender dinding di Rumah: semua acara bisa diulang kapan saja, dan tiap acara yang sudah dirayakan
// mendapat stempel tapak kaki. Di sini juga ada hari-hari istimewa keluarga (Hari Ibu, Hari Ayah, Hari Kartini)
// beserta surat-suratnya.

import { EVENTS, eventOn } from './events.js';
import { BIRTHDAYS, birthdayDate } from './birthdays.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const STAMPS_KEY = 'jovidog-stempel';
/** Cadangan kalau penyimpanan browser ditutup (mode penyamaran). */
const memory = new Set();


/**
 * Surat untuk Mama yang dibuka sesudah kejutan Hari Ibu. Ganti kata-katanya di sini;
 * `from` tampil sebagai tanda tangan di bawah tiap surat.
 */
export const LETTERS = [
  { from: 'Bapak', text: 'Terima kasih sudah menjaga rumah ini tetap hangat setiap hari. Selamat Hari Ibu, Ma.' },
  { from: 'Bang Josh', text: 'Ma, makasih buat semua doa dan masakannya. Sehat terus ya, Ma. Sayang Mama.' },
  { from: 'Bang Muel', text: 'Selamat Hari Ibu, Ma! Mama yang paling sabar sedunia. Love you, Ma.' },
  { from: 'Ka Uti', text: 'Mama, makasih sudah selalu ada buat Uti. Selamat Hari Ibu, Mama cantik!' },
  { from: 'Kitty, Jenges, Gemoy, Pompom', text: 'Guk guk! Artinya: terima kasih sudah kasih makan, mandi, dan pelukan tiap hari.' },
];

/** Surat untuk Bapak sesudah kejutan Hari Ayah. Ganti kata-katanya di sini. */
export const FATHERS_LETTERS = [
  { from: 'Mama', text: 'Terima kasih sudah bekerja keras untuk keluarga ini. Selamat Hari Ayah, Pak. Mancingnya lain kali dapat ikan ya.' },
  { from: 'Bang Josh', text: 'Pak, makasih sudah jadi contoh buat kami. Sehat terus ya, Pak.' },
  { from: 'Bang Muel', text: 'Selamat Hari Ayah, Pak! Bapak paling kuat sedunia. Sandalnya nanti aku ambil ya.' },
  { from: 'Ka Uti', text: 'Bapak, makasih sudah selalu jagain Uti. Selamat Hari Ayah, Bapak keren!' },
  { from: 'Kitty, Jenges, Gemoy, Pompom', text: 'Guk guk! Artinya: terima kasih sudah ajak jalan-jalan dan bagi camilan diam-diam.' },
];

/**
 * Hari istimewa keluarga. Di tanggalnya, kejutannya mulai sendiri begitu masuk situs.
 * Mencoba di luar tanggalnya: buka situs dengan ?hari=ibu (atau ayah, kartini). ?ibu juga masih bisa.
 *   star    yang dirayakan        place   dunianya
 *   banner  tulisan di papan      letters surat yang terbuka sesudahnya (boleh tidak ada)
 */
export const SPECIAL_DAYS = [
  { id: 'ibu', label: 'Hari Ibu', month: 12, day: 22, star: 'mama', place: 'room', banner: ['Selamat Hari Ibu', 'Mama tersayang'], intro: 'Hari ini Hari Ibu! Ada kejutan untuk Mama.', letters: { title: 'Surat untuk Mama', list: LETTERS } },
  { id: 'ayah', label: 'Hari Ayah', month: 11, day: 12, star: 'bapak', place: 'garden', banner: ['Selamat Hari Ayah', 'Bapak hebat'], intro: 'Hari ini Hari Ayah! Bapak mau memancing di Taman.', letters: { title: 'Surat untuk Bapak', list: FATHERS_LETTERS } },
  { id: 'kartini', label: 'Hari Kartini', month: 4, day: 21, star: 'mama', place: 'room', banner: ['Selamat Hari Kartini', 'Peragaan busana'], intro: 'Hari ini Hari Kartini! Ada peragaan busana di Rumah.' },
];

const isOn = (special, now) => now.getMonth() + 1 === special.month && now.getDate() === special.day;

/** Hari istimewa hari ini (atau yang dipaksa lewat alamat), atau null. */
export function specialToday(now = new Date()) {
  const query = new URLSearchParams(location.search);
  const forced = query.get('hari') ?? (query.has('ibu') ? 'ibu' : null);
  return SPECIAL_DAYS.find((special) => special.id === forced) ?? SPECIAL_DAYS.find((special) => isOn(special, now)) ?? null;
}

/** Tanggal hari istimewa berikutnya, termasuk hari ini. */
function nextSpecial(special, now) {
  const date = new Date(now.getFullYear(), special.month - 1, special.day);
  if (date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) date.setFullYear(date.getFullYear() + 1);
  return date;
}

/** Tanggal utama acara yang paling dekat, mulai hari ini. */
function nextPeak(event, now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let year = now.getFullYear(); year <= now.getFullYear() + 1; year++) {
    let date = null;
    if (event.dates) {
      const first = event.dates[year];
      if (first) date = new Date(year, first[0] - 1, first[1]);
    } else {
      const [month, day] = event.peak[0];
      date = new Date(year, month - 1, day);
    }
    if (date && date >= today) return date;
  }
  return null;
}

const shortDate = (date, now) => `${date.getDate()} ${MONTHS[date.getMonth()]}${date.getFullYear() !== now.getFullYear() ? ` ${date.getFullYear()}` : ''}`;

/** Isi kalender: acara dunia, Hari Ibu, dan ulang tahun keluarga, masing-masing dengan stempelnya. */
export function calendarEntries(now = new Date()) {
  const stamped = stamps();
  const running = eventOn(now);
  return {
    events: [
      ...EVENTS.map((event) => {
        const peak = nextPeak(event, now);
        return {
          order: event === running ? -1 : peak?.getTime() ?? Infinity,
          id: event.id,
          kind: 'event',
          label: event.label,
          when: event === running ? 'Sedang berlangsung' : peak ? shortDate(peak, now) : '',
          stamped: stamped.has(event.id),
        };
      }),
      ...SPECIAL_DAYS.map((special) => {
        const today = isOn(special, now);
        const date = nextSpecial(special, now);
        return { order: today ? -1 : date.getTime(), id: special.id, kind: 'hari', label: special.label, when: today ? 'Hari ini!' : shortDate(date, now), stamped: stamped.has(special.id) };
      }),
    ].sort((a, b) => a.order - b.order),
    birthdays: BIRTHDAYS.map((b) => ({ id: b.id, kind: 'ultah', label: b.name, when: birthdayDate(b), stamped: stamped.has(`ultah-${b.id}`) })),
  };
}

/** Semua stempel yang bisa dikumpulkan. */
export const STAMP_IDS = [...EVENTS.map((e) => e.id), ...SPECIAL_DAYS.map((d) => d.id), ...BIRTHDAYS.map((b) => `ultah-${b.id}`)];

export function stamps() {
  try {
    return new Set([...JSON.parse(localStorage.getItem(STAMPS_KEY) ?? '[]'), ...memory]);
  } catch {
    return new Set(memory);
  }
}

/** Memberi stempel. Mengembalikan true kalau stempel ini baru, supaya bisa dirayakan. */
export function stamp(id) {
  const all = stamps();
  if (all.has(id)) return false;
  all.add(id);
  memory.add(id);
  try {
    localStorage.setItem(STAMPS_KEY, JSON.stringify([...all]));
  } catch {
    // Penyimpanan ditutup: stempelnya hanya berlaku sampai halaman ditutup.
  }
  return true;
}
