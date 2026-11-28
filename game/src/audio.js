// audio.js — all sound is synthesised with WebAudio: no audio files.
// A small bank of one-shot effects (gobbles, squawks, knife whooshes, oven
// roars) plus a gentle two-bar music loop of plucked notes that plays
// under the run and hurries up while the farmer is chasing.

export class SoundBank {
  constructor() {
    this.ctx = null;          // created lazily on the first user gesture
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.chasing = false;     // set by the game each frame; speeds the music
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One oscillator blip with an exponential decay envelope.
  blip(freqA, freqB, dur, type = 'square', vol = 0.16, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // Filtered noise burst for whooshes, thuds and the oven's roar.
  noise(dur, vol = 0.2, freq = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  click() { this.blip(660, 520, 0.07, 'square', 0.1); }
  gobble() {
    // A wobbly little warble: the turkey's signature sound.
    for (let i = 0; i < 4; i++) this.blip(300 + i * 40, 180, 0.09, 'sawtooth', 0.07, i * 0.07);
  }
  squawk() {
    this.blip(880, 240, 0.28, 'sawtooth', 0.18);
    this.noise(0.18, 0.12, 1600);
  }
  jump() { this.blip(280, 560, 0.14, 'triangle', 0.12); }
  dashWhoosh() { this.noise(0.22, 0.14, 2400); }
  knifeThrow() { this.noise(0.16, 0.16, 3400); this.blip(1200, 300, 0.12, 'triangle', 0.05); }
  knifeStick() { this.blip(190, 90, 0.09, 'square', 0.14); }
  pickup() { this.blip(620, 940, 0.1, 'triangle', 0.13); this.blip(940, 1240, 0.12, 'triangle', 0.11, 0.07); }
  spotted() { this.blip(520, 520, 0.09, 'square', 0.15); this.blip(780, 780, 0.14, 'square', 0.15, 0.1); }
  hiddenChime() { this.blip(980, 760, 0.16, 'sine', 0.1); }
  ovenRoar() { this.noise(0.9, 0.22, 500); this.blip(90, 55, 0.8, 'sawtooth', 0.08); }
  caughtSting() {
    this.blip(392, 392, 0.16, 'square', 0.14);
    this.blip(370, 370, 0.16, 'square', 0.14, 0.17);
    this.blip(349, 330, 0.42, 'square', 0.15, 0.34);
  }
  stageClear() {
    [523, 659, 784, 1046].forEach((f, i) => this.blip(f, f, 0.16, 'triangle', 0.13, i * 0.11));
  }
  escapeFanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.blip(f, f, 0.2, 'triangle', 0.13, i * 0.12));
  }

  // The music loop: a soft plucked pattern, stepped by the game loop's dt.
  // While the farmer chases, the same pattern runs at double time with a
  // low pulse underneath, which is the game's "run!" cue.
  updateMusic(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    const stepDur = this.chasing ? 0.16 : 0.27;
    this.musicTimer = stepDur;
    const bass = [131, 131, 98, 98, 110, 110, 98, 98];
    const melody = [262, 330, 392, 330, 349, 392, 440, 392, 392, 330, 262, 330, 294, 262, 247, 262];
    const s = this.musicStep++;
    this.blip(bass[s % bass.length], bass[s % bass.length], stepDur * 0.95, 'triangle', 0.055);
    const note = melody[s % melody.length];
    if (note) this.blip(note, note, stepDur * 0.8, 'sine', 0.045);
    if (this.chasing && s % 2 === 0) this.blip(65, 60, 0.12, 'sawtooth', 0.05);
  }
}
