// Musik latar. Tiap dunia punya daftar lagunya sendiri.
// Kalau ada berkas audio/<nama>.m4a, berkas itu yang dipakai. Kalau tidak ada atau belum termuat,
// lagu kotak musik di bawah dimainkan langsung oleh browser.

import { audio, output } from './audio.js';

// Penulisan nada: "C4" satu ketuk, "C4*2" dua ketuk, "." istirahat. Akor dipisah spasi, satu per birama;
// "F>C" berarti berganti di tengah birama. Semua lagu di sini lagu tradisional, klasik bebas hak cipta,
// atau melodi sederhana buatan sendiri.
const SONGS = {
  minuet: {
    beats: 3, bpm: 108,
    chords: 'C C F C F C G G C C F C G C G C',
    notes: `G4 C4*.5 D4*.5 E4*.5 F4*.5 G4 C4 C4 A4 F4*.5 G4*.5 A4*.5 B4*.5 C5 C4 C4 F4 G4*.5 F4*.5 E4*.5 D4*.5 E4 F4*.5 E4*.5 D4*.5 C4*.5 B3 C4*.5 D4*.5 E4*.5 C4*.5 D4*3
      G4 C4*.5 D4*.5 E4*.5 F4*.5 G4 C4 C4 A4 F4*.5 G4*.5 A4*.5 B4*.5 C5 C4 C4 F4 G4*.5 F4*.5 E4*.5 D4*.5 E4 F4*.5 E4*.5 D4*.5 C4*.5 D4 E4*.5 D4*.5 C4*.5 B3*.5 C4*3`,
  },
  joy: {
    beats: 4, bpm: 96,
    chords: 'C G C G C G C G>C G C G G C G C G>C',
    notes: `E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4*1.5 D4*.5 D4*2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4*1.5 C4*.5 C4*2
      D4 D4 E4 C4 D4 E4*.5 F4*.5 E4 C4 D4 E4*.5 F4*.5 E4 D4 C4 D4 G3*2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4*1.5 C4*.5 C4*2`,
  },
  morning: {
    beats: 6, bpm: 176,
    chords: 'C C Am C C C Am C',
    notes: `G4 E4 D4 C4 D4 E4 G4 E4 D4 C4 D4*.5 E4*.5 D4*.5 E4*.5 G4 E4 G4 A4 E4 A4 G4 E4 D4 C4*3
      G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5*.5 E5*.5 D5*.5 E5*.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5*3`,
  },
  saints: {
    beats: 4, bpm: 138,
    chords: 'C C C C C C C G C C C F F C G C',
    notes: `. C4 E4 F4 G4*4 . C4 E4 F4 G4*4 . C4 E4 F4 G4*2 E4*2 C4*2 E4*2 D4*4
      . E4 E4 D4 C4*3 C4 E4*2 G4 G4 F4*4 . . E4 F4 G4*2 E4*2 C4*2 D4*2 C4*4`,
  },
  twinkle: {
    beats: 4, bpm: 76,
    chords: 'C F>C F>C G>C C>F C>G C>F C>G C F>C F>C G>C',
    notes: `C4 C4 G4 G4 A4 A4 G4*2 F4 F4 E4 E4 D4 D4 C4*2 G4 G4 F4 F4 E4 E4 D4*2 G4 G4 F4 F4 E4 E4 D4*2 C4 C4 G4 G4 A4 A4 G4*2 F4 F4 E4 E4 D4 D4 C4*2`,
  },
  lullaby: {
    beats: 3, bpm: 72,
    chords: 'C C C F C G G G C F C F C F C G C',
    notes: `. . E4*.5 E4*.5 G4*2 E4*.5 E4*.5 G4*2 E4*.5 G4*.5 C5 B4 A4 A4 G4 D4*.5 E4*.5 F4 D4 D4*.5 E4*.5 F4*2 D4*.5 F4*.5 B4*.5 A4*.5 G4 B4 C5*2 C4*.5 C4*.5
      C5*2 A4*.5 F4*.5 G4*2 E4*.5 C4*.5 F4 G4 A4 G4*2 C4*.5 C4*.5 C5*2 A4*.5 F4*.5 G4*2 E4*.5 C4*.5 F4 E4 D4 C4*3`,
  },
  jingle: {
    beats: 4, bpm: 168,
    chords: 'C C C C F C D G C C C C F C G C',
    notes: `E4 E4 E4*2 E4 E4 E4*2 E4 G4 C4*1.5 D4*.5 E4*4 F4 F4 F4*1.5 F4*.5 F4 E4 E4 E4*.5 E4*.5 E4 D4 D4 E4 D4*2 G4*2
      E4 E4 E4*2 E4 E4 E4*2 E4 G4 C4*1.5 D4*.5 E4*4 F4 F4 F4*1.5 F4*.5 F4 E4 E4 E4*.5 E4*.5 G4 G4 F4 D4 C4*4`,
  },
  halls: {
    beats: 4, bpm: 144,
    chords: 'C C G G>C C C G G>C G C G G C C F G>C',
    notes: `G4*1.5 F4*.5 E4 D4 C4 D4 E4 C4 D4*.5 E4*.5 F4*.5 D4*.5 E4*1.5 D4*.5 C4 B3 C4*2 G4*1.5 F4*.5 E4 D4 C4 D4 E4 C4 D4*.5 E4*.5 F4*.5 D4*.5 E4*1.5 D4*.5 C4 B3 C4*2
      D4*1.5 E4*.5 F4 D4 E4*1.5 F4*.5 G4 D4 E4*.5 F#4*.5 G4 A4*.5 B4*.5 C5 B4 A4 G4*2 G4*1.5 F4*.5 E4 D4 C4 D4 E4 C4 A4*.5 A4*.5 A4*.5 A4*.5 G4*1.5 F4*.5 E4 D4 C4*2`,
  },
  wish: {
    beats: 3, bpm: 150,
    chords: 'C C F D G E Am G C C G Am G C C G C',
    notes: `. . G4 C5 C5*.5 D5*.5 C5*.5 B4*.5 A4 A4 A4 D5 D5*.5 E5*.5 D5*.5 C5*.5 B4 G4 G4 E5 E5*.5 F5*.5 E5*.5 D5*.5 C5 A4 G4*.5 G4*.5 A4 D5 B4 C5*2 G4
      C5 C5 C5 B4*2 B4 C5 B4 A4 G4*2 D5 E5 D5 C5 G5 G4 G4*.5 G4*.5 A4 D5 B4 C5*3`,
  },
  silent: {
    beats: 6, bpm: 132,
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    notes: `G4*3 A4 G4*2 E4*6 G4*3 A4 G4*2 E4*6 D5*4 D5*2 B4*6 C5*4 C5*2 G4*6 A4*4 A4*2 C5*3 B4 A4*2 G4*3 A4 G4*2 E4*6 A4*4 A4*2 C5*3 B4 A4*2 G4*3 A4 G4*2 E4*6
      D5*4 D5*2 F5*3 D5 B4*2 C5*6 E5*6 C5*3 G4 E4*2 G4*3 F4 D4*2 C4*12`,
  },
  // Melodi sederhana buatan sendiri untuk Lebaran: riang, seperti berjalan dari rumah ke rumah.
  silaturahmi: {
    beats: 4, bpm: 112,
    chords: 'C F C G C F G C F C G C F C G C',
    notes: `G4*1.5 E4*.5 G4 C5 A4*1.5 G4*.5 F4*2 E4*1.5 F4*.5 G4 E4 D4*4 G4*1.5 E4*.5 G4 C5 A4*1.5 B4*.5 C5 A4 G4 F4 E4 D4 C4*4
      A4*1.5 A4*.5 C5 A4 G4*1.5 E4*.5 G4*2 F4 E4 D4 F4 E4*3 . A4*1.5 A4*.5 C5 A4 G4*1.5 E4*.5 C4 E4 D4 E4 F4 B3 C4*4`,
  },
  // Waltz kecil buatan sendiri untuk Valentine.
  peluk: {
    beats: 3, bpm: 104,
    chords: 'C Am F G C Am F>G C F C G C F C G C',
    notes: `E4*2 G4 C5*2 A4 A4 G4 F4 D4*3 E4*2 G4 C5*2 E5 D5 C5 B4 C5*3
      A4*2 C5 G4*2 E4 F4 E4 D4 E4*3 A4*2 C5 G4*2 C5 B4 A4 B4 C5*3`,
  },
  // Melodi sederhana buatan sendiri untuk Paskah: melompat-lompat seperti kelinci.
  lompat: {
    beats: 4, bpm: 132,
    chords: 'C F C G C F G C Am F C G Am F G C',
    notes: `C5*.5 G4*.5 E4 G4 E4 F4*.5 A4*.5 C5 A4*2 G4*.5 E4*.5 C4 E4 G4 D4*3 . C5*.5 G4*.5 E4 G4 E4 F4*.5 A4*.5 C5 A4*2 G4*.5 A4*.5 B4 G4 D5 C5*3 .
      A4 C5 E5 C5 A4*.5 G4*.5 F4 A4*2 G4 C5 E5 C5 D5*3 . E5 C5 A4 C5 A4*.5 G4*.5 F4 A4*2 G4*.5 A4*.5 B4 D5 B4 C5*4`,
  },
  // Mars kecil buatan sendiri untuk 17 Agustus, seperti drum band keliling kampung.
  karnaval: {
    beats: 4, bpm: 124,
    chords: 'C C F C G G C G C C F C F C G C',
    notes: `G4*.5 G4*.5 C5 C5 D5 E5 C5 G4*2 A4*.5 A4*.5 C5 F5 A4 G4*3 . D5*.5 D5*.5 B4 G4 B4 D5*2 B4*2 C5*.5 D5*.5 E5 D5 C5 D5*3 .
      G4*.5 G4*.5 C5 C5 D5 E5 C5 G4*2 A4*.5 A4*.5 C5 F5 A4 G4*3 . F5 E5 D5 C5 E5*2 C5*2 D5*.5 D5*.5 B4 G4 B4 C5*4`,
  },
  // Melodi sederhana buatan sendiri untuk Imlek, lima nada.
  lampion: {
    beats: 4, bpm: 126,
    chords: 'C C G G C Am G C C Am C G F C G C',
    notes: `E4 G4 A4 G4 E4 D4 C4*2 D4 E4 G4 E4 D4*4 E4 G4 A4 C5 A4 G4 E4*2 D4 E4*.5 D4*.5 C4 A3 C4*4
      C5 C5*.5 A4*.5 G4*2 A4 A4*.5 G4*.5 E4*2 G4 G4*.5 E4*.5 D4 E4 G4*4 C5 A4 G4 A4 G4 E4 D4*2 E4 G4*.5 E4*.5 D4 D4 C4*4`,
  },
  // Lagu Kota Benang: gagah dan bersemangat, buatan sendiri.
  pahlawan: {
    beats: 4, bpm: 132,
    chords: 'C C F G Am F G G C C F G F G C C',
    notes: `G3 C4 E4 G4 C5*2 G4*2 A4 A4*.5 G4*.5 F4 A4 G4*3 D4 E4 A4 C5 A4 C5*2 A4*2 B4 D5 B4 G4 D5*4
      G3 C4 E4 G4 C5*2 E5*2 F5 E5 D5 C5 D5*3 B4 A4 C5 F5*2 G5*2 D5 B4 C5 G4 E4 G4 C5*4`,
  },
};

