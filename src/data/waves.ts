import type { SpawnKind } from '../types';
import { getHeatConfig } from './ascension';
import { getBossConfig } from './bosses';

export interface WaveEventConfig {
  readonly t: number;
  readonly type: SpawnKind;
  readonly count: number;
  readonly interval: number;
  readonly pattern: string;
}

export interface WaveBlueprint {
  readonly subtitle: string;
  readonly isBoss?: boolean;
  readonly events: readonly WaveEventConfig[];
}

export interface ScaledWaveScript extends WaveBlueprint {
  readonly waveNum: number;
  readonly cycleWave: number;
  readonly loopTier: number;
  readonly hpScale: number;
  readonly speedScale: number;
}

export const WAVE_BLUEPRINTS: Readonly<Record<number, WaveBlueprint>> = {
  1: {
    subtitle: 'VOID ARACHNIDS',
    events: [
      { t: 0.5, type: 'spider', count: 4, interval: 0.55, pattern: 'lineLeft' },
      { t: 3.4, type: 'spider', count: 4, interval: 0.55, pattern: 'lineRight' },
      { t: 6.4, type: 'chest', count: 1, interval: 0, pattern: 'right' },
      { t: 7.2, type: 'cruiser', count: 2, interval: 1.3, pattern: 'flanks' },
      { t: 11.2, type: 'spider', count: 5, interval: 0.42, pattern: 'vForm' },
    ],
  },
  2: {
    subtitle: 'CRIMSON IMP SWARM',
    events: [
      { t: 0.5, type: 'spider', count: 5, interval: 0.48, pattern: 'dualSine' },
      { t: 3.0, type: 'chaser', count: 3, interval: 0.85, pattern: 'aimed' },
      { t: 5.5, type: 'meteor', count: 3, interval: 0.72, pattern: 'randomX' },
      { t: 6.4, type: 'chest', count: 1, interval: 0, pattern: 'left' },
      { t: 7.4, type: 'cruiser', count: 2, interval: 1.2, pattern: 'flanks' },
      { t: 10.6, type: 'spider', count: 6, interval: 0.34, pattern: 'lineLeft' },
    ],
  },
  3: {
    subtitle: 'WYVERN AMBUSH',
    events: [
      { t: 0.6, type: 'turret', count: 2, interval: 0.8, pattern: 'flanks' },
      { t: 3.0, type: 'spider', count: 6, interval: 0.35, pattern: 'vForm' },
      { t: 5.6, type: 'chaser', count: 3, interval: 0.68, pattern: 'aimed' },
      { t: 6.4, type: 'chest', count: 1, interval: 0, pattern: 'center' },
      { t: 7.6, type: 'meteor', count: 4, interval: 0.52, pattern: 'aimed' },
      { t: 10.6, type: 'miniboss', count: 1, interval: 0, pattern: 'center' },
    ],
  },
  4: {
    subtitle: 'BEETLE HORDE',
    events: [
      { t: 0.5, type: 'meteor', count: 4, interval: 0.5, pattern: 'randomX' },
      { t: 2.2, type: 'shielder', count: 2, interval: 1.1, pattern: 'flanks' },
      { t: 4.6, type: 'chaser', count: 4, interval: 0.62, pattern: 'aimed' },
      { t: 7.0, type: 'cruiser', count: 2, interval: 0.9, pattern: 'flanks' },
      { t: 8.6, type: 'chest', count: 1, interval: 0, pattern: 'right' },
      { t: 9.4, type: 'spider', count: 7, interval: 0.28, pattern: 'lineRight' },
      { t: 12.2, type: 'turret', count: 1, interval: 0, pattern: 'center' },
    ],
  },
  5: {
    subtitle: 'ABYSSAL KRAKEN',
    isBoss: true,
    events: [{ t: 1.3, type: 'boss', count: 1, interval: 0, pattern: 'boss' }],
  },
};

const RANDOM_ENEMY_POOL: readonly {
  readonly type: SpawnKind;
  readonly minLoop: number;
  readonly baseCount: number;
  readonly interval: number;
  readonly patterns: readonly string[];
}[] = [
  { type: 'spider', minLoop: 0, baseCount: 4, interval: 0.34, patterns: ['lineLeft', 'lineRight', 'vForm', 'dualSine'] },
  { type: 'chaser', minLoop: 0, baseCount: 3, interval: 0.6, patterns: ['aimed', 'flanks'] },
  { type: 'cruiser', minLoop: 0, baseCount: 2, interval: 0.95, patterns: ['flanks', 'center'] },
  { type: 'meteor', minLoop: 0, baseCount: 3, interval: 0.5, patterns: ['randomX', 'aimed'] },
  { type: 'turret', minLoop: 1, baseCount: 2, interval: 0.75, patterns: ['flanks', 'center'] },
  { type: 'shielder', minLoop: 1, baseCount: 2, interval: 0.9, patterns: ['flanks', 'center'] },
  { type: 'carrier', minLoop: 1, baseCount: 1, interval: 0, patterns: ['center', 'left', 'right'] },
  { type: 'miniboss', minLoop: 2, baseCount: 1, interval: 0, patterns: ['center'] },
];

