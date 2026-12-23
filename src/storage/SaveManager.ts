import {
  createDefaultGearState,
  normalizeGearState,
  type GearState,
} from '../data/gear';
import {
  clampMasteryLevel,
  DEFAULT_SHIP_MASTERY,
  isValidShipId,
  type ShipId,
  type ShipMasteryState,
} from '../data/ships';
import {
  clampUpgradeLevel,
  DEFAULT_UPGRADES,
  type UpgradesState,
} from '../data/upgrades';

export interface SaveData {
  highScore: number;
  bestWave: number;
  bestBossRush: number;
  muted: boolean;
  bgmEnabled: boolean;
  crtScanlines: boolean;
  touchSensitivity: number;
  totalScrap: number;
  upgrades: UpgradesState;
  selectedShip: ShipId;
  unlockedShips: ShipId[];
  shipMastery: ShipMasteryState;
  gear: GearState;
}

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestWave: 1,
  bestBossRush: 0,
  muted: false,
  bgmEnabled: true,
  crtScanlines: true,
  touchSensitivity: 1.15,
  totalScrap: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  selectedShip: 'vanguard',
  unlockedShips: ['vanguard'],
  shipMastery: { ...DEFAULT_SHIP_MASTERY },
  gear: createDefaultGearState(),
};

export function clampTouchSensitivity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1.15;
  return Math.max(0.8, Math.min(1.8, Math.round(value * 100) / 100));
}

function normalizeUpgrades(raw: Partial<UpgradesState> | undefined): UpgradesState {
  return {
    hull: clampUpgradeLevel(raw?.hull),
    weapon: clampUpgradeLevel(raw?.weapon),
    magnet: clampUpgradeLevel(raw?.magnet),
    emp: clampUpgradeLevel(raw?.emp),
    greed: clampUpgradeLevel(raw?.greed),
  };
}

function normalizeShipMastery(
  raw: Partial<ShipMasteryState> | undefined
): ShipMasteryState {
  return {
    vanguard: clampMasteryLevel(raw?.vanguard),
    phantom: clampMasteryLevel(raw?.phantom),
    titan: clampMasteryLevel(raw?.titan),
    nova: clampMasteryLevel(raw?.nova),
  };
}

function normalizeUnlockedShips(raw: unknown): ShipId[] {
  const set = new Set<ShipId>(['vanguard']);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (isValidShipId(item)) set.add(item);
    }
  }
  return Array.from(set);
}

function normalizeSelectedShip(raw: unknown, unlocked: ShipId[]): ShipId {
  if (isValidShipId(raw) && unlocked.includes(raw)) return raw;
  return 'vanguard';
}

export class SaveManager {
  private readonly key: string;

  constructor(key = 'star_vanguard_save_v1') {
    this.key = key;
  }

  load(): SaveData {
    try {
      const raw = globalThis.localStorage?.getItem(this.key);
      if (!raw) {
        return {
          ...DEFAULT_SAVE,
          upgrades: { ...DEFAULT_UPGRADES },
          unlockedShips: ['vanguard'],
          shipMastery: { ...DEFAULT_SHIP_MASTERY },
          gear: createDefaultGearState(),
        };
      }
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const unlockedShips = normalizeUnlockedShips(parsed.unlockedShips);
      const selectedShip = normalizeSelectedShip(parsed.selectedShip, unlockedShips);
      return {
        highScore:
          typeof parsed.highScore === 'number' && Number.isFinite(parsed.highScore)
            ? Math.max(0, Math.floor(parsed.highScore))
            : 0,
        bestWave:
          typeof parsed.bestWave === 'number' && Number.isFinite(parsed.bestWave)
            ? Math.max(1, Math.floor(parsed.bestWave))
            : 1,
        bestBossRush:
          typeof parsed.bestBossRush === 'number' && Number.isFinite(parsed.bestBossRush)
            ? Math.max(0, Math.floor(parsed.bestBossRush))
            : 0,
        muted: Boolean(parsed.muted),
        bgmEnabled: typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
        crtScanlines:
          typeof parsed.crtScanlines === 'boolean' ? parsed.crtScanlines : true,
        touchSensitivity: clampTouchSensitivity(parsed.touchSensitivity),
        totalScrap:
          typeof parsed.totalScrap === 'number' && Number.isFinite(parsed.totalScrap)
            ? Math.max(0, Math.floor(parsed.totalScrap))
            : 0,
        upgrades: normalizeUpgrades(parsed.upgrades),
        selectedShip,
        unlockedShips,
        shipMastery: normalizeShipMastery(parsed.shipMastery),
        gear: normalizeGearState(parsed.gear),
      };
    } catch {
      return {
        ...DEFAULT_SAVE,
        upgrades: { ...DEFAULT_UPGRADES },
        unlockedShips: ['vanguard'],
        shipMastery: { ...DEFAULT_SHIP_MASTERY },
        gear: createDefaultGearState(),
      };
    }
  }

  save(data: SaveData): void {
    try {
      const unlockedShips = normalizeUnlockedShips(data.unlockedShips);
      const selectedShip = normalizeSelectedShip(data.selectedShip, unlockedShips);
      globalThis.localStorage?.setItem(
        this.key,
        JSON.stringify({
          highScore: Math.max(0, Math.floor(data.highScore)),
          bestWave: Math.max(1, Math.floor(data.bestWave)),
          bestBossRush: Math.max(0, Math.floor(data.bestBossRush ?? 0)),
          muted: Boolean(data.muted),
          bgmEnabled: typeof data.bgmEnabled === 'boolean' ? data.bgmEnabled : true,
          crtScanlines: Boolean(data.crtScanlines),
          touchSensitivity: clampTouchSensitivity(data.touchSensitivity),
          totalScrap: Math.max(0, Math.floor(data.totalScrap)),
          upgrades: normalizeUpgrades(data.upgrades),
          selectedShip,
          unlockedShips,
          shipMastery: normalizeShipMastery(data.shipMastery),
          gear: normalizeGearState(data.gear),
        })
      );
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }
}
