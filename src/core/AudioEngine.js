export class AudioEngine {
  constructor() {
    this._ctx = null;
    this._droneGain = null;
    this._ambientTimer = null;
    this._stageIndex = 0;
  }

  init() {
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._buildDrone();
      this._scheduleAmbient();
    } catch (_) {}
  }

  resume() {
    if (this._ctx && this._ctx.state === 'suspended') this._ctx.resume();
  }

  setStage(index) {
    this._stageIndex = index;
    // Adjust drone dissonance / volume for later stages
    if (this._droneGain) {
      const vol = 0.14 + index * 0.04;
      this._droneGain.gain.linearRampToValueAtTime(
        Math.min(vol, 0.28),
        this._ctx.currentTime + 2
      );
    }
  }

  fadeOut(duration = 3) {
    if (!this._ctx || !this._droneGain) return;
    this._droneGain.gain.exponentialRampToValueAtTime(0.0001, this._ctx.currentTime + duration);
  }

  _buildDrone() {
    const ctx = this._ctx;
    this._droneGain = ctx.createGain();
    this._droneGain.gain.value = 0.0001;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 320;
    lp.connect(ctx.destination);
    this._droneGain.connect(lp);

    [55, 55.4, 82.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.12 : 0.2;
      o.connect(g); g.connect(this._droneGain);
      o.start();
    });
    this._droneGain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 4);
  }

  _scheduleAmbient() {
    const delay = 5000 + Math.random() * (9000 - this._stageIndex * 1000);
    this._ambientTimer = setTimeout(() => {
      if (Math.random() < 0.5 + this._stageIndex * 0.08) {
        this.sfxCreak();
      } else {
        this.sfxMusicBox();
      }
      this._scheduleAmbient();
    }, Math.max(delay, 2000));
  }

  sfxCreak() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const dur = 1.2;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(140, ctx.currentTime + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = 600; bp.Q.value = 4;
    o.connect(bp); bp.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  }

  sfxMusicBox() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const base = this._stageIndex > 2 ? [494, 466, 415, 392] : [523, 494, 440, 392];
    base.forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.value = f * (0.985 + Math.random() * 0.03);
      const g = ctx.createGain(); g.gain.value = 0.0001;
      const t = ctx.currentTime + i * 0.42;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.6);
    });
  }

  sfxPickup() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const o = ctx.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(660, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.18);
    const g = ctx.createGain(); g.gain.value = 0.0001;
    g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.32);
  }

  sfxGateOpen() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(80, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(40, ctx.currentTime + 1.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 1.9);
  }

  sfxBuzz() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const o = ctx.createOscillator(); o.type = 'square';
    o.frequency.value = 120;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.42);
  }

  sfxSuccess() {
    if (!this._ctx) return;
    const ctx = this._ctx;
    [440, 554, 659, 880].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      const t = ctx.currentTime + i * 0.12;
      g.gain.linearRampToValueAtTime(0.06, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
  }
}
