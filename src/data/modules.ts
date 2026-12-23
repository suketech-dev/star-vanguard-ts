export type ModuleId =
  | 'pierce'
  | 'drones'
  | 'chain'
  | 'nanite'
  | 'emp_charge'
  | 'missiles'
  | 'rapid_core'
  | 'blast_nova'
  | 'glass_cannon'
  | 'overvolt_core';

export type SynergyId =
  | 'rail_arc'
  | 'repair_pod'
  | 'storm_emp'
  | 'salvo_storm'
  | 'hyper_rail'
  | 'supernova';

export type RunModulesState = Record<ModuleId, number>;

export const DEFAULT_DRAFT_REROLLS = 2;

export interface ModuleConfig {
  readonly id: ModuleId;
  readonly label: string;
  readonly badge: string;
  readonly desc: string;
  readonly maxLevel: number;
  readonly color: string;
  readonly cursed?: boolean;
}

export interface SynergyConfig {
  readonly id: SynergyId;
  readonly label: string;
  readonly badge: string;
  readonly requires: readonly [ModuleId, ModuleId];
  readonly color: string;
}

export interface SynergyHint {
  readonly synergy: SynergyConfig;
  readonly unlocksNow: boolean;
}

export const MODULE_CONFIGS: readonly ModuleConfig[] = [
  {
    id: 'pierce',
    label: 'PIERCE CORE',
    badge: 'PRC',
    desc: 'PIERCE +1 · กระสุนเจาะทะลุศัตรู +1 ตัว',
    maxLevel: 2,
    color: '#67e8f9',
  },
  {
    id: 'drones',
    label: 'WING DRONES',
    badge: 'DRN',
    desc: '2 AUTO PODS · โดรนยิงอัตโนมัติ 2 ลำ',
    maxLevel: 2,
    color: '#4ade80',
  },
  {
    id: 'chain',
    label: 'CHAIN ARC',
    badge: 'ARC',
    desc: 'CHAIN ZAP · ช็อตสายฟ้าชิ่งศัตรูใกล้เคียง',
    maxLevel: 2,
    color: '#fde047',
  },
  {
    id: 'nanite',
    label: 'NANITE HULL',
    badge: 'NAN',
    desc: '+1 HP / 18 KILLS · ฟื้นฟู +1 HP ทุก 18 คิล',
    maxLevel: 2,
    color: '#f472b6',
  },
  {
    id: 'emp_charge',
    label: 'EMP SURGE',
    badge: 'EMP',
    desc: '+60% EMP · EMP แรงขึ้น แปลงกระสุนเป็น Scrap',
    maxLevel: 2,
    color: '#c084fc',
  },
  {
    id: 'missiles',
    label: 'SEEKER POD',
    badge: 'MSL',
    desc: 'HOMING MISSILES · ยิงมิสไซล์ติดตามอัตโนมัติ',
    maxLevel: 2,
    color: '#fb923c',
  },
  {
    id: 'rapid_core',
    label: 'OVERCLOCK CORE',
    badge: 'ROF',
    desc: '+16% ROF & +20% OD · ยิงไวขึ้น 16% ชาร์จ OD เร็วขึ้น',
    maxLevel: 2,
    color: '#38bdf8',
  },
  {
    id: 'blast_nova',
    label: 'NOVA SHATTER',
    badge: 'BMB',
    desc: 'DEATH AOE · ศัตรูระเบิดทำดาเมจวงกว้างเมื่อตาย',
    maxLevel: 2,
    color: '#fb7185',
  },
  {
    id: 'glass_cannon',
    label: 'GLASS CANNON',
    badge: 'GLS',
    desc: '+45% DMG / -1 MAX HP · ดาเมจ +45% แต่ HP สูงสุด -1',
    maxLevel: 1,
    color: '#f43f5e',
    cursed: true,
  },
  {
    id: 'overvolt_core',
    label: 'OVERVOLT CORE',
    badge: 'OVL',
    desc: '+35% ROF / -25% SCR · ยิงไว +35% แต่ดรอป Scrap -25%',
    maxLevel: 1,
    color: '#f59e0b',
    cursed: true,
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
  {
    id: 'salvo_storm',
    label: 'SALVO STORM EX',
    badge: 'SALVO EX',
    requires: ['missiles', 'drones'],
    color: '#fb923c',
  },
  {
    id: 'hyper_rail',
    label: 'HYPER RAIL EX',
    badge: 'HYPER EX',
    requires: ['rapid_core', 'pierce'],
    color: '#38bdf8',
  },
  {
    id: 'supernova',
    label: 'SUPERNOVA EX',
    badge: 'NOVA EX',
    requires: ['blast_nova', 'emp_charge'],
    color: '#fb7185',
  },
] as const;

export function createDefaultModules(): RunModulesState {
  return {
    pierce: 0,
    drones: 0,
    chain: 0,
    nanite: 0,
    emp_charge: 0,
    missiles: 0,
    rapid_core: 0,
    blast_nova: 0,
    glass_cannon: 0,
    overvolt_core: 0,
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

/**
 * Returns the highest-priority synergy hint if picking `candidateId` would unlock or advance a synergy.
 */
export function getSynergyHintForModule(
  current: RunModulesState,
  candidateId: ModuleId
): SynergyHint | null {
  const nextLvl = (current[candidateId] ?? 0) + 1;
  let partialMatch: SynergyHint | null = null;
  for (const syn of SYNERGY_CONFIGS) {
    const [a, b] = syn.requires;
    if (a !== candidateId && b !== candidateId) continue;
    const partner = a === candidateId ? b : a;
    const partnerLvl = current[partner] ?? 0;
    if (partnerLvl >= 2 && nextLvl >= 2) {
      return { synergy: syn, unlocksNow: true };
    }
    if (partnerLvl >= 1 && !partialMatch) {
      partialMatch = { synergy: syn, unlocksNow: false };
    }
  }
  return partialMatch;
}

function pickWeighted(
  pool: ModuleConfig[],
  current: RunModulesState,
  count: number,
  rng: () => number
): ModuleConfig[] {
  const remaining = [...pool];
  const picked: ModuleConfig[] = [];
  while (picked.length < count && remaining.length > 0) {
    const weights = remaining.map((m) => {
      if (m.cursed) return 0.72;
      const hint = getSynergyHintForModule(current, m.id);
      if (hint?.unlocksNow) return 2.1;
      if (hint) return 1.5;
      return 1.0;
    });
    const total = weights.reduce((sum, w) => sum + w, 0);
    let roll = rng() * total;
    let chosenIdx = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(remaining.splice(chosenIdx, 1)[0]);
  }
  return picked;
}

export function rollDraftChoices(
  current: RunModulesState,
  count = 3,
  rng: () => number = Math.random,
  excludeIds?: readonly ModuleId[]
): ModuleConfig[] {
  const targetCount = Math.max(0, count);
  if (targetCount === 0) return [];
  const available = MODULE_CONFIGS.filter((m) => (current[m.id] ?? 0) < m.maxLevel);
  if (available.length === 0) return [];

  const excluded = excludeIds && excludeIds.length > 0 ? new Set(excludeIds) : null;
  if (!excluded) {
    return pickWeighted(available, current, targetCount, rng);
  }

  const fresh = available.filter((m) => !excluded.has(m.id));
  const picked = pickWeighted(fresh, current, targetCount, rng);
  if (picked.length < targetCount) {
    const pickedSet = new Set(picked.map((m) => m.id));
    const fallback = available.filter((m) => !pickedSet.has(m.id));
    picked.push(...pickWeighted(fallback, current, targetCount - picked.length, rng));
  }
  return picked;
}

export function calcDraftSkipScrap(waveNum: number): number {
  return Math.min(45, 14 + Math.floor(Math.max(1, waveNum) * 1.5));
}

export function getRapidCoreRofMult(level: number): number {
  if (level >= 2) return 0.74;
  if (level === 1) return 0.86;
  return 1.0;
}

export function getRapidCoreOdMult(level: number): number {
  if (level >= 2) return 1.4;
  if (level === 1) return 1.2;
  return 1.0;
}

export function getCursedDmgMult(glassCannonLevel: number): number {
  return glassCannonLevel >= 1 ? 1.45 : 1.0;
}

export function getCursedRofMult(overvoltCoreLevel: number): number {
  return overvoltCoreLevel >= 1 ? 0.65 : 1.0;
}

export function getCursedScrapMult(overvoltCoreLevel: number): number {
  return overvoltCoreLevel >= 1 ? 0.75 : 1.0;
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
