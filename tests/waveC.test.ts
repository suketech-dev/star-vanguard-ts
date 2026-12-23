import { describe, expect, it } from 'vitest';
import {
  BLACK_MARKET_CONTRACTS,
  calcArmedContractsCost,
  getContractEnemyHpMult,
  getContractScrapMult,
  normalizeArmedContracts,
} from '../src/data/blackMarket';
import {
  createDefaultModules,
  getCursedDmgMult,
  getCursedRofMult,
  getCursedScrapMult,
  MODULE_CONFIGS,
} from '../src/data/modules';
import { SaveManager } from '../src/storage/SaveManager';

describe('v4.5.0: Wave C — Pre-Run Black Market & Cursed Modules', () => {
  it('defines 4 Black Market contracts with accurate cost and Blood Bounty scaling', () => {
    expect(BLACK_MARKET_CONTRACTS).toHaveLength(4);
    expect(calcArmedContractsCost(['extra_reroll', 'double_scrap'])).toBe(210);
    expect(getContractEnemyHpMult([])).toBe(1.0);
    expect(getContractScrapMult([])).toBe(1.0);
    expect(getContractEnemyHpMult(['double_scrap'])).toBe(1.25);
    expect(getContractScrapMult(['double_scrap'])).toBe(2.0);
    expect(normalizeArmedContracts(['extra_reroll', 'bogus', 'extra_reroll', 'start_shield'])).toEqual([
      'extra_reroll',
      'start_shield',
    ]);
  });

  it('persists armedContracts safely in SaveManager', () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
      configurable: true,
    });
    const mgr = new SaveManager('wave_c_test');
    const data = mgr.load();
    expect(data.armedContracts).toEqual([]);
    data.armedContracts = ['start_shield', 'double_scrap'];
    mgr.save(data);
    expect(mgr.load().armedContracts).toEqual(['start_shield', 'double_scrap']);
  });

  it('registers 2 cursed high-risk modules with expected risk/reward multipliers', () => {
    const cursed = MODULE_CONFIGS.filter((m) => m.cursed);
    expect(cursed.map((m) => m.id)).toEqual(['glass_cannon', 'overvolt_core']);
    const base = createDefaultModules();
    expect(base.glass_cannon).toBe(0);
    expect(base.overvolt_core).toBe(0);
    expect(getCursedDmgMult(0)).toBe(1.0);
    expect(getCursedDmgMult(1)).toBeCloseTo(1.45);
    expect(getCursedRofMult(0)).toBe(1.0);
    expect(getCursedRofMult(1)).toBeCloseTo(0.65);
    expect(getCursedScrapMult(0)).toBe(1.0);
    expect(getCursedScrapMult(1)).toBeCloseTo(0.75);
  });
});
