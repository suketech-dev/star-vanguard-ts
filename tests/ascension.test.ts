import { describe, expect, it } from 'vitest';
import {
  clampHeatLevel,
  getHeatConfig,
  getMaxUnlockedHeat,
  HEAT_CONFIGS,
  MAX_HEAT_LEVEL,
} from '../src/data/ascension';
import { evaluateMedals } from '../src/data/medals';
import { getWaveScript } from '../src/data/waves';
import { SaveManager } from '../src/storage/SaveManager';

describe('v4.1.0: Ascension Difficulty (Heat 0-5)', () => {
  it('unlocks Heat 1 after Wave 5 Boss (bestWave >= 6) and scales up to Heat 5', () => {
    expect(HEAT_CONFIGS).toHaveLength(MAX_HEAT_LEVEL + 1);
    expect(getMaxUnlockedHeat(0, 5)).toBe(0);
    expect(getMaxUnlockedHeat(0, 6)).toBe(1);
    expect(getMaxUnlockedHeat(1, 6)).toBe(2);
    expect(getMaxUnlockedHeat(4, 6)).toBe(5);
    expect(getMaxUnlockedHeat(5, 20)).toBe(5);
    expect(clampHeatLevel(4, 2)).toBe(2);
    expect(clampHeatLevel(-3, 5)).toBe(0);

    const h0 = getWaveScript(3, 0);
    const h5 = getWaveScript(3, 5);
    const cfg5 = getHeatConfig(5);
    expect(h5.hpScale).toBeCloseTo(h0.hpScale * cfg5.hpMult, 2);
    expect(h5.speedScale).toBeCloseTo(h0.speedScale * cfg5.speedMult, 2);
  });

  it('unlocks Heat 1 and Heat 5 ascension medals based on bestHeatCleared', () => {
    const base = { ...new SaveManager('nonexistent_ascension').load(), bestWave: 6 };

    const eval0 = evaluateMedals({ ...base, bestHeatCleared: 0 });
    expect(eval0.find((m) => m.config.id === 'heat_1')?.unlocked).toBe(false);
    expect(eval0.find((m) => m.config.id === 'heat_5')?.unlocked).toBe(false);

    const eval1 = evaluateMedals({ ...base, bestHeatCleared: 1 });
    expect(eval1.find((m) => m.config.id === 'heat_1')?.unlocked).toBe(true);
    expect(eval1.find((m) => m.config.id === 'heat_5')?.unlocked).toBe(false);

    const eval5 = evaluateMedals({ ...base, bestHeatCleared: 5 });
    expect(eval5.find((m) => m.config.id === 'heat_1')?.unlocked).toBe(true);
    expect(eval5.find((m) => m.config.id === 'heat_5')?.unlocked).toBe(true);
  });
});
