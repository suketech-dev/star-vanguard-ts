import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  getDailyChallengeInfo,
  getTodayDateKey,
  hashSeed,
  recordDailyBestScore,
} from '../src/data/daily';
import { createDefaultModules, rollDraftChoices } from '../src/data/modules';
import { exportSaveCode, importSaveCode, SaveManager } from '../src/storage/SaveManager';

describe('v3.1.0: Daily Challenge (Seeded Run)', () => {
  it('produces identical deterministic draft rolls for the same date key', () => {
    const infoA = getDailyChallengeInfo('2026-12-23');
    const infoB = getDailyChallengeInfo('2026-12-23');
    expect(infoA.seed).toBe(infoB.seed);
    expect(infoA.featuredShip).toBe(infoB.featuredShip);

    const mods = createDefaultModules();
    const draftA = rollDraftChoices(mods, 3, createSeededRng(infoA.seed)).map((m) => m.id);
    const draftB = rollDraftChoices(mods, 3, createSeededRng(infoB.seed)).map((m) => m.id);
    expect(draftA).toEqual(draftB);

    // Different dates produce distinct seeds
    expect(hashSeed('2026-12-23')).not.toBe(hashSeed('2026-12-24'));
    expect(getTodayDateKey(new Date(2026, 11, 23))).toBe('2026-12-23');
  });

  it('persists dailyDateKey and dailyBestScore safely across SV2 save backups', () => {
    const save = new SaveManager('nonexistent_daily').load();
    save.dailyDateKey = '2026-12-23';
    save.dailyBestScore = 154320;
    const code = exportSaveCode(save);
    const restored = importSaveCode(code);
    expect(restored?.dailyDateKey).toBe('2026-12-23');
    expect(restored?.dailyBestScore).toBe(154320);
  });

  it('records and rolls over dailyBestScore accurately per date key', () => {
    const save = new SaveManager('nonexistent_daily_score').load();
    expect(recordDailyBestScore(save, 12500, '2026-12-23')).toBe(true);
    expect(save.dailyDateKey).toBe('2026-12-23');
    expect(save.dailyBestScore).toBe(12500);

    // Lower score on same day does not overwrite
    expect(recordDailyBestScore(save, 9000, '2026-12-23')).toBe(false);
    expect(save.dailyBestScore).toBe(12500);

    // Higher score on same day updates
    expect(recordDailyBestScore(save, 48000, '2026-12-23')).toBe(true);
    expect(save.dailyBestScore).toBe(48000);

    // New day resets dailyBestScore before recording
    expect(recordDailyBestScore(save, 3000, '2026-12-24')).toBe(true);
    expect(save.dailyDateKey).toBe('2026-12-24');
    expect(save.dailyBestScore).toBe(3000);
  });
});
