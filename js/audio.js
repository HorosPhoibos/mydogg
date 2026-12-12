// Semua suara dibuat langsung di browser, tanpa file audio.
// Fitur bicara: rekam suara pengguna, lalu anjing mengulanginya dengan nada lebih tinggi.

let context = null;

export function audio() {
  if (!context) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    context = new Ctx();
  }
  // Safari iPhone memakai 'interrupted' setelah telepon masuk atau pindah aplikasi.
  if (context.state !== 'running' && context.state !== 'closed' && !document.hidden) context.resume().catch(() => {});
  return context;
}

// Saat halaman disembunyikan, semua suara ikut berhenti supaya musik tidak terus berbunyi di kantong.
document.addEventListener('visibilitychange', () => {
  if (!context || context.state === 'closed') return;
  if (document.hidden) context.suspend().catch(() => {});
  else context.resume().catch(() => {});
});

let master = null;
let muted = false;

export function output(ctx) {
  if (!master) {
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  }
  return master;
}

function tone({ type = 'sine', from, to, start = 0, duration, gain = 0.2, filter = null, filterQ = 2 }) {
  const ctx = audio();
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.015, duration / 4));
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  let last = osc;
  if (filter) {
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = filter;
    band.Q.value = filterQ;
    osc.connect(band);
    last = band;
  }
  last.connect(amp);
  amp.connect(output(ctx));
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
  return osc;
}

function noiseBurst({ start = 0, duration = 0.06, gain = 0.2, frequency = 2400 }) {
  const ctx = audio();
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = frequency;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(band);
  band.connect(amp);
  amp.connect(output(ctx));
  source.start(t0);
}

const songNotes = [];

// Nada untuk melodi. C4 = 261,63 Hz.
const note = (semitones) => 261.63 * Math.pow(2, semitones / 12);

