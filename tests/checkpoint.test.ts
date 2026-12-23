import { describe, expect, it } from 'vitest';
import { createDefaultModules } from '../src/data/modules';
import {
  consumeRunCheckpoint,
  saveRunCheckpoint,
  type RunCheckpoint,
} from '../src/storage/RunCheckpoint';
import { WaveDirector } from '../src/systems/WaveDirector';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    key(i: number) {
      return Array.from(map.keys())[i] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
    setItem(k: string, v: string) {
      map.set(k, v);
    },
  };
}

function makeSampleCheckpoint(savedAt: number): RunCheckpoint {
  return {
    v: 1,
    savedAt,
    mode: 'PLAYING',
    runMode: 'arcade',
    dailyDateKey: '2026-12-23',
    waveNum: 7,
    score: 84200,
    kills: 63,
    scrapCount: 41,
    grazeCount: 18,
    combo: 5,
    maxCombo: 7,
    overdrive: 62,
    emergencyEmpLeft: 1,
    naniteKills: 3,
    damageTaken: 1,
    bossKills: 1,
    noEmpBossKill: true,
    overdriveTriggers: 2,
    isNewBest: false,
    runStartHighScore: 100000,
    pendingBossDraft: false,
    modules: createDefaultModules(),
    draftChoices: [],
    runMissions: [],
    player: {
      shipId: 'nova',
      hp: 4,
      maxHp: 5,
      bombs: 3,
      shield: true,
      weaponLevel: 3,
      overclockTimer: 0,
      level: 5,
      exp: 190,
      evoForm: 2,
    },
  };
}

describe('v3.9.0: OTA Mid-Run Checkpoint Resume', () => {
  it('saves, restores once (one-shot), and clears the checkpoint', () => {
    (globalThis as unknown as { localStorage: Storage }).localStorage = createMemoryStorage();
    const now = 1_700_000_000_000;
    const cp = makeSampleCheckpoint(now);

    expect(saveRunCheckpoint(cp, 'test_ota_cp')).toBe(true);
    const restored = consumeRunCheckpoint('test_ota_cp', now + 5_000);
    expect(restored?.waveNum).toBe(7);
    expect(restored?.score).toBe(84200);
    expect(restored?.player.shipId).toBe('nova');
    expect(restored?.player.evoForm).toBe(2);

    // One-shot: second read returns null
    expect(consumeRunCheckpoint('test_ota_cp', now + 6_000)).toBeNull();
  });

  it('rejects expired checkpoints older than 2 hours', () => {
    (globalThis as unknown as { localStorage: Storage }).localStorage = createMemoryStorage();
    const now = 1_700_000_000_000;
    saveRunCheckpoint(makeSampleCheckpoint(now), 'test_ota_expired');

    const threeHoursLater = now + 3 * 60 * 60 * 1000;
    expect(consumeRunCheckpoint('test_ota_expired', threeHoursLater)).toBeNull();
  });

  it('restores WaveDirector wave index with zero pending spawns for DRAFT resume', () => {
    const director = new WaveDirector();
    director.loadWave(5);
    expect(director.pendingCount).toBeGreaterThan(0);

    director.setCompletedWave(5, false);
    expect(director.currentWave).toBe(5);
    expect(director.pendingCount).toBe(0);
    expect(director.update(10)).toEqual([]);
  });
});
