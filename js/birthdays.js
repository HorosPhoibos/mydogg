// Ulang tahun keluarga. Hanya tanggal dan bulan: kode situs ini bisa dilihat siapa saja, jadi tahun lahir tidak ditulis.
// Mencoba di luar tanggalnya: buka situs dengan ?ultah=mama (atau bapak, josh, muel, uti).

export const BIRTHDAYS = [
  { id: 'bapak', name: 'Bapak', month: 5, day: 13 },
  { id: 'uti', name: 'Ka Uti', month: 7, day: 8 },
  { id: 'mama', name: 'Mama', month: 7, day: 22 },
  { id: 'josh', name: 'Bang Josh', month: 10, day: 17 },
  { id: 'muel', name: 'Bang Muel', month: 11, day: 6 },
];

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const birthdayDate = ({ day, month }) => `${day} ${MONTHS[month - 1]}`;

/** Yang berulang tahun hari ini, atau null. */
export function birthdayToday(now = new Date(), peek = null) {
  return BIRTHDAYS.find((b) => b.id === peek) ?? BIRTHDAYS.find((b) => b.day === now.getDate() && b.month === now.getMonth() + 1) ?? null;
}

/** Yang paling dekat berulang tahun, dihitung mulai hari ini. */
export function nextBirthday(now = new Date()) {
  const key = (now.getMonth() + 1) * 100 + now.getDate();
  return BIRTHDAYS.find((b) => b.month * 100 + b.day >= key) ?? BIRTHDAYS[0];
}
