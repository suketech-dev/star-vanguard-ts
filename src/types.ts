import type { BlackMarketContractId } from './data/blackMarket';
import type { EvoForm } from './data/evolution';
import type { GearState } from './data/gear';
import type { MedalId } from './data/medals';
import type { MissionEvaluation, RunRankResult } from './data/missions';
import type { ModuleId, RunModulesState } from './data/modules';
import type { ShipId, ShipMasteryState } from './data/ships';
import type { UpgradesState } from './data/upgrades';

export const LOGICAL_W = 225;
export const LOGICAL_H = 400;

export type GameMode = 'MENU' | 'PLAYING' | 'PAUSED' | 'DRAFT' | 'GAMEOVER';
export type RunMode = 'arcade' | 'boss_rush' | 'daily';
export type EnemyKind =
  | 'spider'
  | 'cruiser'
  | 'chaser'
  | 'turret'
  | 'shielder'
  | 'carrier'
  | 'miniboss'
  | 'chest'
  | 'meteor';
export type SpawnKind = EnemyKind | 'boss';
export type EliteModifier = 'armored' | 'volatile' | 'frenzied';
export type PowerUpKind = 'P' | 'S' | 'B' | 'H' | 'M' | 'X';
export type PilotMood = 'normal' | 'power' | 'hit';

export interface WeaponTierConfig {
  readonly name: string;
  readonly hudColor: string;
  readonly outer: string;
  readonly mid: string;
  readonly core: string;
}

export const WEAPON_TIERS: readonly WeaponTierConfig[] = [
  { name: 'T1 PULSE', hudColor: '#fde047', outer: '#ea580c', mid: '#facc15', core: '#ffffff' },
  { name: 'T2 ION', hudColor: '#67e8f9', outer: '#0284c7', mid: '#67e8f9', core: '#ffffff' },
  { name: 'T3 DISRUPTOR', hudColor: '#4ade80', outer: '#15803d', mid: '#4ade80', core: '#f0fdf4' },
  { name: 'T4 OVERDRIVE', hudColor: '#f472b6', outer: '#9333ea', mid: '#f0abfc', core: '#ffffff' },
] as const;

export interface PowerUpItem {
  x: number;
  y: number;
  vy: number;
  kind: PowerUpKind;
  r: number;
  age: number;
}

export interface MeteorWarning {
  x: number;
  timer: number;
  hp: number;
  speed: number;
}

export interface HudSnapshot {
  mode: GameMode;
  runMode: RunMode;
  score: number;
  highScore: number;
  bestWave: number;
  bestBossRush: number;
  selectedHeat: number;
  maxUnlockedHeat: number;
  bestHeatCleared: number;
  activeHeat: number;
  dailyBestScore: number;
  dailyDateKey: string;
  dailyFeaturedShip: ShipId;
  wave: number;
  kills: number;
  scrapCount: number;
  totalScrap: number;
  upgrades: UpgradesState;
  selectedShip: ShipId;
  activeShip: ShipId;
  unlockedShips: ShipId[];
  shipMastery: ShipMasteryState;
  gear: GearState;
  claimedMedals: readonly MedalId[];
  armedContracts: readonly BlackMarketContractId[];
  activeContracts: readonly BlackMarketContractId[];
  grazeCount: number;
  combo: number;
  comboTimer: number;
  overdrive: number;
  overdriveActive: boolean;
  overdriveTimer: number;
  overclockTimer: number;
  feverTimer: number;
  modules: RunModulesState;
  draftChoices: ModuleId[];
  draftRerollsLeft: number;
  draftSkipScrap: number;
  runSummary: {
    rank: RunRankResult;
    missions: MissionEvaluation[];
    bonusScrap: number;
    maxCombo: number;
    isNewBest: boolean;
  };
  hp: number;
  maxHp: number;
  weaponLevel: number;
  shipLevel: number;
  shipExp: number;
  shipExpNext: number;
  evoForm: EvoForm;
  shield: boolean;
  bombs: number;
  muted: boolean;
  bgmEnabled: boolean;
  crtScanlines: boolean;
  shakeEnabled: boolean;
  dimPlayerBullets: boolean;
  showHitbox: boolean;
  dashCooldown: number;
  dashMaxCooldown: number;
  touchSensitivity: number;
  boss: {
    active: boolean;
    name: string;
    phase: 1 | 2 | 3;
    hpRatio: number;
  };
}
