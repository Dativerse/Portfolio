/*
 * Soundtrack and sound effects for the short, synthesized live in the browser
 * with the Web Audio API. There are no audio files, samples or third-party
 * music: every sound is generated from oscillators and noise, so there is
 * nothing to license or attribute, and nothing extra to download.
 *
 * Music: a slow generative piece (pad + bass + plucked arpeggio) whose mood
 * follows the story — calm, then tense when things break, then bright.
 * Effects: short one-shots fired by the player at cue points in each scene.
 */

const BPM = 76;
const SIXTEENTH = 60 / BPM / 4;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Four-bar progressions (MIDI notes) per mood.
const MOODS = {
  // A minor 7 → F maj7 → C → G6: gentle and curious.
  calm: {
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 64]],
    bass: [45, 41, 48, 43],
    cutoff: 1100,
    arpEvery: 2,
  },
  // D minor → B♭ → G minor → A: darker, sparser, with a low pulse.
  tense: {
    chords: [[50, 53, 57, 60], [46, 50, 53, 57], [43, 50, 55, 58], [45, 49, 52, 57]],
    bass: [38, 34, 31, 33],
    cutoff: 650,
    arpEvery: 4,
    pulse: true,
  },
  // C → G → A minor → F: an open, resolving lift.
  bright: {
    chords: [[48, 52, 55, 59], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]],
    bass: [36, 31, 33, 29],
    cutoff: 1700,
    arpEvery: 2,
  },
};
const ARP = [0, 1, 2, 3, 2, 1, 3, 2];

