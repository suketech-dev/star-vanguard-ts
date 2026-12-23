import { clampHeatLevel, getMaxUnlockedHeat } from '../data/ascension';
import { normalizeArmedContracts, type BlackMarketContractId } from '../data/blackMarket';
import { normalizeClaimedMedals, type MedalId } from '../data/medals';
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
  selectedHeat: number;
  bestHeatCleared: number;
  dailyDateKey: string;
  dailyBestScore: number;
  muted: boolean;
  bgmEnabled: boolean;
  crtScanlines: boolean;
  shakeEnabled: boolean;
  dimPlayerBullets: boolean;
  showHitbox: boolean;
  touchSensitivity: number;
  totalScrap: number;
  upgrades: UpgradesState;
  selectedShip: ShipId;
  unlockedShips: ShipId[];
  shipMastery: ShipMasteryState;
  gear: GearState;
  claimedMedals: MedalId[];
  armedContracts: BlackMarketContractId[];
}

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestWave: 1,
  bestBossRush: 0,
  selectedHeat: 0,
  bestHeatCleared: 0,
  dailyDateKey: '',
  dailyBestScore: 0,
  muted: false,
  bgmEnabled: true,
  crtScanlines: true,
  shakeEnabled: true,
  dimPlayerBullets: false,
  showHitbox: true,
  touchSensitivity: 1.15,
  totalScrap: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  selectedShip: 'vanguard',
  unlockedShips: ['vanguard'],
  shipMastery: { ...DEFAULT_SHIP_MASTERY },
  gear: createDefaultGearState(),
  claimedMedals: [],
  armedContracts: [],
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
    spectre: clampMasteryLevel(raw?.spectre),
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
          armedContracts: [],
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
        bestHeatCleared: clampHeatLevel(parsed.bestHeatCleared),
        selectedHeat: Math.min(
          clampHeatLevel(parsed.selectedHeat),
          getMaxUnlockedHeat(
            clampHeatLevel(parsed.bestHeatCleared),
            typeof parsed.bestWave === 'number' && Number.isFinite(parsed.bestWave)
              ? Math.max(1, Math.floor(parsed.bestWave))
              : 1
          )
        ),
        dailyDateKey: typeof parsed.dailyDateKey === 'string' ? parsed.dailyDateKey.slice(0, 10) : '',
        dailyBestScore:
          typeof parsed.dailyBestScore === 'number' && Number.isFinite(parsed.dailyBestScore)
            ? Math.max(0, Math.floor(parsed.dailyBestScore))
            : 0,
        muted: Boolean(parsed.muted),
        bgmEnabled: typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
        crtScanlines:
          typeof parsed.crtScanlines === 'boolean' ? parsed.crtScanlines : true,
        shakeEnabled:
          typeof parsed.shakeEnabled === 'boolean' ? parsed.shakeEnabled : true,
        dimPlayerBullets:
          typeof parsed.dimPlayerBullets === 'boolean' ? parsed.dimPlayerBullets : false,
        showHitbox:
          typeof parsed.showHitbox === 'boolean' ? parsed.showHitbox : true,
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
        claimedMedals: normalizeClaimedMedals(parsed.claimedMedals),
        armedContracts: normalizeArmedContracts(parsed.armedContracts),
      };
    } catch {
      return {
        ...DEFAULT_SAVE,
        upgrades: { ...DEFAULT_UPGRADES },
        unlockedShips: ['vanguard'],
        shipMastery: { ...DEFAULT_SHIP_MASTERY },
        gear: createDefaultGearState(),
        claimedMedals: [],
        armedContracts: [],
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
          bestHeatCleared: clampHeatLevel(data.bestHeatCleared),
          selectedHeat: Math.min(
            clampHeatLevel(data.selectedHeat),
            getMaxUnlockedHeat(clampHeatLevel(data.bestHeatCleared), Math.max(1, Math.floor(data.bestWave)))
          ),
          dailyDateKey: typeof data.dailyDateKey === 'string' ? data.dailyDateKey.slice(0, 10) : '',
          dailyBestScore: Math.max(0, Math.floor(data.dailyBestScore ?? 0)),
          muted: Boolean(data.muted),
          bgmEnabled: typeof data.bgmEnabled === 'boolean' ? data.bgmEnabled : true,
          crtScanlines: Boolean(data.crtScanlines),
          shakeEnabled: typeof data.shakeEnabled === 'boolean' ? data.shakeEnabled : true,
          dimPlayerBullets:
            typeof data.dimPlayerBullets === 'boolean' ? data.dimPlayerBullets : false,
          showHitbox: typeof data.showHitbox === 'boolean' ? data.showHitbox : true,
          touchSensitivity: clampTouchSensitivity(data.touchSensitivity),
          totalScrap: Math.max(0, Math.floor(data.totalScrap)),
          upgrades: normalizeUpgrades(data.upgrades),
          selectedShip,
          unlockedShips,
          shipMastery: normalizeShipMastery(data.shipMastery),
          gear: normalizeGearState(data.gear),
          claimedMedals: normalizeClaimedMedals(data.claimedMedals),
          armedContracts: normalizeArmedContracts(data.armedContracts),
        })
      );
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }
}

