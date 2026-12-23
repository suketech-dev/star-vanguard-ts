export type ShipId = 'vanguard' | 'phantom' | 'titan' | 'nova' | 'spectre';

export type ShipMasteryState = Record<ShipId, number>;

export const MAX_MASTERY_LEVEL = 5;
export const MASTERY_COSTS: readonly number[] = [35, 70, 120, 190, 280] as const;

export const DEFAULT_SHIP_MASTERY: ShipMasteryState = {
  vanguard: 0,
  phantom: 0,
  titan: 0,
  nova: 0,
  spectre: 0,
};

export interface ShipConfig {
  readonly id: ShipId;
  readonly name: string;
  readonly cost: number;
  readonly color: string;
  readonly desc: string;
  readonly masteryDesc: string;
  readonly skinName: string;
  readonly hpBonus: number;
  readonly empBonus: number;
  readonly hitboxR: number;
  readonly grazeBonus: number;
  readonly overdriveRate: number;
}

export interface ShipMasteryBonus {
  readonly level: number;
  readonly rofMult: number;
  readonly grazeBonus: number;
  readonly overdriveRateBonus: number;
  readonly dmgBonus: number;
  readonly skinUnlocked: boolean;
}

export const SHIP_CONFIGS: readonly ShipConfig[] = [
  {
    id: 'vanguard',
    name: 'VANGUARD',
    cost: 0,
    color: '#e2e8f0',
    desc: 'BALANCED · สมดุลรอบด้าน เล่นง่าย',
    masteryDesc: '+4% ROF / LV (LV5 CRIMSON ACE)',
    skinName: 'CRIMSON ACE',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 3.5,
    grazeBonus: 0,
    overdriveRate: 1.0,
  },
  {
    id: 'phantom',
    name: 'PHANTOM',
    cost: 250,
    color: '#67e8f9',
    desc: 'SMALL CORE + LASER · ตัวเล็ก เฉียดง่าย ยิงเลเซอร์',
    masteryDesc: '+2PX GRAZE +6% OD / LV (LV5 GHOST)',
    skinName: 'GHOST CYAN',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 2.5,
    grazeBonus: 7,
    overdriveRate: 1.28,
  },
  {
    id: 'titan',
    name: 'TITAN',
    cost: 400,
    color: '#fde047',
    desc: '+2 HP +1 EMP · อึดพิเศษ ยิงจรวดหนัก',
    masteryDesc: '+8% DMG & EMP / LV (LV5 OBSIDIAN)',
    skinName: 'OBSIDIAN GOLD',
    hpBonus: 2,
    empBonus: 1,
    hitboxR: 4.0,
    grazeBonus: 0,
    overdriveRate: 1.0,
  },
  {
    id: 'nova',
    name: 'NOVA',
    cost: 1200,
    color: '#c084fc',
    desc: 'CRYSTAL + OD NOVA · วงแหวนคริสตัล + ระเบิด OD',
    masteryDesc: '+6% DMG + WIDE OD WAVE / LV (LV5 STARLIGHT)',
    skinName: 'STARLIGHT',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 3.0,
    grazeBonus: 4,
    overdriveRate: 1.15,
  },
  {
    id: 'spectre',
    name: 'SPECTRE',
    cost: 750,
    color: '#34d399',
    desc: 'DASH ASSASSIN · พุ่งไว ยิงเข็มคู่ติดตาม',
    masteryDesc: '+4% ROF +4% DMG / LV (LV5 EMERALD)',
    skinName: 'EMERALD ECHO',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 2.5,
    grazeBonus: 6,
    overdriveRate: 1.2,
  },
] as const;

export function isValidShipId(value: unknown): value is ShipId {
  return (
    value === 'vanguard' ||
    value === 'phantom' ||
    value === 'titan' ||
    value === 'nova' ||
    value === 'spectre'
  );
}

export function getShipConfig(id: ShipId): ShipConfig {
  return SHIP_CONFIGS.find((s) => s.id === id) ?? SHIP_CONFIGS[0];
}

export function clampMasteryLevel(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(MAX_MASTERY_LEVEL, Math.floor(value)));
}

export function getMasteryCost(currentLevel: number): number | null {
  const lvl = clampMasteryLevel(currentLevel);
  if (lvl >= MAX_MASTERY_LEVEL) return null;
  return MASTERY_COSTS[lvl] ?? null;
}

export function getShipMasteryBonus(shipId: ShipId, level: number): ShipMasteryBonus {
  const lvl = clampMasteryLevel(level);
  if (shipId === 'phantom') {
    return {
      level: lvl,
      rofMult: 1,
      grazeBonus: lvl * 2,
      overdriveRateBonus: lvl * 0.06,
      dmgBonus: 0,
      skinUnlocked: lvl >= MAX_MASTERY_LEVEL,
    };
  }
  if (shipId === 'titan') {
    return {
      level: lvl,
      rofMult: 1,
      grazeBonus: 0,
      overdriveRateBonus: 0,
      dmgBonus: lvl * 0.08,
      skinUnlocked: lvl >= MAX_MASTERY_LEVEL,
    };
  }
  if (shipId === 'spectre') {
    return {
      level: lvl,
      rofMult: Math.max(0.78, 1 - lvl * 0.04),
      grazeBonus: lvl,
      overdriveRateBonus: lvl * 0.03,
      dmgBonus: lvl * 0.04,
      skinUnlocked: lvl >= MAX_MASTERY_LEVEL,
    };
  }
  if (shipId === 'nova') {
    return {
      level: lvl,
      rofMult: Math.max(0.85, 1 - lvl * 0.03),
      grazeBonus: lvl,
      overdriveRateBonus: lvl * 0.04,
      dmgBonus: lvl * 0.06,
      skinUnlocked: lvl >= MAX_MASTERY_LEVEL,
    };
  }
  return {
    level: lvl,
    rofMult: Math.max(0.75, 1 - lvl * 0.04),
    grazeBonus: 0,
    overdriveRateBonus: 0,
    dmgBonus: 0,
    skinUnlocked: lvl >= MAX_MASTERY_LEVEL,
  };
}
