import type { ShipId } from './ships';

const DAILY_SHIPS: readonly ShipId[] = ['vanguard', 'phantom', 'titan', 'nova', 'spectre'];

export interface DailyChallengeInfo {
  readonly dateKey: string;
  readonly seed: number;
  readonly featuredShip: ShipId;
  readonly scrapBonusMult: number;
}

/**
 * Returns local calendar date key in YYYY-MM-DD format.
 */
export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Deterministic 32-bit FNV-1a string hash for converting date keys into RNG seeds.
 */
export function hashSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Deterministic fast PRNG (Mulberry32) used for seeded Daily Challenge drafts & rolls.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDailyChallengeInfo(dateKey: string = getTodayDateKey()): DailyChallengeInfo {
  const seed = hashSeed(`star-vanguard-daily:${dateKey}`);
  const featuredShip = DAILY_SHIPS[seed % DAILY_SHIPS.length];
  return {
    dateKey,
    seed,
    featuredShip,
    scrapBonusMult: 1.25,
  };
}

/**
 * Updates dailyDateKey & dailyBestScore on a save record.
 * Returns true if the save state changed.
 */
export function recordDailyBestScore(
  save: { dailyDateKey: string; dailyBestScore: number },
  score: number,
  dateKey: string
): boolean {
  const cleanScore = Math.max(0, Math.floor(score));
  let changed = false;
  if (save.dailyDateKey !== dateKey) {
    save.dailyDateKey = dateKey;
    save.dailyBestScore = 0;
    changed = true;
  }
  if (cleanScore > save.dailyBestScore) {
    save.dailyBestScore = cleanScore;
    changed = true;
  }
  return changed;
}
