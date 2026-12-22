import type { EnemyKind } from '../types';

export type EvoForm = 1 | 2 | 3;

export const MAX_SHIP_LEVEL = 10;

/**
 * EXP required to advance from level N to N+1 (index 0 = Lv.1 -> Lv.2).
 * Cumulative:
 * - Lv.4 (MK-II STRIKER): 30 + 45 + 65 = 140 EXP (~Wave 3-4)
 * - Lv.8 (MK-III APEX):   140 + 90 + 120 + 155 + 195 = 700 EXP (~Wave 8-10)
 */
export const EXP_TO_NEXT_LEVEL: readonly number[] = [
  30,  // 1 -> 2
  45,  // 2 -> 3
  65,  // 3 -> 4 (EVOLVE MK-II)
  90,  // 4 -> 5
  120, // 5 -> 6
  155, // 6 -> 7
  195, // 7 -> 8 (EVOLVE MK-III APEX)
  240, // 8 -> 9
  300, // 9 -> 10 (MAX)
] as const;

export interface EvoFormConfig {
  readonly form: EvoForm;
  readonly shortTag: string;
  readonly name: string;
  readonly color: string;
  readonly dmgMult: number;
  readonly rofMult: number;
}

export const EVO_FORMS: Record<EvoForm, EvoFormConfig> = {
  1: {
    form: 1,
    shortTag: 'MK-I',
    name: 'MK-I FIGHTER',
    color: '#94a3b8',
    dmgMult: 1.0,
    rofMult: 1.0,
  },
  2: {
    form: 2,
    shortTag: 'MK-II',
    name: 'MK-II STRIKER',
    color: '#67e8f9',
    dmgMult: 1.1,
    rofMult: 0.94,
  },
  3: {
    form: 3,
    shortTag: 'APEX',
    name: 'MK-III APEX',
    color: '#fde047',
    dmgMult: 1.22,
    rofMult: 0.88,
  },
};

export function getEvoFormForLevel(level: number): EvoForm {
  if (level >= 8) return 3;
  if (level >= 4) return 2;
  return 1;
}

export function getExpRequiredForNextLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_SHIP_LEVEL, Math.floor(level)));
  if (clamped >= MAX_SHIP_LEVEL) return 0;
  return EXP_TO_NEXT_LEVEL[clamped - 1] ?? 0;
}

export function getEvoFormConfig(form: EvoForm): EvoFormConfig {
  return EVO_FORMS[form] ?? EVO_FORMS[1];
}

export function getEnemyExpReward(kind: EnemyKind | 'boss', isElite = false): number {
  let base = 8;
  if (kind === 'boss') base = 160;
  else if (kind === 'miniboss') base = 65;
  else if (kind === 'carrier' || kind === 'chest') base = 28;
  else if (kind === 'cruiser' || kind === 'turret' || kind === 'shielder') base = 18;
  else base = 8;
  return isElite ? Math.round(base * 1.5) : base;
}
