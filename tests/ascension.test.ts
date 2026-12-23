import { describe, expect, it } from 'vitest';
import {
  clampHeatLevel,
  getHeatConfig,
  getMaxUnlockedHeat,
  HEAT_CONFIGS,
  MAX_HEAT_LEVEL,
} from '../src/data/ascension';
import { isMedalUnlocked, MEDAL_CONFIGS } from '../src/data/medals';
import { getWaveScript } from '../src/data/waves';

describe('v4.1.0: Ascension Difficulty (Heat 0-5)', () => {
  it('unlocks Heat 1 after Wave 5 and scales up to Heat 5 as higher heats are cleared', () => {
    expect(HEAT_CONFIGS).toHaveLength(MAX_HEAT_LEVEL + 1);
    expect(getMaxUnlockedHeat(4, 0)).toBe(0);
    expect(getMaxUnlockedHeat(5, 0)).toBe(1);
    expect(getMaxUnlockedHeat(5, 1)).toBe(2);
    expect(getMaxUnlockedHeat(5, 4)).toBe(5);
    expect(getMaxUnlockedHeat(20, 5)).toBe(5);
    expect(clampHeatLevel(4, 2)).toBe(2);
    expect(clampHeatLevel(-3, 5)).toBe(0);

    const h0 = getWaveScript(3, 0);
    const h5 = getWaveScript(3, 5);
    const cfg5 = getHeatConfig(5);
    expect(h5.spawns[0].hpScale).toBeCloseTo(h0.spawns[0].hpScale * cfg5.hpMult, 2);
    expect(h5.spawns[0].speedScale).toBeCloseTo(h0.spawns[0].speedScale * cfg5.speedMult, 2);
  });

  it('unlocks Heat 1 and Heat 5 ascension medals based on bestHeatCleared', () => {
    const heat1 = MEDAL_CONFIGS.find((m) => m.id === 'heat_1')!;
    const heat5 = MEDAL_CONFIGS.find((m) => m.id === 'heat_5')!;
    expect(heat1).toBeDefined();
    expect(heat5).toBeDefined();

    expect(isMedalUnlocked(heat1, { bestWave: 5, bestBossRush: 0, highScore: 0, bestHeatCleared: 0 })).toBe(false);
    expect(isMedalUnlocked(heat1, { bestWave: 5, bestBossRush: 0, highScore: 0, bestHeatCleared: 1 })).toBe(true);
    expect(isMedalUnlocked(heat5, { bestWave: 5, bestBossRush: 0, highScore: 0, bestHeatCleared: 4 })).toBe(false);
    expect(isMedalUnlocked(heat5, { bestWave: 5, bestBossRush: 0, highScore: 0, bestHeatCleared: 5 })).toBe(true);
  });
});