/** lead: suara melodi, style: cara mengiringi, pitch: pergeseran nada, bells: kerincing di tiap ketuk. */
const WORLDS = {
  room: { file: 'rumah', songs: ['minuet', 'joy'], lead: 'musicbox', style: 'roll', pitch: 0 },
  garden: { file: 'taman', songs: ['morning', 'saints'], lead: 'whistle', style: 'strum', pitch: 2 },
  night: { file: 'bulan', songs: ['twinkle', 'lullaby'], lead: 'celesta', style: 'pad', pitch: 5 },
  natal: { file: 'natal', songs: ['jingle', 'halls', 'silent', 'wish'], lead: 'celesta', style: 'strum', pitch: 0, bells: true },
  lebaran: { file: 'lebaran', songs: ['silaturahmi'], lead: 'musicbox', style: 'strum', pitch: 0 },
  valentine: { file: 'valentine', songs: ['peluk'], lead: 'musicbox', style: 'strum', pitch: 0 },
  paskah: { file: 'paskah', songs: ['lompat'], lead: 'whistle', style: 'strum', pitch: 0 },
  merdeka: { file: 'merdeka', songs: ['karnaval'], lead: 'whistle', style: 'strum', pitch: 0 },
  hero: { file: 'pahlawan', songs: ['pahlawan'], lead: 'whistle', style: 'strum', pitch: 0 },
  // Lagu bos dipakai saat gelombang bos Pasukan Tapak (hero/battle.js).
  heroBoss: { file: 'pahlawan-bos', songs: ['pahlawan'], lead: 'whistle', style: 'strum', pitch: -3 },
  imlek: { file: 'imlek', songs: ['lampion'], lead: 'musicbox', style: 'strum', pitch: 2, bells: true },
};

