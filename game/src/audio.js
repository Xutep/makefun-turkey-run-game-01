// All sound is synthesised with WebAudio: no audio files, no network.
// Every effect is a short oscillator/noise envelope built on the fly.

export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
    this.alarmTimer = 0;
  }

  /** Create the AudioContext on the first user gesture (browsers require it). */
  ensure() {
    if (!this.context) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.context = new AC();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
    return this.context;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }

  /** The turkey's gobble: three quick descending clucks. */
  gobble() {
    [520, 430, 340].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.09, 'square', 0.12, f * 0.7), i * 95);
    });
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.16, 620);
  }

  slide() {
    this.noise(0.18, 0.1, 900);
  }

  pickup() {
    this.tone(880, 0.09, 'sine', 0.14);
    setTimeout(() => this.tone(1318, 0.12, 'sine', 0.14), 70);
  }

  feather() {
    [660, 880, 1108, 1318].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.1, 'triangle', 0.12), i * 60);
    });
  }

  hit() {
    this.noise(0.22, 0.22, 500);
    this.tone(140, 0.25, 'sawtooth', 0.18, 60);
  }

  knife() {
    this.noise(0.12, 0.12, 4000);
    this.tone(1900, 0.1, 'sine', 0.05, 700);
  }

  /** Short alarm while the farmer is dangerously close. */
  alarm(dt) {
    this.alarmTimer -= dt;
    if (this.alarmTimer <= 0) {
      this.alarmTimer = 0.55;
      this.tone(740, 0.12, 'square', 0.07, 740);
      setTimeout(() => this.tone(554, 0.12, 'square', 0.07, 554), 130);
    }
  }

  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.15), i * 130);
    });
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.1), i * 170);
    });
  }

  click() {
    this.tone(700, 0.06, 'sine', 0.1);
  }
}
