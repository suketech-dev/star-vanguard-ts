export type ModuleId = 'pierce' | 'drones' | 'chain' | 'nanite' | 'emp_charge';
export type SynergyId = 'rail_arc' | 'repair_pod' | 'storm_emp';

export type RunModulesState = Record<ModuleId, number>;

export interface ModuleConfig {
  readonly id: ModuleId;
  readonly label: string;
  readonly badge: string;
  readonly desc: string;
  readonly maxLevel: number;
  readonly color: string;
}

export interface SynergyConfig {
  readonly id: SynergyId;
  readonly label: string;
  readonly badge: string;
  readonly requires: readonly [ModuleId, ModuleId];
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

export const SYNERGY_CONFIGS: readonly SynergyConfig[] = [
  {
    id: 'rail_arc',
    label: 'RAIL ARC EX',
    badge: 'RAIL EX',
    requires: ['pierce', 'chain'],
    color: '#67e8f9',
  },
  {
    id: 'repair_pod',
    label: 'REPAIR POD EX',
    badge: 'POD EX',
    requires: ['drones', 'nanite'],
    color: '#4ade80',
  },
  {
    id: 'storm_emp',
    label: 'STORM EMP EX',
    badge: 'STORM EX',
    requires: ['emp_charge', 'chain'],
    color: '#fde047',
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

export function getActiveSynergies(modules: RunModulesState): SynergyConfig[] {
  return SYNERGY_CONFIGS.filter(
    (s) => (modules[s.requires[0]] ?? 0) >= 2 && (modules[s.requires[1]] ?? 0) >= 2
  );
}

export function hasSynergy(modules: RunModulesState, id: SynergyId): boolean {
  const cfg = SYNERGY_CONFIGS.find((s) => s.id === id);
  if (!cfg) return false;
  return (modules[cfg.requires[0]] ?? 0) >= 2 && (modules[cfg.requires[1]] ?? 0) >= 2;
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

export function calcEmpEnemyDamage(
  hpScale: number,
  empSurgeLevel: number,
  stormEmpEx = false
): number {
  const mult = (1 + Math.max(0, empSurgeLevel) * 0.6) * (stormEmpEx ? 1.35 : 1);
  return Math.round(12 * Math.max(1, hpScale) * mult);
}

export function calcEmpBossDamage(
  hpScale: number,
  bossMaxHp: number,
  empSurgeLevel: number,
  stormEmpEx = false
): number {
  const safeBossHp = Math.max(0, bossMaxHp);
  if (safeBossHp <= 0) return 0;
  const baseRatio = 0.15 + Math.max(0, empSurgeLevel) * 0.03;
  const mult = stormEmpEx ? 1.15 : 1;
  const raw = Math.round((16 * Math.max(1, hpScale) + safeBossHp * baseRatio) * mult);
  const cap = Math.round(safeBossHp * 0.24);
  return Math.min(cap, raw);
}

export function getNaniteKillThreshold(naniteLevel: number, repairPodEx = false): number {
  if (repairPodEx) return 9;
  return naniteLevel >= 2 ? 12 : 18;
}
