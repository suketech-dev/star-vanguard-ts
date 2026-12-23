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

export function getWaveScript(waveNum: number, heatLevel = 0): ScaledWaveScript {
  const safeWave = Math.max(1, Math.floor(waveNum));
  const cycleWave = ((safeWave - 1) % 5) + 1;
  const loopTier = Math.floor((safeWave - 1) / 5);
  const base = WAVE_BLUEPRINTS[cycleWave];
  const subtitle = base.isBoss
    ? getBossConfig(safeWave).displayName
    : loopTier >= 1
      ? `ELITE ${base.subtitle}`
      : base.subtitle;

  // Inject Mid-Wave Supply Convoy (extra chests) on Wave 3 cycle & Carrier on Loop 2+
  const events: WaveEventConfig[] = [...base.events];
  if (cycleWave === 3) {
    events.push({ t: 4.5, type: 'chest', count: 1, interval: 0, pattern: 'left' });
    events.push({ t: 9.2, type: 'chest', count: 1, interval: 0, pattern: 'right' });
  }
  if (loopTier >= 1 && (cycleWave === 2 || cycleWave === 4)) {
    events.push({ t: 5.0, type: 'carrier', count: 1, interval: 0, pattern: 'center' });
  }

  return {
    ...base,
    events,
    subtitle,
    waveNum: safeWave,
    cycleWave,
    loopTier,
    hpScale:
      (1 + loopTier * 0.55 + Math.max(0, loopTier - 1) * 0.15) * getHeatConfig(heatLevel).hpMult,
    speedScale: (1 + loopTier * 0.14) * getHeatConfig(heatLevel).speedMult,
  };
}


/**
 * Generates a back-to-back Boss Rush gauntlet stage (Stage 1=Kraken, 2=Phoenix, 3=Hydra, 4=Overlord, 5+=MK-2+).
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
    hpScale: 1 + loopTier * 0.48,
    speedScale: 1 + loopTier * 0.1,
  };
}
