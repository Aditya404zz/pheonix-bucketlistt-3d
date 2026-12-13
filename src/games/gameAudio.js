// Synthesized Web Audio SFX & Ambient Engine for all 5 3D Adventure Games
// Zero external asset dependencies; instant response; supports global mute/unmute.

class GameAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientGain = null;
    this.ambientNoise = null;
    this.ambientLfo = null;
    this.ambientMode = null;
  }

  _ensureCtx() {
    if (this.muted) return false;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setMuted(mute) {
    this.muted = Boolean(mute);
    if (this.muted) {
      this.stopAmbient();
    } else if (this.ambientMode) {
      this.startAmbient(this.ambientMode);
    }
  }

  isMuted() {
    return this.muted;
  }

  startAmbient(mode = 'wind') {
    this.ambientMode = mode;
    if (this.muted) return;
    if (!this._ensureCtx()) return;
    this.stopAmbient(true);

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.8;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = mode === 'night' ? 'lowpass' : 'bandpass';
    if (mode === 'rapids') {
      filter.frequency.value = 560;
      filter.Q.value = 0.7;
    } else if (mode === 'zipline') {
      filter.frequency.value = 920;
      filter.Q.value = 1.4;
    } else if (mode === 'night') {
      filter.frequency.value = 260;
      filter.Q.value = 0.8;
    } else {
      // paragliding / trekking wind
      filter.frequency.value = 440;
      filter.Q.value = 1.1;
    }

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = mode === 'rapids' ? 0.5 : 0.25;
    lfoGain.gain.value = mode === 'zipline' ? 260 : 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    const targetGain = mode === 'rapids' ? 0.14 : mode === 'night' ? 0.08 : 0.11;
    gain.gain.exponentialRampToValueAtTime(targetGain, this.ctx.currentTime + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    lfo.start();

    this.ambientNoise = noise;
    this.ambientLfo = lfo;
    this.ambientGain = gain;
  }

  stopAmbient(preserveMode = false) {
    if (!preserveMode) this.ambientMode = null;
    try {
      if (this.ambientNoise) this.ambientNoise.stop();
      if (this.ambientLfo) this.ambientLfo.stop();
      if (this.ambientGain) this.ambientGain.disconnect();
    } catch {
      // ignore
    }
    this.ambientNoise = null;
    this.ambientLfo = null;
    this.ambientGain = null;
  }

  playCoin(comboStreak = 1) {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const mult = Math.min(1.45, 1 + Math.max(0, comboStreak - 1) * 0.1);
    const notes = [880 * mult, 1318.5 * mult];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      g.gain.setValueAtTime(0.001, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.055 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.2);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.22);
    });
  }

  playCheckpoint() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.001, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.045 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.32);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.34);
    });
  }

  playBoost() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playHit() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playCountdown(isGo = false) {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isGo ? 987.77 : 523.25, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.13, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.35 : 0.18));
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + (isGo ? 0.38 : 0.2));
  }

  playVictory() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.085);
      g.gain.setValueAtTime(0.001, now + i * 0.085);
      g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.085 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.5);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.52);
    });
  }

  playGameOver() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const notes = [349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + i * 0.14);
      g.gain.setValueAtTime(0.001, now + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.1, now + i * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.32);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.35);
    });
  }

  playCampfireIgnite() {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const chord = [392.0, 493.88, 587.33, 783.99, 987.77];
    chord.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.12, now + i * 0.07 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.65);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.68);
    });
  }
}

export const gameAudio = new GameAudioEngine();
