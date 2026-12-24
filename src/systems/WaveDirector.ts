import { getBossRushScript, getWaveScript, type ScaledWaveScript } from '../data/waves';
import type { SpawnKind } from '../types';

export interface PendingSpawn {
  t: number;
  type: SpawnKind;
  pattern: string;
  idx: number;
  count: number;
  hpScale: number;
  speedScale: number;
  loopTier?: number;
}

/**
 * Data-driven wave scheduler reading declarative blueprints from waves.ts.
 */
export class WaveDirector {
  private script: ScaledWaveScript = getWaveScript(1);
  private pending: PendingSpawn[] = [];
  private waveTime = 0;

  get currentWave(): number {
    return this.script.waveNum;
  }

  get currentScript(): ScaledWaveScript {
    return this.script;
  }

  get pendingCount(): number {
    return this.pending.length;
  }

  loadBossRushStage(stageNum: number): ScaledWaveScript {
    return this.loadScript(getBossRushScript(stageNum));
  }

  loadWave(waveNum: number, heatLevel = 0, rng?: () => number): ScaledWaveScript {
    return this.loadScript(getWaveScript(waveNum, heatLevel, rng));
  }

  /**
   * Restores wave index metadata without queuing spawns (used when resuming into post-boss DRAFT).
   */
  setCompletedWave(waveNum: number, isBossRush = false, heatLevel = 0): ScaledWaveScript {
    const safeWave = Math.max(1, Math.floor(waveNum));
    this.script = isBossRush ? getBossRushScript(safeWave) : getWaveScript(safeWave, heatLevel);
    this.waveTime = 0;
    this.pending = [];
    return this.script;
  }

  private loadScript(script: ScaledWaveScript): ScaledWaveScript {
    this.script = script;
    this.waveTime = 0;
    this.pending = [];

    for (const ev of this.script.events) {
      for (let i = 0; i < ev.count; i++) {
        this.pending.push({
          t: ev.t + i * ev.interval,
          type: ev.type,
          pattern: ev.pattern,
          idx: i,
          count: ev.count,
          hpScale: this.script.hpScale,
          speedScale: this.script.speedScale,
          loopTier: this.script.loopTier,
        });
      }
    }
    this.pending.sort((a, b) => a.t - b.t);
    return this.script;
  }

  update(dt: number): PendingSpawn[] {
    this.waveTime += dt;
    const ready: PendingSpawn[] = [];
    while (this.pending.length > 0 && this.pending[0].t <= this.waveTime) {
      const next = this.pending.shift();
      if (next) ready.push(next);
    }
    return ready;
  }

  reset(): void {
    this.pending = [];
    this.waveTime = 0;
  }
}
