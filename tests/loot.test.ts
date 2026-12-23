import { describe, expect, it } from 'vitest';
import {
  computeBossDeathBonus,
  getBossSlainLabel,
  isHeavyEnemy,
  resolveEnemyDrops,
} from '../src/systems/DropTableSystem';
import {
  findChainArcTargetIndex,
  findNearestTarget,
} from '../src/systems/LootAndArcSystem';

describe('v3.2.0: DropTableSystem & LootAndArcSystem', () => {
  it('classifies heavy enemies and computes deterministic drop plans', () => {
    expect(isHeavyEnemy('miniboss')).toBe(true);
    expect(isHeavyEnemy('carrier')).toBe(true);
    expect(isHeavyEnemy('spider')).toBe(false);

    const miniLowWep = resolveEnemyDrops('miniboss', 2, 5, 5, 0);
    expect(miniLowWep.scrapCount).toBe(5);
    expect(miniLowWep.powerUp?.kind).toBe('P');
    expect(miniLowWep.powerUp?.chance).toBe(1);

    const miniLowHp = resolveEnemyDrops('miniboss', 4, 3, 5, 0);
    expect(miniLowHp.powerUp?.kind).toBe('H');

    const chestFull = resolveEnemyDrops('chest', 4, 5, 5, 0);
    expect(chestFull.scrapCount).toBe(4);
    expect(chestFull.powerUp?.kind).toBe('B');

    const carrier = resolveEnemyDrops('carrier', 4, 5, 5, 0.25);
    expect(carrier.powerUp?.chance).toBeCloseTo(0.75, 5);
  });

  it('returns boss score bonuses and victory callouts for all archetypes', () => {
    expect(computeBossDeathBonus('omega_core')).toBe(6000);
    expect(computeBossDeathBonus('hydra')).toBe(5000);
    expect(computeBossDeathBonus('seraph')).toBe(4500);
    expect(computeBossDeathBonus('kraken')).toBe(3500);

    expect(getBossSlainLabel('omega_core')).toBe('OVERLORD SLAIN!');
    expect(getBossSlainLabel('kraken')).toBe('KRAKEN SLAIN!');
  });

  it('finds nearest chain arc and homing targets accurately', () => {
    const enemies = [
      { x: 100, y: 100 },
      { x: 120, y: 100 },
      { x: 200, y: 200 },
    ];
    expect(findChainArcTargetIndex(enemies, 100, 100, enemies[0], 76)).toBe(1);
    expect(findChainArcTargetIndex(enemies, 0, 0, null, 40)).toBe(-1);

    const targetWithBoss = findNearestTarget(
      enemies,
      { active: true, x: 102, y: 101 },
      103,
      101
    );
    expect(targetWithBoss).toEqual({ x: 102, y: 101 });

    const targetNoBoss = findNearestTarget(
      enemies,
      { active: false, x: 100, y: 100 },
      118,
      100
    );
    expect(targetNoBoss).toEqual({ x: 120, y: 100 });
  });
});
