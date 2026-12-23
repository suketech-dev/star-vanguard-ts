export type UpgradeKey = 'hull' | 'weapon' | 'magnet' | 'emp' | 'greed';

export interface UpgradesState {
  hull: number;
  weapon: number;
  magnet: number;
  emp: number;
  greed: number;
}

export interface UpgradeConfig {
  readonly key: UpgradeKey;
  readonly label: string;
  readonly desc: string;
  readonly maxLevel: number;
  readonly costs: readonly number[];
  readonly color: string;
}

export const MAX_UPGRADE_LEVEL = 5;

export const DEFAULT_UPGRADES: UpgradesState = {
  hull: 0,
  weapon: 0,
  magnet: 0,
  emp: 0,
  greed: 0,
};

export const UPGRADE_CONFIGS: readonly UpgradeConfig[] = [
  {
    key: 'hull',
    label: 'HULL ARMOR',
    desc: '+1 MAX HP / LV · เพิ่มเลือดสูงสุด +1 ต่อเลเวล',
    maxLevel: 5,
    costs: [12, 26, 48, 120, 260],
    color: '#ec4899',
  },
  {
    key: 'weapon',
    label: 'START GUN',
    desc: '+TIER (LV4-5 +DMG) · อัปเกรดขั้นอาวุธ (LV4-5 แรงขึ้น)',
    maxLevel: 5,
    costs: [18, 40, 72, 140, 280],
    color: '#67e8f9',
  },
  {
    key: 'magnet',
    label: 'MAGNET CORE',
    desc: '+24px PULL / LV · ดูด Scrap ไกลขึ้น +24px ต่อเลเวล',
    maxLevel: 5,
    costs: [10, 22, 38, 100, 220],
    color: '#fde047',
  },
  {
    key: 'emp',
    label: 'EMP BAY',
    desc: '+1 START EMP (MAX 5) · เพิ่ม EMP เริ่มต้น +1 (สูงสุด 5)',
    maxLevel: 5,
    costs: [15, 32, 55, 130, 270],
    color: '#4ade80',
  },
  {
    key: 'greed',
    label: 'SCRAP MULT',
    desc: '+15% SCRAP / LV · รับ Scrap เพิ่มขึ้น +15% ต่อเลเวล',
    maxLevel: 5,
    costs: [20, 45, 90, 170, 320],
    color: '#c084fc',
  },
] as const;

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number | null {
  const cfg = UPGRADE_CONFIGS.find((u) => u.key === key);
  if (!cfg) return null;
  const lvl = Math.max(0, Math.floor(currentLevel));
  if (lvl >= cfg.maxLevel) return null;
  return cfg.costs[lvl] ?? null;
}

export function clampUpgradeLevel(value: unknown, maxLevel = MAX_UPGRADE_LEVEL): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(maxLevel, Math.floor(value)));
}

export function getScrapMultiplier(greedLevel: number): number {
  return 1 + clampUpgradeLevel(greedLevel) * 0.15;
}
