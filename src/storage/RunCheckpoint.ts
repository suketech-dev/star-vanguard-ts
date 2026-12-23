import type { BlackMarketContractId } from '../data/blackMarket';
import type { EvoForm } from '../data/evolution';
import type { RunMission } from '../data/missions';
import type { ModuleId, RunModulesState } from '../data/modules';
import type { ShipId } from '../data/ships';
import type { RunMode } from '../types';

export const OTA_CHECKPOINT_KEY = 'star_vanguard_ota_resume_v1';
const MAX_CHECKPOINT_AGE_MS = 2 * 60 * 60 * 1000; // 2 hours

export interface RunCheckpoint {
  v: 1;
  savedAt: number;
  mode: 'PLAYING' | 'PAUSED' | 'DRAFT';
  runMode: RunMode;
  heatLevel?: number;
  activeContracts?: BlackMarketContractId[];
  dailyDateKey: string;
  waveNum: number;
  score: number;
  kills: number;
  scrapCount: number;
  grazeCount: number;
  combo: number;
  maxCombo: number;
  overdrive: number;
  emergencyEmpLeft: number;
  naniteKills: number;
  damageTaken: number;
  bossKills: number;
  noEmpBossKill: boolean;
  overdriveTriggers: number;
  isNewBest: boolean;
  runStartHighScore: number;
  pendingBossDraft: boolean;
  modules: RunModulesState;
  draftChoices: ModuleId[];
  draftRerollsLeft?: number;
  runMissions: RunMission[];
  player: {
    shipId: ShipId;
    hp: number;
    maxHp: number;
    bombs: number;
    shield: boolean;
    weaponLevel: number;
    overclockTimer: number;
    level: number;
    exp: number;
    evoForm: EvoForm;
  };
}

export function saveRunCheckpoint(
  checkpoint: RunCheckpoint,
  key: string = OTA_CHECKPOINT_KEY
): boolean {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(checkpoint));
    return true;
  } catch {
    return false;
  }
}

export function clearRunCheckpoint(key: string = OTA_CHECKPOINT_KEY): void {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Loads and immediately removes a valid OTA run checkpoint (one-shot resume).
 * Returns null if missing, malformed, or expired.
 */
export function consumeRunCheckpoint(
  key: string = OTA_CHECKPOINT_KEY,
  nowMs: number = Date.now()
): RunCheckpoint | null {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return null;
    clearRunCheckpoint(key);
    const parsed = JSON.parse(raw) as Partial<RunCheckpoint>;
    if (!parsed || parsed.v !== 1 || !parsed.player) return null;
    if (
      typeof parsed.savedAt !== 'number' ||
      !Number.isFinite(parsed.savedAt) ||
      nowMs - parsed.savedAt > MAX_CHECKPOINT_AGE_MS
    ) {
      return null;
    }
    if (typeof parsed.waveNum !== 'number' || parsed.waveNum < 1) return null;
    return parsed as RunCheckpoint;
  } catch {
    clearRunCheckpoint(key);
    return null;
  }
}
