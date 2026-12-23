import { describe, expect, it } from 'vitest';
import {
  claimMedalReward,
  evaluateMedals,
  hasClaimableMedal,
  MEDAL_CONFIGS,
  normalizeClaimedMedals,
} from '../src/data/medals';
import { exportSaveCode, importSaveCode, SaveManager } from '../src/storage/SaveManager';

describe('v3.0.0: Pilot Medals / Achievements Rack', () => {
  it('defines 12 unique medals and evaluates unlock + claimable state accurately', () => {
    expect(MEDAL_CONFIGS).toHaveLength(14);
    const save = new SaveManager('nonexistent_medals').load();
    expect(hasClaimableMedal(save)).toBe(false);

    save.bestWave = 12;
    save.bestBossRush = 4;
    save.totalScrap = 0;

    expect(hasClaimableMedal(save)).toBe(true);
    const evals = evaluateMedals(save);
    expect(evals.find((e) => e.config.id === 'first_blood')?.unlocked).toBe(true);
    expect(evals.find((e) => e.config.id === 'wave_10')?.unlocked).toBe(true);
    expect(evals.find((e) => e.config.id === 'br_4')?.unlocked).toBe(true);
    expect(evals.find((e) => e.config.id === 'wave_20')?.unlocked).toBe(false);

    // Claiming grants scrap once and blocks duplicate claims
    expect(claimMedalReward(save, 'first_blood')).toBe(true);
    expect(save.totalScrap).toBe(50);
    expect(claimMedalReward(save, 'first_blood')).toBe(false);
    expect(save.totalScrap).toBe(50);

    // Cannot claim locked medal
    expect(claimMedalReward(save, 'wave_20')).toBe(false);
  });

  it('preserves claimedMedals across SV2 export/import and strips invalid ids', () => {
    expect(normalizeClaimedMedals(['first_blood', 'bogus', 'first_blood', 123])).toEqual([
      'first_blood',
    ]);

    const save = new SaveManager('nonexistent_medals_2').load();
    save.claimedMedals = ['first_blood', 'br_1'];
    const code = exportSaveCode(save);
    const restored = importSaveCode(code);
    expect(restored?.claimedMedals).toEqual(['first_blood', 'br_1']);
  });
});
