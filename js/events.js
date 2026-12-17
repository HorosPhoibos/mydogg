// Kalender acara. Saat sebuah acara berlangsung, pintu di Rumah membuka ke dunianya,
// tombol dunianya muncul, dan semua tokoh ganti baju saat pertama kali masuk.
//
// Menambah acara baru:
//   1. buat dunianya di js/world/ (pakai perkakas di world/festival.js) dan daftarkan di THEMES
//      (world/room.js) dengan `event: true`
//   2. tambah baju bersama di EVENT_LOOKS (dog/breeds.js), kejutannya di EVENT_EGGS (eggs.js),
//      dan kata-kata warganya di lines.js
//   3. tambah satu baris di EVENTS
//
// Tanggalnya ditulis dengan salah satu cara:
//   - tanggal tetap: `from` dan `to`, boleh melewati pergantian tahun. `peak` berisi hari utamanya.
//   - tanggal yang berpindah: `dates` berisi hari pertama tiap tahun. Acara dimulai `before` hari
//     sebelumnya dan selesai `after` hari sesudahnya. `peak` berisi jarak hari utama dari tanggal itu.
// Tahun yang tidak ada di `dates` dilewati, jadi daftarnya perlu ditambah sebelum 2033.
//
// Mencoba acara di luar tanggalnya: buka situs dengan ?acara=natal (atau imlek, lebaran, dan lainnya)

/** Urutannya penting: kalau hari utama dua acara jatuh bersamaan, yang lebih atas yang dipakai. */
export const EVENTS = [
  {
    id: 'lebaran',
    label: 'Lebaran',
    theme: 'lebaran',
    // Perkiraan 1 Syawal di Indonesia. Tanggal pastinya ditetapkan lewat sidang isbat dan bisa bergeser
    // satu hari, jadi hari utamanya dibuat longgar dan daftar ini sebaiknya dicek lagi tiap tahun.
    dates: { 2027: [3, 10], 2028: [2, 27], 2029: [2, 15], 2030: [2, 5], 2031: [1, 25], 2032: [1, 14] },
    before: 7,
    after: 14,
    peak: [-1, 2],
    sign: '#1f6a52',
    door: { leafColor: 0x1f7a5c, wreath: false },
    lookLabel: 'Semua pakai baju Lebaran',
    invite: 'Di luar sedang Lebaran! Ketuk pintu hijau di dekat sofa untuk keluar.',
    welcome: 'Selamat Idul Fitri, mohon maaf lahir dan batin! Semua benda bisa diketuk, coba meja opor dan mobil mudiknya.',
  },
  {
    id: 'imlek',
    label: 'Imlek',
    theme: 'imlek',
    // Tahun Baru Imlek, sama di kalender Tionghoa mana pun. Cap Go Meh tepat 14 hari sesudahnya.
    dates: { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11] },
    before: 7,
    after: 14,
    peak: [-1, 1],
    sign: '#8f1a24',
    door: { leafColor: 0xc8232c, wreath: false },
    lookLabel: 'Semua pakai baju Imlek',
    invite: 'Di luar sedang Imlek! Ketuk pintu merah di dekat sofa untuk keluar.',
    welcome: 'Selamat datang di Kampung Imlek! Semua benda bisa diketuk, coba barongsai dan naganya.',
  },
  {
    id: 'adha',
    label: 'Idul Adha',
    // Memakai Kampung Lebaran, ditambah kambing. Perkiraan 10 Zulhijah di Indonesia; cek lagi tiap tahun.
    theme: 'lebaran',
    dates: { 2027: [5, 17], 2028: [5, 5], 2029: [4, 24], 2030: [4, 13], 2031: [4, 2], 2032: [3, 22] },
    before: 3,
    after: 4,
    peak: [-1, 3],
    sign: '#2f6a3a',
    door: { leafColor: 0x2f7d46, wreath: false },
    lookLabel: 'Semua pakai baju hari raya',
    invite: 'Di luar sedang Idul Adha! Ketuk pintu hijau di dekat sofa untuk keluar.',
    welcome: 'Selamat Idul Adha! Hati-hati, kambingnya suka kabur. Coba ketuk kambingnya.',
  },
  {
    id: 'natal',
    label: 'Natal',
    theme: 'natal',
    from: [12, 1],
    to: [1, 6],
    peak: [[12, 24], [12, 26]],
    sign: '#a32630',
    door: { leafColor: 0xb8322c, wreath: true },
    lookLabel: 'Semua pakai baju Natal',
    invite: 'Di luar sedang Natal! Ketuk pintu merah di dekat sofa untuk keluar.',
    welcome: 'Selamat datang di Desa Natal! Semua benda bisa diketuk, coba Santa dan kereta saljunya.',
  },
  {
    id: 'paskah',
    label: 'Paskah',
    theme: 'paskah',
    // Minggu Paskah menurut kalender Gregorian.
    dates: { 2027: [3, 28], 2028: [4, 16], 2029: [4, 1], 2030: [4, 21], 2031: [4, 13], 2032: [3, 28] },
    before: 14,
    after: 7,
    peak: [-2, 1],
    sign: '#4d8a3c',
    door: { leafColor: 0x6fb056, wreath: false },
    lookLabel: 'Semua pakai baju Paskah',
    invite: 'Di luar sedang Paskah! Ketuk pintu hijau di dekat sofa untuk keluar.',
    welcome: 'Selamat Paskah! Ada sepuluh telur tersembunyi. Cari, yuk!',
  },
  {
    id: 'merdeka',
    label: '17 Agustus',
    theme: 'merdeka',
    from: [8, 1],
    to: [8, 31],
    peak: [[8, 17], [8, 17]],
    sign: '#c8202c',
    door: { leafColor: 0xb8303a, wreath: false },
    lookLabel: 'Semua pakai baju merah putih',
    invite: 'Di luar ada lomba 17 Agustus! Ketuk pintu merah di dekat sofa untuk keluar.',
    welcome: 'Merdeka! Lomba sudah dimulai. Ketuk panjat pinang atau balap karung.',
  },
  {
    id: 'valentine',
    label: 'Valentine',
    theme: 'valentine',
    from: [2, 7],
    to: [2, 15],
    peak: [[2, 14], [2, 14]],
    sign: '#b12c48',
    door: { leafColor: 0xd94a66, wreath: false },
    lookLabel: 'Semua pakai baju Valentine',
    invite: 'Di luar sedang Hari Kasih Sayang! Ketuk pintu merah muda di dekat sofa untuk keluar.',
    welcome: 'Selamat datang di Taman Kasih Sayang! Semua benda bisa diketuk, coba kotak suratnya.',
  },
];

