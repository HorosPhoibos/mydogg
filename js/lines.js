// Kata-kata yang muncul di gelembung obrolan. Ubah sesuka hati di sini.

export const LINES = {
  kitty: ['Aku paling putih, kan?', 'Elus aku dong', 'Rebahan dulu ah', 'Bulu ini butuh perawatan', 'Tadi ada yang panggil?'],
  jenges: ['Keritingku asli lho', 'Ayo joget!', 'Ada yang bawa camilan?', 'Rapi kan aku hari ini?', 'Salim dulu dong'],
  gemoy: ['Aku gemoy, bukan gendut', 'Badanku panjang, kakiku santai', 'Bolanya mana?', 'Jalan pelan-pelan aja', 'Lihat kaki kodokku'],
  pompom: ['Aku yang paling tinggi', 'Loncengku bunyi nggak?', 'Surai ini mahal lho', 'Ayo main kejar-kejaran', 'Kupingku tegak terus'],
  mama: ['Sudah makan belum?', 'Jangan rebutan ya', 'Pinter semuanya!', 'Sini, Mama elus', 'Bulunya rapi banget'],
  bapak: ['Kuenya buat nanti ya', 'Ayo jalan-jalan', 'Siapa gigit sandal Bapak?', 'Yang nurut dapat kue', 'Pelan-pelan, jangan lari'],
};

/** Obrolan warga dunia acara. */
Object.assign(LINES, {
  santa: ['Ho ho ho!', 'Siapa yang sudah jadi anjing baik?', 'Kuenya enak, boleh minta lagi?', 'Malam ini kita terbang jauh', 'Kadonya sudah kubungkus semua'],
  elfHijau: ['Tok tok tok, hampir jadi', 'Catnya jangan disentuh dulu', 'Santa, mainannya siap!'],
  elfMerah: ['Pita merah atau pita emas ya?', 'Satu kado lagi!', 'Dengar, loncengnya bunyi'],
  rudolf: ['Hidungku terang, kan?', 'Ada wortel?', 'Aku yang paling depan lho'],
  snowman: ['Jangan dekat-dekat api ya', 'Hari ini dinginnya pas', 'Topiku keren, kan?'],
  gingerman: ['Kejar aku!', 'Lari, lari, lari!'],
});

Object.assign(LINES, {
  engkong: ['Semoga semua panjang umur', 'Sini, duduk dekat Engkong', 'Tehnya masih hangat'],
  popo: ['Sudah makan belum?', 'Tambah lagi kuenya', 'Cucuku sudah besar-besar'],
  abeng: ['Dung dung cek!', 'Barongsainya siap menari', 'Gongnya di sebelah sana'],
  meimei: ['Lampionnya cantik ya', 'Aku mau lihat kembang api', 'Boleh elus anjingnya?'],
  barongsai: ['Ketuk aku, aku menari!', 'Grrr, tapi ramah', 'Kakiku ada empat lho'],
  liong: ['Mana mutiaraku?', 'Badanku paling panjang', 'Ayo terbang lagi'],
  shio: ['Tahun ini giliranku', 'Semoga tahunmu baik'],
  bakpao: ['Hangat di sini', 'Jangan buka tutupnya'],
  panda: ['Nyam, bambu', 'Guling lagi ah'],
  kelinciBulan: ['Dari sini semua kelihatan'],
});

export const pick = (list) => list[Math.floor(Math.random() * list.length)];

Object.assign(LINES, {
  nenek: ['Sini, duduk dekat Nenek', 'Ramai begini Nenek senang', 'Cucu Nenek sudah besar'],
  pakRt: ['Mohon maaf lahir dan batin', 'Kampung kita rapi ya', 'Silakan, silakan'],
  buTini: ['Cicip nastarnya dulu', 'Mohon maaf lahir dan batin', 'Resepnya rahasia, hihi'],
  udin: ['Dug dug dug!', 'Aku puasanya penuh lho', 'Kembang apinya di sebelah sana'],
  siti: ['Bajunya bagus tidak?', 'Ketupatnya mirip bintang', 'Boleh elus anjingnya?'],
  oyen: ['Meong', 'Atapnya hangat'],
  ayam: ['Petok!', 'Petok petok'],
});