export const sounds = {
  shutter() {
    noiseBurst({ duration: 0.05, gain: 0.22, frequency: 3400 });
    noiseBurst({ start: 0.09, duration: 0.05, gain: 0.16, frequency: 2300 });
  },
  tick() {
    tone({ type: 'sine', from: 880, to: 880, duration: 0.09, gain: 0.1 });
  },
  birthday() {
    // Lagu Selamat Ulang Tahun, versi kotak musik.
    const song = [
      [7, 0.75], [7, 0.25], [9, 1], [7, 1], [12, 1], [11, 2],
      [7, 0.75], [7, 0.25], [9, 1], [7, 1], [14, 1], [12, 2],
      [7, 0.75], [7, 0.25], [19, 1], [16, 1], [12, 1], [11, 1], [9, 2],
      [17, 0.75], [17, 0.25], [16, 1], [12, 1], [14, 1], [12, 2.5],
    ];
    const beat = 0.34;
    let start = 0;
    song.forEach(([pitch, length]) => {
      songNotes.push(tone({ type: 'triangle', from: note(pitch), to: note(pitch), start, duration: Math.max(length * beat * 1.2, 0.26), gain: 0.14 }));
      songNotes.push(tone({ type: 'sine', from: note(pitch + 12), to: note(pitch + 12), start, duration: 0.2, gain: 0.03 }));
      start += length * beat;
    });
    return start;
  },
  /** Menghentikan lagu ulang tahun yang masih berjalan, misalnya saat pesta diakhiri lebih awal. */
  stopSong() {
    songNotes.splice(0).forEach((osc) => {
      try {
        osc?.stop();
      } catch {
        // Nada yang sudah selesai tidak perlu dihentikan.
      }
    });
  },

  bark(pitch = 1.3) {
    const once = (start) => {
      tone({ type: 'sawtooth', from: 620 * pitch, to: 240 * pitch, start, duration: 0.14, gain: 0.3, filter: 980 * pitch, filterQ: 1.3 });
      noiseBurst({ start, duration: 0.05, gain: 0.12, frequency: 1700 * pitch });
    };
    once(0);
    once(0.2);
  },
  whimper(pitch = 1.3) {
    tone({ type: 'triangle', from: 760 * pitch, to: 1060 * pitch, duration: 0.2, gain: 0.08 });
    tone({ type: 'triangle', from: 1020 * pitch, to: 700 * pitch, start: 0.18, duration: 0.24, gain: 0.07 });
  },
  squeak() {
    tone({ type: 'sine', from: 1250, to: 1800, duration: 0.09, gain: 0.08 });
    tone({ type: 'sine', from: 1800, to: 1000, start: 0.09, duration: 0.1, gain: 0.07 });
  },
  boop() {
    tone({ type: 'sine', from: 520, to: 880, duration: 0.09, gain: 0.14 });
  },
  growl(pitch = 1.3, duration = 0.8) {
    tone({ type: 'sawtooth', from: 118 * pitch, to: 92 * pitch, duration, gain: 0.26, filter: 420, filterQ: 0.9 });
    tone({ type: 'square', from: 62 * pitch, to: 54 * pitch, duration, gain: 0.08, filter: 300, filterQ: 0.7 });
  },
  angry(pitch = 1.3) {
    sounds.growl(pitch, 2.8);
    [0.1, 0.72, 1.32, 1.95].forEach((start) => {
      tone({ type: 'sawtooth', from: 560 * pitch, to: 200 * pitch, start, duration: 0.17, gain: 0.3, filter: 860 * pitch, filterQ: 1.1 });
      noiseBurst({ start, duration: 0.06, gain: 0.14, frequency: 1500 * pitch });
    });
  },
  click() {
    tone({ type: 'square', from: 1400, to: 900, duration: 0.03, gain: 0.05 });
  },
  pop() {
    tone({ type: 'sine', from: 320, to: 980, duration: 0.12, gain: 0.14 });
  },
  boing() {
    tone({ type: 'sine', from: 180, to: 520, duration: 0.18, gain: 0.14 });
    tone({ type: 'sine', from: 520, to: 260, start: 0.16, duration: 0.22, gain: 0.08 });
  },
  quack() {
    [0, 0.2].forEach((start) => tone({ type: 'sawtooth', from: 520, to: 340, start, duration: 0.14, gain: 0.12, filter: 900, filterQ: 3 }));
  },
  chirp() {
    [0, 0.12, 0.24].forEach((start, i) => tone({ type: 'sine', from: 2200 + i * 200, to: 3400, start, duration: 0.07, gain: 0.05 }));
  },
  splash() {
    noiseBurst({ duration: 0.3, gain: 0.2, frequency: 1300 });
    noiseBurst({ start: 0.1, duration: 0.25, gain: 0.12, frequency: 2600 });
  },
  rumble() {
    for (let i = 0; i < 10; i++) noiseBurst({ start: i * 0.18, duration: 0.24, gain: 0.16 - i * 0.012, frequency: 220 + i * 40 });
  },
  rustle() {
    for (let i = 0; i < 4; i++) noiseBurst({ start: i * 0.07, duration: 0.08, gain: 0.08, frequency: 3800 });
  },
  howl(pitch = 1.3, start = 0) {
    tone({ type: 'triangle', from: 380 * pitch, to: 620 * pitch, start, duration: 0.5, gain: 0.1 });
    tone({ type: 'triangle', from: 620 * pitch, to: 420 * pitch, start: start + 0.48, duration: 0.7, gain: 0.08 });
  },
  applause(seconds = 2) {
    for (let i = 0; i < seconds * 18; i++) noiseBurst({ start: i / 18 + Math.random() * 0.04, duration: 0.03, gain: 0.05 + Math.random() * 0.05, frequency: 1800 + Math.random() * 1600 });
  },
  /** Ketukan disko berulang. Mengembalikan fungsi untuk menghentikannya. */
  disco(seconds = 14) {
    const notes = [];
    const beat = 0.42;
    const bass = [0, 0, 7, 5];
    for (let i = 0; i * beat < seconds; i++) {
      notes.push(tone({ type: 'sine', from: 150, to: 50, start: i * beat, duration: 0.18, gain: 0.32 }));
      noiseBurst({ start: i * beat + beat / 2, duration: 0.04, gain: 0.07, frequency: 7000 });
      const pitch = bass[Math.floor(i / 2) % bass.length] - 12;
      notes.push(tone({ type: 'triangle', from: note(pitch), to: note(pitch), start: i * beat + beat / 2, duration: 0.22, gain: 0.1 }));
      if (i % 2 === 0) notes.push(tone({ type: 'square', from: note(pitch + 24), to: note(pitch + 24), start: i * beat, duration: 0.1, gain: 0.025 }));
    }
    return () => notes.forEach((osc) => {
      try {
        osc?.stop();
      } catch {
        // Sudah berhenti.
      }
    });
  },
  /** Suara hujan: desis lembut yang berulang. Mengembalikan fungsi untuk menghentikannya. */
  rain(seconds = 12) {
    const ctx = audio();
    if (!ctx) return () => {};
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'lowpass';
    band.frequency.value = 1400;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, ctx.currentTime);
    amp.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 1);
    amp.gain.setValueAtTime(0.09, ctx.currentTime + seconds - 1.5);
    amp.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    source.connect(band);
    band.connect(amp);
    amp.connect(output(ctx));
    source.start();
    source.stop(ctx.currentTime + seconds + 0.1);
    return () => {
      try {
        source.stop();
      } catch {
        // Sudah berhenti.
      }
    };
  },
  /** Satu dentang lonceng. */
  bell(pitch = 0) {
    tone({ type: 'sine', from: note(pitch + 12), to: note(pitch + 12), duration: 1.1, gain: 0.16 });
    tone({ type: 'sine', from: note(pitch + 24) * 1.19, to: note(pitch + 24) * 1.19, duration: 0.5, gain: 0.04 });
    tone({ type: 'triangle', from: note(pitch + 31), to: note(pitch + 31), duration: 0.25, gain: 0.03 });
  },
  sleighBells(seconds = 1.2) {
    for (let i = 0; i * 0.17 < seconds; i++) {
      noiseBurst({ start: i * 0.17, duration: 0.09, gain: i % 2 ? 0.05 : 0.09, frequency: 7800 });
      tone({ type: 'sine', from: 4200, to: 4150, start: i * 0.17, duration: 0.07, gain: i % 2 ? 0.008 : 0.016 });
    }
  },
  hoho() {
    [0, 0.34, 0.68].forEach((start, i) => {
      tone({ type: 'sawtooth', from: 178 - i * 12, to: 118 - i * 8, start, duration: 0.26, gain: 0.3, filter: 480, filterQ: 1.4 });
      noiseBurst({ start, duration: 0.07, gain: 0.05, frequency: 900 });
    });
  },
  toot() {
    [0, 0.32].forEach((start, i) => [587, 740, 880].forEach((from) => tone({ type: 'triangle', from, to: from * 0.98, start, duration: i ? 0.5 : 0.22, gain: 0.07 })));
  },
  gift() {
    noiseBurst({ duration: 0.12, gain: 0.1, frequency: 3600 });
    [0, 4, 7, 12, 16].forEach((pitch, i) => tone({ type: 'triangle', from: note(pitch + 12), to: note(pitch + 12), start: 0.1 + i * 0.07, duration: 0.3, gain: 0.08 }));
  },
  hammer() {
    [0, 0.2, 0.4].forEach((start) => {
      noiseBurst({ start, duration: 0.05, gain: 0.2, frequency: 1500 });
      tone({ type: 'sine', from: 420, to: 260, start, duration: 0.07, gain: 0.12 });
    });
  },
  drum() {
    [0, 0.14, 0.28, 0.42, 0.49, 0.56].forEach((start) => {
      noiseBurst({ start, duration: 0.07, gain: 0.16, frequency: 2100 });
      tone({ type: 'sine', from: 210, to: 130, start, duration: 0.08, gain: 0.12 });
    });
  },
  creak() {
    tone({ type: 'sawtooth', from: 190, to: 330, duration: 0.45, gain: 0.05, filter: 900, filterQ: 6 });
    noiseBurst({ start: 0.5, duration: 0.06, gain: 0.12, frequency: 600 });
  },
  crackle() {
    for (let i = 0; i < 12; i++) noiseBurst({ start: Math.random() * 1.1, duration: 0.02 + Math.random() * 0.03, gain: 0.08 + Math.random() * 0.1, frequency: 1400 + Math.random() * 2600 });
  },
  slurp() {
    tone({ type: 'sawtooth', from: 240, to: 900, duration: 0.42, gain: 0.05, filter: 1500, filterQ: 5 });
    noiseBurst({ duration: 0.4, gain: 0.06, frequency: 3200 });
    tone({ type: 'sine', from: 620, to: 440, start: 0.62, duration: 0.3, gain: 0.07 });
  },
  /** Gong besar: dengung panjang beberapa nada yang tidak pas. */
  gong() {
    [98, 147, 233, 311].forEach((from, i) => tone({ type: i ? 'sine' : 'triangle', from, to: from * 0.97, duration: 2.8 - i * 0.5, gain: 0.2 / (i + 1) }));
    noiseBurst({ duration: 0.35, gain: 0.12, frequency: 900 });
  },
  /** Satu atau beberapa pukulan tambur besar. */
  bigDrum(hits = 1, start = 0) {
    for (let i = 0; i < hits; i++) {
      tone({ type: 'sine', from: 170, to: 62, start: start + i * 0.18, duration: 0.3, gain: 0.34 });
      noiseBurst({ start: start + i * 0.18, duration: 0.05, gain: 0.1, frequency: 700 });
    }
  },
  /** Tabuhan barongsai: tambur dan simbal bergantian. */
  lionDrums(seconds = 8) {
    const pattern = [1, 0, 1, 1, 2, 0, 2, 0, 1, 1, 1, 0, 2, 2, 2, 0];
    for (let i = 0; i * 0.17 < seconds; i++) {
      const hit = pattern[i % pattern.length];
      const start = i * 0.17;
      if (hit) tone({ type: 'sine', from: hit === 1 ? 180 : 230, to: 70, start, duration: 0.2, gain: 0.22 });
      if (hit === 2) {
        noiseBurst({ start, duration: 0.16, gain: 0.07, frequency: 6200 });
        tone({ type: 'square', from: 1180, to: 1120, start, duration: 0.09, gain: 0.012 });
      }
    }
  },
  firecrackers(seconds = 3) {
    for (let i = 0; i < seconds * 13; i++) noiseBurst({ start: (i / 13) + Math.random() * 0.05, duration: 0.03 + Math.random() * 0.03, gain: 0.1 + Math.random() * 0.12, frequency: 900 + Math.random() * 2400 });
  },
  /** Kembang api: desing naik, letusan, lalu gemerisik. */
  firework(start = 0) {
    tone({ type: 'sine', from: 500, to: 1900, start, duration: 0.8, gain: 0.03 });
    noiseBurst({ start: start + 0.9, duration: 0.45, gain: 0.26, frequency: 320 });
    for (let i = 0; i < 9; i++) noiseBurst({ start: start + 1.15 + i * 0.07, duration: 0.04, gain: 0.05, frequency: 4200 });
  },
  /** Denting angin: lima nada pentatonis naik. */
  chime() {
    [0, 2, 4, 7, 9].forEach((pitch, i) => tone({ type: 'sine', from: note(pitch + 12), to: note(pitch + 12), start: i * 0.09, duration: 0.5, gain: 0.06 }));
  },
  /** Bedug: pukulan rendah dan empuk. */
  bedug(hits = 1) {
    for (let i = 0; i < hits; i++) {
      tone({ type: 'sine', from: 110, to: 44, start: i * 0.32, duration: 0.55, gain: 0.4 });
      noiseBurst({ start: i * 0.32, duration: 0.05, gain: 0.08, frequency: 420 });
    }
  },
  /** Detak jantung dua kali. */
  heartbeat() {
    [0, 0.18, 0.75, 0.93].forEach((start, i) => tone({ type: 'sine', from: i % 2 ? 78 : 96, to: 44, start, duration: 0.2, gain: 0.3 }));
  },
  /** Beberapa birama waltz kotak musik. */
  waltz() {
    [[0, 4], [1, 7], [2, 12], [3, 11], [4, 7], [5, 4], [6, 5], [7, 9], [8, 14], [9, 12], [10, 11], [11, 12]].forEach(([beat, pitch]) => {
      tone({ type: 'sine', from: note(pitch + 12), to: note(pitch + 12), start: beat * 0.34, duration: 0.5, gain: 0.07 });
      if (beat % 3 === 0) tone({ type: 'triangle', from: note([0, 0, -7, 0][beat / 3]), to: note([0, 0, -7, 0][beat / 3]), start: beat * 0.34, duration: 0.6, gain: 0.06 });
    });
  },
  baa() {
    for (let i = 0; i < 7; i++) tone({ type: 'sawtooth', from: i % 2 ? 360 : 330, to: i % 2 ? 340 : 350, start: i * 0.07, duration: 0.09, gain: 0.03, filter: 1100 });
  },
  meow() {
    tone({ type: 'triangle', from: 520, to: 780, duration: 0.18, gain: 0.07 });
    tone({ type: 'triangle', from: 780, to: 430, start: 0.17, duration: 0.4, gain: 0.07 });
  },
  cluck() {
    [0, 0.14, 0.28].forEach((start, i) => tone({ type: 'triangle', from: i === 2 ? 620 : 420, to: i === 2 ? 900 : 330, start, duration: i === 2 ? 0.22 : 0.07, gain: 0.07 }));
  },
  /** Klakson kecil: tin tin. */
  honk() {
    [0, 0.2].forEach((start) => [392, 494].forEach((from) => tone({ type: 'square', from, to: from, start, duration: 0.14, gain: 0.03 })));
  },
  hello() {
    tone({ type: 'triangle', from: 480, to: 660, duration: 0.14, gain: 0.1 });
    tone({ type: 'triangle', from: 660, to: 820, start: 0.13, duration: 0.18, gain: 0.09 });
  },
  crunch() {
    for (let i = 0; i < 5; i++) noiseBurst({ start: i * 0.2 + 0.05, duration: 0.07, gain: 0.16, frequency: 2800 + i * 120 });
  },
};