const DEGREE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CHORDS = { C: [0, 4, 7], D: [2, 6, 9], E: [4, 8, 11], F: [5, 9, 12], G: [7, 11, 14], Am: [9, 12, 16], Dm: [2, 5, 9], Em: [4, 7, 11] };
const FILE_VOLUME = 0.34;
const FILE_OVERLAP = 3;

function compile({ beats, bpm, chords, notes }) {
  const events = [];
  let at = 0;
  for (const token of notes.trim().split(/\s+/)) {
    const [name, length = '1'] = token.split('*');
    if (name !== '.') events.push({ at, length: Number(length), pitch: DEGREE[name[0]] + (name[1] === '#' ? 1 : 0) + (Number(name.at(-1)) - 4) * 12 });
    at += Number(length);
  }
  const bars = chords.split(' ').map((bar) => bar.split('>').map((name) => CHORDS[name]));
  return { beats, beat: 60 / bpm, events, bars, total: bars.length * beats, melodyLength: at };
}

/** Dipakai tes: setiap lagu harus pas jumlah ketukannya. */
export const checkSongs = () => Object.entries(SONGS).map(([id, song]) => {
  const { total, melodyLength } = compile(song);
  return { id, ok: Math.abs(total - melodyLength) < 1e-6, total, melodyLength };
});

