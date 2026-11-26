// Pure JavaScript Web Audio API synthesizer for gentle game show sound effects

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tick() {
    this.playTone(760, 0.032, 'triangle', 0.05);
  }

  correct() {
    this.playTone(523.25, 0.14, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.09, 0.09);
  }

  wrong() {
    this.playTone(230, 0.16, 'sawtooth', 0.045, 0);
    this.playTone(185, 0.22, 'sawtooth', 0.04, 0.11);
  }

  letterHit() {
    this.playTone(587.33, 0.14, 'sine', 0.09, 0);
    this.playTone(739.99, 0.16, 'sine', 0.09, 0.08);
    this.playTone(880.0, 0.24, 'triangle', 0.1, 0.16);
  }

  letterMiss() {
    this.playTone(310, 0.14, 'sine', 0.06, 0);
    this.playTone(260, 0.18, 'sine', 0.05, 0.1);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.1, idx * 0.1);
    });
  }

  click() {
    this.playTone(620, 0.03, 'sine', 0.035);
  }
}

export const sound = new SoundEngine();