function makeNoise(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** Synthetic reverb impulse: decaying stereo noise. */
function makeImpulse(ctx, seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return buf;
}

export class ShortAudio {
  /** `ctx` should be created (and resumed) inside a user gesture; see the player. */
  constructor(ctx = new (window.AudioContext || window.webkitAudioContext)()) {
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    this.master.connect(limiter).connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    reverb.connect(wet).connect(this.master);

    this.music = ctx.createGain();
    this.music.gain.value = 0.4;
    this.music.connect(this.master);
    this.music.connect(reverb);

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = "lowpass";
    this.padFilter.frequency.value = MOODS.calm.cutoff;
    this.padFilter.connect(this.music);

    this.fx = ctx.createGain();
    this.fx.gain.value = 0.85;
    this.fx.connect(this.master);
    const fxSend = ctx.createGain();
    fxSend.gain.value = 0.25;
    this.fx.connect(fxSend).connect(reverb);

    this.noise = makeNoise(ctx);
    this.mood = "calm";
    this.step = 0;
    this.nextTime = 0;
  }

  /* ------------------------------------------------------------ transport */

  async play() {
    clearTimeout(this.suspendTimer);
    if (this.ctx.state !== "running") await this.ctx.resume();
    if (!this.timer) {
      this.nextTime = this.ctx.currentTime + 0.1;
      // Lookahead scheduler. While the context is suspended, currentTime stops,
      // so the music simply pauses in place.
      this.timer = setInterval(() => this.schedule(), 25);
    }
    this.fade(0.9, 0.3);
  }

  pause(fadeSeconds = 0.15) {
    this.fade(0, fadeSeconds);
    clearTimeout(this.suspendTimer);
    this.suspendTimer = setTimeout(() => this.ctx.suspend(), fadeSeconds * 1000 + 60);
  }

  close() {
    clearInterval(this.timer);
    clearTimeout(this.suspendTimer);
    this.ctx.close();
  }

  fade(to, seconds) {
    const g = this.master.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + seconds);
  }

  setMood(mood) {
    if (!MOODS[mood] || mood === this.mood) return;
    this.mood = mood;
    this.padFilter.frequency.setTargetAtTime(MOODS[mood].cutoff, this.ctx.currentTime, 1.2);
  }

  /* ---------------------------------------------------------------- music */

  schedule() {
    while (this.nextTime < this.ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += SIXTEENTH;
      this.step = (this.step + 1) % 64;
    }
  }

  playStep(step, t) {
    const m = MOODS[this.mood];
    const bar = Math.floor(step / 16) % 4;
    const s = step % 16;
    const chord = m.chords[bar];

    if (s === 0) {
      this.pad(chord, t, SIXTEEN_BAR);
      this.bass(m.bass[bar], t, 0.14);
    }
    if (s === 8) this.bass(m.bass[bar], t, 0.08);
    if (s % m.arpEvery === 0) {
      const note = chord[ARP[(s / m.arpEvery) % ARP.length] % chord.length] + 12;
      this.pluck(note, t, s === 0 ? 0.05 : 0.032);
    }
    if (m.pulse && s % 4 === 0) this.tone(55, t, 0.25, { gain: 0.09, to: 45, out: this.music });
  }

  pad(notes, t, dur) {
    const { ctx } = this;
    for (const n of notes) {
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.022, t + 1.2);
      env.gain.setValueAtTime(0.022, t + dur);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.6);
      env.connect(this.padFilter);
      for (const [type, detune] of [["triangle", 0], ["sawtooth", 7]]) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = hz(n);
        osc.detune.value = detune;
        osc.connect(env);
        osc.start(t);
        osc.stop(t + dur + 1.7);
      }
    }
  }

  bass(n, t, gain) {
    this.tone(hz(n), t, SIXTEENTH * 7, { gain, attack: 0.03, out: this.music });
  }

  pluck(n, t, gain) {
    this.tone(hz(n), t, 0.7, { gain, type: "triangle", attack: 0.004, out: this.music });
  }

  /* ----------------------------------------------------------- primitives */

  /** Enveloped oscillator, optionally gliding to `to` Hz. */
  tone(freq, t, dur, { type = "sine", gain = 0.2, to, attack = 0.005, out = this.fx } = {}) {
    const { ctx } = this;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  /** Filtered noise burst, optionally sweeping the filter to `to` Hz. */
  hiss(t, dur, { type = "bandpass", freq = 1000, to, q = 1, gain = 0.2, attack = 0.01 } = {}) {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(env).connect(this.fx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  /* -------------------------------------------------------------- effects */

  sfx(name) {
    const effect = SFX[name];
    if (effect && this.ctx.state === "running") effect(this, this.ctx.currentTime + 0.01);
  }
}

const SIXTEEN_BAR = SIXTEENTH * 16;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const SFX = {
  swish: (a, t) => a.hiss(t, 0.4, { freq: 700, to: 2600, gain: 0.26, attack: 0.08 }),
  whoosh: (a, t) => a.hiss(t, 0.6, { freq: 300, to: 3200, gain: 0.4, attack: 0.15 }),
  pop: (a, t) => a.tone(880, t, 0.12, { to: 320, gain: 0.25 }),
  tick: (a, t) => {
    a.tone(1320, t, 0.1, { gain: 0.2 });
    a.tone(1760, t + 0.07, 0.16, { gain: 0.2 });
  },
  // Ball landing in a glass jar: soft thud plus a glassy ring.
  drop: (a, t) => {
    a.tone(150, t, 0.2, { to: 70, gain: 0.3 });
    a.tone(2093, t, 0.55, { gain: 0.06 });
    a.tone(3136, t, 0.35, { gain: 0.035 });
  },
  thud: (a, t) => {
    a.tone(110, t, 0.55, { to: 42, gain: 0.45 });
    a.hiss(t, 0.2, { type: "lowpass", freq: 400, gain: 0.15 });
  },
  shimmer: (a, t) => [2637, 3136, 3520, 4186].forEach((f, i) => a.tone(f, t + i * 0.07, 0.5, { gain: 0.07 })),
  glitch: (a, t) => {
    for (let i = 0; i < 9; i++) a.tone(200 + Math.random() * 1400, t + i * 0.045, 0.035, { type: "square", gain: 0.045 });
  },
  sand: (a, t) => {
    a.hiss(t, 2.2, { freq: 4200, q: 0.8, gain: 0.16, attack: 0.4 });
    for (let i = 0; i < 24; i++) a.hiss(t + Math.random() * 2, 0.02, { type: "highpass", freq: 3000, gain: 0.1, attack: 0.002 });
  },
  crumble: (a, t) => a.hiss(t, 0.5, { freq: 1800, q: 1.5, gain: 0.32, attack: 0.02 }),
  tink: (a, t) => {
    a.tone(2637, t, 0.45, { gain: 0.08 });
    a.tone(3951, t, 0.3, { gain: 0.04 });
  },
  crack: (a, t) => {
    [0, 0.05, 0.11].forEach((d) => a.hiss(t + d, 0.04, { type: "highpass", freq: 1500, gain: 0.35, attack: 0.002 }));
    a.tone(180, t, 0.15, { to: 60, gain: 0.15 });
  },
  shake: (a, t) => {
    for (let i = 0; i < 8; i++) a.hiss(t + i * 0.08, 0.06, { type: "lowpass", freq: 320, gain: 0.3, attack: 0.005 });
  },
  shatter: (a, t) => {
    a.hiss(t, 0.6, { type: "highpass", freq: 3000, gain: 0.25, attack: 0.003 });
    for (let i = 0; i < 7; i++) a.tone(pick([2500, 3100, 3700, 4400, 5200]), t + i * 0.035, 0.25, { gain: 0.04 });
  },
  collapse: (a, t) => {
    a.hiss(t, 1.1, { type: "lowpass", freq: 260, gain: 0.4, attack: 0.02 });
    a.tone(72, t, 0.9, { to: 34, gain: 0.35 });
  },
  question: (a, t) => {
    a.tone(330, t, 0.2, { type: "triangle", gain: 0.22 });
    a.tone(247, t + 0.18, 0.4, { type: "triangle", gain: 0.22 });
  },
  verified: (a, t) => [1047, 1319, 1568].forEach((f, i) => a.tone(f, t + i * 0.08, 0.4, { gain: 0.1 })),
  snap: (a, t) => {
    a.tone(1200, t, 0.07, { to: 600, gain: 0.2 });
    a.hiss(t, 0.03, { type: "highpass", freq: 3000, gain: 0.18, attack: 0.002 });
  },
};
