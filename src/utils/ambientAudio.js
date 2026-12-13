// Lightweight Web Audio API soundscape generator for FEEL THE TRIP.
// Produces gentle Ganga river flow + mountain wind in 360° mode,
// and dynamic whitewater rapids rush during first-person POV playback.

class SoundscapeEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.noiseSource = null;
    this.lfo = null;
    this.isPlaying = false;
    this.mode = 'ambient';
    this.volume = 0.35;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  start(mode = 'ambient', volume = 0.35) {
    if (!this._ensureContext()) return false;
    this.stop();

    this.mode = mode;
    this.volume = volume;

    // Create 3-second seamless brown/pink-ish noise buffer for realistic water sound
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.035 * white) / 1.035;
      data[i] = lastOut * 3.2;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = mode === 'rapids' ? 620 : 340;
    filter.Q.value = mode === 'rapids' ? 0.65 : 1.1;

    // Gentle wave modulation LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = mode === 'rapids' ? 0.55 : 0.18;
    lfoGain.gain.value = mode === 'rapids' ? 240 : 95;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.02, volume * (mode === 'rapids' ? 0.55 : 0.38)),
      this.ctx.currentTime + 0.4
    );

    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    noise.start();
    lfo.start();

    this.noiseSource = noise;
    this.filter = filter;
    this.lfo = lfo;
    this.masterGain = masterGain;
    this.isPlaying = true;
    return true;
  }

  setVolume(val) {
    this.volume = val;
    if (this.masterGain && this.ctx) {
      const target = Math.max(0.001, val * (this.mode === 'rapids' ? 0.55 : 0.38));
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
  }

  stop() {
    try {
      if (this.noiseSource) this.noiseSource.stop();
      if (this.lfo) this.lfo.stop();
      if (this.masterGain) this.masterGain.disconnect();
    } catch {
      // Ignore already stopped audio nodes
    }
    this.noiseSource = null;
    this.lfo = null;
    this.filter = null;
    this.masterGain = null;
    this.isPlaying = false;
  }

  playChime() {
    if (!this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 880]; // D5 -> A5
    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.3);
    });
  }

  playDiscover() {
    if (!this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880]; // A major chime
    chord.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.07 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.48);
    });
  }
}

export const soundscape = new SoundscapeEngine();
