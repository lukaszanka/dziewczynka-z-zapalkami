/**
 * Procedural Web Audio synthesizer for gentle cozy music-box ambience & SFX.
 * Zero external audio files required — works offline in any browser/webview.
 */

class GameAudioService {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private sfxEnabled = true;
  private musicEnabled = true;

  private melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    493.88, 587.33, 783.99, 659.25,
    440.0, 523.25, 659.25, 523.25,
  ];

  public configure(musicEnabled: boolean, sfxEnabled: boolean) {
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    if (!musicEnabled) {
      this.stopMusic();
    } else if (this.ctx && this.ctx.state === 'running') {
      this.startMusic();
    }
  }

  public unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.musicEnabled) {
        this.startMusic();
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // noop
    }
  }

  public startMusic() {
    if (!this.musicEnabled || this.musicTimer !== null || !this.ctx) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.playTone(freq, 0.72, 'triangle', 0.022);
      if (this.noteIndex % 4 === 0) {
        this.playTone(freq / 2, 1.35, 'sine', 0.02);
      }
      this.noteIndex += 1;
    }, 640);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(540, 0.07, 'triangle', 0.055, 0, 660);
  }

  public playCoin() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(987.77, 0.09, 'sine', 0.065, 0);
    this.playTone(1318.51, 0.22, 'sine', 0.07, 0.065);
  }

  public playRepair() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(220, 0.08, 'square', 0.04, 0, 140);
    this.playTone(330, 0.1, 'triangle', 0.05, 0.09, 260);
    this.playTone(523.25, 0.16, 'sine', 0.07, 0.18);
    this.playTone(659.25, 0.18, 'sine', 0.07, 0.27);
    this.playTone(783.99, 0.34, 'sine', 0.08, 0.36);
  }

  public playWarning() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(260, 0.16, 'sawtooth', 0.035, 0, 190);
    this.playTone(195, 0.22, 'sawtooth', 0.03, 0.14, 150);
  }

  public playCelebration() {
    if (!this.sfxEnabled) return;
    this.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, 0.38, 'triangle', 0.07, i * 0.09);
    });
  }

  public playFlip() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(420, 0.08, 'sine', 0.045, 0, 580);
  }

  public playMatch() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(659.25, 0.12, 'triangle', 0.06, 0);
    this.playTone(880, 0.2, 'triangle', 0.06, 0.07);
  }
}

export const gameAudio = new GameAudioService();
