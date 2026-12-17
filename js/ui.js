// Antarmuka: pilih tokoh, panel tingkah dan baju, mode Elus, dialog foto asli.

import { BREEDS, PHOTO_LOOKS } from './dog/breeds.js';
import { PEOPLE } from './people/people.js';

const ACTIONS = [
  { id: 'walk', label: 'Jalan' },
  { id: 'sit', label: 'Duduk' },
  { id: 'sploot', label: 'Kaki kodok' },
  { id: 'bow', label: 'Ajak main' },
  { id: 'beg', label: 'Joget 2 kaki' },
  { id: 'shake', label: 'Salim' },
  { id: 'roll', label: 'Guling' },
  { id: 'jump', label: 'Lompat putar' },
  { id: 'sleep', label: 'Tidur' },
  { id: 'sofa', label: 'Naik sofa' },
];

const FACES = [
  { id: 'tilt', label: 'Miring' },
  { id: 'wink', label: 'Kedip' },
  { id: 'yawn', label: 'Menguap' },
  { id: 'no', label: 'Geleng' },
];

const VOICE_MESSAGES = {
  listening: (name) => `${name} mendengarkan. Coba bicara sekarang.`,
  silent: (name) => `${name} tidak mendengar apa-apa. Tekan Bicara lalu coba lagi.`,
  denied: () => 'Mikrofon belum diizinkan. Izinkan lewat pengaturan browser, lalu coba lagi.',
  unsupported: () => 'Browser ini belum bisa merekam suara. Coba Chrome atau Safari terbaru.',
  error: () => 'Rekaman tidak bisa diputar. Coba lagi.',
};

const $ = (selector, root = document) => root.querySelector(selector);

function chip(label, onClick, extra = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.textContent = label;
  button.addEventListener('click', onClick);
  Object.assign(button.dataset, extra);
  return button;
}