/** Mendengarkan mikrofon, berhenti saat hening, lalu memutar ulang dengan nada anjing. */
export function createVoiceRepeater({ onStatus, onMouth }) {
  let stream = null;
  let recorder = null;
  let chunks = [];
  let raf = 0;
  let busy = false;
  let currentPitch = 1.4;

  const SPEECH_LEVEL = 0.022;
  const SILENCE_MS = 800;
  const WAIT_MS = 7000;
  const MAX_MS = 6000;

  function stopStream() {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    recorder = null;
  }

  function level(analyser, buffer) {
    analyser.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
    return Math.sqrt(sum / buffer.length);
  }

  async function replay(blob) {
    const ctx = audio();
    try {
      const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = currentPitch;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      analyser.connect(output(ctx));
      const buffer = new Float32Array(analyser.fftSize);
      onStatus('speaking');
      source.onended = () => {
        cancelAnimationFrame(raf);
        onMouth(0);
        busy = false;
        onStatus('idle');
      };
      source.start();
      const drive = () => {
        onMouth(Math.min(1, level(analyser, buffer) * 7));
        raf = requestAnimationFrame(drive);
      };
      drive();
    } catch {
      busy = false;
      onStatus('error');
    }
  }

  // Mikrofon tidak boleh tetap terbuka saat halamannya sedang tidak dilihat.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && recorder?.state === 'recording') recorder.stop();
  });

  return {
    get busy() {
      return busy;
    },
    async start(pitch) {
      if (busy) return;
      currentPitch = pitch + 0.1;
      const ctx = audio();
      if (!ctx || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        onStatus('unsupported');
        return;
      }
      busy = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch {
        busy = false;
        onStatus('denied');
        return;
      }
      onStatus('listening');
      chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        const heard = chunks.length ? new Blob(chunks, { type: recorder?.mimeType }) : null;
        stopStream();
        if (heard && spoke) replay(heard);
        else {
          busy = false;
          onStatus('silent');
        }
      };
      recorder.start();

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      const started = performance.now();
      let spoke = false;
      let lastLoud = started;

      const listen = () => {
        const now = performance.now();
        if (level(analyser, buffer) > SPEECH_LEVEL) {
          spoke = true;
          lastLoud = now;
        }
        const done = (spoke && now - lastLoud > SILENCE_MS) || now - started > (spoke ? MAX_MS : WAIT_MS);
        if (done) {
          if (recorder?.state === 'recording') recorder.stop();
          return;
        }
        raf = requestAnimationFrame(listen);
      };
      listen();
    },
  };
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 1;
}
