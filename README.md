# Jovi Dog

Kitty, Jenges, Gemoy, Pompom, Mama, dan Bapak dalam wujud boneka rajut 3D yang bisa diajak main langsung di browser.
Situs ini statis: tidak perlu Node, tidak perlu proses build, dan tidak perlu server khusus.

Alamat situs: <https://jovidog.my.id/>

## Domain jovidog.my.id

Situs memakai domain sendiri. Berkas `CNAME` berisi nama domainnya, jangan dihapus. Record DNS di IDCloudHost, semuanya dengan **Proxy mati** dan TTL 15 menit:

| Tipe | Nama | Nilai |
| --- | --- | --- |
| A | @ dan www | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 |

Alamat lama di `github.io` otomatis mengarah ke domain ini. Domain perlu diperpanjang setiap 12 Desember di portal IDCloudHost.

## Menerbitkan ke GitHub Pages

1. Buat repository baru di [github.com/new](https://github.com/new), misalnya bernama `mydogg`, dan pilih **Public**.
2. Di halaman repository, klik **Add file → Upload files**.
3. Buka folder `mydogg-rajut`, pilih semua isinya, lalu tarik ke halaman GitHub.
   Yang diunggah adalah isi foldernya, sehingga `index.html` berada di paling atas.
4. Klik **Commit changes**.
5. Buka **Settings → Pages**. Pada **Branch**, pilih `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu sekitar satu menit. Alamat situsnya: `https://NAMA-AKUN-KAMU.github.io/mydogg/`

Finder di Mac menyembunyikan file `.nojekyll` dan `.gitignore`. Tekan `Cmd + Shift + .` di Finder supaya keduanya terlihat dan ikut terunggah. Situs tetap berjalan kalau keduanya tertinggal.

Kalau lebih suka lewat Terminal:

```bash
cd mydogg-rajut
```

```bash
git init -b main
```

```bash
git add .
```

```bash
git commit -m "Situs Jovi Dog"
```

```bash
git remote add origin https://github.com/NAMA-AKUN-KAMU/mydogg.git
```

```bash
git push -u origin main
```

Lalu aktifkan Pages seperti langkah 5 di atas.

## Mencoba di komputer sendiri

Buka lewat server lokal, karena browser memblokir modul JavaScript kalau `index.html` dibuka langsung dengan klik dua kali.

```bash
cd mydogg-rajut && python3 -m http.server 4173
```

Setelah itu buka <http://localhost:4173>.

## Biar cantik saat dibagikan di WhatsApp

Judul, deskripsi, dan gambar pratinjau diatur di bagian `<head>` pada `index.html`. Gambarnya `photos/jovi-dog-keluarga.jpg` (1200 x 630, sebaiknya di bawah 300 KB) dan harus ditulis dengan alamat lengkap, karena WhatsApp hanya bisa menampilkan gambar dari alamat seperti itu. WhatsApp menyimpan pratinjau lama di HP pengirim; kalau pratinjaunya belum berubah, kirim alamatnya dengan tambahan `?v=2` di belakang.

## Yang bisa dilakukan

- **Rumah:** ruang tamu luas dengan sofa, TV, rak buku, jendela, dan foto anjing asli di dinding. Anjing bisa disuruh **Naik sofa**, Mama dan Bapak bisa **Duduk di sofa**. Ketuk TV untuk ganti saluran, ketuk mainan supaya anjing terpilih datang bermain.
- **Bulan:** dataran luas berkawah dengan roket, bumi, dan Saturnus di langit. Semua tokoh memakai helm astronaut, dan karena gravitasinya rendah, lompatannya jauh lebih tinggi.
- **Tokoh terpilih diam:** tokoh yang sedang dipilih atau disentuh langsung berhenti dan hanya bergerak kalau disuruh. Tokoh lain tetap jalan-jalan sendiri dengan santai.

- **Foto keluarga:** semua berkumpul dan melihat ke kamera, ada hitung mundur, lalu fotonya bisa disimpan atau dibagikan. Gayanya acak: gagah untuk laki-laki (jempol, dua jari, tangan bersilang, pamer otot), imut untuk perempuan (dua jari, hati, pegang pipi). Tombol **Ganti gaya** mengacak lagi, saat hitung mundur maupun dari hasil fotonya. Daftar gayanya `PHOTO_POSES` di `js/people/people.js`. Baju yang sedang dipakai ikut terfoto.
- **Kalender keluarga:** kalender rajut tergantung di dinding Rumah (juga ada di menu **Main**). Semua acara bisa dirayakan lagi kapan saja, termasuk Hari Ibu dan ulang tahun. Tiap acara yang sudah dirayakan dapat stempel tapak kaki; kalau semuanya terkumpul, seisi rumah ikut merayakan. Isinya diatur di `js/calendar.js`.
- **Hari istimewa keluarga:** di tanggalnya, kejutannya mulai sendiri begitu masuk situs. Semua diatur di `SPECIAL_DAYS` di `js/calendar.js`.
  - **Hari Ibu (22 Desember):** semua berkumpul di Rumah, Mama memeluk buket bunga, lalu terbuka surat untuk Mama (`LETTERS`). Coba dengan `?hari=ibu`.
  - **Hari Ayah (12 November):** Bapak memancing di kolam Taman ditemani semua, dan yang tersangkut malah sandal. Lalu terbuka surat untuk Bapak (`FATHERS_LETTERS`). Coba dengan `?hari=ayah`.
  - **Hari Kartini (21 April):** Mama pakai kebaya, Bapak beskap dan blangkon, anjing-anjing pakai blangkon kecil, lalu satu per satu berjalan seperti peragaan busana. Coba dengan `?hari=kartini`.
- **Tamu main ke Rumah:** kira-kira 4 dari 10 kali masuk Rumah, Bang Josh, Bang Muel, dan Ka Uti datang dan duduk lesehan di pojok, dan Bervy serta Oklat ikut jalan-jalan di dalam (tanpa berburu). Coba dengan `?tamu`.
- **Hujan sungguhan:** kalau di Depok sedang hujan, di Taman juga hujan, lengkap dengan genangan air dan kodok yang berteduh di bawah daun talas. Datanya dari Open-Meteo, letaknya dibulatkan ke tingkat kota (`js/weather.js`). Coba dengan `?hujan`.
- **Pesta:** pilih siapa yang dirayakan. Yang ulang tahun berdiri di tengah membawa kue di bawah papan namanya, semua pakai topi pesta, konfeti turun, dan lagu ulang tahun berbunyi. Pesta untuk Bang Josh, Bang Muel, dan Ka Uti diadakan di Taman.
- **Hari ulang tahun:** di tanggalnya, pesta mulai sendiri begitu situs dibuka, dan judul foto keluarganya jadi ucapan selamat. Tanggalnya ada di `js/birthdays.js`, hanya tanggal dan bulan karena kode ini bisa dilihat umum. Mencobanya: `?ultah=mama` (atau `bapak`, `josh`, `muel`, `uti`).
- **Gelembung obrolan:** tokoh berceloteh sendiri. Kata-katanya bisa diubah di `js/lines.js`.
- **Musik dan suara:** bisa dimatikan di bagian bawah panel.

- **Elus:** pilih anjing, tekan **Elus dari dekat**, lalu gosok dengan mouse atau jari. Lima hati penuh membuatnya guling-guling.
- **Mata mengikuti kursor:** semua tokoh melirik ke arah kursor, paling jelas di mode Elus.
- **Pencet hidung:** satu kali kaget, dua kali kesal, tiga kali marah dan menggonggong, lalu ngambek sebentar.
- **Mama dan Bapak:** pilih satu anjing atau semuanya, lalu suruh datang, duduk, salaman, atau menggonggong di depan mereka. Mereka juga bisa mengelus anjing, joget, kasih jempol, dan mengeluarkan kue ulang tahun.
- **Taman luas:** pilih **Taman**, lalu ketuk rumput untuk mengajak tokoh ke sana. Tombol panah atau WASD juga bisa, dan kamera mengikuti tokoh yang dipilih.
- **Main di ruangan:** ketuk selimut untuk melempar bola benang, lalu anjing terdekat akan mengejarnya.
- **Tingkah dan baju:** semua tokoh punya lemari sendiri: baju, kalung, topi, dan kacamata. Anjing juga bisa memakai jubah, sayap, atau ransel.
- **Bicara:** tekan **Bicara**, lalu ucapkan sesuatu. Anjing mengulanginya dengan nada lebih tinggi. Rekaman hanya diproses di browser dan tidak dikirim ke mana pun.
- **Kerah renda baru:** baju sehari-hari keempat anjing sejak akhir 2026, ditiru dari kerah rajut asli mereka: tepi putih bergelombang dan tali berpita di depan. Kitty pink dan Jenges biru sesuai foto, Gemoy hijau dan Pompom ungu (dengan loncengnya) sebagai pasangan. Semua warna ada di tab Baju, bagian Leher.
- **Foto asli:** lihat foto anjing dan pakai baju yang sama seperti di foto. Foto Mama, Bapak, Bang Josh, Bang Muel, Ka Uti, Bervy, dan Oklat tidak ikut terunggah, yang tampil hanya boneka rajutnya.

## Tamu di luar rumah

Bang Josh, Bang Muel, dan Ka Uti hanya muncul di luar Rumah: Taman, Bulan, dan semua dunia acara. Mereka tidak bisa dipilih dan beraktivitas sendiri: duduk di tikar, ngobrol, minum es teh, melempar bola, mengelus anjing, memotret, dan joget. Bajunya mengikuti dunianya. Ketuk mereka untuk menyapa. Mereka ikut foto keluarga, pesta, dan disko.

Bervy dan Oklat adalah penjaga kebun. Mereka tinggal di Taman dan sesekali main ke Rumah, selalu berdua, dan tidak ikut main dengan empat anjing lain. Hobinya berburu burung, kucing, dan tikus. Yang tertangkap rebah bermata X dan arwah kecilnya terbang. Tidak dimakan, cuma ditinggal, jadi orang di sekitar protes. Ketuk hewannya sebelum tertangkap untuk menyelamatkannya.

Peluang tertangkapnya ada di `CATCH` pada `js/dog/guards.js`, dan obrolan semua tamu ada di `js/lines.js`.

## Permainan (tombol Main)

| Permainan | Isinya |
| --- | --- |
| Petak umpet | Layar menutup sebentar, anjing bersembunyi di balik meja, pohon, roket, dan lainnya. Ketuk mereka secepat mungkin. Kalau lama, salah satu menggonggong memberi petunjuk. Rekor tercepat tersimpan. |
| Peragaan busana | Anjing tampil satu per satu dengan baju dan aksesori acak di bawah sorot lampu, Mama dan Bapak bertepuk tangan. Baju dari peragaan tetap dipakai sesudahnya. |
| Joget disko | Ruangan meredup, bola disko berputar, lampu warna-warni menyapu lantai, semua berjoget. |
| Hujan di taman | Pindah ke Taman, hujan turun, semua orang membuka payung, anjing berteduh, lalu mengibaskan badan dan pelangi muncul. |
| Pesta ulang tahun | Pilih siapa yang dirayakan. Topi pesta, kue berlilin, konfeti, dan lagu ulang tahun. |

Tombol **Berhenti** menghentikan permainan kapan saja. Mengganti dunia juga menghentikannya dengan rapi.

Di luar permainan, anjing juga bermain sendiri: kejar-kejaran, saling mengendus, atau ikut tidur kalau temannya tidur.

## Pasukan Tapak: Krisis Benang Kusut

Profesor Meong, kucing ilmuwan, mengurai dunia rajut benang demi benang. Beberapa detik setelah masuk Rumah, TV menyala merah bertuliskan **SIARAN DARURAT** dan tanda seru melompat di atasnya. Ketuk TV-nya untuk menonton narasi pembuka, lalu pilih **Berangkat!** untuk masuk ke **Kota Benang** lewat layar TV. Untuk pulang, ketuk rumah anjing bercahaya di Kota Benang. Coba dengan `?siaran` supaya siarannya muncul lebih cepat. Di sana anjing-anjing otomatis memakai baju hero, dan baju biasanya kembali saat pulang.

| Pahlawan | Gaya | Jurus |
| --- | --- | --- |
| Kitty, *Kapten Kapas* | Satu-satunya yang terbang: melayang seperti kapas, kaki menjuntai, terbang mendatar saat menyerang | **Rebahan Super:** perisai, serangan musuh tinggal separuh dan diarahkan ke Kitty |
| Jenges, *Si Kribo* | Tidak terbang, melompat tinggi dengan bulu per | **Badai Keriting:** tiga pukulan beruntun |
| Gemoy, *Gemoy Raksasa* | Tidak terbang, badannya memanjang seperti karet | **Pelukan Gemoy:** memulihkan semua dan membangunkan yang pingsan |
| Pompom, *Kilat Pom* | Tidak terbang, berlari secepat kilat meninggalkan jejak percikan, paling cepat jalan duluan | **Petir Bulu:** menyetrum semua musuh |

Pertarungannya bergiliran. Tiap giliran pilih **Serang**, **Jurus** (memakai semangat, titik oranye), **Bertahan**, atau **Panggil**. Setiap bantuan hanya bisa dipanggil sekali per tahap:
- Gonggongan Bervy membuat musuh gemetar.
- Seruduk Oklat menyeruduk semua musuh, tapi kadang dia malah kabur.
- Omelan Mama adalah jurus pamungkas.

Musuh punya kelemahan. Contohnya, drone dan Kurir Oren Kilat lemah terhadap petir. Setiap serangan punya efek: bintang benturan, sambaran petir, gumpalan kapas, ikal bulu, hati, dan cipratan air got. Saat bos muncul, wajahnya tampil besar di layar dan lagunya berganti menjadi lagu bos.

**Tahap 1: Kompleks Perumahan** berisi tiga misi penyelamatan:
1. Bang Muel dikeroyok kotak paket. Setelah diselamatkan, es tehnya memulihkan semua pahlawan.
2. Bang Josh diserang drone paket. Setelah diselamatkan, sorakannya menambah semangat.
3. Bos Kurir Oren Kilat menyandera Ka Uti dan kameranya. Setelah menang, Ka Uti memotret para pahlawan.

**Tahap 2: Selokan** terbuka setelah Tahap 1 dimenangkan. Ketuk papan hijau TAHAP 2 di Kota Benang:
1. Oklat terjebak tikus got. Selama ditawan, Oklat tidak bisa dipanggil. Setelah bebas, ia bisa dipanggil lagi.
2. Bang Josh dikerubungi kecoa terbang. Setelah diselamatkan, roti sobeknya memulihkan semua pahlawan.
3. Bos Raja Tikus Got menawan Bervy. Tiap giliran ketiga ia melancarkan **Banjir Got** ke semua pahlawan, dan saat terdesak ia memanggil dua anak buah tikus.

Hadiah: menang Tahap 1 membuka baju hero dan jubahnya, menang Tahap 2 membuka **Topeng hero** (tab Baju, bagian Kacamata). Semua bisa dipakai di dunia mana saja. Kemajuan disimpan di HP atau laptop masing-masing. Untuk mencoba hadiah tanpa bertarung, pakai `?hero-terbuka`. Tahap berikutnya (Atap dan Pagar, Kamar Mandi, Komplek Sebelah, Menara Benang) menyusul.

Lagu pertarungan, lagu bos, serta gambar Profesor Meong, Kurir Oren Kilat, dan Raja Tikus Got dibuat dengan Gemini (`audio/pahlawan*.m4a`, folder `art/`).

## Acara dan hari raya

Saat sebuah acara berlangsung, di Rumah ada pintu dengan papan ajakan. Pintu itu menuju dunia acaranya, dan semua tokoh langsung memakai baju acara. Setelah itu bajunya bebas diganti. Di luar tanggal acara, pintunya menuju Taman.

| Acara | Kapan | Alamat untuk mengintip |
| --- | --- | --- |
| Natal | 1 Desember sampai 6 Januari | `?acara=natal` |
| Imlek | 7 hari sebelum Imlek sampai Cap Go Meh | `?acara=imlek` |
| Lebaran | 7 hari sebelum sampai 14 hari sesudah 1 Syawal | `?acara=lebaran` |
| Idul Adha | 3 hari sebelum sampai 4 hari sesudah 10 Zulhijah, di Kampung Lebaran ditambah kambing yang suka kabur | `?acara=adha` |
| Valentine | 7 sampai 15 Februari | `?acara=valentine` |
| Paskah | 14 hari sebelum sampai 7 hari sesudah Minggu Paskah | `?acara=paskah` |
| 17 Agustus | 1 sampai 31 Agustus | `?acara=merdeka` |

Tanggalnya ada di `js/events.js`. Untuk mengintip acara di luar tanggalnya, tambahkan tulisan di kolom terakhir di belakang alamat situs.

Imlek, Lebaran, dan Paskah berpindah tiap tahun, jadi tanggalnya ditulis per tahun dari 2027 sampai 2032. Setelah itu daftarnya perlu ditambah. Tanggal Lebaran dan Idul Adha masih perkiraan: cocokkan dengan pengumuman pemerintah tiap tahun, lalu ubah angkanya kalau berbeda.

Kalau dua acara bertabrakan, urutannya: acara yang sedang di hari utamanya menang (misalnya hari Imlek mengalahkan Valentine), lalu acara yang masanya lebih pendek, lalu yang hari utamanya paling dekat.

Baju dan aksesori tiap acara tetap ada di lemari sepanjang tahun.

## Daftar kejutan (jangan bocorkan ke Mama dulu)

Panel menghitung berapa kejutan yang sudah ditemukan, dan hitungannya tersimpan di browser.

| Di mana | Ketuk apa | Yang terjadi |
| --- | --- | --- |
| Rumah | TV | Menyala, ganti saluran (Kartun, Bulan, Keluarga, Warna), lalu mati lagi |
| Rumah | Lampu berdiri | Lampu mati dan menyala |
| Rumah | Jendela | Gorden terbuka dan tertutup |
| Rumah | Foto di dinding | Bergoyang dan berganti foto |
| Rumah | Boneka beruang | Dipencet, berbunyi, dan bicara |
| Rumah | Rak buku | Satu buku melompat |
| Rumah | Tanaman | Bergoyang kegelian |
| Rumah | Mangkuk pink | Makanan diisi, dua anjing datang makan |
| Rumah | Bantal pink di sofa | Memantul |
| Rumah | Mainan di lantai | Anjing terpilih datang bermain |
| Taman | Pohon | Bergoyang, daun gugur, kadang apel jatuh |
| Taman | Semak | Kupu-kupu beterbangan |
| Taman | Bebek | Melompat berputar sambil berkwek |
| Taman | Kolam | Cipratan dan riak air |
| Taman | Pos Jaga | Bervy dan Oklat lari pulang dan melapor |
| Taman | Hewan yang sedang diburu | Kabur dan selamat |
| Bulan | Roket | Meluncur ke langit lalu mendarat lagi |
| Bulan | Bumi dan Saturnus | Berputar kencang |
| Bulan | Kawah | Alien kecil mengintip |
| Imlek | Barongsai, naga, gendang, gong | Menari dan berbunyi bersama |
| Imlek | Petasan, kembang api, lampion terbang | Langit penuh warna |
| Imlek | Pohon angpao, kue keranjang, teh, kue keberuntungan | Angpao terbuka, kue dan teh dibagikan, ramalan manis |
| Imlek | Dua belas shio, kolam koi, panda, pagoda | Shio tahun ini melompat, koi meloncat, panda berguling |
| Imlek | Engkong, Popo, A Beng, Mei Mei | Memberi salam Imlek |
| Lebaran | Bedug, obor, masjid di kejauhan | Bedug ditabuh, obor dan lampu menyala |
| Lebaran | Opor, ketupat, nastar, kastengel, sirup | Hidangan terbuka dan dibagikan |
| Lebaran | Amplop THR, mobil mudik, motor | Isi THR lucu, mobil membunyikan klakson, motor mengangkat ban |
| Lebaran | Rumah Nenek, sandal, kucing, ayam | Nenek menyambut, sandal melompat, kucing mengeong |
| Lebaran | Nenek, Pak RT, Bu Tini, Udin, Siti | Bersalaman dan saling memaafkan |
| Valentine | Kotak surat | Surat dari tiap anjing untuk Mama dan Bapak |
| Valentine | Air mancur cokelat, kue, mesin permen | Stroberi dicelup, kue melompat, permen keluar |
| Valentine | Angsa, beruang cupid, bianglala, balon udara | Angsa membentuk hati, panah hati terbang |
| Valentine | Kotak musik, cermin, piknik, sarang burung | Waltz kecil dan kejutan manis |
| Paskah | Sepuluh telur hias | Berburu telur: terkumpul di keranjang, hadiahnya telur emas dan topi |
| Paskah | Keranjang | Memberi petunjuk, dan menyembunyikan telur lagi kalau sudah lengkap |
| Paskah | Kelinci, sarang telur, domba, induk ayam | Melompat, menetas, dihitung, berbaris |
| Paskah | Meja lukis, kebun wortel, ulat, tulip | Motif telur berganti, wortel dicabut, ulat jadi kupu-kupu, tulip bernyanyi |
| Paskah | Gereja kecil, kincir, pelangi, matahari | Lonceng berdentang, kincir kencang, pelangi berbunyi |
| 17 Agustus | Tiang bendera | Upacara: Merah Putih naik perlahan |
| 17 Agustus | Panjat pinang | Melorot dua kali, yang ketiga dapat hadiah |
| 17 Agustus | Balap karung, tarik tambang, kerupuk, pensil dalam botol | Lomba dimulai, juaranya acak |
| 17 Agustus | Becak, odong-odong, warung, tumpeng | Becak maju, odong-odong naik turun dengan lagu, jajan di Bu Yati |
| 17 Agustus | Piala, pengeras suara, pesawat, merpati, Monas | Topi hadiah, semua joget, asap merah putih |
| Mana saja | Anjing 5 kali cepat | Kebut-kebutan memutar |
| Mana saja | Mama 3 kali cepat | Mama memanggil semua anjing, hati beterbangan |
| Mana saja | Bapak 3 kali cepat | Bapak mengeluarkan kue, konfeti turun |
| Mana saja | Tulisan Jovi Dog | Paduan suara lolongan anjing |

Tabel ini hanya memuat yang utama. Tiap dunia acara punya 26 sampai 30 kejutan, dan hampir semua bendanya bisa diketuk. Kalau semua sudah ketemu, ada perayaan kecil. Daftar lengkapnya ada di `js/eggs.js`.

## Isi folder

| Lokasi | Isi |
| --- | --- |
| `js/yarn/` | Mesin rajut: bentuk jahitan, material benang, dan penyusunan baris. `fuse.js` menyatukan bagian yang diam supaya ringan digambar |
| `js/dog/breeds.js` | Data keempat anjing dan dua penjaga kebun: warna, ukuran, dan teks |
| `js/dog/rig.js` | Merakit badan anjing dari bagian-bagian boneka |
| `js/dog/poses.js` | Semua pose dan ekspresi |
| `js/dog/steps.js` | Langkah kaki: jalan, derap, kebut, titik pijak, dan pembawaan tiap anjing (`STYLES`) |
| `js/dog/ik.js` | Tekukan dua ruas kaki dan lengan, serta pegas |
| `js/dog/dog.js` | Perpaduan gerak, kaki, telinga, dan ekor |
| `js/dog/squad.js` | Perilaku keluarga: jalan, kejar bola, dipanggil, istirahat |
| `js/dog/guards.js` | Bervy dan Oklat: pos jaga, patroli, dan berburu |
| `js/people/people.js` | Boneka orang beserta gerakannya |
| `js/people/guests.js` | Data Bang Josh, Bang Muel, dan Ka Uti: badan, rambut, dan baju tiap dunia |
| `js/people/hangout.js` | Kegiatan mereka di luar rumah |
| `js/guests.js`, `js/story.js` | Mengatur kapan tamu hadir, dan penjalan naskah kegiatannya |
| `js/dog/wardrobe.js` | Baju dan aksesori anjing |
| `js/dog/accessories.js` | Topi, kacamata, dan kalung yang dipakai bersama |
| `js/dog/crochet-collar.js` | Kerah renda bertali: bentuk lembaran, warna, dan pitanya |
| `js/world/house.js` | Rumah: sofa, TV, mainan, dinding |
| `js/world/park.js` | Taman |
| `js/world/moon.js` | Bulan |
| `js/world/christmas.js` | Desa Natal |
| `js/world/imlek.js`, `lebaran.js`, `valentine.js`, `paskah.js`, `merdeka.js` | Dunia acara. Benda-bendanya di berkas `-props.js` masing-masing |
| `js/world/festival.js`, `js/world/festival-props.js` | Bahan bersama dunia acara: rajutan, ketukan, warga, kembang api, pohon, meja |
| `js/dog/event-wear.js`, `js/people/event-wear.js` | Baju dan aksesori hari raya, serta data warga dunia acara |
| `js/birthdays.js` | Tanggal ulang tahun keluarga |
| `js/events.js` | Tanggal acara dan aturan kalau dua acara bertabrakan |
| `js/world/common.js`, `js/world/room.js` | Bahan bersama dan pengatur semua dunia |
| `js/audio.js` | Suara, musik, lagu ulang tahun, dan fitur mengulang ucapan |
| `audio/` | Lagu latar tiap dunia, dibuat dengan musik AI Gemini. Lebaran belum punya berkas, jadi lagunya dibuat langsung oleh `js/music.js` |
| `js/lines.js`, `js/bubbles.js` | Kata-kata tokoh dan gelembung obrolannya |
| `js/games.js` | Petak umpet, peragaan busana, disko, dan hujan |
| `js/calendar.js` | Kalender keluarga, stempel tapak, hari istimewa (Hari Ibu, Hari Ayah, Hari Kartini), dan suratnya |
| `js/weather.js` | Hujan sungguhan di Taman, ikut cuaca Depok |
| `js/hero/` | Pasukan Tapak: Kota Benang (`city.js`), musuh dan tahap (`enemies.js`), pertarungan (`battle.js`), kemajuan dan baju hero (`progress.js`) |
| `js/photo.js` | Bingkai Foto keluarga |
| `js/world/fx.js` | Konfeti, kupu-kupu, kunang-kunang, awan, penanda tokoh |
| `js/ui.js`, `css/style.css` | Tampilan dan tombol |
| `photos/` | Foto asli. Ganti file di sini kalau mau memakai foto lain |
| `vendor/three/` | Three.js 0.169 (lisensi MIT), disimpan lokal agar situs tidak bergantung pada CDN |

## Untuk pengembang dan agen

Situs ini punya dua mesin status utama. Keduanya bisa dibaca dari luar tanpa membuka kode.

**Mode layar** (`js/main.js`, konstanta `SCREEN`). Tepat satu yang aktif, dan tertulis di `<html data-screen="...">`.

| Mode | Arti | Keluar lewat |
| --- | --- | --- |
| `free` | Bermain bebas | — |
| `pet` | Mode Elus satu anjing | tombol Selesai, pilih tokoh lain, ganti dunia |
| `photo` | Foto keluarga: berkumpul, hitung mundur, jepret | tutup dialog foto, ganti dunia |
| `party` | Pesta ulang tahun | selesai sendiri setelah lagu, ganti dunia |
| `game` | Permainan dari menu Main; jenisnya di `<html data-game>` | tombol Berhenti, selesai sendiri, ganti dunia |

Aturannya: mode Elus boleh ditinggal kapan saja. Foto dan pesta harus selesai dulu, dan tombol lain akan memberi pesan "Tunggu … selesai dulu". Ganti dunia selalu mengakhiri mode yang sedang berjalan. Saat foto dan pesta, ketukan di kanvas diabaikan supaya barisan tidak berantakan.

**Mode otak tokoh** (`js/dog/squad.js`, konstanta `MODE`): `rest`, `go`, `turn`, `hop`, `driven`, `patting`, `eat`, `follow`. Permainan menggerakkan tokoh hanya lewat `moveTo`, `faceTo`, `perform`, dan `arrange`, sehingga aturan di bawah tetap berlaku.

- Setiap aksi baru selalu membersihkan penanda aksi sebelumnya lewat `#interrupt`.
- Lompatan naik dan turun sofa (`hop`) tidak bisa dipotong. Perintah yang datang di tengah lompatan diantre dan dijalankan setelah mendarat, jadi tidak ada tokoh yang melayang.
- Tokoh yang dipilih pengguna tidak pernah pergi sendiri. Sebelum ada yang dipilih, Kitty hanya terpilih bawaan, jadi masih bisa zoomies dengan Gemoy (`squad.chosen`).
- Kegiatan bebas tiap anjing dipilih menurut watak (`NATURE` di `squad.js`): Kitty sering rebahan, Jenges mengajak main, Gemoy mengendus, Pompom mengejar. Kegiatan berurutan dirangkai lewat `brain.next`.
- Arah pandang diatur `#lookAt`: bola, yang sedang bicara (`hear`), benda yang diketuk (`notice`), teman, lalu kursor.

**Langkah kaki** (`js/dog/steps.js`) dihitung dari perpindahan badan yang sebenarnya, bukan dari `speed`. Telapak yang menapak ditahan di lantai, jadi kaki tidak meluncur. Gayanya berganti sendiri menurut kecepatan: jalan empat ketukan, derap menyilang, lalu kebut.

**Pindah dunia** lewat satu pintu di `js/main.js`: `travel(id, tunggu)` untuk pintu dan tombol (layar menutup sebentar), `visit(id)` untuk pindah seketika. Mode layar yang dimulai saat perjalanan menunggu membuat perjalanan itu langsung selesai. Dunia baru cukup memanggil `api.travel(id)`.

**Gerak minimal.** Kalau pengguna memilih gerak seminimal mungkin di perangkatnya, jalan-jalan sendiri, lirikan, dan ulah kecil dimatikan (`squad.setLively(false)`).

**Alat uji.** Buka situs dengan `?debug`, lalu di konsol browser:

- `mydogg.state()` memberi gambaran lengkap: mode layar, dunia, tokoh terpilih, jumlah kejutan, serta mode, pose, kursi, dan posisi setiap tokoh.
- `mydogg.step(5)` memajukan waktu 5 detik secara pasti, tanpa bergantung pada kecepatan layar. Berguna untuk menguji alur seperti pesta atau foto.

Atribut `data-screen`, `data-theme`, dan `data-active` di elemen `<html>` selalu tersedia, juga tanpa `?debug`.

## Mengubah sesuatu

Nama, deskripsi, dan warna ada di `js/dog/breeds.js`. Daftar tombol tingkah ada di bagian atas `js/ui.js`. Warna tampilan ada di bagian atas `css/style.css`.
