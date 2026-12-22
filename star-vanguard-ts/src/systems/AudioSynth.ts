/**
 * Lightweight Web Audio API 16-bit chiptune synthesizer.
 * Zero external audio files required; unlocks cleanly on first user gesture.
 * Caches a reusable white-noise buffer to avoid per-explosion allocations.
 */
export class AudioSynth {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean;

  constructor(muted = false) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  unlock(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtor) {
        this.ctx = new AudioCtor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.ctx && !this.noiseBuffer) {
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.5));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, vol: number, delay = 0): void {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') {
      return;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const gain = this.ctx.createGain();
    const t0 = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0, 0, Math.min(dur, this.noiseBuffer.duration));
  }

  shoot(level: number): void {
    const base = 520 + level * 95;
    this.tone(base, base * 0.42, 0.06, 'square', 0.032);
  }

  hit(): void {
    this.tone(240, 120, 0.04, 'triangle', 0.03);
  }

  lightning(): void {
    this.tone(1320, 420, 0.055, 'sawtooth', 0.032);
  }

  explosion(big = false): void {
    if (big) {
      this.noise(0.32, 0.14);
      this.tone(150, 42, 0.34, 'sawtooth', 0.09);
    } else {
      this.noise(0.14, 0.08);
      this.tone(210, 62, 0.14, 'square', 0.045);
    }
  }

  scrap(): void {
    this.tone(920, 1320, 0.045, 'square', 0.025);
  }

  graze(): void {
    this.tone(1480, 1980, 0.032, 'triangle', 0.028);
  }

  overdrive(): void {
    this.tone(523, 523, 0.06, 'square', 0.06, 0);
    this.tone(659, 659, 0.06, 'square', 0.06, 0.05);
    this.tone(784, 784, 0.06, 'square', 0.06, 0.1);
    this.tone(1046, 1318, 0.18, 'square', 0.075, 0.15);
  }

  draftSelect(): void {
    this.tone(440, 440, 0.05, 'square', 0.055, 0);
    this.tone(659, 880, 0.14, 'square', 0.065, 0.055);
  }

  powerUp(): void {
    this.tone(523, 523, 0.06, 'square', 0.055, 0);
    this.tone(659, 659, 0.06, 'square', 0.055, 0.055);
    this.tone(784, 1046, 0.12, 'square', 0.06, 0.11);
  }

  bomb(): void {
    this.noise(0.5, 0.18);
    this.tone(360, 45, 0.48, 'sawtooth', 0.12);
    this.tone(180, 40, 0.52, 'square', 0.08, 0.04);
  }

  playerHit(): void {
    this.noise(0.22, 0.14);
    this.tone(175, 50, 0.24, 'sawtooth', 0.11);
  }

  bossWarn(): void {
    for (let i = 0; i < 3; i++) {
      this.tone(260, 180, 0.16, 'sawtooth', 0.06, i * 0.22);
    }
  }

  start(): void {
    this.tone(330, 330, 0.06, 'square', 0.05, 0);
    this.tone(440, 440, 0.06, 'square', 0.05, 0.06);
    this.tone(554, 659, 0.11, 'square', 0.055, 0.12);
  }

  gameOver(): void {
    this.tone(392, 349, 0.14, 'square', 0.055, 0);
    this.tone(330, 261, 0.18, 'square', 0.055, 0.15);
    this.tone(220, 146, 0.32, 'sawtooth', 0.055, 0.34);
  }
}
