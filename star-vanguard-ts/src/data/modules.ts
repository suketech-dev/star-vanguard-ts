export type ModuleId = 'pierce' | 'drones' | 'chain' | 'nanite' | 'emp_charge';

export type RunModulesState = Record<ModuleId, number>;

export interface ModuleConfig {
  readonly id: ModuleId;
  readonly label: string;
  readonly badge: string;
  readonly desc: string;
  readonly maxLevel: number;
  readonly color: string;
}

export const MODULE_CONFIGS: readonly ModuleConfig[] = [
  {
    id: 'pierce',
    label: 'PIERCE CORE',
    badge: 'PRC',
    desc: 'SHOTS PIERCE +1 ENEMY',
    maxLevel: 2,
    color: '#67e8f9',
  },
  {
    id: 'drones',
    label: 'WING DRONES',
    badge: 'DRN',
    desc: '2 AUTO PODS (+ROF LV2)',
    maxLevel: 2,
    color: '#4ade80',
  },
  {
    id: 'chain',
    label: 'CHAIN ARC',
    badge: 'ARC',
    desc: 'HITS ZAP NEARBY FOES',
    maxLevel: 2,
    color: '#fde047',
  },
  {
    id: 'nanite',
    label: 'NANITE HULL',
    badge: 'NAN',
    desc: '+1 HP EVERY 18 KILLS',
    maxLevel: 2,
    color: '#f472b6',
  },
  {
    id: 'emp_charge',
    label: 'EMP SURGE',
    badge: 'EMP',
    desc: '+60% EMP & BULLET->SCRAP',
    maxLevel: 2,
    color: '#c084fc',
  },
] as const;

export function createDefaultModules(): RunModulesState {
  return {
    pierce: 0,
    drones: 0,
    chain: 0,
    nanite: 0,
    emp_charge: 0,
  };
}

export function getModuleConfig(id: ModuleId): ModuleConfig {
  const found = MODULE_CONFIGS.find((m) => m.id === id);
  return found ?? MODULE_CONFIGS[0];
}

export function rollDraftChoices(
  current: RunModulesState,
  count = 3,
  rng: () => number = Math.random
): ModuleConfig[] {
  const available = MODULE_CONFIGS.filter((m) => (current[m.id] ?? 0) < m.maxLevel);
  const pool = [...available];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, Math.max(0, count));
}

export function calcEmpEnemyDamage(hpScale: number, empSurgeLevel: number): number {
  const mult = 1 + Math.max(0, empSurgeLevel) * 0.6;
  return Math.round(12 * Math.max(1, hpScale) * mult);
}

export function calcEmpBossDamage(
  hpScale: number,
  bossMaxHp: number,
  empSurgeLevel: number
): number {
  const mult = 1 + Math.max(0, empSurgeLevel) * 0.6;
  return Math.round((28 * Math.max(1, hpScale) + Math.max(0, bossMaxHp) * 0.12) * mult);
}

export function getNaniteKillThreshold(naniteLevel: number): number {
  return naniteLevel >= 2 ? 12 : 18;
}
