import {
  evaluateRunMissions,
  evaluateRunRank,
  rollRunMissions,
  type RunMission,
  type RunStats,
} from '../data/missions';
import {
  getContractConfig,
  getContractEnemyHpMult,
  getContractScrapMult,
  normalizeArmedContracts,
  type BlackMarketContractId,
} from '../data/blackMarket';
import {
  calcDraftSkipScrap,
  calcEmpBossDamage,
  calcEmpEnemyDamage,
  createDefaultModules,
  DEFAULT_DRAFT_REROLLS,
  getCursedDmgMult,
  getCursedRofMult,
  getCursedScrapMult,
  getNaniteKillThreshold,
  getRapidCoreOdMult,
  getRapidCoreRofMult,
  hasSynergy,
  MODULE_CONFIGS,
  rollDraftChoices,
  type ModuleId,
  type RunModulesState,
} from '../data/modules';
import {
  getGearEffectBonus,
  type GearId,
} from '../data/gear';
import { getEnemyExpReward, getExpRequiredForNextLevel } from '../data/evolution';
import { getShipConfig, getShipMasteryBonus, type ShipId } from '../data/ships';
import { getScrapMultiplier, type UpgradeKey } from '../data/upgrades';
import { Boss } from '../entities/Boss';
import {
  createEnemyFromSpawn,
  updateEnemy,
  type Enemy,
} from '../entities/Enemy';
import { Player } from '../entities/Player';
import {
  applyHomingSteering,
  createEnemyBullet,
  createFloatingText,
  createParticle,
  createPlayerBullet,
  createScrap,
  type EnemyBullet,
  type FloatingText,
  type LightningArc,
  type Particle,
  type PlayerBullet,
  type ScrapItem,
} from '../entities/Projectile';
import { clampTouchSensitivity, exportSaveCode, importSaveCode, SaveManager, type SaveData } from '../storage/SaveManager';
import { consumeRunCheckpoint, saveRunCheckpoint, type RunCheckpoint } from '../storage/RunCheckpoint';
import { AudioSynth } from '../systems/AudioSynth';
import {
  clampHeatLevel,
  getBossPhaseTwoThreshold,
  getHeatConfig,
  getMaxUnlockedHeat,
  hasRevengeShotModifier,
} from '../data/ascension';
import { createSeededRng, getDailyChallengeInfo, getTodayDateKey, recordDailyBestScore } from '../data/daily';
import { claimMedalReward, type MedalId } from '../data/medals';
import { BackgroundFX } from '../systems/BackgroundFX';
import { POWERUP_PALETTES } from '../systems/PowerUpRenderer';
import { renderGameScene } from './GameRenderer';
import { purchaseGearUpgrade, purchaseOrEquipGear, purchaseShipMastery, purchaseUpgrade, selectOrPurchaseShip, type ShopResult } from '../systems/ShopService';
import { checkBossLaserHit, updateEnemyBulletsCombat, updateScrapMagnetCombat } from '../systems/CombatSystem';
import { emitExplosion, emitFloatingText, emitRingParticle } from '../systems/VfxSystem';
import {
  computeBossDeathBonus,
  getBossSlainLabel,
  isHeavyEnemy,
  resolveEnemyDrops,
} from '../systems/DropTableSystem';
import {
  clearBulletsInRadius,
  findChainArcTargetIndex,
  findNearestTarget as findNearestTargetHelper,
  spawnPowerUpItem,
  spawnScrapItems,
  spawnVolatileBurst,
} from '../systems/LootAndArcSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { WaveDirector } from '../systems/WaveDirector';
import {
  LOGICAL_H,
  LOGICAL_W,
  type GameMode,
  type RunMode,
  type HudSnapshot,
  type MeteorWarning,
  type PilotMood,
  type PowerUpItem,
  type PowerUpKind,
} from '../types';
import { InputManager } from './InputManager';
import { ObjectPool } from './ObjectPool';

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onBanner: (title: string, subtitle: string) => void;
  onPilotMood: (mood: PilotMood) => void;
}

const OVERDRIVE_DURATION = 5.0;

/**
 * Core GameEngine managing the fixed-timestep loop (1/60s),
 * state machine (MENU / PLAYING / PAUSED / DRAFT / GAMEOVER), ObjectPools, and rendering.
 */
