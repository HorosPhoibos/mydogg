// Naskah kecil untuk tamu di luar rumah. Satu naskah = satu fungsi generator yang dibaca dari atas ke bawah:
//   yield 2                  tunggu 2 detik
//   yield (dt) => selesai    tunggu sampai fungsinya mengembalikan true (paling lama 14 detik, atau `patience` milik fungsinya)
//   yield* naskahLain()      jalankan naskah lain sampai habis
// Naskah bisa dihentikan kapan saja; bagian `finally` di dalamnya tetap dijalankan untuk beres-beres.

const PATIENCE = 14;

export function createStories() {
  const running = new Map();

  const stop = (key) => {
    const story = running.get(key);
    if (!story) return;
    running.delete(key);
    story.script.return();
  };

  return {
    /** Memulai naskah untuk `key` (biasanya tokohnya). Naskah lama untuk key yang sama dihentikan dulu. */
    run(key, script) {
      stop(key);
      running.set(key, { script, wait: 0, until: null });
    },
    stop,
    /** Beres-beres satu naskah bisa memulai naskah lain (lawan bicara lanjut sendiri), jadi diulang sampai habis. */
    stopAll() {
      for (let round = 0; running.size && round < 8; round++) [...running.keys()].forEach(stop);
    },
    has: (key) => running.has(key),
    update(dt) {
      for (const [key, story] of [...running]) {
        // Naskah lain di putaran ini bisa saja sudah menghentikannya.
        if (running.get(key) !== story) continue;
        story.wait -= dt;
        if (story.until ? !story.until(dt) && story.wait > 0 : story.wait > 0) continue;
        const { value, done } = story.script.next();
        if (done) {
          if (running.get(key) === story) running.delete(key);
          continue;
        }
        story.until = typeof value === 'function' ? value : null;
        story.wait = story.until ? story.until.patience ?? PATIENCE : value ?? 0;
      }
    },
  };
}

/** Menunggu jalan kaki: sabar sesuai jauhnya, dengan hitungan yang sama seperti batas waktu di squad.js. */
export const patient = (until, seconds) => Object.assign(until, { patience: seconds * 2 + 5 });

/** Gerakan dasar yang dipakai semua naskah. */
export function createMoves(squad) {
  const { hypot, atan2 } = Math;
  const bearing = (from, to) => atan2(to.x - from.x, to.z - from.z);
  const gap = (a, b) => hypot(a.x - b.x, a.z - b.z);

  /** Berjalan ke titik dan menunggu sampai. Mengembalikan true kalau benar-benar sampai di dekatnya. */
  function* go(actor, x, z, { speed = actor.walkSpeed } = {}) {
    let there = false;
    squad.moveTo(actor, x, z, {
      speed,
      then: () => {
        there = true;
        squad.perform(actor, actor.idlePose, { hold: 60 });
      },
    });
    yield patient(() => there, hypot(actor.position.x - x, actor.position.z - z) / speed);
    return hypot(actor.position.x - x, actor.position.z - z) < 0.6;
  }

  function* face(actor, target) {
    let turned = false;
    squad.faceTo(actor, typeof target === 'number' ? target : bearing(actor.position, target), () => {
      turned = true;
      squad.perform(actor, actor.idlePose, { hold: 60 });
    });
    yield () => turned;
  }

  /** Berpose selama beberapa detik. */
  function* pose(actor, name, seconds, loop = false) {
    squad.perform(actor, name, { hold: seconds + 30, loop });
    yield seconds;
  }

  return { go, face, pose, bearing, gap };
}
