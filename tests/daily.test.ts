import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  getDailyChallengeInfo,
  getTodayDateKey,
  hashSeed,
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
});
