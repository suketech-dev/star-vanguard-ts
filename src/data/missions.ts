export type RunRankGrade = 'S' | 'A' | 'B' | 'C';

export interface RunStats {
  wave: number;
  kills: number;
  grazeCount: number;
  maxCombo: number;
  damageTaken: number;
  bossKills: number;
  noEmpBossKill: boolean;
  overdriveTriggers: number;
  score: number;
}

export interface RunRankResult {
  grade: RunRankGrade;
  label: string;
  color: string;
  scrapBonus: number;
  points: number;
}

export type MissionId =
  | 'graze_15'
  | 'combo_6'
  | 'wave_4'
  | 'kills_40'
  | 'overdrive_1'
  | 'boss_clean';

export interface RunMission {
  readonly id: MissionId;
  readonly label: string;
  readonly target: number;
  readonly reward: number;
}

export interface MissionEvaluation {
  id: MissionId;
  label: string;
  progress: number;
  target: number;
  reward: number;
  completed: boolean;
}

export const MISSION_POOL: readonly RunMission[] = [
  { id: 'graze_15', label: 'GRAZE 15 SHOTS', target: 15, reward: 12 },
  { id: 'combo_6', label: 'REACH x6 COMBO', target: 6, reward: 10 },
  { id: 'wave_4', label: 'REACH WAVE 4', target: 4, reward: 12 },
  { id: 'kills_40', label: 'DESTROY 40 FOES', target: 40, reward: 10 },
  { id: 'overdrive_1', label: 'TRIGGER OVERDRIVE', target: 1, reward: 10 },
  { id: 'boss_clean', label: 'BOSS NO EMP', target: 1, reward: 20 },
] as const;

export function evaluateRunRank(stats: RunStats): RunRankResult {
  const points = Math.max(
    0,
    stats.wave * 120 +
      stats.kills * 8 +
      stats.grazeCount * 15 +
      stats.maxCombo * 30 +
      stats.bossKills * 250 -
      stats.damageTaken * 60
  );

  if (points >= 1100 || stats.wave >= 8) {
    return {
      grade: 'S',
      label: 'ACE VANGUARD',
      color: '#fde047',
      scrapBonus: 25,
      points,
    };
  }
  if (points >= 650 || stats.wave >= 5) {
    return {
      grade: 'A',
      label: 'ELITE PILOT',
      color: '#4ade80',
      scrapBonus: 14,
      points,
    };
  }
  if (points >= 320 || stats.wave >= 3) {
    return {
      grade: 'B',
      label: 'WING COMMANDER',
      color: '#67e8f9',
      scrapBonus: 7,
      points,
    };
  }
  return {
    grade: 'C',
    label: 'CADET',
    color: '#a9a4d1',
    scrapBonus: 3,
    points,
  };
}

export function rollRunMissions(
  count = 3,
  rng: () => number = Math.random
): RunMission[] {
  const pool = [...MISSION_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, Math.max(0, Math.min(count, pool.length)));
}

function getMissionProgress(id: MissionId, stats: RunStats): number {
  switch (id) {
    case 'graze_15':
      return stats.grazeCount;
    case 'combo_6':
      return stats.maxCombo;
    case 'wave_4':
      return stats.wave;
    case 'kills_40':
      return stats.kills;
    case 'overdrive_1':
      return stats.overdriveTriggers;
    case 'boss_clean':
      return stats.noEmpBossKill ? 1 : 0;
  }
}

export function evaluateRunMissions(
  missions: readonly RunMission[],
  stats: RunStats
): MissionEvaluation[] {
  return missions.map((m) => {
    const raw = getMissionProgress(m.id, stats);
    const progress = Math.min(m.target, Math.max(0, raw));
    return {
      id: m.id,
      label: m.label,
      progress,
      target: m.target,
      reward: m.reward,
      completed: raw >= m.target,
    };
  });
}