const hz = (pitch) => 261.63 * 2 ** (pitch / 12);

export function createMusic() {
  let bus = null;
  let wanted = false;
  let paused = false;
  let world = 'room';
  let timer = 0;
  let queue = null;
  let songIndex = 0;
  const files = new Map();
  let playing = null;

  function makeBus(ctx) {
    const gain = ctx.createGain();
    gain.gain.value = 0.9;
    // Gema pendek supaya bunyinya terasa di dalam ruangan, bukan kering.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.23;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 2600;
    gain.connect(output(ctx));
    gain.connect(delay);
    delay.connect(soft);
    soft.connect(wet);
    wet.connect(delay);
    wet.connect(output(ctx));
    // Gema berputar ke dirinya sendiri, jadi harus diputus satu per satu agar tidak menumpuk tiap ganti dunia.
    return { input: gain, close: () => [gain, delay, soft, wet].forEach((node) => node.disconnect()) };
  }

  function voice(ctx, { pitch, at, length, gain, type = 'sine', attack = 0.006, release = null, vibrato = 0 }) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz(pitch);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.linearRampToValueAtTime(gain, at + attack);
    if (release) amp.gain.setValueAtTime(gain, Math.max(at + attack, at + length - release));
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    if (vibrato) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 5.2;
      depth.gain.value = hz(pitch) * vibrato;
      lfo.connect(depth);
      depth.connect(osc.frequency);
      lfo.start(at);
      lfo.stop(at + length + 0.05);
    }
    osc.connect(amp);
    amp.connect(bus.input);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  function shaker(ctx, at, gain) {
    const length = 0.07;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 7200;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    source.connect(high);
    high.connect(amp);
    amp.connect(bus.input);
    source.start(at);
  }

  const LEADS = {
    musicbox(ctx, pitch, at, length) {
      voice(ctx, { pitch: pitch + 12, at, length: Math.max(0.7, length * 1.5), gain: 0.05 });
      voice(ctx, { pitch: pitch + 24, at, length: 0.35, gain: 0.014 });
    },
    celesta(ctx, pitch, at, length) {
      voice(ctx, { pitch: pitch + 12, at, length: Math.max(0.6, length * 1.4), gain: 0.045, type: 'triangle' });
      voice(ctx, { pitch: pitch + 31, at, length: 0.22, gain: 0.008 });
    },
    whistle(ctx, pitch, at, length) {
      voice(ctx, { pitch: pitch + 12, at, length: length * 0.95, gain: 0.034, attack: 0.04, release: 0.08, vibrato: 0.006 });
    },
  };

  function accompany(ctx, config, chord, beatIndex, beats, at, beat) {
    const p = config.pitch - 12;
    if (config.style === 'pad') {
      if (beatIndex === 0) chord.forEach((n) => voice(ctx, { pitch: n + p, at, length: beat * beats * 1.15, gain: 0.017, type: 'triangle', attack: beat * 0.8, release: beat }));
      voice(ctx, { pitch: chord[beatIndex % 3] + config.pitch, at: at + beat / 2, length: 0.9, gain: 0.01 });
      return;
    }
    if (config.style === 'roll') {
      voice(ctx, { pitch: (beatIndex === 0 ? chord[0] - 12 : chord[1 + (beatIndex % 2)]) + p, at, length: beat * 1.8, gain: beatIndex === 0 ? 0.045 : 0.026, type: 'triangle' });
      return;
    }
    const step = beats === 6 ? 3 : 2;
    if (beatIndex % step === 0) voice(ctx, { pitch: chord[(beatIndex / step) % 2 ? 2 : 0] + p - 12, at, length: beat * 1.1, gain: 0.06, type: 'triangle' });
    else chord.forEach((n, i) => voice(ctx, { pitch: n + p + 12, at: at + i * 0.012, length: 0.22, gain: 0.018, type: 'triangle' }));
    if (config.bells) {
      shaker(ctx, at, 0.045);
      shaker(ctx, at + beat / 2, 0.022);
    } else shaker(ctx, at + beat / 2, 0.012);
  }

  function startSong(ctx, id) {
    const song = compile(SONGS[id]);
    queue = { ...song, startAt: ctx.currentTime + 0.12, beatIndex: 0, noteIndex: 0, round: 0 };
  }

  function schedule() {
    const ctx = audio();
    if (!ctx) return;
    const config = WORLDS[world] ?? WORLDS.room;
    if (!bus) bus = makeBus(ctx);
    if (!queue) startSong(ctx, config.songs[songIndex % config.songs.length]);
    // Setelah tab tertidur lama, jangan kejar ketukan yang terlewat sekaligus.
    if (queue.startAt + queue.beatIndex * queue.beat < ctx.currentTime - 1) startSong(ctx, config.songs[songIndex % config.songs.length]);
    const until = ctx.currentTime + 0.9;
    while (queue.startAt + queue.beatIndex * queue.beat < until) {
      const { beats, beat, bars, events, startAt, total, round } = queue;
      const bar = bars[Math.floor(queue.beatIndex / beats)];
      const inBar = queue.beatIndex % beats;
      accompany(ctx, config, bar[Math.floor((inBar / beats) * bar.length)], inBar, beats, startAt + queue.beatIndex * beat, beat);
      while (queue.noteIndex < events.length && events[queue.noteIndex].at < queue.beatIndex + 1) {
        const note = events[queue.noteIndex++];
        LEADS[config.lead](ctx, note.pitch + config.pitch, startAt + note.at * beat, note.length * beat);
        // Putaran kedua diberi suara kedua, supaya tidak terdengar sama persis.
        if (round === 1 && note.length >= 1) voice(ctx, { pitch: note.pitch + config.pitch, at: startAt + note.at * beat, length: note.length * beat, gain: 0.014, type: 'triangle' });
      }
      queue.beatIndex += 1;
      if (queue.beatIndex < total) continue;
      const nextStart = startAt + total * beat;
      if (round === 0) Object.assign(queue, { startAt: nextStart, beatIndex: 0, noteIndex: 0, round: 1 });
      else {
        songIndex += 1;
        startSong(ctx, config.songs[songIndex % config.songs.length]);
        queue.startAt = nextStart + 1.2;
      }
    }
  }

  function silence() {
    clearInterval(timer);
    timer = 0;
    queue = null;
    if (bus) {
      const old = bus;
      const ctx = audio();
      old.input.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
      setTimeout(old.close, 1500);
      bus = null;
    }
    if (playing) {
      const { sources, gain } = playing;
      const ctx = audio();
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      sources.forEach((source) => source.stop(ctx.currentTime + 1.2));
      playing = null;
    }
  }

  /** Berkas lagu dimuat sekali. Hasilnya null kalau berkasnya tidak ada. */
  function load(name) {
    if (!files.has(name)) {
      files.set(name, fetch(new URL(`../audio/${name}.m4a`, import.meta.url))
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .then((data) => (data ? audio().decodeAudioData(data) : null))
        .catch(() => null));
    }
    return files.get(name);
  }

  /** Memutar berkas berulang. Akhir lagu ditumpuk dengan awalnya, supaya sambungannya tidak terdengar kosong. */
  function playFile(buffer) {
    const ctx = audio();
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.gain.setTargetAtTime(FILE_VOLUME, ctx.currentTime, 0.5);
    gain.connect(output(ctx));
    const sources = new Set();
    const every = Math.max(1, buffer.duration - FILE_OVERLAP);
    let nextAt = ctx.currentTime + 0.05;
    const queueNext = () => {
      // Setelah tab tertidur lama, mulai lagi dari sekarang.
      if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
      while (nextAt < ctx.currentTime + 4) {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        source.onended = () => {
          source.disconnect();
          sources.delete(source);
        };
        source.start(nextAt);
        sources.add(source);
        nextAt += every;
      }
    };
    queueNext();
    timer = setInterval(queueNext, 1000);
    playing = { sources, gain };
  }

  let request = 0;
  async function sync() {
    const mine = ++request;
    silence();
    if (!wanted || paused || !audio()) return;
    const name = (WORLDS[world] ?? { file: world }).file;
    const buffer = await load(name);
    // Dunia atau tombol musik bisa berubah selama berkas dimuat.
    if (mine !== request) return;
    if (buffer) {
      playFile(buffer);
      return;
    }
    timer = setInterval(schedule, 250);
    schedule();
  }

  return {
    set(value) {
      if (wanted === value) return;
      wanted = value;
      sync();
    },
    pause(value) {
      if (paused === value) return;
      paused = value;
      sync();
    },
    /** Ganti lagu sesuai dunia. */
    setWorld(id) {
      if (world === id) return;
      world = id;
      songIndex = 0;
      sync();
    },
  };
}