function createWaveSeededRng(waveNum: number, heatLevel: number): () => number {
  let s = ((waveNum * 2654435761) ^ (heatLevel * 1597334677) ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an endless escalating wave script with randomized bonus enemy squads.
 * Passing `rng` customizes randomization (e.g., Math.random for live Arcade or seeded RNG for Daily/tests).
 */
export function getWaveScript(
  waveNum: number,
  heatLevel = 0,
  rng?: () => number
): ScaledWaveScript {
  const safeWave = Math.max(1, Math.floor(waveNum));
  const cycleWave = ((safeWave - 1) % 5) + 1;
  const loopTier = Math.floor((safeWave - 1) / 5);
  const rand = rng ?? createWaveSeededRng(safeWave, heatLevel);

  // Endless Loop 3+ (W11+): rotate non-boss blueprint indices so waves feel fresh every loop
  const isBossWave = cycleWave === 5;
  const blueprintIdx = isBossWave
    ? 5
    : loopTier >= 2
      ? ((cycleWave - 1 + loopTier) % 4) + 1
      : cycleWave;
  const base = WAVE_BLUEPRINTS[blueprintIdx];

  const subtitle = isBossWave
    ? getBossConfig(safeWave).displayName
    : loopTier >= 3
      ? `APEX ${base.subtitle} L${loopTier + 1}`
      : loopTier >= 1
        ? `ELITE ${base.subtitle}`
        : base.subtitle;

  const heatCfg = getHeatConfig(heatLevel);

  // Endless compounding escalation: gets steadily tougher forever while keeping early W1-W5 fair
  const hpScale = (1 + loopTier * 0.65 + loopTier * loopTier * 0.04) * heatCfg.hpMult;
  const speedScale = Math.min(2.55, (1 + loopTier * 0.14) * heatCfg.speedMult);

  if (isBossWave) {
    return {
      ...base,
      events: [...base.events],
      subtitle,
      waveNum: safeWave,
      cycleWave,
      loopTier,
      hpScale,
      speedScale,
    };
  }

  // Scale base squad counts up and tighten spawn intervals smoothly on endless loops
  const bonusPerSquad = Math.min(5, Math.floor(loopTier / 2));
  const intervalTighten = Math.pow(0.9, Math.min(loopTier, 5));
  const events: WaveEventConfig[] = base.events.map((ev) => {
    if (ev.type === 'chest' || ev.type === 'miniboss') return { ...ev };
    return {
      ...ev,
      count: ev.count + bonusPerSquad,
      interval: ev.interval > 0 ? Math.max(0.16, Number((ev.interval * intervalTighten).toFixed(2))) : 0,
    };
  });

  // Mid-Wave Supply Convoy on Wave 3 cycle (every loop)
  if (cycleWave === 3) {
    events.push({ t: 4.5, type: 'chest', count: 1, interval: 0, pattern: 'left' });
    events.push({ t: 9.2, type: 'chest', count: 1, interval: 0, pattern: 'right' });
  }
  if (loopTier >= 1 && (cycleWave === 2 || cycleWave === 4)) {
    events.push({ t: 5.0, type: 'carrier', count: 1, interval: 0, pattern: 'center' });
  }

  // Inject randomized bonus enemy squads (1 on Loop 0, 2 on Loop 1, scaling up to 6 at high loops!)
  const pool = RANDOM_ENEMY_POOL.filter((entry) => entry.minLoop <= loopTier);
  const bonusSquads =
    loopTier === 0 ? 1 : Math.min(6, 2 + Math.floor(Math.max(0, loopTier - 1) * 0.75));
  let bonusMinibosses = 0;
  let bonusCarriers = 0;
  for (let i = 0; i < bonusSquads; i++) {
    let pick = pool[Math.floor(rand() * pool.length)];
    if (pick.type === 'miniboss' && bonusMinibosses >= 1) {
      pick = pool[Math.floor(rand() * Math.min(4, pool.length))];
    } else if (pick.type === 'carrier' && bonusCarriers >= 2) {
      pick = pool[Math.floor(rand() * Math.min(4, pool.length))];
    }
    if (pick.type === 'miniboss') bonusMinibosses += 1;
    if (pick.type === 'carrier') bonusCarriers += 1;
    const pattern = pick.patterns[Math.floor(rand() * pick.patterns.length)];
    const timeSlot = Number((1.4 + rand() * 11.4).toFixed(2));
    const countBoost =
      pick.type === 'miniboss' || pick.type === 'carrier'
        ? 0
        : Math.min(4, Math.floor(loopTier / 2));
    events.push({
      t: timeSlot,
      type: pick.type,
      count: pick.baseCount + countBoost,
      interval:
        pick.interval > 0
          ? Math.max(0.16, Number((pick.interval * intervalTighten).toFixed(2)))
          : 0,
      pattern,
    });
  }

  return {
    ...base,
    events,
    subtitle,
    waveNum: safeWave,
    cycleWave,
    loopTier,
    hpScale,
    speedScale,
  };
}

/**
 * Generates a back-to-back Boss Rush gauntlet stage with compounding endless scaling.
 */
export function getBossRushScript(stageNum: number): ScaledWaveScript {
  const safeStage = Math.max(1, Math.floor(stageNum));
  const bossWave = safeStage * 5;
  const bossCfg = getBossConfig(bossWave);
  const loopTier = Math.max(0, safeStage - 1);
  return {
    subtitle: bossCfg.displayName,
    isBoss: true,
    events: [{ t: 1.4, type: 'boss', count: 1, interval: 0, pattern: 'center' }],
    waveNum: safeStage,
    cycleWave: 5,
    loopTier,
    hpScale: 1 + loopTier * 0.55 + loopTier * loopTier * 0.04,
    speedScale: Math.min(2.35, 1 + loopTier * 0.12),
  };
}