const dayNumber = (year, [month, day]) => Math.round(Date.UTC(year, month - 1, day) / 864e5);

/** Rentang acara yang dimulai pada `year`, dalam nomor hari. null kalau tahun itu tidak ada. */
function spanIn(event, year) {
  if (event.dates) {
    if (!event.dates[year]) return null;
    const first = dayNumber(year, event.dates[year]);
    return { start: first - event.before, end: first + event.after, peak: event.peak.map((offset) => first + offset) };
  }
  const start = dayNumber(year, event.from);
  const end = dayNumber(year, event.to);
  return { start, end: end >= start ? end : dayNumber(year + 1, event.to), peak: event.peak.map((day) => dayNumber(year, day)) };
}

/**
 * Acara pada tanggal tertentu, atau null. Kalau beberapa acara berbarengan:
 *   1. acara yang sedang hari utamanya menang; kalau dua-duanya hari utama, ikut urutan EVENTS
 *   2. kalau tidak ada yang hari utama, acara yang rentangnya lebih pendek menang
 *   3. kalau sama panjang, yang hari utamanya paling dekat menang
 * Jadi Valentine yang cuma seminggu muncul di tengah Imlek, tapi mengalah pada hari Imlek dan Lebaran.
 */
export function eventOn(date) {
  const year = date.getFullYear();
  const today = dayNumber(year, [date.getMonth() + 1, date.getDate()]);
  const running = EVENTS.flatMap((event) => {
    const span = [year, year - 1, year + 1].map((y) => spanIn(event, y)).find((s) => s && today >= s.start && today <= s.end);
    if (!span) return [];
    const [first, last] = span.peak;
    return [{ event, length: span.end - span.start, distance: Math.max(first - today, today - last, 0) }];
  });
  const main = running.find((item) => item.distance === 0);
  if (main) return main.event;
  running.sort((a, b) => a.length - b.length || a.distance - b.distance);
  return running[0]?.event ?? null;
}

let cached;
/** Acara yang sedang berlangsung, atau null. Dihitung sekali per kunjungan supaya pintu dan menu selalu cocok. */
export function currentEvent() {
  if (cached === undefined) {
    const forced = new URLSearchParams(location.search).get('acara');
    cached = forced ? EVENTS.find((event) => event.id === forced) ?? null : eventOn(new Date());
  }
  return cached;
}
