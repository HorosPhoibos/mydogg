// Kalender dinding di Rumah: semua acara bisa diulang kapan saja, dan tiap acara yang sudah dirayakan
// mendapat stempel tapak kaki. Di sini juga ada Hari Ibu dan surat-surat untuk Mama.

import { EVENTS, eventOn } from './events.js';
import { BIRTHDAYS, birthdayDate } from './birthdays.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const STAMPS_KEY = 'jovidog-stempel';
/** Cadangan kalau penyimpanan browser ditutup (mode penyamaran). */
const memory = new Set();

/** Hari Ibu di Indonesia. Kejutannya juga bisa dicoba di luar tanggalnya dengan ?ibu */
export const MOTHERS_DAY = { month: 12, day: 22 };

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

export const isMothersDay = (now = new Date()) => now.getMonth() + 1 === MOTHERS_DAY.month && now.getDate() === MOTHERS_DAY.day;

/** Hari Ibu berikutnya, termasuk hari ini. */
function nextIbu(now) {
  const date = new Date(now.getFullYear(), MOTHERS_DAY.month - 1, MOTHERS_DAY.day);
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
  const ibu = nextIbu(now);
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
      { order: isMothersDay(now) ? -1 : nextIbu(now).getTime(), id: 'ibu', kind: 'ibu', label: 'Hari Ibu', when: isMothersDay(now) ? 'Hari ini!' : shortDate(ibu, now), stamped: stamped.has('ibu') },
    ].sort((a, b) => a.order - b.order),
    birthdays: BIRTHDAYS.map((b) => ({ id: b.id, kind: 'ultah', label: b.name, when: birthdayDate(b), stamped: stamped.has(`ultah-${b.id}`) })),
  };
}

/** Semua stempel yang bisa dikumpulkan. */
export const STAMP_IDS = [...EVENTS.map((e) => e.id), 'ibu', ...BIRTHDAYS.map((b) => `ultah-${b.id}`)];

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
