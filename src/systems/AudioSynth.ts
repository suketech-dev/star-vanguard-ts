/**
 * Lightweight Web Audio API 16-bit chiptune synthesizer & procedural BGM sequencer.
 * Zero external audio files required; unlocks cleanly on first user gesture.
 * Features:
 * - 3-channel 16-bit Chiptune BGM (Lead Square + Driving Bass + Retro Percussion)
 * - Dynamic track switching: Stage Theme (140 BPM) -> Boss Theme (156 BPM) -> Boss Phase 2 (176 BPM)
 * - Dedicated MK-II / MK-III APEX Evolution Fanfare + 14 crisp arcade SFX
 */

export type BgmTrack = 'none' | 'stage' | 'boss' | 'boss2' | 'boss3';

// Note frequencies (Hz), 0 = rest
const N: Record<string, number> = {
  R: 0,
  D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, C3: 130.81,
  D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

// 32-step (2-bar, 16th-note) Heroic Space Stage Theme (A Minor, 140 BPM)
const STAGE_LEAD: readonly number[] = [
  N.A4, N.R, N.C5, N.E5, N.A5, N.R, N.G5, N.E5,
  N.F5, N.R, N.E5, N.C5, N.D5, N.R, N.C5, N.B4,
  N.G4, N.R, N.B4, N.D5, N.G5, N.R, N.F5, N.D5,
  N.E5, N.R, N.Gs4, N.B4, N.E5, N.D5, N.C5, N.B4,
];

const STAGE_BASS: readonly number[] = [
  N.A2, N.A3, N.A2, N.A3, N.A2, N.A3, N.G2, N.G3,
  N.F2, N.F3, N.F2, N.F3, N.F2, N.F3, N.E2, N.E3,
  N.G2, N.G3, N.G2, N.G3, N.G2, N.G3, N.F2, N.F3,
  N.E2, N.E3, N.E2, N.E3, N.E2, N.G2, N.A2, N.E2,
];

// 32-step Intense Kaiju Boss Battle Theme (D Phrygian / Minor, 156 BPM -> 176 BPM Phase 2)
const BOSS_LEAD: readonly number[] = [
  N.D5, N.R, N.Eb5, N.D5, N.A4, N.R, N.Bb4, N.A4,
  N.G4, N.A4, N.Bb4, N.D5, N.Cs5, N.R, N.A4, N.R,
  N.D5, N.R, N.F5, N.E5, N.D5, N.C5, N.Bb4, N.A4,
  N.Bb4, N.A4, N.G4, N.F4, N.E4, N.G4, N.A4, N.Cs5,
];

const BOSS_BASS: readonly number[] = [
  N.D2, N.D2, N.D3, N.D2, N.Eb2, N.Eb2, N.D2, N.D2,
  N.G2, N.G2, N.Bb2, N.G2, N.A2, N.A2, N.A3, N.A2,
  N.D2, N.D2, N.F2, N.D2, N.G2, N.G2, N.Ab2, N.G2,
  N.Bb2, N.Bb2, N.A2, N.G2, N.A2, N.A2, N.Cs4 / 2, N.A2,
];

export class AudioSynth {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean;
  private bgmEnabled: boolean;
  private currentTrack: BgmTrack = 'none';
  private bgmStep = 0;
  private bgmTimer: ReturnType<typeof setInterval> | null = null;

  constructor(muted = false, bgmEnabled = true) {
    this.muted = muted;
    this.bgmEnabled = bgmEnabled;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.muted) {
      this.stopBgmLoop();
    } else if (this.bgmEnabled && this.currentTrack !== 'none') {
      this.startBgmLoop();
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (!this.bgmEnabled) {
      this.stopBgmLoop();
    } else if (!this.muted && this.currentTrack !== 'none') {
      this.startBgmLoop();
    }
  }

  toggleBgm(): boolean {
    this.setBgmEnabled(!this.bgmEnabled);
    return this.bgmEnabled;
  }

  getBgmTrack(): BgmTrack {
    return this.currentTrack;
  }

  setBgmTrack(track: BgmTrack): void {
    if (track === this.currentTrack) {
      if (track !== 'none' && !this.muted && this.bgmEnabled && !this.bgmTimer) {
        this.startBgmLoop();
      }
      return;
    }
    this.currentTrack = track;
    this.bgmStep = 0;
    this.stopBgmLoop();
    if (track !== 'none' && !this.muted && this.bgmEnabled) {
      this.startBgmLoop();
    }
  }

  stopBgm(): void {
    this.setBgmTrack('none');
  }

  private getStepMs(track: BgmTrack): number {
    const bpm = track === 'boss3' ? 192 : track === 'boss2' ? 176 : track === 'boss' ? 156 : 140;
    return Math.round((60 / bpm / 4) * 1000); // 16th-note step duration
  }

  private startBgmLoop(): void {
    this.stopBgmLoop();
    if (this.currentTrack === 'none' || this.muted || !this.bgmEnabled) return;
    if (typeof setInterval === 'undefined') return;
    const stepMs = this.getStepMs(this.currentTrack);
    this.bgmTimer = setInterval(() => this.tickBgm(), stepMs);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private tickBgm(): void {
    if (this.muted || !this.bgmEnabled || this.currentTrack === 'none') return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const track = this.currentTrack;
    const step = this.bgmStep % 32;
    this.bgmStep = (this.bgmStep + 1) % 32;

    const isBoss = track === 'boss' || track === 'boss2' || track === 'boss3';
    const leadSeq = isBoss ? BOSS_LEAD : STAGE_LEAD;
    const bassSeq = isBoss ? BOSS_BASS : STAGE_BASS;
    const stepSec = this.getStepMs(track) / 1000;

    // 1. Lead Square Melody (octave-boosted climax in Boss Phase 2)
    let leadFreq = leadSeq[step] ?? 0;
    if (leadFreq > 0) {
      if (track === 'boss2' && step >= 16 && step < 24) {
        leadFreq *= 1.5;
      }
      this.tone(leadFreq, leadFreq, stepSec * 0.85, 'square', isBoss ? 0.024 : 0.021);
    }

    // 2. Driving Bassline
    const bassFreq = bassSeq[step] ?? 0;
    if (bassFreq > 0) {
      this.tone(
        bassFreq,
        bassFreq,
        stepSec * 0.9,
        isBoss ? 'sawtooth' : 'triangle',
        isBoss ? 0.022 : 0.032
      );
    }

    // 3. Retro Percussion (Kick on 0,8,16,24; Snare on 4,12,20,28; Hi-hat on odd 16ths)
    if (step % 8 === 0 || (isBoss && step % 8 === 6)) {
      this.tone(128, 42, 0.065, 'triangle', 0.042);
    } else if (step % 8 === 4) {
      this.noise(0.055, 0.026);
    } else if (step % 2 === 1) {
      this.noise(0.018, 0.01);
    }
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
    if (this.currentTrack !== 'none' && !this.muted && this.bgmEnabled && !this.bgmTimer) {
      this.startBgmLoop();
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

  /**
   * Dedicated 16-bit Evolution Fanfare (MK-II STRIKER & MK-III APEX).
   */
  evolve(isApex = false): void {
    if (isApex) {
      // Grand 6-note radiant golden chord fanfare
      const notes = [N.C5, N.E5, N.G5, N.B5, N.C6, N.E6];
      notes.forEach((freq, i) => {
        const dur = i === notes.length - 1 ? 0.34 : 0.07;
        this.tone(freq, freq, dur, 'square', 0.065, i * 0.055);
        this.tone(freq * 0.5, freq * 0.5, dur, 'triangle', 0.05, i * 0.055);
      });
    } else {
      // Heroic 4-note MK-II Striker arpeggio
      const notes = [N.C5, N.E5, N.G5, N.C6];
      notes.forEach((freq, i) => {
        const dur = i === notes.length - 1 ? 0.24 : 0.065;
        this.tone(freq, freq, dur, 'square', 0.06, i * 0.055);
      });
    }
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

  dash(): void {
    this.tone(520, 1080, 0.09, 'triangle', 0.06, 0);
    this.tone(260, 780, 0.11, 'square', 0.04, 0.02);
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
    this.stopBgm();
    this.tone(392, 349, 0.14, 'square', 0.055, 0);
    this.tone(330, 261, 0.18, 'square', 0.055, 0.15);
    this.tone(220, 146, 0.32, 'sawtooth', 0.055, 0.34);
  }
}