Object.assign(LINES, {
  oma: ['Duduk sini, temani Oma', 'Hangat ya sore ini', 'Jangan lupa peluk Mama'],
  opa: ['Bunga ini untuk Oma', 'Dansa sekali lagi?', 'Keluarga itu harta'],
  rara: ['Mawarnya wangi!', 'Siapa mau bunga?', 'Aku sayang semua anjing'],
  doni: ['Kartunya kugambar sendiri', 'Bianglalanya tinggi sekali', 'Gemoy lucu banget'],
  cupid: ['Siapa mau dipeluk?', 'Panahku empuk kok'],
  angsa: ['Airnya segar', 'Kami berenang berdua'],
  lebah: ['Bzzz', 'Sibuk mengumpulkan madu'],
  lovebird: ['Cit cit', 'Cuit, sayang'],
  balonUdara: ['Halo di bawah sana!', 'Anginnya pelan'],
});

Object.assign(LINES, {
  paman: ['Wortelnya siap panen', 'Tanahnya gembur sekali', 'Awas kaki, ada bibit'],
  nina: ['Catku tinggal sedikit', 'Telurnya cantik ya', 'Ada telur di mana lagi ya?'],
  tobi: ['Anginnya pas!', 'Layang-layangku tidak takut tinggi', 'Lari, Pompom!'],
  bibi: ['Selamat Paskah', 'Bunganya mekar semua', 'Rotinya baru matang'],
  kelinci: ['Hop hop!', 'Rahasia, telurnya ada sepuluh', 'Wortel, wortel'],
  indukAyam: ['Petok petok', 'Ayo, jangan tertinggal'],
  domba: ['Mbeee', 'Rumputnya manis'],
  tikus: ['Cit cit', 'Siapa di luar?'],
});

Object.assign(LINES, {
  rudi: ['Merdeka!', 'Lomba berikutnya segera dimulai', 'Ayo, mana suaranya?'],
  yati: ['Es campur, gorengan!', 'Silakan, masih hangat', 'Utang boleh, lupa jangan'],
  jali: ['Kring kring', 'Becak, becak!', 'Santai, yang penting sampai'],
  ucok: ['Nyam, kerupuk', 'Aku pasti menang', 'Merdeka!'],
  wati: ['Ayo semangat!', 'Lihat topi kertasku', 'Hore!'],
  timAnjing: ['Guk! Siap menarik', 'Jangan lepas talinya'],
});

// ---------- Tamu di luar rumah ----------
Object.assign(LINES, {
  josh: ['Mantap!', 'Siapa mau main bola?', 'Enak ya nongkrong ramai-ramai', 'Anjing-anjing sehat semua?'],
  muel: ['Es tehnya segar', 'Sebentar, habiskan minum dulu', 'Nongkrong dulu, santai', 'Ada gorengan nggak ya?'],
  uti: ['Lucu banget, kufoto ya', 'Betah deh di sini', 'Pompom, lihat sini!', 'Nanti fotonya kukirim ke grup'],
});

