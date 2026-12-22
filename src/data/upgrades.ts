export type UpgradeKey = 'hull' | 'weapon' | 'magnet' | 'emp';

export interface UpgradesState {
  hull: number;
  weapon: number;
  magnet: number;
  emp: number;
}

export interface UpgradeConfig {
  readonly key: UpgradeKey;
  readonly label: string;
  readonly desc: string;
  readonly maxLevel: number;
  readonly costs: readonly number[];
  readonly color: string;
}

export const DEFAULT_UPGRADES: UpgradesState = {
  hull: 0,
  weapon: 0,
  magnet: 0,
  emp: 0,
};

export const UPGRADE_CONFIGS: readonly UpgradeConfig[] = [
  {
    key: 'hull',
    label: 'HULL ARMOR',
    desc: '+1 MAX HP',
    maxLevel: 3,
    costs: [12, 26, 48],
    color: '#ec4899',
  },
  {
    key: 'weapon',
    label: 'START GUN',
    desc: '+1 START TIER',
    maxLevel: 3,
    costs: [18, 40, 72],
    color: '#67e8f9',
  },
  {
    key: 'magnet',
    label: 'MAGNET CORE',
    desc: '+24px PULL',
    maxLevel: 3,
    costs: [10, 22, 38],
    color: '#fde047',
  },
  {
    key: 'emp',
    label: 'EMP BAY',
    desc: '+1 START EMP',
    maxLevel: 3,
    costs: [15, 32, 55],
    color: '#4ade80',
  },
] as const;

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number | null {
  const cfg = UPGRADE_CONFIGS.find((u) => u.key === key);
  if (!cfg) return null;
  const lvl = Math.max(0, Math.floor(currentLevel));
  if (lvl >= cfg.maxLevel) return null;
  return cfg.costs[lvl] ?? null;
}

export function clampUpgradeLevel(value: unknown, maxLevel = 3): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(maxLevel, Math.floor(value)));
}
