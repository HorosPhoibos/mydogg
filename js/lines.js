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
