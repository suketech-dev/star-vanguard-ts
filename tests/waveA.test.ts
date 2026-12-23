import { describe, expect, it } from 'vitest';
import { Player } from '../src/entities/Player';
import { AudioSynth } from '../src/systems/AudioSynth';
import { exportSaveCode, importSaveCode, SaveManager } from '../src/storage/SaveManager';

describe('v4.3.0 Wave A: Phase Dash, Bullet Readability & Adaptive Boss Audio', () => {
  it('triggers Phase Dash with i-frames, enforces cooldown, and gives Phantom a faster cooldown', () => {
    const vanguard = new Player();
    vanguard.reset(undefined, 'vanguard');
    expect(vanguard.triggerDash(false)).toBe(true);
    expect(vanguard.dashTimer).toBeCloseTo(0.28, 2);
    expect(vanguard.invulnTimer).toBeGreaterThanOrEqual(0.34);
    expect(vanguard.dashCooldown).toBeCloseTo(4.5, 2);
    expect(vanguard.triggerDash(false)).toBe(false);

    const phantom = new Player();
    phantom.reset(undefined, 'phantom');
    expect(phantom.triggerDash(true)).toBe(true);
    expect(phantom.dashMaxCooldown).toBeCloseTo(2.88, 2);
  });

  it('persists dimPlayerBullets and showHitbox in Save Backup export/import', () => {
    const base = new SaveManager('nonexistent_wavea').load();
    const modified = { ...base, dimPlayerBullets: true, showHitbox: false };
    const code = exportSaveCode(modified);
    const restored = importSaveCode(code);
    expect(restored?.dimPlayerBullets).toBe(true);
    expect(restored?.showHitbox).toBe(false);
  });

  it('supports boss3 climax BGM track and dash SFX without throwing in headless tests', () => {
    const audio = new AudioSynth(true, true);
    audio.setBgmTrack('boss3');
    expect(audio.getBgmTrack()).toBe('boss3');
    expect(() => audio.dash()).not.toThrow();
  });
});