const SAVE_BACKUP_PREFIX = 'SV2:';

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Exports a portable backup code (SV2:...) representing the full player save state.
 */
export function exportSaveCode(data: SaveData): string {
  const clean: SaveData = {
    highScore: Math.max(0, Math.floor(data.highScore)),
    bestWave: Math.max(1, Math.floor(data.bestWave)),
    bestBossRush: Math.max(0, Math.floor(data.bestBossRush ?? 0)),
    bestHeatCleared: clampHeatLevel(data.bestHeatCleared),
    selectedHeat: Math.min(
      clampHeatLevel(data.selectedHeat),
      getMaxUnlockedHeat(clampHeatLevel(data.bestHeatCleared), Math.max(1, Math.floor(data.bestWave)))
    ),
    dailyDateKey: typeof data.dailyDateKey === 'string' ? data.dailyDateKey.slice(0, 10) : '',
    dailyBestScore: Math.max(0, Math.floor(data.dailyBestScore ?? 0)),
    muted: Boolean(data.muted),
    bgmEnabled: typeof data.bgmEnabled === 'boolean' ? data.bgmEnabled : true,
    crtScanlines: Boolean(data.crtScanlines),
    shakeEnabled: typeof data.shakeEnabled === 'boolean' ? data.shakeEnabled : true,
    dimPlayerBullets: typeof data.dimPlayerBullets === 'boolean' ? data.dimPlayerBullets : false,
    showHitbox: typeof data.showHitbox === 'boolean' ? data.showHitbox : true,
    touchSensitivity: clampTouchSensitivity(data.touchSensitivity),
    totalScrap: Math.max(0, Math.floor(data.totalScrap)),
    upgrades: normalizeUpgrades(data.upgrades),
    selectedShip: normalizeSelectedShip(data.selectedShip, normalizeUnlockedShips(data.unlockedShips)),
    unlockedShips: normalizeUnlockedShips(data.unlockedShips),
    shipMastery: normalizeShipMastery(data.shipMastery),
    gear: normalizeGearState(data.gear),
    claimedMedals: normalizeClaimedMedals(data.claimedMedals),
    armedContracts: normalizeArmedContracts(data.armedContracts),
  };
  return SAVE_BACKUP_PREFIX + encodeBase64Utf8(JSON.stringify(clean));
}

/**
 * Parses and safely sanitizes an exported SV2:... backup code. Returns null if invalid.
 */
export function importSaveCode(code: string): SaveData | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith(SAVE_BACKUP_PREFIX)) return null;
    const json = decodeBase64Utf8(trimmed.slice(SAVE_BACKUP_PREFIX.length));
    const parsed = JSON.parse(json) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return null;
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
      bestHeatCleared: clampHeatLevel(parsed.bestHeatCleared),
      selectedHeat: Math.min(
        clampHeatLevel(parsed.selectedHeat),
        getMaxUnlockedHeat(
          clampHeatLevel(parsed.bestHeatCleared),
          typeof parsed.bestWave === 'number' && Number.isFinite(parsed.bestWave)
            ? Math.max(1, Math.floor(parsed.bestWave))
            : 1
        )
      ),
      dailyDateKey: typeof parsed.dailyDateKey === 'string' ? parsed.dailyDateKey.slice(0, 10) : '',
      dailyBestScore:
        typeof parsed.dailyBestScore === 'number' && Number.isFinite(parsed.dailyBestScore)
          ? Math.max(0, Math.floor(parsed.dailyBestScore))
          : 0,
      muted: Boolean(parsed.muted),
      bgmEnabled: typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
      crtScanlines: typeof parsed.crtScanlines === 'boolean' ? parsed.crtScanlines : true,
      shakeEnabled: typeof parsed.shakeEnabled === 'boolean' ? parsed.shakeEnabled : true,
      dimPlayerBullets:
        typeof parsed.dimPlayerBullets === 'boolean' ? parsed.dimPlayerBullets : false,
      showHitbox: typeof parsed.showHitbox === 'boolean' ? parsed.showHitbox : true,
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
      claimedMedals: normalizeClaimedMedals(parsed.claimedMedals),
      armedContracts: normalizeArmedContracts(parsed.armedContracts),
    };
  } catch {
    return null;
  }
}