export function createUI(app) {
  const panel = $('#panel');
  const toast = $('#toast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNarrow = () => matchMedia('(max-width: 760px)').matches;
  let toastTimer = 0;

  // Pilih tokoh
  const dogBar = $('#dogs');
  [...BREEDS, ...PEOPLE].forEach((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dog-tab';
    button.dataset.actor = item.id;
    button.innerHTML = `<img src="${item.photo ?? ''}" alt="" width="56" height="56"><span>${item.name}</span>`;
    button.addEventListener('click', () => {
      app.select(item.id);
      if (!isNarrow()) openPanel(true);
    });
    dogBar.appendChild(button);
  });

  // Suasana
  const themeBar = $('#themes');
  Object.entries(app.themes).forEach(([id, theme]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'seg';
    button.textContent = theme.label;
    button.dataset.scene = id;
    button.setAttribute('aria-pressed', String(id === 'room'));
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') !== 'true') app.travel(id);
    });
    themeBar.appendChild(button);
  });

  // Tingkah
  const actionGrid = $('#actions');
  ACTIONS.forEach((action) => {
    actionGrid.appendChild(
      chip(action.label, () => {
        app.command(action.id);
        markAction(action.id);
      }, { action: action.id }),
    );
  });
  let shownPose = '';
  const markAction = (id) => {
    shownPose = id;
    actionGrid.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.action === id)));
  };
  const faceGrid = $('#faces');
  FACES.forEach((face) => faceGrid.appendChild(chip(face.label, () => app.express(face.id))));

  // Baju: isi lemari digambar ulang sesuai tokoh yang dipilih.
  const wearPane = $('#pane-wear');
  let wearOwner = null;
  const syncWardrobe = () => {
    const { wardrobe } = app.active;
    wearPane.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.item === wardrobe.state[b.dataset.slot])));
  };
  const renderWardrobe = () => {
    const { wardrobe } = app.active;
    if (wearOwner === wardrobe) {
      syncWardrobe();
      return;
    }
    wearOwner = wardrobe;
    wearPane.replaceChildren();
    if (app.event) {
      const row = document.createElement('div');
      row.className = 'chips event-looks';
      const all = (label, key) => chip(label, () => {
        app.applyLook(key);
        syncWardrobe();
        say(`${label}. Bajunya tetap bisa diganti satu per satu.`);
      });
      row.append(all(app.event.lookLabel, app.event.id), all('Semua pakai baju harian', 'harian'));
      wearPane.append(row);
    }
    wardrobe.catalog.forEach(({ slot, title, items }, index) => {
      const heading = document.createElement('h3');
      heading.textContent = title;
      if (index === 0) heading.className = 'first';
      const group = document.createElement('div');
      group.className = 'chips';
      items.filter((item) => !item.hero || app.heroSuits(item.hero)).forEach((item) => {
        group.appendChild(
          chip(item.label, () => {
            app.wear(slot, item.id);
            syncWardrobe();
          }, { item: item.id, slot }),
        );
      });
      wearPane.append(heading, group);
    });
    syncWardrobe();
  };

  // Perintah Mama dan Bapak ke anjing
  const orderDogs = $('#order-dogs');
  let orderTarget = 'all';
  const markOrder = () => orderDogs.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dog === orderTarget)));
  [{ id: 'all', name: 'Semua' }, ...BREEDS].forEach((item) => {
    orderDogs.appendChild(
      chip(item.name, () => {
        orderTarget = item.id;
        markOrder();
      }, { dog: item.id }),
    );
  });
  markOrder();
  panel.querySelectorAll('[data-order]').forEach((button) => {
    button.addEventListener('click', () => app.order(orderTarget, button.dataset.order));
  });

  // Tab panel
  const tabs = panel.querySelectorAll('[role="tab"]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        $(`#${t.getAttribute('aria-controls')}`).hidden = !selected;
      });
    });
  });

  // Tindakan anjing
  $('#do-pet').addEventListener('click', () => app.enterPet());
  $('#do-ball').addEventListener('click', () => app.throwBall());
  $('#do-treat').addEventListener('click', () => {
    app.feed();
    say(`${app.active.name} makan camilan.`);
  });
  $('#do-bark').addEventListener('click', () => app.bark());
  $('#do-talk').addEventListener('click', () => app.talk());

  // Tindakan Mama dan Bapak
  panel.querySelectorAll('[data-person-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.personAction === 'signature' ? app.active.data.signature : button.dataset.personAction;
      app.personAction(id);
    });
  });

  // Mode Elus
  $('#pet-done').addEventListener('click', () => app.leavePet());

  // Foto keluarga dan menu Main
  $('#do-photo').addEventListener('click', () => app.takePhoto());
  const gamesDialog = $('#games');
  const gameList = $('#game-list');
  // Kalender dinding juga bisa dibuka dari sini, karena di HP letaknya sering di luar layar.
  const calendarCard = document.createElement('button');
  calendarCard.type = 'button';
  calendarCard.className = 'game-card';
  calendarCard.innerHTML = '<strong>Kalender keluarga</strong><span>Rayakan lagi acara yang sudah lewat, Hari Ibu, dan ulang tahun. Kalendernya juga tergantung di dinding Rumah.</span>';
  calendarCard.addEventListener('click', () => {
    gamesDialog.close();
    app.openCalendar();
  });
  gameList.appendChild(calendarCard);
  app.games.forEach((game) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'game-card';
    button.innerHTML = `<strong>${game.label}</strong><span>${game.about}</span>`;
    button.addEventListener('click', () => {
      gamesDialog.close();
      app.play(game.id);
    });
    gameList.appendChild(button);
    if (game.id !== 'party') return;
    // Pestanya bisa dirayakan untuk siapa saja; tanpa memilih, untuk yang paling dekat ulang tahunnya.
    const row = document.createElement('div');
    row.className = 'honorees';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Pilih siapa yang ulang tahun');
    app.birthdays.forEach(({ id, name, date, today }) => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.classList.toggle('is-today', today);
      choice.innerHTML = `<strong>${name}</strong><span>${today ? 'Hari ini!' : date}</span>`;
      choice.addEventListener('click', () => {
        gamesDialog.close();
        app.play('party', id);
      });
      row.appendChild(choice);
    });
    gameList.appendChild(row);
  });
  $('#do-games').addEventListener('click', () => gamesDialog.showModal());
  $('#close-games').addEventListener('click', () => gamesDialog.close());
  gamesDialog.addEventListener('click', (event) => {
    if (event.target === gamesDialog) gamesDialog.close();
  });
  $('#game-stop').addEventListener('click', () => app.stopGame());

  // Kalender dinding dan surat Hari Ibu
  const calendar = $('#calendar');
  const letters = $('#letters');
  [[calendar, '#close-calendar'], [letters, '#close-letters']].forEach(([box, close]) => {
    $(close).addEventListener('click', () => box.close());
    box.addEventListener('click', (event) => event.target === box && box.close());
  });
  $('#calendar-today').hidden = !app.replaying;
  $('#calendar-today').addEventListener('click', () => app.backToToday());
  const fillCalendar = (holder, list) => {
    holder.replaceChildren(...list.map((entry) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.classList.toggle('is-stamped', entry.stamped);
      button.innerHTML = `<strong></strong><span></span><i aria-hidden="true"></i>`;
      button.querySelector('strong').textContent = entry.label;
      button.querySelector('span').textContent = entry.when;
      button.setAttribute('aria-label', `${entry.label}, ${entry.when}${entry.stamped ? ', sudah dapat stempel' : ''}`);
      button.addEventListener('click', () => {
        calendar.close();
        app.openEntry(entry);
      });
      return button;
    }));
  };
  const result = $('#result');
  let resultBlob = null;
  let resultUrl = '';
  $('#close-result').addEventListener('click', () => result.close());
  // Ganti gaya dari hasil foto: dialognya ditutup, tapi semua tetap di tempat untuk foto berikutnya.
  let restyling = false;
  result.addEventListener('close', () => {
    if (!restyling) app.endPhoto();
    restyling = false;
  });
  $('#restyle').addEventListener('click', () => app.restylePhoto());
  $('#result-again').addEventListener('click', () => {
    restyling = true;
    result.close();
    app.restylePhoto();
  });
  const share = $('#result-share');
  share.addEventListener('click', async () => {
    const file = new File([resultBlob], 'foto-keluarga-jovi-dog.png', { type: 'image/png' });
    try {
      await navigator.share({ files: [file], title: 'Foto keluarga Jovi Dog' });
    } catch {
      // Pengguna membatalkan, tidak perlu pesan apa pun.
    }
  });

  // Rahasia: ketuk tulisan Jovi Dog
  $('.wordmark').addEventListener('click', () => app.chorus());

  // Suara dan obrolan
  $('#music').addEventListener('change', (e) => app.setMusic(e.target.checked));
  $('#sound').addEventListener('change', (e) => app.setSound(e.target.checked));
  $('#chat').addEventListener('change', (e) => app.setChat(e.target.checked));

  // Pengaturan
  const roaming = $('#roaming');
  roaming.addEventListener('change', () => app.setRoaming(roaming.checked));
  const closeUp = $('#closeup');
  closeUp.addEventListener('change', () => app.setCloseUp(closeUp.checked));

  // Buka tutup panel
  const toggle = $('#panel-toggle');
  let shownScreen = 'free';
  function measureInset() {
    const open = !panel.classList.contains('is-closed');
    const dock = $('#dock');
    if (shownScreen === 'pet') {
      app.setPanelInset(0, isNarrow() ? 90 : 0);
      return;
    }
    if (shownScreen === 'hero') {
      // Pertarungan: arena berada di atas tombol dan kartu pahlawan.
      app.setPanelInset(0, isNarrow() ? 230 : 110);
      return;
    }
    if (shownScreen === 'photo' || shownScreen === 'party' || shownScreen === 'game') {
      app.setPanelInset(0, 0);
      return;
    }
    if (isNarrow()) {
      // Di HP, pilihan tokoh selalu berada tepat di atas panel supaya tidak tertutup.
      const panelTop = panel.getBoundingClientRect().top;
      dock.style.bottom = `${innerHeight - panelTop + 8}px`;
      const headerRoom = 96;
      app.setPanelInset(0, Math.max(0, innerHeight - dock.getBoundingClientRect().top - headerRoom));
    } else {
      dock.style.bottom = '';
      app.setPanelInset(open ? panel.offsetWidth + 32 : 0, 0);
    }
  }
  function openPanel(open) {
    panel.classList.toggle('is-closed', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Tutup' : 'Buka';
    measureInset();
  }
  toggle.addEventListener('click', () => openPanel(panel.classList.contains('is-closed')));
  const watcher = new ResizeObserver(measureInset);
  watcher.observe(document.body);
  watcher.observe(panel);

  // Foto asli
  const dialog = $('#photos');
  $('#open-photos').addEventListener('click', () => dialog.showModal());
  $('#close-photos').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.querySelectorAll('[data-look]').forEach((button) => {
    button.addEventListener('click', () => {
      app.applyLook(button.dataset.look);
      renderWardrobe();
      dialog.close();
      say(`${PHOTO_LOOKS[button.dataset.look].label} dipakai.`);
    });
  });

  function say(message, hold = 3200) {
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    if (hold) toastTimer = setTimeout(() => toast.classList.remove('is-on'), hold);
  }

  // Panel mulai tertutup di layar kecil supaya tokohnya kelihatan dulu.
  if (isNarrow()) openPanel(false);
  else measureInset();

  const hearts = [...$('#pet-hearts').children];

  return {
    say,
    ready() {
      const go = $('#intro-go');
      go.disabled = false;
      go.textContent = 'Masuk ke rumah';
      go.addEventListener('click', () => {
        $('#intro').classList.add('is-gone');
        setTimeout(() => $('#intro').remove(), 700);
        app.enter();
      }, { once: true });
    },
    skipIntro() {
      $('#intro').remove();
    },
    openCalendar({ events, birthdays }) {
      fillCalendar($('#calendar-events'), events);
      fillCalendar($('#calendar-birthdays'), birthdays);
      calendar.showModal();
    },
    showLetters(list, title = 'Surat untuk Mama') {
      $('#letters-title').textContent = title;
      $('#letter-list').replaceChildren(...list.map(({ from, text }, i) => {
        const card = document.createElement('figure');
        card.className = 'letter';
        card.style.setProperty('--i', i);
        card.innerHTML = '<blockquote></blockquote><figcaption></figcaption>';
        card.querySelector('blockquote').textContent = text;
        card.querySelector('figcaption').textContent = `Dari ${from}`;
        return card;
      }));
      letters.showModal();
    },
    countdown(value) {
      $('#countdown').textContent = value;
    },
    flash() {
      const flash = $('#flash');
      flash.classList.remove('is-on');
      void flash.offsetWidth;
      flash.classList.add('is-on');
    },
    showPhoto(canvas, stillWanted = () => true) {
      canvas.toBlob((blob) => {
        if (!blob || !stillWanted()) return;
        resultBlob = blob;
        // Foto sebelumnya dilepas dari ingatan browser.
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        const url = URL.createObjectURL(blob);
        resultUrl = url;
        $('#result-img').src = url;
        $('#result-save').href = url;
        const file = new File([blob], 'foto-keluarga-jovi-dog.png', { type: 'image/png' });
        share.hidden = !navigator.canShare?.({ files: [file] });
        result.showModal();
      }, 'image/png');
    },
    showActor(actor) {
      const isDog = actor.isDog;
      $('#dog-name').textContent = actor.name;
      $('#dog-breed').textContent = isDog ? actor.breed.breed : actor.data.role;
      $('#dog-about').textContent = isDog ? actor.breed.about : actor.data.about;
      panel.dataset.kind = isDog ? 'dog' : 'person';
      dogBar.querySelectorAll('.dog-tab').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.actor === actor.id)));
      renderWardrobe();
      if (isDog) {
        markAction(actor.poseName);
      } else {
        $('#person-signature').textContent = actor.data.signatureLabel;
        $('#person-self').textContent = `${actor.name} sendiri`;
      }
    },
    syncPose(name) {
      if (name !== shownPose) markAction(name);
    },
    syncRoaming(value) {
      roaming.checked = value;
    },
    /** Bar status permainan di bawah layar. null menyembunyikannya. */
    gameBar(text) {
      $('#game-text').textContent = text ?? '';
    },
    /** Layar menutup sebentar, fn dijalankan saat tertutup, lalu membuka lagi. */
    blink(fn) {
      const fade = $('#fade');
      fade.classList.add('is-on');
      setTimeout(() => {
        fn();
        setTimeout(() => fade.classList.remove('is-on'), 120);
      }, 320);
    },
    /** Menutup atau membuka tirai layar saat pindah dunia. */
    curtain(on) {
      $('#fade').classList.toggle('is-on', on);
    },
    syncTheme(id) {
      themeBar.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scene === id)));
    },
    setFound(count, total) {
      $('#eggs').textContent = `Kejutan ditemukan: ${count} dari ${total}`;
      $('#eggs-bar').style.width = `${(count / total) * 100}%`;
    },
    setAvatar(id, url) {
      const img = dogBar.querySelector(`[data-actor="${id}"] img`);
      img.src = url;
      img.classList.add('is-knit');
    },
    /** Dipanggil main.js setiap mode layar berganti. Mode sendiri tertulis di <html data-screen>. */
    setScreen(name, dog) {
      if (name === 'pet') {
        $('#pet-name').textContent = `Elus ${dog.name}`;
        hearts.forEach((h) => h.classList.remove('is-full'));
        say(`Gosok untuk mengelus. Matanya mengikuti ${matchMedia('(pointer: fine)').matches ? 'kursor' : 'jarimu'}. Awas, jangan pencet hidungnya 3 kali.`, 6000);
      } else if (shownScreen === 'pet') {
        toast.classList.remove('is-on');
      }
      shownScreen = name;
      measureInset();
    },
    setPetHearts(count) {
      hearts.forEach((h, i) => h.classList.toggle('is-full', i < count));
    },
    voiceStatus(status, dog) {
      const message = VOICE_MESSAGES[status];
      if (message) say(message(dog.name), status === 'listening' ? 0 : 4200);
      else toast.classList.remove('is-on');
      $('#do-talk').setAttribute('aria-pressed', String(status === 'listening' || status === 'speaking'));
    },
    heart(x, y) {
      if (reduced) return;
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.addEventListener('animationend', () => heart.remove());
      document.body.appendChild(heart);
    },
  };
}
