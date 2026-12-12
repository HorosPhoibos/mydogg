// Kalender acara. Saat sebuah acara berlangsung, pintu di Rumah membuka ke dunianya,
// tombol dunianya muncul, dan semua tokoh ganti baju saat pertama kali masuk.
//
// Menambah acara baru, misalnya Paskah:
//   1. buat dunianya di js/world/ dan daftarkan di THEMES (world/room.js) dengan `event: true`
//   2. tambah baju bersama di EVENT_LOOKS (dog/breeds.js) dan kejutannya di EVENT_EGGS (eggs.js)
//   3. tambah satu baris di EVENTS, dengan tanggal mulai dan selesai
// Untuk hari raya yang tanggalnya berpindah tiap tahun, isi `dates` per tahun, bukan `from` dan `to`.
//
// Mencoba acara di luar tanggalnya: buka situs dengan ?acara=natal

export const EVENTS = [
  {
    id: 'natal',
    label: 'Natal',
    theme: 'natal',
    from: [12, 1],
    to: [1, 6],
    sign: '#a32630',
    door: { leafColor: 0xb8322c, wreath: true },
    lookLabel: 'Semua pakai baju Natal',
    invite: 'Di luar sedang Natal! Ketuk pintu merah di dekat sofa untuk keluar.',
    welcome: 'Selamat datang di Desa Natal! Semua benda bisa diketuk, coba Santa dan kereta saljunya.',
  },
];

const dayOf = ([month, day]) => month * 100 + day;

/** Apakah acara berlangsung pada tanggal ini. Rentang boleh melewati pergantian tahun. */
function isOn(event, date) {
  const today = dayOf([date.getMonth() + 1, date.getDate()]);
  const range = event.dates ? event.dates[date.getFullYear()] : [event.from, event.to];
  if (!range) return false;
  const [from, to] = range.map(dayOf);
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}

export function eventOn(date) {
  return EVENTS.find((event) => isOn(event, date)) ?? null;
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
