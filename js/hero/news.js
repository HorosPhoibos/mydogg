// Siaran darurat di TV Rumah: narasi pembuka Pasukan Tapak, ditampilkan satu adegan demi satu adegan.
// Di akhir ada pilihan Berangkat (ke Kota Benang) atau Nanti saja.

import { drawMeong } from '../world/house.js';

const SCENES = [
  { who: 'Berita Benang', face: 'news', text: 'Siaran darurat! Kami melapor langsung dari Kota Benang, kota rajut di balik layar TV kalian.' },
  { who: 'Berita Benang', face: 'news', text: 'Seorang kucing ilmuwan sedang mengurai kota ini benang demi benang. Gedung-gedung mulai kusut!' },
  { who: 'Profesor Meong', face: 'meong', text: 'Meong-ho-ho! Sebentar lagi seluruh dunia rajut jadi gulungan benang kusut milikku!' },
  { who: 'Profesor Meong', face: 'meong', text: 'Kurir Oren Kilat, pasukan kotak paket, serbu Kompleks Perumahan! Tangkap siapa saja!' },
  { who: 'Berita Benang', face: 'news', text: 'Gawat! Bang Muel, Bang Josh, dan Ka Uti terjebak di sana!' },
  { who: 'Berita Benang', face: 'news', text: 'Kota Benang butuh pahlawan. Kitty, Jenges, Gemoy, Pompom... kalianlah Pasukan Tapak!' },
  { who: 'Pasukan Tapak', face: 'paw', text: 'Kapten Kapas, Si Kribo, Gemoy Raksasa, dan Kilat Pom siap beraksi! Ayo berangkat lewat layar TV!' },
];

export function createNews({ sounds, onGo, onLater }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'hero-news';
  dialog.setAttribute('aria-labelledby', 'hero-news-who');
  dialog.innerHTML = `
    <div class="hero-news-bar"><span>SIARAN DARURAT</span><i>LANGSUNG</i></div>
    <div class="hero-news-body">
      <canvas width="160" height="160" aria-hidden="true"></canvas>
      <div><strong id="hero-news-who"></strong><p></p></div>
    </div>
    <div class="hero-news-dots" aria-hidden="true"></div>
    <div class="hero-news-actions"></div>`;
  document.body.appendChild(dialog);
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const who = dialog.querySelector('strong');
  const text = dialog.querySelector('p');
  const dots = dialog.querySelector('.hero-news-dots');
  const actions = dialog.querySelector('.hero-news-actions');
  let index = 0;
  let raf = 0;
  let typed = 0;
  let decided = false;

  // Potret rajut Profesor Meong (dibuat dengan Gemini). Kalau belum termuat, wajahnya digambar dengan kode.
  const portrait = new Image();
  portrait.src = new URL('../../art/meong.webp', import.meta.url).href;

  function face(time) {
    const scene = SCENES[index];
    ctx.clearRect(0, 0, 160, 160);
    if (scene.face === 'meong' && portrait.complete && portrait.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, 160, 160, 22);
      ctx.clip();
      // Sedikit bergoyang seperti sedang tertawa.
      const zoom = 1.08 + Math.sin(time * 5) * 0.015;
      const size = 160 * zoom;
      ctx.drawImage(portrait, 80 - size / 2, 80 - size / 2 + Math.sin(time * 9) * 1.5, size, size);
      ctx.restore();
      return;
    }
    ctx.fillStyle = scene.face === 'meong' ? '#2a1648' : scene.face === 'paw' ? '#1d8a7e' : '#b8232c';
    ctx.beginPath();
    ctx.roundRect(0, 0, 160, 160, 22);
    ctx.fill();
    if (scene.face === 'meong') {
      drawMeong(ctx, 80, 86, 48, time);
    } else if (scene.face === 'paw') {
      // Lambang tapak kaki Pasukan Tapak
      ctx.fillStyle = '#f5c518';
      ctx.beginPath();
      ctx.ellipse(80, 98, 30, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      [[-34, -8], [-13, -32], [13, -32], [34, -8]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.ellipse(80 + dx, 98 + dy - 20, 12, 15, dx / 80, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Pembawa berita: mikrofon dan sinyal siaran yang berdenyut
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(72, 70, 16, 52);
      ctx.beginPath();
      ctx.ellipse(80, 62, 22, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 6;
      [1, 2].forEach((ring) => {
        const pulse = (time * 1.5 + ring * 0.5) % 1;
        ctx.globalAlpha = 1 - pulse;
        ctx.beginPath();
        ctx.arc(80, 62, 30 + ring * 14 + pulse * 10, -0.9, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(80, 62, 30 + ring * 14 + pulse * 10, Math.PI - 0.9, Math.PI + 0.9);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
  }

  function loop(now) {
    const time = now / 1000;
    face(time);
    // Tulisan muncul huruf demi huruf, seperti teks berjalan di TV.
    const full = SCENES[index].text;
    if (typed < full.length) {
      typed = Math.min(full.length, typed + 1.4);
      text.textContent = full.slice(0, Math.floor(typed));
    }
    raf = requestAnimationFrame(loop);
  }

  function button(label, primary, run) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = primary ? 'big' : 'link';
    b.textContent = label;
    b.addEventListener('click', run);
    return b;
  }

  function show(i) {
    index = i;
    typed = 0;
    const scene = SCENES[i];
    who.textContent = scene.who;
    text.textContent = '';
    dots.replaceChildren(...SCENES.map((_, k) => {
      const dot = document.createElement('i');
      if (k <= i) dot.className = 'on';
      return dot;
    }));
    if (scene.face === 'meong') sounds.meow?.();
    else sounds.tick?.();
    const last = i === SCENES.length - 1;
    actions.replaceChildren(
      ...(last
        ? [button('Nanti saja', false, () => close(false)), button('Berangkat!', true, () => close(true))]
        : [button('Lewati', false, () => show(SCENES.length - 1)), button('Lanjut', true, () => {
          // Ketuk pertama menampilkan seluruh kalimat, ketuk berikutnya pindah adegan.
          if (typed < SCENES[index].text.length) typed = SCENES[index].text.length;
          else show(index + 1);
        })]),
    );
  }

  function close(go) {
    decided = true;
    cancelAnimationFrame(raf);
    dialog.close();
    if (go) onGo();
    else onLater();
  }

  // Tombol Esc sama dengan Nanti saja.
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(raf);
    if (!decided) onLater();
  });

  return {
    open() {
      decided = false;
      show(0);
      dialog.showModal();
      raf = requestAnimationFrame(loop);
    },
    get isOpen() {
      return dialog.open;
    },
  };
}
