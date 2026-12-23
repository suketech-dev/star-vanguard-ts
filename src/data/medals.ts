import type { SaveData } from '../storage/SaveManager';

export type MedalId =
  | 'first_blood'
  | 'wave_10'
  | 'wave_20'
  | 'score_500k'
  | 'br_1'
  | 'br_4'
  | 'ship_2'
  | 'nova_pilot'
  | 'mastery_1'
  | 'mastery_5'
  | 'gear_collector'
  | 'upgrade_max'
  | 'heat_1'
  | 'heat_5';

export interface MedalConfig {
  readonly id: MedalId;
  readonly name: string;
  readonly desc: string;
  readonly reward: number;
  readonly color: string;
  readonly isUnlocked: (save: Pick<SaveData, 'highScore' | 'bestWave' | 'bestBossRush' | 'unlockedShips' | 'shipMastery' | 'upgrades' | 'gear'> & { readonly bestHeatCleared?: number }) => boolean;
}

export const MEDAL_CONFIGS: readonly MedalConfig[] = [
  {
    id: 'first_blood',
    name: 'FIRST BLOOD',
    desc: 'REACH WAVE 2 · ผ่านถึงเวฟ 2',
    reward: 50,
    color: '#4ade80',
    isUnlocked: (s) => s.bestWave >= 2,
  },
  {
    id: 'wave_10',
    name: 'SECTOR ACE',
    desc: 'REACH WAVE 10 · ผ่านถึงเวฟ 10',
    reward: 120,
    color: '#38bdf8',
    isUnlocked: (s) => s.bestWave >= 10,
  },
  {
    id: 'wave_20',
    name: 'STAR LEGEND',
    desc: 'REACH WAVE 20 · ผ่านถึงเวฟ 20',
    reward: 300,
    color: '#fde047',
    isUnlocked: (s) => s.bestWave >= 20,
  },
  {
    id: 'score_500k',
    name: 'HIGH ROLLER',
    desc: 'SCORE 500,000+ · ทำคะแนน 500,000+',
    reward: 250,
    color: '#f472b6',
    isUnlocked: (s) => s.highScore >= 500000,
  },
  {
    id: 'br_1',
    name: 'BOSS HUNTER',
    desc: 'BOSS RUSH 1 · ผ่าน Boss Rush ด่าน 1',
    reward: 100,
    color: '#fb923c',
    isUnlocked: (s) => s.bestBossRush >= 1,
  },
  {
    id: 'br_4',
    name: 'GAUNTLET KING',
    desc: 'BOSS RUSH 4 · ผ่าน Boss Rush ด่าน 4',
    reward: 280,
    color: '#f43f5e',
    isUnlocked: (s) => s.bestBossRush >= 4,
  },
  {
    id: 'ship_2',
    name: 'WING LEADER',
    desc: 'UNLOCK 2+ SHIPS · ปลดล็อกยาน 2 ลำขึ้นไป',
    reward: 100,
    color: '#67e8f9',
    isUnlocked: (s) => s.unlockedShips.length >= 2,
  },
  {
    id: 'nova_pilot',
    name: 'NOVA PILOT',
    desc: 'UNLOCK NOVA · ปลดล็อกยาน NOVA',
    reward: 350,
    color: '#c084fc',
    isUnlocked: (s) => s.unlockedShips.includes('nova'),
  },
  {
    id: 'mastery_1',
    name: 'ACE TRAINING',
    desc: 'MASTERY LV.1 · อัปเกรดความชำนาญยานถึง LV.1',
    reward: 80,
    color: '#4ade80',
    isUnlocked: (s) => Object.values(s.shipMastery).some((v) => v >= 1),
  },
  {
    id: 'mastery_5',
    name: 'GOLD SKIN',
    desc: 'MASTERY LV.5 · อัปเกรดความชำนาญยานถึง LV.5',
    reward: 400,
    color: '#fde047',
    isUnlocked: (s) => Object.values(s.shipMastery).some((v) => v >= 5),
  },
  {
    id: 'gear_collector',
    name: 'TECH SPEC',
    desc: 'UNLOCK 3+ GEARS · ปลดล็อกอุปกรณ์ 3 ชิ้นขึ้นไป',
    reward: 150,
    color: '#38bdf8',
    isUnlocked: (s) => Object.values(s.gear.ranks).filter((r) => r > 0).length >= 3,
  },
  {
    id: 'upgrade_max',
    name: 'OVERCLOCKED',
    desc: 'MAX UPG LV.5 · อัปเกรดใดก็ได้เต็ม LV.5',
    reward: 200,
    color: '#f59e0b',
    isUnlocked: (s) => Object.values(s.upgrades).some((v) => v >= 5),
  },
  {
    id: 'heat_1',
    name: 'HEAT BREAKER',
    desc: 'HEAT 1 BOSS · ปราบบอสระดับ Heat 1',
    reward: 180,
    color: '#fb923c',
    isUnlocked: (s) => (s.bestHeatCleared ?? 0) >= 1,
  },
  {
    id: 'heat_5',
    name: 'APEX ASCENDANT',
    desc: 'HEAT 5 BOSS · ปราบบอสระดับ Heat 5',
    reward: 600,
    color: '#f43f5e',
    isUnlocked: (s) => (s.bestHeatCleared ?? 0) >= 5,
  },
];

export const VALID_MEDAL_IDS: ReadonlySet<string> = new Set(MEDAL_CONFIGS.map((m) => m.id));

export function normalizeClaimedMedals(raw: unknown): MedalId[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<MedalId>();
  for (const item of raw) {
    if (typeof item === 'string' && VALID_MEDAL_IDS.has(item)) {
      unique.add(item as MedalId);
    }
  }
  return Array.from(unique);
}

export interface MedalEvaluation {
  readonly config: MedalConfig;
  readonly unlocked: boolean;
  readonly claimed: boolean;
}

export type MedalProgressInput = Pick<
  SaveData,
  'highScore' | 'bestWave' | 'bestBossRush' | 'unlockedShips' | 'shipMastery' | 'upgrades' | 'gear'
> & {
  readonly bestHeatCleared?: number;
  readonly claimedMedals: readonly MedalId[];
};

export function evaluateMedals(save: MedalProgressInput): MedalEvaluation[] {
  const claimedSet = new Set(save.claimedMedals ?? []);
  return MEDAL_CONFIGS.map((config) => ({
    config,
    unlocked: config.isUnlocked(save),
    claimed: claimedSet.has(config.id),
  }));
}

export function hasClaimableMedal(save: MedalProgressInput): boolean {
  const claimedSet = new Set(save.claimedMedals ?? []);
  return MEDAL_CONFIGS.some((m) => !claimedSet.has(m.id) && m.isUnlocked(save));
}

export function claimMedalReward(save: SaveData, id: MedalId): boolean {
  const cfg = MEDAL_CONFIGS.find((m) => m.id === id);
  if (!cfg) return false;
  const claimed = save.claimedMedals ?? [];
  if (claimed.includes(id)) return false;
  if (!cfg.isUnlocked(save)) return false;
  save.claimedMedals = [...claimed, id];
  save.totalScrap += cfg.reward;
  return true;
}
