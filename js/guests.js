// Tamu: Bang Josh, Bang Muel, dan Ka Uti di semua dunia luar, ditambah Bervy dan Oklat di Taman.
// Kadang-kadang mereka berlima juga main ke Rumah (kira-kira 4 dari 10 kali masuk Rumah).
// Mencoba kunjungan ke Rumah: buka situs dengan ?tamu
// Berkas ini hanya mengatur siapa hadir di mana dan kapan naskahnya jalan atau berhenti.

import { createStories } from './story.js';
import { createHangout } from './people/hangout.js';
import { createGuards } from './dog/guards.js';

export function createGuests({ squad, sounds, say, discover, quality }) {
  const stories = createStories();
  const hangout = createHangout({ squad, sounds, stories, say, quality });
  const guards = createGuards({ squad, sounds, stories, say, discover, quality });
  let present = false;
  let guarded = false;
  /** 'free' naskah jalan, 'busy' semua sedang ditata permainan atau foto, 'pet' mode Elus. */
  let state = 'free';
  let lastTheme = null;
  let visiting = false;
  const forced = new URLSearchParams(location.search).has('tamu');

  return {
    /** Dipanggil sebelum squad.setTheme. Mengembalikan data dunia dengan posisi awal tamu. */
    enter(theme, data, world) {
      stories.stopAll();
      state = 'free';
      // Peluang kunjungan dikocok sekali tiap masuk Rumah dari dunia lain, supaya tidak berubah-ubah di dalam.
      if (theme === 'room' && lastTheme !== 'room') visiting = Boolean(data.visit) && (forced || Math.random() < 0.4);
      lastTheme = theme;
      const home = theme === 'room';
      if (home && visiting) data = { ...data, mat: data.visit.mat, guardPost: data.visit.post };
      // Kota Benang hanya untuk keluarga; tamu dan anjing penjaga datang sebagai bantuan saat bertarung.
      present = (!home || visiting) && !data.noGuests;
      guarded = Boolean(data.guardPost);
      if (!present) {
        squad.setGuests([]);
        return data;
      }
      const { people, layout, obstacles } = hangout.enter(theme, data, world);
      const pair = guarded ? guards.enter(data) : { dogs: [], layout: {} };
      squad.setGuests([...people, ...pair.dogs]);
      hangout.start();
      if (guarded) guards.start();
      return { ...data, visitors: home, obstacles, layout: { ...data.layout, ...layout, ...pair.layout } };
    },
    greet(actor) {
      if (state !== 'free') return;
      if (actor.isDog) guards.greet(actor);
      else hangout.greet(actor);
    },
    alarm: () => guarded && state === 'free' && guards.alarm(),
    huntNow: () => guards.huntNow(),
    update(dt) {
      if (!present) return;
      const now = squad.focus ? 'pet' : squad.locked ? 'busy' : 'free';
      if (now !== state) {
        state = now;
        stories.stopAll();
        if (now === 'free') {
          hangout.start();
          if (guarded) guards.start();
        } else {
          // Saat mode Elus semua berhenti di tempat; saat foto atau permainan, yang tidak ikut menyingkir.
          const invited = new Set(now === 'pet' ? squad.guests : squad.spots.map((spot) => spot.actor));
          if (now === 'busy') hangout.pause(invited);
          if (guarded) guards.pause(invited);
        }
      }
      hangout.update(dt);
      guards.update(dt);
      stories.update(dt);
    },
  };
}
