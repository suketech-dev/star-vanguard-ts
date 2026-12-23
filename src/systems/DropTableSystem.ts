import type { Enemy } from '../entities/Enemy';
import type { PowerUpKind } from '../types';

export interface EnemyDropPlan {
  scrapCount: number;
  powerUp?: {
    chance: number;
    kind?: PowerUpKind;
  };
}

/**
 * Single source of truth for heavy enemy classification (used for VFX, hitstop, SFX, and drops).
 */
export function isHeavyEnemy(kind: Enemy['kind']): boolean {
  return (
    kind === 'miniboss' ||
    kind === 'cruiser' ||
    kind === 'turret' ||
    kind === 'shielder' ||
    kind === 'carrier'
  );
}

/**
 * Pure helper computing scrap and power-up drop plan on enemy destruction.
 */
export function resolveEnemyDrops(
  kind: Enemy['kind'],
  playerWeaponLevel: number,
  playerHp: number,
  playerMaxHp: number,
  gearDropBonus: number
): EnemyDropPlan {
  if (kind === 'miniboss') {
    const kindChoice: PowerUpKind =
      playerWeaponLevel < 4 ? 'P' : playerHp < playerMaxHp ? 'H' : 'B';
    return {
      scrapCount: 5,
      powerUp: { chance: 1, kind: kindChoice },
    };
  }
  if (kind === 'chest') {
    const kindChoice: PowerUpKind =
      playerWeaponLevel < 4 ? 'P' : playerHp < playerMaxHp ? 'H' : 'B';
    return {
      scrapCount: 4,
      powerUp: { chance: 1, kind: kindChoice },
    };
  }
  if (kind === 'carrier') {
    return {
      scrapCount: 5,
      powerUp: { chance: Math.min(0.95, 0.5 + gearDropBonus) },
    };
  }
  if (isHeavyEnemy(kind)) {
    return {
      scrapCount: 3,
      powerUp: { chance: Math.min(0.95, 0.38 + gearDropBonus) },
    };
  }
  return { scrapCount: 1 };
}

/**
 * Score bonus awarded on boss defeat by archetype.
 */
export function computeBossDeathBonus(archetype: string): number {
  if (archetype === 'omega_core') return 6000;
  if (archetype === 'hydra') return 5000;
  if (archetype === 'seraph') return 4500;
  return 3500;
}

/**
 * Floating victory callout displayed when a boss is destroyed.
 */
export function getBossSlainLabel(archetype: string): string {
  if (archetype === 'omega_core') return 'OVERLORD SLAIN!';
  if (archetype === 'hydra') return 'HYDRA SLAIN!';
  if (archetype === 'seraph') return 'PHOENIX SLAIN!';
  return 'KRAKEN SLAIN!';
}
