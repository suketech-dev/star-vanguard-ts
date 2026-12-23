export const MAX_HEAT_LEVEL = 5;

export interface HeatConfig {
  readonly level: number;
  readonly name: string;
  readonly shortTag: string;
  readonly desc: string;
  readonly hpMult: number;
  readonly speedMult: number;
  readonly scrapMult: number;
  readonly scoreMult: number;
  readonly color: string;
}

export const HEAT_CONFIGS: readonly HeatConfig[] = [
  {
    level: 0,
    name: 'STANDARD',
    shortTag: 'H0',
    desc: 'BASE ARCADE',
    hpMult: 1.0,
    speedMult: 1.0,
    scrapMult: 1.0,
    scoreMult: 1.0,
    color: '#94a3b8',
  },
  {
    level: 1,
    name: 'IGNITION',
    shortTag: 'H1',
    desc: '+22% FOE HP · +25% SCRAP',
    hpMult: 1.22,
    speedMult: 1.08,
    scrapMult: 1.25,
    scoreMult: 1.2,
    color: '#4ade80',
  },
  {
    level: 2,
    name: 'OVERHEAT',
    shortTag: 'H2',
    desc: '+45% FOE HP · +50% SCRAP',
    hpMult: 1.45,
    speedMult: 1.15,
    scrapMult: 1.5,
    scoreMult: 1.45,
    color: '#38bdf8',
  },
  {
    level: 3,
    name: 'INFERNO',
    shortTag: 'H3',
    desc: '+72% FOE HP · +80% SCRAP',
    hpMult: 1.72,
    speedMult: 1.22,
    scrapMult: 1.8,
    scoreMult: 1.75,
    color: '#fde047',
  },
  {
    level: 4,
    name: 'CATACLYSM',
    shortTag: 'H4',
    desc: '+105% FOE HP · +115% SCRAP',
    hpMult: 2.05,
    speedMult: 1.3,
    scrapMult: 2.15,
    scoreMult: 2.1,
    color: '#fb923c',
  },
  {
    level: 5,
    name: 'NIGHTMARE',
    shortTag: 'H5',
    desc: '+145% FOE HP · +160% SCRAP',
    hpMult: 2.45,
    speedMult: 1.38,
    scrapMult: 2.6,
    scoreMult: 2.5,
    color: '#f43f5e',
  },
] as const;

export function clampHeatLevel(value: unknown, maxLevel = MAX_HEAT_LEVEL): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  const hi = Math.max(0, Math.min(MAX_HEAT_LEVEL, Math.floor(maxLevel)));
  return Math.max(0, Math.min(hi, Math.floor(value)));
}

export function getHeatConfig(level: number): HeatConfig {
  return HEAT_CONFIGS[clampHeatLevel(level)];
}

/**
 * Computes highest selectable Ascension Heat level:
 * - Clearing Wave 5 Boss on Heat 0 (bestWave >= 6) unlocks Heat 1.
 * - Clearing any Boss on Heat N unlocks Heat N + 1 up to MAX_HEAT_LEVEL (5).
 */
export function getMaxUnlockedHeat(bestHeatCleared: number, bestWave: number): number {
  const cleared = clampHeatLevel(bestHeatCleared);
  if (cleared >= 1) {
    return Math.min(MAX_HEAT_LEVEL, cleared + 1);
  }
  return bestWave >= 6 ? 1 : 0;
}