export class GameEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly callbacks: EngineCallbacks;

  private readonly saveManager = new SaveManager();
  private save: SaveData;
  private readonly audio: AudioSynth;
  private readonly bg = new BackgroundFX();
  private readonly waveDirector = new WaveDirector();
  private readonly player = new Player();
  private readonly boss = new Boss();
  private readonly input: InputManager;

  private readonly playerBullets = new ObjectPool<PlayerBullet>(140, createPlayerBullet);
  private readonly enemyBullets = new ObjectPool<EnemyBullet>(130, createEnemyBullet);
  private readonly particles = new ObjectPool<Particle>(150, createParticle);
  private readonly scraps = new ObjectPool<ScrapItem>(64, createScrap);
  private readonly texts = new ObjectPool<FloatingText>(32, createFloatingText);

  private enemies: Enemy[] = [];
  private powerUps: PowerUpItem[] = [];
  private meteorWarnings: MeteorWarning[] = [];
  private arcs: LightningArc[] = [];

  private mode: GameMode = 'MENU';
  private runMode: RunMode = 'arcade';
  private activeHeat = 0;
  private dailyRng: (() => number) | null = null;
  private dailyDateKey = getTodayDateKey();
  private dailyFeaturedShip: ShipId = getDailyChallengeInfo(this.dailyDateKey).featuredShip;
  private score = 0;
  private kills = 0;
  private scrapCount = 0;
  private scrapFrac = 0;
  private grazeCount = 0;
  private combo = 1;
  private comboTimer = 0;
  private overdrive = 0;
  private overdriveTimer = 0;
  private activatingOverdrive = false;
  private overdriveDuration = OVERDRIVE_DURATION;
  private feverTimer = 0;
  private emergencyEmpLeft = 0;
  private modules: RunModulesState = createDefaultModules();
  private activeContracts: BlackMarketContractId[] = [];
  private draftChoices: ModuleId[] = [];
  private draftRerollsLeft = DEFAULT_DRAFT_REROLLS;
  private inNovaShatter = false;
  private naniteKills = 0;
  private pendingBossDraft = false;
  private maxCombo = 1;
  private damageTaken = 0;
  private bossKills = 0;
  private usedEmpThisWave = false;
  private noEmpBossKill = false;
  private overdriveTriggers = 0;
  private runMissions: RunMission[] = rollRunMissions(3);
  private lastRunBonusScrap = 0;
  private runStartHighScore = 0;
  private isNewBest = false;
  private waveClearDelay = 0;
  private empFlash = 0;
  private hitstopTimer = 0;
  private lastBossPhase = 1;
  private focusHeld = false;
  private readonly focusMoveScale = 0.46;
  private bossDeathTimer = 0;
  private bossDeathBurstTimer = 0;
  private bossDeathX = 0;
  private bossDeathY = 0;
  private pilotMoodTimer = 0;
  private time = 0;
  private rafId = 0;
  private lastTs = 0;
  private hudThrottle = 0;
  private saveDirty = false;
  private accumulator = 0;
  private readonly fixedDt = 1 / 60;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context.');
    }
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks;

    this.save = this.saveManager.load();
    this.audio = new AudioSynth(this.save.muted, this.save.bgmEnabled);

    this.input = new InputManager(canvas, {
      onUnlockAudio: () => this.audio.unlock(),
    });

    this.input.setTouchSensitivity(this.save.touchSensitivity);
    this.emitHud();
  }

  startLoop(): void {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const clampedDt = Math.min(0.05, Math.max(0, rawDt));
      this.accumulator += clampedDt;
      let steps = 0;
      while (this.accumulator >= this.fixedDt && steps < 3) {
        this.update(this.fixedDt);
        this.accumulator -= this.fixedDt;
        steps++;
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.input.destroy();
  }

  startGame(runMode?: RunMode): void {
    this.audio.unlock();
    this.audio.start();

    if (runMode) {
      this.runMode = runMode;
    }
    const today = getTodayDateKey();
    const dailyInfo = getDailyChallengeInfo(today);
    this.dailyDateKey = dailyInfo.dateKey;
    this.dailyFeaturedShip = dailyInfo.featuredShip;
    if (this.save.dailyDateKey !== today) {
      this.save.dailyDateKey = today;
      this.save.dailyBestScore = 0;
      this.saveDirty = true;
    }
    this.dailyRng = this.runMode === 'daily' ? createSeededRng(dailyInfo.seed) : null;
    const maxUnlocked = getMaxUnlockedHeat(this.save.bestHeatCleared, this.save.bestWave);
    this.activeHeat =
      this.runMode === 'arcade' ? clampHeatLevel(this.save.selectedHeat, maxUnlocked) : 0;
    this.mode = 'PLAYING';
    this.focusHeld = false;
    this.score = 0;
    this.kills = 0;
    this.scrapCount = 0;
    this.scrapFrac = 0;
    this.grazeCount = 0;
    this.combo = 1;
    this.comboTimer = 0;
    const gearFx = getGearEffectBonus(this.save.gear);
    this.overdrive = 0;
    this.overdriveTimer = 0;
    this.overdriveDuration = OVERDRIVE_DURATION * gearFx.odDurationMult;
    this.feverTimer = 0;
    this.emergencyEmpLeft = gearFx.emergencyEmpCharges;
    this.modules = createDefaultModules();
    this.activeContracts = [];
    this.draftChoices = [];
    this.draftRerollsLeft = DEFAULT_DRAFT_REROLLS;
    this.inNovaShatter = false;
    this.naniteKills = 0;
    this.pendingBossDraft = false;
    this.maxCombo = 1;
    this.damageTaken = 0;
    this.bossKills = 0;
    this.usedEmpThisWave = false;
    this.noEmpBossKill = false;
    this.overdriveTriggers = 0;
    this.runMissions = rollRunMissions(3);
    this.lastRunBonusScrap = 0;
    this.runStartHighScore = this.save.highScore;
    this.isNewBest = false;
    this.waveClearDelay = 0;
    this.empFlash = 0;
    this.hitstopTimer = 0;
    this.bossDeathTimer = 0;
    this.bossDeathBurstTimer = 0;
    this.accumulator = 0;
    this.pilotMoodTimer = 0;

    const activeShip = this.runMode === 'daily' ? this.dailyFeaturedShip : this.save.selectedShip;
    this.player.reset(
      this.save.upgrades,
      activeShip,
      this.save.shipMastery[activeShip] ?? 0,
      gearFx.hpDelta,
      gearFx.dmgMult
    );
    if (gearFx.wave1Shield) {
      this.player.shield = true;
    }
    // Wave C: Apply affordable Pre-Run Black Market contracts
    if (this.save.armedContracts.length > 0) {
      const remaining: BlackMarketContractId[] = [];
      for (const cid of this.save.armedContracts) {
        const cfg = getContractConfig(cid);
        if (this.save.totalScrap >= cfg.cost) {
          this.save.totalScrap -= cfg.cost;
          this.activeContracts.push(cid);
          this.saveDirty = true;
        } else {
          remaining.push(cid);
        }
      }
      this.save.armedContracts = remaining;
      if (this.activeContracts.includes('extra_reroll')) {
        this.draftRerollsLeft += 2;
      }
      if (this.activeContracts.includes('start_shield')) {
        this.player.shield = true;
        this.player.bombs += 1;
      }
      if (this.activeContracts.includes('start_module')) {
        const nonCursed = MODULE_CONFIGS.filter((m) => !m.cursed);
        const rng = this.dailyRng ?? Math.random;
        const pick = nonCursed[Math.floor(rng() * nonCursed.length)];
        if (pick) this.modules[pick.id] = 1;
      }
      this.flushSave();
    }
    if (this.runMode === 'boss_rush') {
      // Combat-ready Boss Rush start: Lv.4 MK-II STRIKER + min Weapon T3
      this.player.addExp(140);
      this.player.evoFlashTimer = 0;
      this.player.weaponLevel = Math.max(3, this.player.weaponLevel);
    }
    this.boss.reset();
    this.bg.reset();
    this.input.clearDrag();

    this.enemies = [];
    this.powerUps = [];
    this.meteorWarnings = [];
    this.arcs = [];
    this.playerBullets.clear();
    this.enemyBullets.clear();
    this.particles.clear();
    this.scraps.clear();
    this.texts.clear();

    this.loadWave(1);
    this.syncBgm();
    this.callbacks.onPilotMood('normal');
    this.emitHud();
  }

  private flushSave(): void {
    if (!this.saveDirty) return;
    this.saveManager.save(this.save);
    this.saveDirty = false;
  }

  private syncBgm(): void {
    if (this.mode !== 'PLAYING') {
      this.audio.setBgmTrack('none');
      return;
    }
    if (this.boss.active) {
      const hpRatio = this.boss.hp / Math.max(1, this.boss.maxHp);
      this.audio.setBgmTrack(this.boss.phase === 3 || hpRatio <= 0.25 ? 'boss3' : this.boss.phase === 2 ? 'boss2' : 'boss');
    } else {
      this.audio.setBgmTrack('stage');
    }
  }

  togglePause(): void {
    if (this.mode === 'PLAYING') {
      this.mode = 'PAUSED';
      this.focusHeld = false;
      this.input.clearDrag();
      this.syncBgm();
      this.flushSave();
      this.emitHud();
    } else if (this.mode === 'PAUSED') {
      this.mode = 'PLAYING';
      this.audio.unlock();
      this.lastTs = performance.now();
      this.accumulator = 0;
      this.syncBgm();
      this.emitHud();
    }
  }

  pauseIfPlaying(): void {
    if (this.mode === 'PLAYING') {
      this.mode = 'PAUSED';
      this.focusHeld = false;
      this.input.clearDrag();
      this.syncBgm();
      this.flushSave();
      this.emitHud();
    }
  }

  hasActiveRun(): boolean {
    return this.mode === 'PLAYING' || this.mode === 'PAUSED' || this.mode === 'DRAFT';
  }

  saveOtaCheckpoint(): boolean {
    this.flushSave();
    if (!this.hasActiveRun()) return false;
    const cp: RunCheckpoint = {
      v: 1,
      savedAt: Date.now(),
      mode: this.mode as 'PLAYING' | 'PAUSED' | 'DRAFT',
      runMode: this.runMode,
      dailyDateKey: this.dailyDateKey,
      waveNum: Math.max(1, this.waveDirector.currentWave),
      heatLevel: this.activeHeat,
      score: this.score,
      kills: this.kills,
      scrapCount: this.scrapCount,
      grazeCount: this.grazeCount,
      combo: this.combo,
      maxCombo: this.maxCombo,
      overdrive: this.overdrive,
      emergencyEmpLeft: this.emergencyEmpLeft,
      naniteKills: this.naniteKills,
      damageTaken: this.damageTaken,
      bossKills: this.bossKills,
      noEmpBossKill: this.noEmpBossKill,
      overdriveTriggers: this.overdriveTriggers,
      isNewBest: this.isNewBest,
      runStartHighScore: this.runStartHighScore,
      pendingBossDraft: this.pendingBossDraft,
      modules: { ...this.modules },
      draftChoices: [...this.draftChoices],
      draftRerollsLeft: this.draftRerollsLeft,
      activeContracts: [...this.activeContracts],
      runMissions: this.runMissions.map((m) => ({ ...m })),
      player: {
        shipId: this.player.shipId,
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        bombs: this.player.bombs,
        shield: this.player.shield,
        weaponLevel: this.player.weaponLevel,
        overclockTimer: this.player.overclockTimer,
        level: this.player.level,
        exp: this.player.exp,
        evoForm: this.player.evoForm,
      },
    };
    return saveRunCheckpoint(cp);
  }

  tryRestoreOtaCheckpoint(): boolean {
    const cp = consumeRunCheckpoint();
    if (!cp) return false;

    this.runMode = cp.runMode;
    this.dailyDateKey = cp.dailyDateKey || getTodayDateKey();
    const dailyInfo = getDailyChallengeInfo(this.dailyDateKey);
    this.dailyFeaturedShip = dailyInfo.featuredShip;
    this.dailyRng = this.runMode === 'daily' ? createSeededRng(dailyInfo.seed) : null;
    const maxUnlocked = getMaxUnlockedHeat(this.save.bestHeatCleared, this.save.bestWave);
    this.activeHeat =
      this.runMode === 'arcade'
        ? clampHeatLevel(cp.heatLevel ?? this.save.selectedHeat, maxUnlocked)
        : 0;

    const gearFx = getGearEffectBonus(this.save.gear);
    this.overdriveDuration = OVERDRIVE_DURATION * gearFx.odDurationMult;
    this.score = Math.max(0, cp.score);
    this.kills = Math.max(0, cp.kills);
    this.scrapCount = Math.max(0, cp.scrapCount);
    this.scrapFrac = 0;
    this.grazeCount = Math.max(0, cp.grazeCount);
    this.combo = Math.max(1, cp.combo);
    this.comboTimer = this.combo > 1 ? 2.6 : 0;
    this.maxCombo = Math.max(1, cp.maxCombo);
    this.overdrive = Math.max(0, Math.min(100, cp.overdrive));
    this.overdriveTimer = 0;
    this.feverTimer = 0;
    this.emergencyEmpLeft = Math.max(0, cp.emergencyEmpLeft);
    this.naniteKills = Math.max(0, cp.naniteKills);
    this.damageTaken = Math.max(0, cp.damageTaken);
    this.bossKills = Math.max(0, cp.bossKills);
    this.usedEmpThisWave = false;
    this.noEmpBossKill = Boolean(cp.noEmpBossKill);
    this.overdriveTriggers = Math.max(0, cp.overdriveTriggers);
    this.isNewBest = Boolean(cp.isNewBest);
    this.runStartHighScore = Math.max(0, cp.runStartHighScore);
    this.pendingBossDraft = Boolean(cp.pendingBossDraft);
    this.activeContracts = normalizeArmedContracts(cp.activeContracts);
    this.modules = { ...createDefaultModules(), ...cp.modules };
    this.draftChoices = Array.isArray(cp.draftChoices) ? [...cp.draftChoices] : [];
    this.draftRerollsLeft =
      typeof cp.draftRerollsLeft === 'number' && Number.isFinite(cp.draftRerollsLeft)
        ? Math.max(0, Math.floor(cp.draftRerollsLeft))
        : DEFAULT_DRAFT_REROLLS;
    this.runMissions =
      Array.isArray(cp.runMissions) && cp.runMissions.length > 0
        ? cp.runMissions.map((m) => ({ ...m }))
        : rollRunMissions(3);
    this.lastRunBonusScrap = 0;
    this.waveClearDelay = 0;
    this.empFlash = 0;
    this.hitstopTimer = 0;
    this.bossDeathTimer = 0;
    this.bossDeathBurstTimer = 0;
    this.accumulator = 0;
    this.pilotMoodTimer = 0;

    const shipId = cp.player.shipId;
    this.player.reset(
      this.save.upgrades,
      shipId,
      this.save.shipMastery[shipId] ?? 0,
      gearFx.hpDelta,
      gearFx.dmgMult * getCursedDmgMult(this.modules.glass_cannon)
    );
    this.player.maxHp = Math.max(1, cp.player.maxHp);
    this.player.hp = Math.max(1, Math.min(this.player.maxHp, cp.player.hp));
    this.player.bombs = Math.max(0, cp.player.bombs);
    this.player.shield = Boolean(cp.player.shield);
    this.player.weaponLevel = Math.max(1, Math.min(4, cp.player.weaponLevel));
    this.player.overclockTimer = Math.max(0, cp.player.overclockTimer);
    this.player.level = Math.max(1, cp.player.level);
    this.player.exp = Math.max(0, cp.player.exp);
    this.player.evoForm = cp.player.evoForm;
    this.player.invulnTimer = 1.8;

    this.boss.reset();
    this.bg.reset();
    this.input.clearDrag();
    this.focusHeld = false;
    this.enemies = [];
    this.powerUps = [];
    this.meteorWarnings = [];
    this.arcs = [];
    this.playerBullets.clear();
    this.enemyBullets.clear();
    this.particles.clear();
    this.scraps.clear();
    this.texts.clear();

    const resumeDraft = cp.mode === 'DRAFT' && this.draftChoices.length > 0;
    if (resumeDraft) {
      this.waveDirector.setCompletedWave(cp.waveNum, this.runMode === 'boss_rush', this.activeHeat);
      this.mode = 'DRAFT';
      this.syncBgm();
      this.callbacks.onBanner('PATCH UPDATED', 'SELECT MODULE TO CONTINUE');
    } else {
      this.loadWave(cp.waveNum);
      this.mode = 'PAUSED';
      this.syncBgm();
      this.callbacks.onBanner('PATCH UPDATED', 'TAP RESUME TO CONTINUE');
    }
    this.emitHud();
    return true;
  }

  adjustHeat(delta: number): void {
    const maxUnlocked = getMaxUnlockedHeat(this.save.bestHeatCleared, this.save.bestWave);
    const next = clampHeatLevel(this.save.selectedHeat + delta, maxUnlocked);
    if (next === this.save.selectedHeat) return;
    this.save.selectedHeat = next;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.save.muted = muted;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  toggleBgm(): void {
    const enabled = this.audio.toggleBgm();
    this.save.bgmEnabled = enabled;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  private shake(intensity: number, duration: number): void {
    if (!this.save.shakeEnabled) return;
    this.bg.addShake(intensity, duration);
  }

  toggleCrtScanlines(): void {
    this.save.crtScanlines = !this.save.crtScanlines;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  toggleShake(): void {
    this.save.shakeEnabled = !this.save.shakeEnabled;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  toggleDimPlayerBullets(): void {
    this.save.dimPlayerBullets = !this.save.dimPlayerBullets;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  toggleShowHitbox(): void {
    this.save.showHitbox = !this.save.showHitbox;
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  getSaveBackupCode(): string {
    return exportSaveCode(this.save);
  }

  applySaveBackupCode(code: string): boolean {
    const parsed = importSaveCode(code);
    if (!parsed) return false;
    this.save = parsed;
    this.audio.setMuted(parsed.muted);
    this.audio.setBgmEnabled(parsed.bgmEnabled);
    this.input.setTouchSensitivity(parsed.touchSensitivity);
    this.saveDirty = true;
    this.flushSave();
    this.audio.powerUp();
    this.emitHud();
    return true;
  }

  cycleTouchSensitivity(): void {
    const steps = [0.9, 1.15, 1.5];
    const idx = steps.findIndex((v) => Math.abs(v - this.save.touchSensitivity) < 0.08);
    const next = steps[(idx + 1) % steps.length];
    this.save.touchSensitivity = clampTouchSensitivity(next);
    this.input.setTouchSensitivity(this.save.touchSensitivity);
    this.saveDirty = true;
    this.flushSave();
    this.emitHud();
  }

  private applyShopResult(res: ShopResult): boolean {
    if (!res.ok) return false;
    this.audio.unlock();
    this.saveDirty = true;
    this.flushSave();
    if (res.sfx === 'powerUp') this.audio.powerUp();
    else if (res.sfx === 'select') this.audio.draftSelect();
    this.emitHud();
    return true;
  }

  buyUpgrade(key: UpgradeKey): boolean {
    return this.applyShopResult(purchaseUpgrade(this.save, key));
  }

  selectOrBuyShip(shipId: ShipId): boolean {
    return this.applyShopResult(selectOrPurchaseShip(this.save, shipId));
  }

  upgradeShipMastery(shipId: ShipId): boolean {
    return this.applyShopResult(purchaseShipMastery(this.save, shipId));
  }

  buyOrEquipGear(id: GearId): boolean {
    return this.applyShopResult(purchaseOrEquipGear(this.save, id));
  }

  toggleBlackMarketContract(id: BlackMarketContractId): boolean {
    const idx = this.save.armedContracts.indexOf(id);
    if (idx >= 0) {
      this.save.armedContracts.splice(idx, 1);
    } else {
      const cfg = getContractConfig(id);
      if (this.save.totalScrap < cfg.cost) return false;
      this.save.armedContracts.push(id);
    }
    this.audio.unlock();
    this.saveDirty = true;
    this.flushSave();
    this.audio.powerUp();
    this.emitHud();
    return true;
  }

  claimMedal(id: MedalId): boolean {
    if (!claimMedalReward(this.save, id)) return false;
    this.audio.unlock();
    this.saveDirty = true;
    this.flushSave();
    this.audio.powerUp();
    this.emitHud();
    return true;
  }

  upgradeGear(id: GearId): boolean {
    return this.applyShopResult(purchaseGearUpgrade(this.save, id));
  }

  selectDraftModule(id: ModuleId): void {
    if (this.mode !== 'DRAFT' || !this.draftChoices.includes(id)) return;
    this.audio.unlock();
    this.modules[id] = (this.modules[id] ?? 0) + 1;
    if (id === 'glass_cannon') {
      this.player.maxHp = Math.max(1, this.player.maxHp - 1);
      this.player.hp = Math.min(this.player.hp, this.player.maxHp);
      this.player.gearDmgMult =
        getGearEffectBonus(this.save.gear).dmgMult * getCursedDmgMult(this.modules.glass_cannon);
      this.spawnFloatingText(this.player.x, this.player.y - 24, '+45% DMG / -1 HP', '#ff6961');
    } else if (id === 'overvolt_core') {
      this.spawnFloatingText(this.player.x, this.player.y - 24, '+35% ROF / -25% SCR', '#a7a7a7');
    }
    this.draftChoices = [];
    this.mode = 'PLAYING';
    this.lastTs = performance.now();
    this.accumulator = 0;
    this.audio.draftSelect();
    this.vibrate(30);
    this.callbacks.onPilotMood('power');
    this.pilotMoodTimer = 0.85;
    this.loadWave(this.waveDirector.currentWave + 1);
    this.syncBgm();
    this.emitHud();
  }

  rerollDraft(): boolean {
    if (this.mode !== 'DRAFT' || this.draftRerollsLeft <= 0) return false;
    const rolled = rollDraftChoices(
      this.modules,
      3,
      this.dailyRng ?? Math.random,
      this.draftChoices
    );
    if (rolled.length === 0) return false;
    this.audio.unlock();
    this.draftRerollsLeft -= 1;
    this.draftChoices = rolled.map((m) => m.id);
    this.audio.powerUp();
    this.vibrate(20);
    this.emitHud();
    return true;
  }

  skipDraft(): void {
    if (this.mode !== 'DRAFT') return;
    this.audio.unlock();
    const baseScrap = calcDraftSkipScrap(this.waveDirector.currentWave);
    const gained = this.grantScrap(baseScrap);
    this.draftChoices = [];
    this.mode = 'PLAYING';
    this.lastTs = performance.now();
    this.accumulator = 0;
    this.audio.scrap();
    this.vibrate(20);
    this.spawnFloatingText(
      this.player.x,
      this.player.y - 20,
      `SKIP +${Math.max(baseScrap, gained)} SCR`,
      '#d7d7d7'
    );
    this.flushSave();
    this.loadWave(this.waveDirector.currentWave + 1);
    this.syncBgm();
    this.emitHud();
  }

  private vibrate(pattern: number | number[]): void {
    try {
      globalThis.navigator?.vibrate?.(pattern);
    } catch {
      // Ignore unsupported browsers
    }
  }

  /**
   * Safely damages enemies even if destroyEnemy() re-entrantly mutates this.enemies (e.g. NOVA Overdrive).
   */
  private damageEnemiesSafely(dmg: number, predicate?: (e: Enemy) => boolean): void {
    const targets = predicate ? this.enemies.filter(predicate) : [...this.enemies];
    for (const target of targets) {
      const idx = this.enemies.indexOf(target);
      if (idx < 0) continue;
      target.hp -= dmg;
      target.hitFlash = 0.14;
      if (target.hp <= 0) {
        this.destroyEnemy(idx);
      }
    }
  }

  private addOverdrive(amount: number): void {
    if (this.overdriveTimer > 0 || this.activatingOverdrive) return;
    const mastery = getShipMasteryBonus(this.player.shipId, this.player.masteryLevel);
    const odRate = getShipConfig(this.player.shipId).overdriveRate + mastery.overdriveRateBonus;
    this.overdrive = Math.min(100, this.overdrive + amount * odRate);
    if (this.overdrive >= 100) {
      this.activateOverdrive();
    }
  }

  private activateOverdrive(): void {
    if (this.activatingOverdrive) return;
    this.activatingOverdrive = true;
    try {
      const gearFx = getGearEffectBonus(this.save.gear);
      this.overdriveDuration = OVERDRIVE_DURATION * gearFx.odDurationMult * getRapidCoreOdMult(this.modules.rapid_core);
      this.overdrive = 100;
      this.overdriveTimer = this.overdriveDuration;
      this.overdriveTriggers += 1;
      this.audio.overdrive();
      this.vibrate([25, 20, 45]);
      this.shake(4, 0.22);
      this.callbacks.onPilotMood('power');
      this.pilotMoodTimer = 1.2;

      const isNova = this.player.shipId === 'nova';
      const clearRadius = isNova ? 110 + this.player.masteryLevel * 14 : 76;
      const ringColor = isNova ? '#a4a4a4' : '#d7d7d7';

      // Local defensive shockwave cancels nearby enemy bullets into golden/crystal rings
      this.spawnRingParticle(this.player.x, this.player.y, ringColor, isNova ? 64 : 42);
      for (const b of this.enemyBullets.items) {
        if (!b.active) continue;
        const dist = Math.hypot(b.x - this.player.x, b.y - this.player.y);
        if (dist <= clearRadius) {
          this.spawnRingParticle(b.x, b.y, ringColor, 6);
          b.active = false;
        }
      }

      // NOVA signature: crystal nova wave damages nearby enemies on Overdrive
      if (isNova) {
        const novaDmg = 6 + this.player.masteryLevel * 2;
        this.damageEnemiesSafely(
          novaDmg,
          (e) => Math.hypot(e.x - this.player.x, e.y - this.player.y) <= clearRadius
        );
      }

      this.spawnFloatingText(
        this.player.x,
        this.player.y - 22,
        isNova ? 'NOVA OVERDRIVE!' : 'OVERDRIVE x2!',
        isNova ? '#a9a9a9' : '#d7d7d7'
      );
      this.emitHud();
    } finally {
      this.activatingOverdrive = false;
    }
  }

  setFocusHeld(held: boolean): void {
    this.focusHeld = held;
  }

  isFocusActive(): boolean {
    return this.mode === 'PLAYING' && (this.focusHeld || this.input.isSecondaryTouchHeld());
  }

  triggerDash(): void {
    if (this.mode !== 'PLAYING') return;
    if (!this.player.triggerDash(this.overdriveTimer > 0)) return;
    this.audio.unlock();
    this.audio.dash();
    this.shake(2.5, 0.12);
    this.vibrate(14);
    this.spawnRingParticle(this.player.x, this.player.y, '#c3c3c3', 22);
    let phaseGrazed = false;
    for (const b of this.enemyBullets.items) {
      if (!b.active) continue;
      const dx = b.x - this.player.x;
      const dy = b.y - this.player.y;
      if (dx * dx + dy * dy <= 34 * 34) {
        phaseGrazed = true;
        break;
      }
    }
    if (phaseGrazed) {
      this.addOverdrive(12);
      this.spawnFloatingText(this.player.x, this.player.y - 16, 'PHASE +OD!', '#c3c3c3');
    }
    this.emitHud();
  }

  triggerBomb(): void {
    if (this.mode !== 'PLAYING' || this.player.bombs <= 0) return;
    this.audio.unlock();
    this.player.bombs -= 1;
    this.usedEmpThisWave = true;
    this.empFlash = 0.42;
    this.shake(6, 0.35);
    this.audio.bomb();
    this.vibrate(55);

    const hpScale = this.waveDirector.currentScript.hpScale;
    const empSurge = this.modules.emp_charge;
    const stormEmpEx = hasSynergy(this.modules, 'storm_emp');
    const enemyDmg = calcEmpEnemyDamage(hpScale, empSurge, stormEmpEx);
    const scrapCap = empSurge > 0 ? Math.round((8 + empSurge * 4) * (stormEmpEx ? 1.5 : 1)) : 0;
    let convertedScrap = 0;

    // Clear enemy bullets into cyan dust (or bonus scrap with EMP SURGE)
    for (const b of this.enemyBullets.items) {
      if (!b.active) continue;
      this.spawnRingParticle(b.x, b.y, empSurge > 0 ? '#d7d7d7' : '#c3c3c3', 6);
      if (convertedScrap < scrapCap) {
        this.spawnScrap(b.x, b.y, 1);
        convertedScrap += 1;
      }
      b.active = false;
    }

    // Scaled damage to all enemies (re-entrant safe if NOVA triggers Overdrive)
    this.damageEnemiesSafely(enemyDmg);

    // Storm EMP EX bonus lightning arcs
    if (stormEmpEx) {
      for (let a = 0; a < 3; a++) {
        this.triggerChainArc(this.player.x, this.player.y, null);
      }
    }

    // Scaled damage to boss & cancel active laser
    if (this.boss.active) {
      const bossDmg = calcEmpBossDamage(hpScale, this.boss.maxHp, empSurge, stormEmpEx);
      this.boss.cancelLaser();
      this.boss.hp -= bossDmg;
      this.boss.hitFlash = 0.16;
      this.spawnExplosion(this.boss.x, this.boss.y, true);
      if (this.boss.hp <= 0) {
        this.destroyBoss();
      }
    }

    this.spawnFloatingText(
      this.player.x,
      this.player.y - 20,
      stormEmpEx ? 'STORM EMP EX!' : empSurge > 0 ? 'EMP SURGE!' : 'EMP BLAST!',
      stormEmpEx ? '#d7d7d7' : empSurge > 0 ? '#a4a4a4' : '#c3c3c3'
    );
    this.emitHud();
  }

  private loadWave(waveNum: number): void {
    this.usedEmpThisWave = false;
    const isRush = this.runMode === 'boss_rush';
    const script = isRush
      ? this.waveDirector.loadBossRushStage(waveNum)
      : this.waveDirector.loadWave(waveNum, this.activeHeat, this.dailyRng ?? Math.random);
    if (!isRush && waveNum > this.save.bestWave) {
      this.save.bestWave = waveNum;
      this.saveDirty = true;
      this.flushSave();
    }
    this.callbacks.onBanner(
      isRush ? `BOSS RUSH ${script.waveNum}` : `WAVE ${script.waveNum}`,
      script.subtitle
    );
    if (script.isBoss) {
      this.audio.bossWarn();
      const gearFx = getGearEffectBonus(this.save.gear);
      if (gearFx.bossStartShield && !this.player.shield) {
        this.player.shield = true;
        this.spawnFloatingText(this.player.x, this.player.y - 18, 'AUTO-SHIELD!', '#9c9c9c');
      }
    }
  }

  private spawnExplosion(x: number, y: number, big = false): void {
    emitExplosion(this.particles, x, y, big);
  }

  private spawnRingParticle(x: number, y: number, color: string, size: number): void {
    emitRingParticle(this.particles, x, y, color, size);
  }

  private spawnScrap(x: number, y: number, count: number): void {
    spawnScrapItems(this.scraps, x, y, count);
  }

  private spawnPowerUp(x: number, y: number, kind?: PowerUpKind): void {
    spawnPowerUpItem(this.powerUps, x, y, kind);
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    emitFloatingText(this.texts, x, y, text, color);
  }

  private grantScrap(baseAmount: number): number {
    const dailyMult = this.runMode === 'daily' ? 1.25 : 1;
    const heatMult = this.runMode === 'arcade' ? getHeatConfig(this.activeHeat).scrapMult : 1;
    const contractScrapMult = getContractScrapMult(this.activeContracts);
    const cursedScrapMult = getCursedScrapMult(this.modules.overvolt_core);
    this.scrapFrac += baseAmount * getScrapMultiplier(this.save.upgrades.greed) * dailyMult * heatMult * contractScrapMult * cursedScrapMult;
    const whole = Math.floor(this.scrapFrac);
    if (whole > 0) {
      this.scrapFrac -= whole;
      this.scrapCount += whole;
      this.save.totalScrap += whole;
      this.saveDirty = true;
    }
    return whole;
  }

  private addScore(points: number): void {
    const odMult = this.overdriveTimer > 0 ? 2 : 1;
    const feverMult = this.feverTimer > 0 ? 2 : 1;
    const heatMult = this.runMode === 'arcade' ? getHeatConfig(this.activeHeat).scoreMult : 1;
    this.score += Math.round(points * this.combo * odMult * feverMult * heatMult);
    if (this.score > this.save.highScore) {
      this.save.highScore = this.score;
      if (this.score > this.runStartHighScore) this.isNewBest = true;
      this.saveDirty = true;
    }
    if (this.runMode === 'daily' && recordDailyBestScore(this.save, this.score, this.dailyDateKey)) {
      this.saveDirty = true;
    }
  }

  private bumpCombo(): void {
    this.combo = Math.min(8, this.combo + 1);
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.comboTimer = 2.6;
  }

  private triggerChainArc(fromX: number, fromY: number, excludeEnemy: Enemy | null): void {
    const chainLvl = this.modules.chain;
    if (chainLvl <= 0) return;
    const railArcEx = hasSynergy(this.modules, 'rail_arc');
    const chance = railArcEx ? 1.0 : 0.28 + chainLvl * 0.14;
    if (Math.random() > chance) return;

    const targetIdx = findChainArcTargetIndex(this.enemies, fromX, fromY, excludeEnemy, 76);

    if (targetIdx < 0) return;
    const target = this.enemies[targetIdx];
    const arcDmg = (1.8 + chainLvl * 0.7) * (railArcEx ? 1.35 : 1);
    target.hp -= arcDmg;
    target.hitFlash = 0.1;
    if (this.arcs.length < 24) {
      this.arcs.push({
        x1: fromX,
        y1: fromY,
        x2: target.x,
        y2: target.y,
        life: 0.14,
        maxLife: 0.14,
      });
    }
    this.audio.lightning();
    if (target.hp <= 0) {
      this.destroyEnemy(targetIdx);
    }
  }

  private destroyEnemy(index: number): void {
    const e = this.enemies[index];
    this.enemies.splice(index, 1);
    this.kills += 1;
    this.addScore(e.score);
    this.bumpCombo();
    this.addOverdrive(3.5);

    const isMiniBoss = e.kind === 'miniboss';
    const heavy = isHeavyEnemy(e.kind);
    this.spawnExplosion(e.x, e.y, heavy);
    this.audio.explosion(heavy);
    this.shake(isMiniBoss ? 6 : heavy ? 3.5 : 1.5, isMiniBoss ? 0.32 : heavy ? 0.14 : 0.1);
    if (isMiniBoss) {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.055);
      this.vibrate([30, 25, 50]);
    } else if (heavy) {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.028);
    }

    const dropPlan = resolveEnemyDrops(
      e.kind,
      this.player.weaponLevel,
      this.player.hp,
      this.player.maxHp,
      getGearEffectBonus(this.save.gear).dropRateBonus
    );
    this.spawnScrap(e.x, e.y, dropPlan.scrapCount);
    if (dropPlan.powerUp && (dropPlan.powerUp.chance >= 1 || Math.random() < dropPlan.powerUp.chance)) {
      this.spawnPowerUp(e.x, e.y, dropPlan.powerUp.kind);
    }

    // Elite death payoffs & hazards
    if (e.elite === 'armored') {
      this.spawnScrap(e.x, e.y, 2);
    } else if (e.elite === 'frenzied') {
      this.addOverdrive(6);
    } else if (e.elite === 'volatile') {
      spawnVolatileBurst(this.enemyBullets, e.x, e.y);
    } else if (heavy && this.runMode === 'arcade' && hasRevengeShotModifier(this.activeHeat)) {
      const b = this.enemyBullets.acquire();
      if (b) {
        const dx = this.player.x - e.x;
        const dy = this.player.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        b.x = e.x;
        b.y = e.y;
        b.vx = (dx / len) * 116;
        b.vy = (dy / len) * 116;
        b.r = 2.8;
        b.color = '#a8a8a8';
        b.core = '#e9e9e9';
        b.kind = 'orb';
        b.grazed = false;
      }
    }

    const mult = this.combo * (this.overdriveTimer > 0 ? 2 : 1);
    this.spawnFloatingText(
      e.x,
      e.y - 6,
      isMiniBoss ? 'MINI-BOSS DOWN!' : `+${Math.round(e.score * mult)}`,
      isMiniBoss ? '#a7a7a7' : '#d7d7d7'
    );

    // In-run Ship EXP & Evolution reward
    this.grantExp(getEnemyExpReward(e.kind, Boolean(e.elite)), e.x, e.y);

    // NOVA SHATTER module: enemies explode into AOE shockwaves on death (1-hop cap)
    if (this.modules.blast_nova > 0 && !this.inNovaShatter) {
      this.inNovaShatter = true;
      try {
        const superNovaEx = hasSynergy(this.modules, 'supernova');
        const radius = superNovaEx ? 72 : this.modules.blast_nova >= 2 ? 54 : 38;
        const shatterDmg =
          (2.6 + this.modules.blast_nova * 1.4) *
          Math.max(1, this.waveDirector.currentScript.hpScale * 0.75) *
          (superNovaEx ? 1.35 : 1);
        this.spawnRingParticle(e.x, e.y, superNovaEx ? '#d7d7d7' : '#ff6961', superNovaEx ? 24 : 16);
        this.damageEnemiesSafely(
          shatterDmg,
          (other) => Math.hypot(other.x - e.x, other.y - e.y) <= radius
        );
        if (superNovaEx) {
          clearBulletsInRadius(this.enemyBullets, e.x, e.y, 32, (bx, by) => {
            this.spawnRingParticle(bx, by, '#ff6961', 5);
          });
        }
      } finally {
        this.inNovaShatter = false;
      }
    }

    // NANITE HULL module repair trigger (accelerated by REPAIR POD EX)
    if (this.modules.nanite > 0) {
      this.naniteKills += 1;
      const threshold = getNaniteKillThreshold(
        this.modules.nanite,
        hasSynergy(this.modules, 'repair_pod')
      );
      if (this.naniteKills >= threshold) {
        this.naniteKills = 0;
        if (this.player.hp < this.player.maxHp) {
          this.player.hp += 1;
          this.audio.powerUp();
          this.spawnFloatingText(this.player.x, this.player.y - 18, 'NANITE +1 HP', '#a1a1a1');
        } else {
          this.addScore(750);
          this.spawnFloatingText(this.player.x, this.player.y - 18, 'NANITE +750', '#a1a1a1');
        }
      }
    }
  }

  private destroyBoss(): void {
    const bx = this.boss.x;
    const by = this.boss.y;
    const bonus = computeBossDeathBonus(this.boss.archetype);
    this.boss.active = false;
    this.pendingBossDraft = true;
    this.bossKills += 1;
    if (!this.usedEmpThisWave) this.noEmpBossKill = true;
    this.enemyBullets.clear();
    this.addScore(bonus);
    this.kills += 1;
    this.hitstopTimer = 0.08;
    this.bossDeathTimer = 1.35;
    this.bossDeathBurstTimer = 0.02;
    this.bossDeathX = bx;
    this.bossDeathY = by;
    this.spawnExplosion(bx, by, true);
    const isRush = this.runMode === 'boss_rush';
    if (isRush && this.bossKills > this.save.bestBossRush) {
      this.save.bestBossRush = this.bossKills;
      this.saveDirty = true;
      this.flushSave();
    }
    if (!isRush && this.runMode === 'arcade' && this.activeHeat > this.save.bestHeatCleared) {
      this.save.bestHeatCleared = this.activeHeat;
      this.saveDirty = true;
      this.flushSave();
      this.spawnFloatingText(bx, by - 16, `HEAT ${this.activeHeat} CLEARED!`, '#d7d7d7');
    }
    const baseBossScrap = isRush ? 12 : 8;
    const bossScrap = Math.round(baseBossScrap * getGearEffectBonus(this.save.gear).bossScrapMult);
    this.spawnScrap(bx, by, bossScrap);
    this.spawnPowerUp(bx - 12, by, 'P');
    this.spawnPowerUp(bx + 12, by, 'H');
    this.audio.explosion(true);
    this.shake(8, 0.65);
    this.vibrate([45, 35, 85]);
    this.spawnFloatingText(bx, by, getBossSlainLabel(this.boss.archetype), '#a7a7a7');
    this.grantExp(isRush ? 220 : getEnemyExpReward('boss', false), bx, by);
    this.waveClearDelay = 2.2;
  }

  private grantExp(amount: number, x: number, y: number): void {
    const res = this.player.addExp(amount);
    if (!res.leveledUp) return;

    if (res.evolved) {
      const isApex = res.newForm >= 3;
      this.player.invulnTimer = Math.max(this.player.invulnTimer, isApex ? 1.5 : 1.2);
      if (isApex && !this.player.shield) {
        this.player.shield = true;
      }
      // Evolution shockwave clears enemy bullets
      clearBulletsInRadius(this.enemyBullets, this.player.x, this.player.y, isApex ? 999 : 95);
      this.audio.evolve(isApex);
      this.shake(isApex ? 6.5 : 4.5, isApex ? 0.35 : 0.24);
      this.vibrate(isApex ? [35, 25, 65] : [25, 20, 40]);
      this.spawnRingParticle(this.player.x, this.player.y, isApex ? '#d7d7d7' : '#c3c3c3', isApex ? 34 : 26);
      if (!isApex && !res.weaponUpgraded) {
        this.addScore(250);
      }
      const evoMsg = isApex
        ? res.overclockTriggered
          ? 'APEX MK-III + OVERCLOCK!'
          : res.weaponUpgraded
            ? 'APEX MK-III + T3 GUN!'
            : 'APEX FORM MK-III!'
        : res.weaponUpgraded
          ? 'EVOLVED MK-II + T2 GUN!'
          : 'EVOLVED: MK-II!';
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 22,
        evoMsg,
        isApex ? '#d7d7d7' : '#c3c3c3'
      );
      this.callbacks.onPilotMood('power');
      this.pilotMoodTimer = 1.1;
    } else {
      this.spawnRingParticle(this.player.x, this.player.y, '#a7a7a7', 18);
      this.spawnFloatingText(x, Math.max(36, y - 14), `LV.${res.newLevel} UP!`, '#a7a7a7');
    }
    this.emitHud();
  }

  private damagePlayer(): void {
    if (this.player.invulnTimer > 0) return;

    if (this.player.shield) {
      this.player.shield = false;
      this.player.invulnTimer = 1.1;
      this.shake(3, 0.2);
      this.audio.playerHit();
      this.spawnFloatingText(this.player.x, this.player.y - 16, 'SHIELD BREAK', '#c3c3c3');
      this.emitHud();
      return;
    }

    this.player.hp -= 1;
    this.damageTaken += 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.player.invulnTimer = 1.45;
    this.shake(5, 0.28);
    this.audio.playerHit();
    this.vibrate(40);
    this.callbacks.onPilotMood('hit');
    this.pilotMoodTimer = 0.85;
    this.spawnExplosion(this.player.x, this.player.y, false);

    // EMERGENCY EMP charm: auto defensive pulse at 1 HP
    if (this.player.hp === 1 && this.emergencyEmpLeft > 0) {
      this.emergencyEmpLeft -= 1;
      this.empFlash = 0.36;
      this.shake(5, 0.25);
      this.audio.bomb();
      clearBulletsInRadius(this.enemyBullets, this.player.x, this.player.y, 999, (bx, by) => {
        this.spawnRingParticle(bx, by, '#a4a4a4', 6);
      });
      const autoDmg = calcEmpEnemyDamage(this.waveDirector.currentScript.hpScale, this.modules.emp_charge, false);
      this.damageEnemiesSafely(autoDmg);
      this.spawnFloatingText(this.player.x, this.player.y - 20, 'AUTO EMP!', '#a4a4a4');
    }

    if (this.player.hp <= 0) {
      this.mode = 'GAMEOVER';
      this.focusHeld = false;
      this.syncBgm();
      const stats = this.getRunStats();
      const rank = evaluateRunRank(stats);
      const evals = evaluateRunMissions(this.runMissions, stats);
      const missionScrap = evals.reduce((sum, m) => sum + (m.completed ? m.reward : 0), 0);
      this.lastRunBonusScrap = rank.scrapBonus + missionScrap;
      this.save.totalScrap += this.lastRunBonusScrap;
      this.audio.gameOver();
      this.saveDirty = true;
      this.flushSave();
    }
    this.emitHud();
  }

  private findNearestTarget(x: number, y: number): { x: number; y: number } | null {
    return findNearestTargetHelper(this.enemies, this.boss, x, y);
  }

  private update(rawDt: number): void {
    if (this.mode === 'PLAYING' && this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      return;
    }

    let dt = rawDt;
    if (this.mode === 'PLAYING' && this.bossDeathTimer > 0) {
      this.bossDeathTimer = Math.max(0, this.bossDeathTimer - rawDt);
      this.bossDeathBurstTimer -= rawDt;
      if (this.bossDeathBurstTimer <= 0) {
        this.bossDeathBurstTimer = 0.14;
        const ox = (Math.random() - 0.5) * 48;
        const oy = (Math.random() - 0.5) * 32;
        this.spawnExplosion(this.bossDeathX + ox, this.bossDeathY + oy, true);
        this.audio.explosion(true);
        this.shake(5, 0.16);
      }
      dt = rawDt * 0.45;
    }

    this.time += dt;
    this.bg.update(dt, this.mode === 'PLAYING' ? 1 : 0.45);

    if (this.mode !== 'PLAYING') {
      return;
    }

    if (this.empFlash > 0) this.empFlash = Math.max(0, this.empFlash - dt);
    if (this.feverTimer > 0) {
      this.feverTimer = Math.max(0, this.feverTimer - dt);
    }
    if (this.overdriveTimer > 0) {
      this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
      this.overdrive = (this.overdriveTimer / Math.max(0.1, this.overdriveDuration)) * 100;
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboTimer = 0;
      }
    }
    if (this.pilotMoodTimer > 0) {
      this.pilotMoodTimer -= dt;
      if (this.pilotMoodTimer <= 0) this.callbacks.onPilotMood('normal');
    }

    // Player movement & auto-fire
    const mv = this.input.consumeMovement();
    const scale = this.isFocusActive() ? this.focusMoveScale : 1;
    this.player.move(mv.dx * scale, mv.dy * scale);
    this.player.updateTimers(dt);
    const fireOpts = {
      overdrive: this.overdriveTimer > 0,
      pierce: this.modules.pierce,
      repairPodEx: hasSynergy(this.modules, 'repair_pod'),
      rofMult: getRapidCoreRofMult(this.modules.rapid_core) * getCursedRofMult(this.modules.overvolt_core),
      hyperRailEx: hasSynergy(this.modules, 'hyper_rail'),
    };
    if (this.player.tryFire(this.playerBullets, fireOpts)) {
      this.audio.shoot(this.player.weaponLevel + (this.overdriveTimer > 0 ? 1 : 0));
    }
    this.player.tryFireDrones(this.playerBullets, this.modules.drones, fireOpts);
    this.player.tryFireMissiles(
      this.playerBullets,
      this.modules.missiles,
      hasSynergy(this.modules, 'salvo_storm'),
      fireOpts
    );

    // Wave spawning
    const spawns = this.waveDirector.update(dt);
    for (const sp of spawns) {
      if (sp.type === 'boss') {
        const bossWave =
          this.runMode === 'boss_rush'
            ? this.waveDirector.currentWave * 5
            : this.waveDirector.currentWave;
        this.boss.spawn(sp.hpScale * getContractEnemyHpMult(this.activeContracts), bossWave);
        this.lastBossPhase = 1;
      } else if (sp.type === 'meteor') {
        const mx =
          sp.pattern === 'aimed'
            ? Math.max(18, Math.min(LOGICAL_W - 18, this.player.x + (Math.random() * 28 - 14)))
            : 22 + Math.random() * (LOGICAL_W - 44);
        this.meteorWarnings.push({
          x: mx,
          timer: 0.72,
          hp: Math.round(3 * sp.hpScale),
          speed: 118 * sp.speedScale,
        });
      } else {
        const enemy = createEnemyFromSpawn(sp, this.player.x);
        if (enemy) {
          const cHpMult = getContractEnemyHpMult(this.activeContracts);
          if (cHpMult > 1) {
            enemy.hp = Math.round(enemy.hp * cHpMult);
            enemy.maxHp = enemy.hp;
          }
          this.enemies.push(enemy);
        }
      }
    }

    // Meteor warnings
    for (let i = this.meteorWarnings.length - 1; i >= 0; i--) {
      const mw = this.meteorWarnings[i];
      mw.timer -= dt;
      if (mw.timer <= 0) {
        this.meteorWarnings.splice(i, 1);
        this.enemies.push({
          kind: 'meteor',
          x: mw.x,
          y: -14,
          baseX: mw.x,
          vx: 0,
          vy: mw.speed,
          hp: mw.hp,
          maxHp: mw.hp,
          r: 10,
          score: 210,
          age: 0,
          shootTimer: 99,
          hitFlash: 0,
          pattern: 'fall',
          phaseOffset: 0,
          state: 0,
          stateTimer: 0,
        });
      }
    }

    // Player bullets
    for (const b of this.playerBullets.items) {
      if (!b.active) continue;
      if (b.homing) {
        const tgt = this.findNearestTarget(b.x, b.y);
        if (tgt) applyHomingSteering(b, tgt.x, tgt.y, dt);
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -18 || b.y > LOGICAL_H + 18 || b.x < -18 || b.x > LOGICAL_W + 18) {
        b.active = false;
        continue;
      }

      // Hit enemies
      let hit = false;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (b.lastHitEnemy === e) continue;
        if (CollisionSystem.circleHit(b.x, b.y, b.r, e.x, e.y, e.r)) {
          const ex = e.x;
          const ey = e.y;
          // Shielder frontal cyan barrier deflects non-piercing shots from below
          if (e.kind === 'shielder' && e.state === 0 && b.pierceLeft <= 0 && b.y > e.y) {
            e.hp -= b.dmg * 0.25;
            e.hitFlash = 0.05;
            b.active = false;
            hit = true;
            this.spawnRingParticle(b.x, b.y, '#c3c3c3', 6);
            if (e.hp <= 0) {
              this.destroyEnemy(i);
            } else {
              this.audio.hit();
            }
            break;
          }
          e.hp -= b.dmg;
          e.hitFlash = 0.08;
          hit = true;
          if (b.pierceLeft > 0) {
            b.pierceLeft -= 1;
            b.lastHitEnemy = e;
          } else {
            b.active = false;
          }
          const died = e.hp <= 0;
          if (died) {
            this.destroyEnemy(i);
          } else {
            this.audio.hit();
          }
          this.triggerChainArc(ex, ey, died ? null : e);
          break;
        }
      }
      if (hit && !b.active) continue;

      // Hit boss (supports destructible Seraph wings, Hydra heads & Omega Core armor rings)
      if (b.active && this.boss.active) {
        const res = this.boss.applyBulletHit(b.x, b.y, b.r, b.dmg);
        if (res.hit) {
          b.active = false;
          this.audio.hit();
          if (res.armorDeflected) {
            this.spawnRingParticle(b.x, b.y, '#d7d7d7', 7);
          } else {
            this.triggerChainArc(this.boss.x, this.boss.y, null);
          }
          if (res.destroyedSubPart) {
            const sp = res.destroyedSubPart;
            this.spawnExplosion(sp.x, sp.y, true);
            this.spawnRingParticle(sp.x, sp.y, '#a7a7a7', 18);
            this.spawnScrap(sp.x, sp.y, 5);
            this.addScore(400);
            this.spawnFloatingText(sp.x, sp.y, sp.label, '#d7d7d7');
            this.audio.explosion();
          }
          if (this.boss.hp <= 0) {
            this.destroyBoss();
          }
        }
      }
    }

    // Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      updateEnemy(e, dt, this.player.x, this.player.y, this.enemyBullets, (mx, my) => {
        if (this.enemies.length >= 24) return;
        const minion = createEnemyFromSpawn(
          {
            t: 0,
            type: 'spider',
            pattern: 'vForm',
            idx: 0,
            count: 1,
            hpScale: Math.max(1, this.waveDirector.currentScript.hpScale * 0.6),
            speedScale: this.waveDirector.currentScript.speedScale,
            loopTier: 0,
          },
          this.player.x
        );
        if (minion) {
          minion.x = mx;
          minion.y = my;
          minion.baseX = mx;
          this.enemies.push(minion);
        }
      });
      if (e.y > LOGICAL_H + 28) {
        this.enemies.splice(i, 1);
        continue;
      }
      if (
        CollisionSystem.circleHit(
          this.player.x,
          this.player.y,
          this.player.hitboxR,
          e.x,
          e.y,
          e.r - 1
        )
      ) {
        this.damagePlayer();
      }
    }

    // Boss
    this.boss.update(
      dt,
      this.enemyBullets,
      () => this.audio.bossWarn(),
      this.player.x,
      this.player.y,
      this.runMode === 'arcade' ? getBossPhaseTwoThreshold(this.activeHeat) : 0.5
    );
    if (this.boss.active && this.boss.phase === 2 && this.lastBossPhase < 2) {
      this.lastBossPhase = 2;
      this.hitstopTimer = 0.05;
      this.shake(6, 0.3);
      this.spawnRingParticle(this.boss.x, this.boss.y, '#ff6961', 44);
      this.callbacks.onBanner('PHASE 2', 'BOSS OVERLOAD');
      this.audio.bossWarn();
    }
    if (this.boss.active && this.boss.phase === 3 && this.lastBossPhase < 3) {
      this.lastBossPhase = 3;
      this.hitstopTimer = 0.065;
      this.shake(8, 0.36);
      this.spawnRingParticle(this.boss.x, this.boss.y, '#ff6961', 52);
      this.callbacks.onBanner('PHASE 3', 'ENRAGED CORE');
      this.audio.bossWarn();
    }
    this.syncBgm();
    if (checkBossLaserHit(this.boss, this.player)) {
      this.damagePlayer();
    }

    // Enemy bullets & Graze
    const grazeBonus =
      getShipConfig(this.player.shipId).grazeBonus +
      getShipMasteryBonus(this.player.shipId, this.player.masteryLevel).grazeBonus;
    updateEnemyBulletsCombat(this.enemyBullets, this.player, dt, grazeBonus, {
      onPlayerHit: () => this.damagePlayer(),
      onGraze: () => {
        this.grazeCount += 1;
        this.addScore(25);
        this.comboTimer = Math.min(2.6, this.comboTimer + 0.45);
        this.addOverdrive(14);
        this.audio.graze();
        this.spawnRingParticle(this.player.x, this.player.y, '#d7d7d7', 8);
      },
    });

    // Scrap magnet & collection
    updateScrapMagnetCombat(
      this.scraps,
      this.player,
      dt,
      this.save.upgrades.magnet,
      this.feverTimer > 0,
      (gain, value) => {
        this.grantScrap(gain);
        this.addScore(value);
        this.audio.scrap();
      }
    );

    // Power-ups (v4.14.0: gentle drift sway + proximity magnet pull)
    const puMagnetR = this.overdriveTimer > 0 ? 64 : 46;
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      pu.age += dt;
      const mdx = this.player.x - pu.x;
      const mdy = this.player.y - pu.y;
      const mDist = Math.hypot(mdx, mdy);
      if (mDist > 1 && mDist < puMagnetR) {
        const pull = 165 * (1 - mDist / puMagnetR) + 60;
        pu.x += (mdx / mDist) * pull * dt;
        pu.y += (mdy / mDist) * pull * dt;
      } else {
        pu.x += Math.sin(pu.age * 3.5) * 14 * dt;
        pu.y += pu.vy * dt;
      }
      pu.x = Math.max(14, Math.min(LOGICAL_W - 14, pu.x));
      if (
        CollisionSystem.circleHit(
          this.player.x,
          this.player.y,
          this.player.bodyR,
          pu.x,
          pu.y,
          pu.r
        )
      ) {
        this.powerUps.splice(i, 1);
        this.audio.powerUp();
        this.spawnRingParticle(pu.x, pu.y, POWERUP_PALETTES[pu.kind].glow, 22);
        this.shake(1.4, 0.08);
        this.vibrate(10);
        this.callbacks.onPilotMood('power');
        this.pilotMoodTimer = 0.85;
        if (pu.kind === 'P') {
          if (this.player.weaponLevel < 4) {
            this.player.weaponLevel += 1;
            this.spawnFloatingText(pu.x, pu.y, `WEAPON T${this.player.weaponLevel}!`, '#c3c3c3');
          } else {
            this.player.overclockTimer = 8.0;
            this.addScore(500);
            this.spawnFloatingText(pu.x, pu.y, 'T5 OVERCLOCK!', '#d7d7d7');
          }
          this.grantExp(35, pu.x, pu.y);
        } else if (pu.kind === 'S') {
          this.player.shield = true;
          this.spawnFloatingText(pu.x, pu.y, 'SHIELD ON', '#c3c3c3');
        } else if (pu.kind === 'B') {
          this.player.bombs = Math.min(5, this.player.bombs + 1);
          this.spawnFloatingText(pu.x, pu.y, 'EMP +1', '#d7d7d7');
        } else if (pu.kind === 'M') {
          let pulled = 0;
          const gain = this.feverTimer > 0 ? 2 : 1;
          for (const s of this.scraps.items) {
            if (!s.active) continue;
            s.active = false;
            pulled += gain;
            this.addScore(s.value);
          }
          if (pulled > 0) {
            this.grantScrap(pulled);
          }
          this.addOverdrive(35);
          this.spawnRingParticle(this.player.x, this.player.y, '#c3c3c3', 26);
          this.spawnFloatingText(pu.x, pu.y, 'OD MAGNET!', '#c3c3c3');
        } else if (pu.kind === 'X') {
          this.feverTimer = 6.0;
          this.spawnRingParticle(this.player.x, this.player.y, '#a1a1a1', 24);
          this.spawnFloatingText(pu.x, pu.y, 'FEVER x2!', '#a1a1a1');
        } else {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 1);
          this.spawnFloatingText(pu.x, pu.y, 'REPAIR +1', '#a7a7a7');
        }
        this.emitHud();
      } else if (pu.y > LOGICAL_H + 18) {
        this.powerUps.splice(i, 1);
      }
    }

    // Lightning arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) {
        this.arcs.splice(i, 1);
      }
    }

    // Particles
    for (const p of this.particles.items) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Floating texts
    for (const t of this.texts.items) {
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * dt;
    }

    // Wave progression & Post-Boss 1-of-3 Module Draft
    if (
      this.waveDirector.pendingCount === 0 &&
      this.enemies.length === 0 &&
      this.meteorWarnings.length === 0 &&
      !this.boss.active &&
      this.bossDeathTimer <= 0
    ) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 1.35) {
        this.waveClearDelay = 0;
        if (this.pendingBossDraft) {
          this.pendingBossDraft = false;
          const rolled = rollDraftChoices(this.modules, 3, this.dailyRng ?? Math.random);
          if (rolled.length > 0) {
            this.draftChoices = rolled.map((m) => m.id);
            this.mode = 'DRAFT';
            this.focusHeld = false;
            this.input.clearDrag();
            this.syncBgm();
            this.flushSave();
            this.emitHud();
            return;
          }
        }
        this.loadWave(this.waveDirector.currentWave + 1);
      }
    }

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.08) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  private render(): void {
    renderGameScene(this.ctx, {
      time: this.time,
      bg: this.bg,
      meteorWarnings: this.meteorWarnings,
      scraps: this.scraps,
      powerUps: this.powerUps,
      enemies: this.enemies,
      boss: this.boss,
      arcs: this.arcs,
      player: this.player,
      overdriveActive: this.overdriveTimer > 0,
      droneLevel: this.modules.drones,
      playerBullets: this.playerBullets,
      enemyBullets: this.enemyBullets,
      particles: this.particles,
      texts: this.texts,
      empFlash: this.empFlash,
      dimPlayerBullets: this.save.dimPlayerBullets,
      showHitbox: this.save.showHitbox,
      isFocused: this.isFocusActive(),
    });
  }

  private getRunStats(): RunStats {
    return {
      wave: this.waveDirector.currentWave,
      kills: this.kills,
      grazeCount: this.grazeCount,
      maxCombo: this.maxCombo,
      damageTaken: this.damageTaken,
      bossKills: this.bossKills,
      noEmpBossKill: this.noEmpBossKill,
      overdriveTriggers: this.overdriveTriggers,
      score: this.score,
    };
  }

  private emitHud(): void {
    const stats = this.getRunStats();
    const rank = evaluateRunRank(stats);
    const missions = evaluateRunMissions(this.runMissions, stats);
    this.callbacks.onHudUpdate({
      mode: this.mode,
      runMode: this.runMode,
      score: this.score,
      highScore: this.save.highScore,
      bestWave: this.save.bestWave,
      bestBossRush: this.save.bestBossRush,
      selectedHeat: this.save.selectedHeat,
      maxUnlockedHeat: getMaxUnlockedHeat(this.save.bestHeatCleared, this.save.bestWave),
      bestHeatCleared: this.save.bestHeatCleared,
      activeHeat: this.activeHeat,
      dailyBestScore: this.save.dailyDateKey === this.dailyDateKey ? this.save.dailyBestScore : 0,
      dailyDateKey: this.dailyDateKey,
      dailyFeaturedShip: this.dailyFeaturedShip,
      wave: this.waveDirector.currentWave,
      kills: this.kills,
      scrapCount: this.scrapCount,
      totalScrap: this.save.totalScrap,
      upgrades: { ...this.save.upgrades },
      selectedShip: this.save.selectedShip,
      activeShip: this.mode === 'MENU' ? this.save.selectedShip : this.player.shipId,
      unlockedShips: [...this.save.unlockedShips],
      shipMastery: { ...this.save.shipMastery },
      gear: {
        equippedCore: this.save.gear.equippedCore,
        equippedCharm: this.save.gear.equippedCharm,
        ranks: { ...this.save.gear.ranks },
      },
      claimedMedals: [...this.save.claimedMedals],
      armedContracts: [...this.save.armedContracts],
      activeContracts: [...this.activeContracts],
      grazeCount: this.grazeCount,
      combo: this.combo,
      comboTimer: this.comboTimer,
      overdrive: this.overdrive,
      overdriveActive: this.overdriveTimer > 0,
      overdriveTimer: this.overdriveTimer,
      overclockTimer: this.player.overclockTimer,
      feverTimer: this.feverTimer,
      modules: { ...this.modules },
      draftChoices: [...this.draftChoices],
      draftRerollsLeft: this.draftRerollsLeft,
      draftSkipScrap: calcDraftSkipScrap(this.waveDirector.currentWave),
      runSummary: {
        rank,
        missions,
        bonusScrap: this.lastRunBonusScrap,
        maxCombo: this.maxCombo,
        isNewBest: this.isNewBest,
      },
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      weaponLevel: this.player.weaponLevel,
      shipLevel: this.player.level,
      shipExp: this.player.exp,
      shipExpNext: getExpRequiredForNextLevel(this.player.level),
      evoForm: this.player.evoForm,
      shield: this.player.shield,
      bombs: this.player.bombs,
      muted: this.audio.isMuted(),
      bgmEnabled: this.audio.isBgmEnabled(),
      crtScanlines: this.save.crtScanlines,
      shakeEnabled: this.save.shakeEnabled,
      dimPlayerBullets: this.save.dimPlayerBullets,
      showHitbox: this.save.showHitbox,
      dashCooldown: this.player.dashCooldown,
      dashMaxCooldown: this.player.dashMaxCooldown,
      touchSensitivity: this.save.touchSensitivity,
      boss: {
        active: this.boss.active,
        name: this.boss.name,
        phase: this.boss.phase,
        hpRatio: this.boss.active ? Math.max(0, this.boss.hp / this.boss.maxHp) : 0,
      },
    });
  }
}