/** Obrolan berdua. `who` urutan pembicaranya, kalimatnya bergantian mulai dari yang pertama. */
export const TALKS = [
  { who: ['josh', 'muel'], say: ['Muel, es tehnya masih ada?', 'Tinggal esnya, Bang Josh', 'Tehnya ke mana?', 'Sudah aman di perut'] },
  { who: ['josh', 'muel'], say: ['Lomba lari yuk', 'Boleh, aku jadi jurinya', 'Curang!', 'Juri juga capek, tahu'] },
  { who: ['muel', 'josh'], say: ['Gemoy makin panjang ya?', 'Bukan panjang, itu bonus'] },
  { who: ['josh', 'uti'], say: ['Ka Uti, fotoin aku dong', 'Sudah kok', 'Mana? Kok isinya Kitty semua?', 'Kitty lebih siap difoto'] },
  { who: ['uti', 'josh'], say: ['Bang Josh, gaya fotonya jempol terus', 'Sudah dari lahir'] },
  { who: ['muel', 'uti'], say: ['Jenges mirip brokoli ya?', 'Brokoli cokelat', 'Jangan keras-keras, dia dengar'] },
  { who: ['uti', 'muel'], say: ['Bang Muel, kacamatanya berembun', 'Pantesan semua kelihatan ganteng'] },
  { who: ['uti', 'mama'], say: ['Ma, fotonya bagus nih', 'Mana? Kirim ke grup ya', 'Sudah, Ma'] },
  { who: ['muel', 'mama'], say: ['Ma, ada makanan?', 'Ada. Cuci tangan dulu', 'Siap, laksanakan!'] },
  { who: ['josh', 'mama'], say: ['Mama capek? Duduk sini', 'Nggak, Mama senang ramai begini'] },
  { who: ['josh', 'bapak'], say: ['Pak, kuenya masih?', 'Masih, tapi dijaga Gemoy', 'Berarti sudah habis'] },
  { who: ['muel', 'bapak'], say: ['Pak, tukar kue sama es teh?', 'Setuju. Es tehnya dulu', 'Kuenya dulu dong, Pak'] },
  { who: ['uti', 'bapak'], say: ['Pak, senyum! Satu, dua...', 'Bapak sudah senyum dari tadi', 'Oh, kumisnya yang nutupin'] },
];

/** Jawaban saat tamu diketuk. */
export const GREETINGS = {
  josh: ['Mantap!', 'Halo! Bang Josh di sini', 'Bola? Siap, kulempar ya!'],
  muel: ['Tos dulu!', 'Halo! Mau es teh?', 'Seger banget, seriusan'],
  uti: ['Senyum! Satu, dua, tiga', 'Halo! Sini kufoto', 'Bagus! Sekali lagi ya'],
  bervy: ['Guk! Kebun aman!', 'Guk! Jangan berisik, lagi ngintai', 'Guk guk! Oklat, siaga!'],
  oklat: ['Guk! Eh, tadi mau apa ya?', 'Guk! Aku juga penjaga lho', 'Guk! Itu ekor siapa?'],
};

/** Percakapan Bervy dan Oklat. Mereka selalu berdua. */
export const GUARD_LINES = {
  patrol: [['Lapor, pagar aman', 'Pagar yang mana?'], ['Bau mencurigakan...', 'Itu bau aku'], ['Semua aman', 'Aman juga! Eh, apanya?']],
  post: [['Yang fokus jaganya', 'Fokus apa?'], ['Kita penjaga kebun', 'Keren ya kita'], ['Ada yang lewat?', 'Ada, kamu']],
  house: [['Rumahnya adem ya', 'Sofanya empuk tuh'], ['Kita jaga dari dalam', 'Jaga camilan maksudnya'], ['Boleh naik sofa?', 'Jangan, nanti dimarahin Mama']],
  tail: [['Kamu ngapain sih?', 'Ekorku ngikutin aku!']],
  nap: [['Gantian jaga ya', 'Zzz...']],
  spot: { burung: ['Ssst... ada burung', 'Mana? Mana?'], kucing: ['Ssst... kucing oren', 'Wah, musuh bebuyutan'], tikus: ['Ssst... ada tikus', 'Kecil banget musuhnya'] },
  caught: [['Dapat!', 'Is dead!'], ['Kena!', 'Is dead, haha'], ['Misi selesai', 'Is dead. Aku yang tangkap!']],
bored: [['Mau dimakan?', 'Nggak, cuma iseng'], ['Terus ini diapain?', 'Tinggal aja, yuk'], ['Kamu lapar?', 'Nggak. Yuk cari lagi']],
  /** Protes orang di sekitar yang melihat kejadiannya. */
  scold: ['Parah! Nggak dimakan pula', 'Astaga, Oklat! Bervy!', 'Ya ampun, kasihan...', 'Kalian ini penjaga atau preman?', 'Sudah dikasih makan juga!'],
  missed: [['Yah, kabur', 'Besok lagi deh'], ['Awas ya, balik sini!', 'Iya, balik sini dong'], ['Oklat, kamu berisik', 'Aku cuma bilang halo']],
};
