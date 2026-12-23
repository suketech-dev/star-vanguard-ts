export type GearSlot = 'core' | 'charm';
export type CoreGearId = 'glass_cannon' | 'auto_shield' | 'od_coil';
export type CharmGearId = 'lucky_magnet' | 'bounty_tag' | 'emergency_emp';
export type GearId = CoreGearId | CharmGearId;

export const MAX_GEAR_RANK = 4; // 0=locked, 1=C, 2=B, 3=A, 4=S
export const GEAR_COSTS: readonly number[] = [60, 110, 190, 320] as const;
export const GEAR_RANK_LABELS: readonly string[] = ['LOCKED', 'C', 'B', 'A', 'S'] as const;
export const GEAR_RANK_COLORS: readonly string[] = [
  '#cbd5e1',
  '#e2e8f0',
  '#4ade80',
  '#67e8f9',
  '#fde047',
] as const;

export interface GearConfig {
  readonly id: GearId;
  readonly slot: GearSlot;
  readonly name: string;
  readonly desc: string;
  readonly color: string;
}

export interface GearState {
  equippedCore: CoreGearId | null;
  equippedCharm: CharmGearId | null;
  ranks: Record<GearId, number>;
}

export interface GearEffectBonus {
  readonly dmgMult: number;
  readonly hpDelta: number;
  readonly odDurationMult: number;
  readonly bossStartShield: boolean;
  readonly wave1Shield: boolean;
  readonly dropRateBonus: number;
  readonly bossScrapMult: number;
  readonly emergencyEmpCharges: number;
}

export const GEAR_CONFIGS: readonly GearConfig[] = [
  {
    id: 'glass_cannon',
    slot: 'core',
    name: 'GLASS CANNON',
    desc: '+20-35% DMG, -2 HP · ยิงแรงขึ้น 20-35% แต่เลือดลด -2',
    color: '#f43f5e',
  },
  {
    id: 'auto_shield',
    slot: 'core',
    name: 'AUTO-SHIELD',
    desc: 'FREE SHIELD ON BOSS · เกราะฟรีเวฟบอส (แรงก์ A+: W1)',
    color: '#38bdf8',
  },
  {
    id: 'od_coil',
    slot: 'core',
    name: 'OVERDRIVE COIL',
    desc: '+20-50% OD TIME · ยืดเวลา Overdrive นานขึ้น 20-50%',
    color: '#fde047',
  },
  {
    id: 'lucky_magnet',
    slot: 'charm',
    name: 'LUCKY MAGNET',
    desc: '+12-27% DROPS · เพิ่มโอกาสดรอปไอเท็ม 12-27%',
    color: '#4ade80',
  },
  {
    id: 'bounty_tag',
    slot: 'charm',
    name: 'BOUNTY TAG',
    desc: '+20-50% BOSS SCRAP · บอสดรอป Scrap เพิ่ม 20-50%',
    color: '#f59e0b',
  },
  {
    id: 'emergency_emp',
    slot: 'charm',
    name: 'EMERGENCY EMP',
    desc: 'AUTO EMP AT 1 HP · ยิง EMP อัตโนมัติเมื่อเหลือ 1 HP',
    color: '#c084fc',
  },
] as const;

export function isValidCoreGearId(v: unknown): v is CoreGearId {
  return v === 'glass_cannon' || v === 'auto_shield' || v === 'od_coil';
}

export function isValidCharmGearId(v: unknown): v is CharmGearId {
  return v === 'lucky_magnet' || v === 'bounty_tag' || v === 'emergency_emp';
}

export function clampGearRank(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(MAX_GEAR_RANK, Math.floor(v)));
}

export function createDefaultGearState(): GearState {
  return {
    equippedCore: null,
    equippedCharm: null,
    ranks: {
      glass_cannon: 0,
      auto_shield: 0,
      od_coil: 0,
      lucky_magnet: 0,
      bounty_tag: 0,
      emergency_emp: 0,
    },
  };
}

export function normalizeGearState(raw: Partial<GearState> | undefined): GearState {
  const r = raw?.ranks;
  const ranks: Record<GearId, number> = {
    glass_cannon: clampGearRank(r?.glass_cannon),
    auto_shield: clampGearRank(r?.auto_shield),
    od_coil: clampGearRank(r?.od_coil),
    lucky_magnet: clampGearRank(r?.lucky_magnet),
    bounty_tag: clampGearRank(r?.bounty_tag),
    emergency_emp: clampGearRank(r?.emergency_emp),
  };
  const equippedCore =
    isValidCoreGearId(raw?.equippedCore) && ranks[raw.equippedCore] > 0
      ? raw.equippedCore
      : null;
  const equippedCharm =
    isValidCharmGearId(raw?.equippedCharm) && ranks[raw.equippedCharm] > 0
      ? raw.equippedCharm
      : null;
  return { equippedCore, equippedCharm, ranks };
}

export function getGearConfig(id: GearId): GearConfig {
  return GEAR_CONFIGS.find((g) => g.id === id) ?? GEAR_CONFIGS[0];
}

export function getGearUpgradeCost(currentRank: number): number | null {
  const rank = clampGearRank(currentRank);
  if (rank >= MAX_GEAR_RANK) return null;
  return GEAR_COSTS[rank] ?? null;
}

export function getGearRankLabel(rank: number): string {
  return GEAR_RANK_LABELS[clampGearRank(rank)] ?? 'LOCKED';
}

export function getGearRankColor(rank: number): string {
  return GEAR_RANK_COLORS[clampGearRank(rank)] ?? '#64748b';
}

export function getGearEffectBonus(gear: GearState): GearEffectBonus {
  const core = gear.equippedCore;
  const coreRank = core ? clampGearRank(gear.ranks[core]) : 0;
  const charm = gear.equippedCharm;
  const charmRank = charm ? clampGearRank(gear.ranks[charm]) : 0;

  return {
    dmgMult: core === 'glass_cannon' && coreRank > 0 ? 1.2 + (coreRank - 1) * 0.05 : 1.0,
    hpDelta: core === 'glass_cannon' && coreRank > 0 ? -2 : 0,
    odDurationMult: core === 'od_coil' && coreRank > 0 ? 1.2 + (coreRank - 1) * 0.1 : 1.0,
    bossStartShield: core === 'auto_shield' && coreRank > 0,
    wave1Shield: core === 'auto_shield' && coreRank >= 3,
    dropRateBonus: charm === 'lucky_magnet' && charmRank > 0 ? 0.12 + (charmRank - 1) * 0.05 : 0,
    bossScrapMult: charm === 'bounty_tag' && charmRank > 0 ? 1.2 + (charmRank - 1) * 0.1 : 1.0,
    emergencyEmpCharges:
      charm === 'emergency_emp' && charmRank > 0 ? (charmRank >= 3 ? 2 : 1) : 0,
  };
}
