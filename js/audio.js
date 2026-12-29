window.CrystalCavern = window.CrystalCavern || {};

CrystalCavern.Audio = class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, endFreq, duration, type = 'sine', volume = 0.12, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.tone(240, 520, 0.13, 'triangle', 0.11);
  }

  playDash() {
    this.tone(420, 140, 0.15, 'sawtooth', 0.07);
    this.tone(680, 260, 0.12, 'triangle', 0.06, 0.02);
  }

  playCrystal() {
    this.tone(660, 880, 0.12, 'sine', 0.11);
    this.tone(990, 1320, 0.18, 'triangle', 0.09, 0.06);
  }

  playStomp() {
    this.tone(180, 90, 0.12, 'square', 0.09);
    this.tone(360, 560, 0.12, 'triangle', 0.08, 0.04);
  }

  playHurt() {
    this.tone(220, 70, 0.22, 'sawtooth', 0.13);
    this.tone(160, 60, 0.22, 'square', 0.08, 0.03);
  }

  playPortalUnlock() {
    this.tone(440, 554, 0.18, 'sine', 0.1);
    this.tone(554, 659, 0.2, 'sine', 0.1, 0.1);
    this.tone(659, 880, 0.35, 'triangle', 0.12, 0.2);
  }

  playLevelClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, n, 0.28, 'triangle', 0.11, i * 0.09));
  }
};
