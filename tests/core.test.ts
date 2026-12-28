import { evaluateRunMissions, evaluateRunRank, rollRunMissions } from '../src/data/missions';
import { afterEach, describe, expect, it } from 'vitest';
import {
  calcEmpBossDamage,
  calcEmpEnemyDamage,
  createDefaultModules,
  getActiveSynergies,
  getNaniteKillThreshold,
  hasSynergy,
  rollDraftChoices,
} from '../src/data/modules';
import { getBossConfig } from '../src/data/bosses';
import {
  getEnemyExpReward,
  getEvoFormForLevel,
  getExpRequiredForNextLevel,
} from '../src/data/evolution';
import { buildEvolvedRows, SHIP_SPRITES } from '../src/systems/ShipSprites';
import {
  clearProjectileBitmapCache,
  getBulletToneRamp,
  getProjectileBitmapCacheSize,
  PLAYER_PROJECTILE_SPRITES,
  renderPlayerProjectileSprite,
} from '../src/systems/ProjectileSprites';
import {
  createDefaultGearState,
  getGearEffectBonus,
  getGearRankLabel,
  getGearUpgradeCost,
} from '../src/data/gear';
import { getMasteryCost, getShipConfig, getShipMasteryBonus } from '../src/data/ships';
import { getScrapMultiplier, getUpgradeCost } from '../src/data/upgrades';
import { getBossRushScript, getWaveScript } from '../src/data/waves';
import { ObjectPool } from '../src/engine/ObjectPool';
import { Boss } from '../src/entities/Boss';
import { createEnemyFromSpawn, rollEliteModifier } from '../src/entities/Enemy';
import { Player } from '../src/entities/Player';
import { createEnemyBullet, createPlayerBullet } from '../src/entities/Projectile';
import { exportSaveCode, importSaveCode, SaveManager } from '../src/storage/SaveManager';
import { AudioSynth } from '../src/systems/AudioSynth';
import { purchaseGearUpgrade, purchaseOrEquipGear, purchaseShipMastery, purchaseUpgrade, selectOrPurchaseShip } from '../src/systems/ShopService';
import { emitExplosion, emitFloatingText, emitRingParticle } from '../src/systems/VfxSystem';
import { createFloatingText, createParticle } from '../src/entities/Projectile';
import { checkForRemoteUpdate, isNewerVersion } from '../src/systems/UpdateChecker';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { PixelFont } from '../src/systems/PixelFont';
import { WaveDirector } from '../src/systems/WaveDirector';

const originalLocalStorage = globalThis.localStorage;

afterEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: originalLocalStorage,
    configurable: true,
  });
});

describe('CollisionSystem', () => {
  it('detects circle-circle hit and miss accurately', () => {
    expect(CollisionSystem.circleHit(0, 0, 5, 8, 0, 5)).toBe(true);
    expect(CollisionSystem.circleHit(0, 0, 5, 11, 0, 5)).toBe(false);
  });

  it('detects circle-AABB hit and miss accurately', () => {
    expect(CollisionSystem.circleRectHit(10, 10, 4, 20, 10, 20, 10)).toBe(true);
    expect(CollisionSystem.circleRectHit(0, 0, 2, 20, 20, 10, 10)).toBe(false);
  });
});

describe('ObjectPool', () => {
  it('reuses inactive slots up to capacity and returns null when full', () => {
    const pool = new ObjectPool(2, () => ({ active: false, id: 0 }));
    const a = pool.acquire();
    const b = pool.acquire();
    const c = pool.acquire();
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(c).toBeNull();
    expect(pool.activeCount()).toBe(2);

    if (a) a.active = false;
    expect(pool.activeCount()).toBe(1);
    const d = pool.acquire();
    expect(d).toBe(a);
    pool.clear();
    expect(pool.activeCount()).toBe(0);
  });
});

describe('getWaveScript & WaveDirector', () => {
  it('scales endless loop HP and speed past wave 5 and switches boss subtitle at W10+', () => {
    const w1 = getWaveScript(1);
    const w3 = getWaveScript(3);
    const w5 = getWaveScript(5);
    const w6 = getWaveScript(6);
    const w10 = getWaveScript(10);

    expect(w1.loopTier).toBe(0);
    expect(w1.hpScale).toBe(1);
    expect(w3.events.some((e) => e.type === 'miniboss')).toBe(true);
    expect(w5.isBoss).toBe(true);
    expect(w5.subtitle).toBe('ABYSSAL KRAKEN');
    expect(w6.cycleWave).toBe(1);
    expect(w6.loopTier).toBe(1);
    expect(w6.subtitle).toBe('ELITE VOID ARACHNIDS');
    expect(w6.hpScale).toBeCloseTo(1.69, 2);
    expect(w6.speedScale).toBeCloseTo(1.14);
    expect(w10.subtitle).toBe('SOLAR PHOENIX');
  });

  it('schedules and emits spawns chronologically', () => {
    const dir = new WaveDirector();
    dir.loadWave(1);
    expect(dir.pendingCount).toBeGreaterThan(0);

    const early = dir.update(0.4);
    expect(early.length).toBe(0);

    const first = dir.update(0.2);
    expect(first.length).toBe(1);
    expect(first[0].type).toBe('spider');
  });
});

describe('Enemies, Mini-Boss & Loop 2+ Elites', () => {
  it('spawns chaser, turret, and miniboss with expected initial state and armor HP', () => {
    const chaser = createEnemyFromSpawn(
      { t: 0, type: 'chaser', pattern: 'aimed', idx: 0, count: 1, hpScale: 1, speedScale: 1 },
      112
    );
    const turret = createEnemyFromSpawn(
      { t: 0, type: 'turret', pattern: 'flanks', idx: 0, count: 2, hpScale: 1, speedScale: 1 },
      112
    );
    const miniboss = createEnemyFromSpawn(
      { t: 0, type: 'miniboss', pattern: 'center', idx: 0, count: 1, hpScale: 1, speedScale: 1 },
      112
    );
    expect(chaser?.kind).toBe('chaser');
    expect(chaser?.state).toBe(0);
    expect(turret?.kind).toBe('turret');
    expect(turret?.hp).toBe(14);
    expect(miniboss?.kind).toBe('miniboss');
    expect(miniboss?.hp).toBe(34);
  });

  it('rolls elite modifiers only on Loop 2+ (loopTier >= 1)', () => {
    expect(rollEliteModifier(0, () => 0.01)).toBeUndefined();
    expect(rollEliteModifier(1, () => 0.01)).toBe('armored');
    expect(rollEliteModifier(1, () => 0.99)).toBeUndefined();
  });
});

describe('SaveManager', () => {
  it('returns safe defaults when storage is empty or unavailable', () => {
    const mgr = new SaveManager('test_nonexistent_key');
    expect(mgr.load()).toEqual({
      highScore: 0,
      bestWave: 1,
      bestBossRush: 0,
      selectedHeat: 0,
      bestHeatCleared: 0,
      dailyDateKey: '',
      dailyBestScore: 0,
      muted: false,
      bgmEnabled: true,
      crtScanlines: true,
      shakeEnabled: true,
      dimPlayerBullets: false,
      showHitbox: true,
      touchSensitivity: 1.15,
      totalScrap: 0,
      upgrades: { hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 },
      selectedShip: 'vanguard',
      unlockedShips: ['vanguard'],
      shipMastery: { vanguard: 0, phantom: 0, titan: 0, nova: 0, spectre: 0 },
      gear: createDefaultGearState(),
      claimedMedals: [],
      armedContracts: [],
    });
  });

  it('persists and reloads valid save data including unlocked ships via localStorage', () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
      configurable: true,
    });

    const mgr = new SaveManager('star_vanguard_test');
    mgr.save({
      highScore: 12345.9,
      bestWave: 6,
      bestBossRush: 4.7,
      selectedHeat: 2.9,
      bestHeatCleared: 3.4,
      dailyDateKey: '2026-12-23',
      dailyBestScore: 9999.9,
      muted: true,
      bgmEnabled: false,
      crtScanlines: false,
      shakeEnabled: false,
      dimPlayerBullets: true,
      showHitbox: false,
      touchSensitivity: 5,
      totalScrap: 42.8,
      upgrades: { hull: 2, weapon: 9, magnet: -1, emp: 1, greed: 7 },
      selectedShip: 'phantom',
      unlockedShips: ['vanguard', 'phantom'],
      shipMastery: { vanguard: 5, phantom: 9, titan: -2, nova: 2, spectre: 7 },
      gear: {
        equippedCore: 'od_coil',
        equippedCharm: 'bounty_tag',
        ranks: {
          glass_cannon: 0,
          auto_shield: 0,
          od_coil: 3,
          lucky_magnet: 0,
          bounty_tag: 4,
          emergency_emp: 0,
        },
      },
      claimedMedals: [],
      armedContracts: [],
    });
    expect(mgr.load()).toEqual({
      highScore: 12345,
      bestWave: 6,
      bestBossRush: 4,
      selectedHeat: 2,
      bestHeatCleared: 3,
      dailyDateKey: '2026-12-23',
      dailyBestScore: 9999,
      muted: true,
      bgmEnabled: false,
      crtScanlines: false,
      shakeEnabled: false,
      dimPlayerBullets: true,
      showHitbox: false,
      touchSensitivity: 1.8,
      totalScrap: 42,
      upgrades: { hull: 2, weapon: 5, magnet: 0, emp: 1, greed: 5 },
      selectedShip: 'phantom',
      unlockedShips: ['vanguard', 'phantom'],
      shipMastery: { vanguard: 5, phantom: 5, titan: 0, nova: 2, spectre: 5 },
      gear: {
        equippedCore: 'od_coil',
        equippedCharm: 'bounty_tag',
        ranks: {
          glass_cannon: 0,
          auto_shield: 0,
          od_coil: 3,
          lucky_magnet: 0,
          bounty_tag: 4,
          emergency_emp: 0,
        },
      },
      claimedMedals: [],
      armedContracts: [],
    });
  });
});

describe('Player ships, weapon tiers, T5 Overclock & Wing Drones', () => {
  it('fires expected projectile counts for Vanguard T1 through T4', () => {
    const counts: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 6 };
    for (const lvl of [1, 2, 3, 4]) {
      const player = new Player();
      const pool = new ObjectPool(16, createPlayerBullet);
      player.weaponLevel = lvl;
      expect(player.tryFire(pool)).toBe(true);
      expect(pool.activeCount()).toBe(counts[lvl]);
      expect(player.tryFire(pool)).toBe(false);
    }
  });

  it('applies distinct stats and weapon loadouts for Phantom and Titan ships', () => {
    const phantom = new Player();
    phantom.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'phantom');
    expect(phantom.hitboxR).toBe(2.5);
    expect(getShipConfig('phantom').grazeBonus).toBe(7);

    const titan = new Player();
    const pool = new ObjectPool(16, createPlayerBullet);
    titan.reset({ hull: 0, weapon: 1, magnet: 0, emp: 0, greed: 0 }, 'titan');
    expect(titan.maxHp).toBe(5);
    expect(titan.bombs).toBe(3);
    expect(titan.tryFire(pool)).toBe(true);
    expect(pool.activeCount()).toBe(3); // T2 Titan fires twin cannons + 1 homing missile
  });

  it('fires 8 projectiles with pierce during T5 Overclock and 2 shots from Wing Drones', () => {
    const player = new Player();
    const pool = new ObjectPool(24, createPlayerBullet);
    player.weaponLevel = 4;
    player.overclockTimer = 8.0;

    expect(player.tryFire(pool, { overdrive: true, pierce: 2 })).toBe(true);
    expect(pool.activeCount()).toBe(8);
    expect(pool.items[0].pierceLeft).toBe(2);
    expect(pool.items[0].core).toBe('#fef08a');

    expect(player.tryFireDrones(pool, 1, { pierce: 1 })).toBe(true);
    expect(pool.activeCount()).toBe(10);
  });
});

describe('Post-Boss Module Draft & EMP Scaling', () => {
  it('rolls up to 3 unique non-maxed modules and returns empty when all maxed', () => {
    const mods = createDefaultModules();
    const firstRoll = rollDraftChoices(mods, 3, () => 0.42);
    expect(firstRoll.length).toBe(3);
    expect(new Set(firstRoll.map((m) => m.id)).size).toBe(3);

    const allMaxed = { pierce: 2, drones: 2, chain: 2, nanite: 2, emp_charge: 2, missiles: 2, rapid_core: 2, blast_nova: 2, glass_cannon: 1, overvolt_core: 1 };
    expect(rollDraftChoices(allMaxed, 3)).toEqual([]);
  });

  it('scales EMP damage with hpScale, bossMaxHp, and EMP Surge level', () => {
    expect(calcEmpEnemyDamage(1, 0)).toBe(12);
    expect(calcEmpEnemyDamage(2, 1)).toBe(38);
    expect(calcEmpBossDamage(1, 100, 0)).toBe(24);
    expect(calcEmpBossDamage(2, 200, 1)).toBe(48);
    expect(calcEmpBossDamage(1, 360, 0)).toBe(70);
    expect(calcEmpBossDamage(2.95, 1829, 2, true)).toBe(439);
    expect(getNaniteKillThreshold(1)).toBe(18);
    expect(getNaniteKillThreshold(2)).toBe(12);
  });
});

describe('Boss state machine', () => {
  it('transitions to Phase 2 below 50% HP and cancels locked laser on EMP', () => {
    const boss = new Boss();
    const bullets = new ObjectPool(32, createEnemyBullet);
    boss.spawn(1, 5);
    boss.y = boss.targetY;
    expect(boss.archetype).toBe('dreadnought');
    expect(boss.phase).toBe(1);

    boss.hp = Math.floor(boss.maxHp * 0.4);
    boss.update(0.016, bullets);
    expect(boss.phase).toBe(2);

    boss.laser.timer = 0.8;
    boss.update(0.016, bullets);
    expect(boss.laser.locked).toBe(true);

    const lockedX = boss.laser.x;
    boss.update(0.2, bullets);
    expect(boss.laser.x).toBe(lockedX);

    boss.cancelLaser();
    expect(boss.laser.locked).toBe(false);
    expect(boss.laser.firing).toBe(false);
  });

  it('spawns Solar Seraph on W10 with twin laser beams and destructible wings', () => {
    const boss = new Boss();
    const bullets = new ObjectPool(48, createEnemyBullet);
    boss.spawn(1.45, 10);
    boss.y = boss.targetY;
    expect(boss.archetype).toBe('seraph');
    expect(boss.name).toBe('SOLAR PHOENIX');
    expect(boss.subParts.length).toBe(2);

    boss.hp = Math.floor(boss.maxHp * 0.4);
    boss.update(0.016, bullets);
    boss.laser.firing = true;
    boss.laser.locked = true;
    const beams = boss.getLaserBeams();
    expect(beams.length).toBe(2);
    expect(beams[0]).toBeLessThan(boss.laser.x);
    expect(beams[1]).toBeGreaterThan(boss.laser.x);
  });
});

describe('Hangar upgrades', () => {
  it('returns upgrade costs and null at max level', () => {
    expect(getUpgradeCost('hull', 0)).toBe(12);
    expect(getUpgradeCost('hull', 2)).toBe(48);
    expect(getUpgradeCost('hull', 3)).toBe(120);
    expect(getUpgradeCost('hull', 5)).toBeNull();
  });

  it('applies permanent upgrades to Player on reset', () => {
    const player = new Player();
    player.reset({ hull: 2, weapon: 2, magnet: 1, emp: 3, greed: 0 });
    expect(player.maxHp).toBe(5);
    expect(player.hp).toBe(5);
    expect(player.weaponLevel).toBe(3);
    expect(player.bombs).toBe(5);
  });
});

describe('PixelFont', () => {
  it('measures 3x5 glyph widths cleanly with 1px spacing', () => {
    expect(PixelFont.measureWidth('')).toBe(0);
    expect(PixelFont.measureWidth('A', 1)).toBe(3);
    expect(PixelFont.measureWidth('EMP', 1)).toBe(11);
    expect(PixelFont.measureWidth('EMP', 2)).toBe(22);
    expect(PixelFont.measureWidth('+12/!', 1)).toBe(19);
  });
});


describe('Run Rank & Micro-Missions', () => {
  it('assigns S/A/B/C ranks and bonus scrap according to run performance', () => {
    const rankC = evaluateRunRank({
      wave: 1,
      kills: 5,
      grazeCount: 1,
      maxCombo: 2,
      damageTaken: 3,
      bossKills: 0,
      noEmpBossKill: false,
      overdriveTriggers: 0,
      score: 900,
    });
    const rankS = evaluateRunRank({
      wave: 8,
      kills: 75,
      grazeCount: 22,
      maxCombo: 8,
      damageTaken: 1,
      bossKills: 1,
      noEmpBossKill: true,
      overdriveTriggers: 2,
      score: 45000,
    });
    expect(rankC.grade).toBe('C');
    expect(rankC.scrapBonus).toBe(3);
    expect(rankS.grade).toBe('S');
    expect(rankS.scrapBonus).toBe(25);
  });

  it('rolls 3 unique micro-missions and evaluates completion accurately', () => {
    const missions = rollRunMissions(3, () => 0.35);
    expect(missions.length).toBe(3);
    expect(new Set(missions.map((m) => m.id)).size).toBe(3);

    const evals = evaluateRunMissions(missions, {
      wave: 5,
      kills: 50,
      grazeCount: 20,
      maxCombo: 7,
      damageTaken: 0,
      bossKills: 1,
      noEmpBossKill: true,
      overdriveTriggers: 2,
      score: 25000,
    });
    expect(evals.every((m) => m.completed)).toBe(true);
  });
});

describe('v1.4.0: 5 Distinct Stage Bosses & Sub-Parts', () => {
  it('rotates through 5 distinct boss archetypes on W5, W10, W15, W20, W25 and MK-2 on W30', () => {
    expect(getBossConfig(5).archetype).toBe('dreadnought');
    expect(getBossConfig(10).archetype).toBe('seraph');
    expect(getBossConfig(15).archetype).toBe('hydra');
    expect(getBossConfig(20).archetype).toBe('omega_core');
    expect(getBossConfig(25).archetype).toBe('chrono_weaver');
    expect(getBossConfig(30).archetype).toBe('dreadnought');
    expect(getBossConfig(30).displayName).toBe('ABYSSAL KRAKEN MK-2');

    const w25 = new Boss();
    w25.spawn(getWaveScript(25).hpScale, 25);
    const w30 = new Boss();
    w30.spawn(getWaveScript(30).hpScale, 30);
    expect(w30.maxHp).toBeGreaterThan(w25.maxHp);
  });

  it('destroys Solar Seraph wing sub-part when taking lethal sub-part damage', () => {
    const boss = new Boss();
    boss.spawn(1, 10);
    boss.y = boss.targetY;
    const leftWing = boss.subParts[0];
    const pos = boss.getSubPartWorldPos(leftWing);
    const res = boss.applyBulletHit(pos.x, pos.y, 4, leftWing.maxHp + 10);
    expect(res.hit).toBe(true);
    expect(res.destroyedSubPart?.label).toBe('WING BREAK!');
    expect(leftWing.alive).toBe(false);
  });
});

describe('v1.4.0: Per-Ship Mastery & Zero-Loss Save Migration', () => {
  it('computes mastery costs, Lv5 skin unlock, and ship-specific bonuses', () => {
    expect(getMasteryCost(0)).toBe(35);
    expect(getMasteryCost(4)).toBe(280);
    expect(getMasteryCost(5)).toBeNull();

    const van5 = getShipMasteryBonus('vanguard', 5);
    expect(van5.rofMult).toBeCloseTo(0.8);
    expect(van5.skinUnlocked).toBe(true);

    const pha3 = getShipMasteryBonus('phantom', 3);
    expect(pha3.grazeBonus).toBe(6);
    expect(pha3.overdriveRateBonus).toBeCloseTo(0.18);
    expect(pha3.skinUnlocked).toBe(false);

    const tit5 = getShipMasteryBonus('titan', 5);
    expect(tit5.dmgBonus).toBeCloseTo(0.4);
    expect(tit5.skinUnlocked).toBe(true);
  });

  it('migrates legacy v1.3 saves without shipMastery without losing scrap or highScore', () => {
    const legacy = JSON.stringify({
      highScore: 9900,
      bestWave: 7,
      totalScrap: 165,
      upgrades: { hull: 2, weapon: 1, magnet: 1, emp: 0 },
      selectedShip: 'titan',
      unlockedShips: ['vanguard', 'titan'],
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: () => legacy,
        setItem: () => undefined,
      },
      configurable: true,
    });
    const mgr = new SaveManager('legacy_test');
    const loaded = mgr.load();
    expect(loaded.highScore).toBe(9900);
    expect(loaded.totalScrap).toBe(165);
    expect(loaded.selectedShip).toBe('titan');
    expect(loaded.shipMastery).toEqual({ vanguard: 0, phantom: 0, titan: 0, spectre: 0, nova: 0 });
    expect(loaded.bestBossRush).toBe(0);
    expect(loaded.upgrades.greed).toBe(0);
    expect(loaded.gear).toEqual(createDefaultGearState());
    expect(loaded.bgmEnabled).toBe(true);
  });
});

describe('v1.5.0: Module Synergies (EX), Overclock Upgrades & New Enemies', () => {
  it('activates EX synergies only when both required modules reach Lv2', () => {
    const base = createDefaultModules();
    expect(getActiveSynergies(base)).toEqual([]);
    expect(hasSynergy({ ...base, pierce: 2, chain: 1 }, 'rail_arc')).toBe(false);
    expect(hasSynergy({ ...base, pierce: 2, chain: 2 }, 'rail_arc')).toBe(true);
    expect(hasSynergy({ ...base, drones: 2, nanite: 2 }, 'repair_pod')).toBe(true);
    expect(hasSynergy({ ...base, emp_charge: 2, chain: 2 }, 'storm_emp')).toBe(true);

    expect(getNaniteKillThreshold(2, true)).toBe(9);
    expect(calcEmpEnemyDamage(1, 2, true)).toBeGreaterThan(calcEmpEnemyDamage(1, 2, false));
  });

  it('computes Greed scrap multiplier and Lv4-5 Weapon Overclock damage bonus', () => {
    expect(getScrapMultiplier(0)).toBe(1);
    expect(getScrapMultiplier(3)).toBeCloseTo(1.45);
    expect(getScrapMultiplier(5)).toBeCloseTo(1.75);

    const p = new Player();
    const pool = new ObjectPool(16, createPlayerBullet);
    p.reset({ hull: 0, weapon: 5, magnet: 0, emp: 5, greed: 2 }, 'vanguard');
    expect(p.weaponLevel).toBe(4);
    expect(p.weaponUpgradeLevel).toBe(5);
    expect(p.bombs).toBe(5); // capped at 5
    expect(p.tryFire(pool)).toBe(true);
    expect(pool.items[0].dmg).toBeCloseTo(1.5); // 1.20 base + 0.30 Lv5 overclock
  });

  it('spawns Shielder, Carrier, and distinct W3 vs W8 Mini-Boss variants', () => {
    const shielder = createEnemyFromSpawn(
      { t: 0, type: 'shielder', pattern: 'flanks', idx: 0, count: 2, hpScale: 1, speedScale: 1 },
      112
    );
    const carrier = createEnemyFromSpawn(
      { t: 0, type: 'carrier', pattern: 'center', idx: 0, count: 1, hpScale: 1.55, speedScale: 1.14, loopTier: 1 },
      112
    );
    const mbW3 = createEnemyFromSpawn(
      { t: 0, type: 'miniboss', pattern: 'center', idx: 0, count: 1, hpScale: 1, speedScale: 1, loopTier: 0 },
      112
    );
    const mbW8 = createEnemyFromSpawn(
      { t: 0, type: 'miniboss', pattern: 'center', idx: 0, count: 1, hpScale: 1.55, speedScale: 1.14, loopTier: 1 },
      112
    );
    expect(shielder?.kind).toBe('shielder');
    expect(shielder?.state).toBe(0);
    expect(carrier?.kind).toBe('carrier');
    expect(mbW3?.variant).toBe(0);
    expect(mbW8?.variant).toBe(1);
  });
});

describe('v1.6.0: NOVA Endgame Ship, Pilot Gear & Loop 3+ Scaling', () => {
  it('supports NOVA ship stats, Lv5 Starlight skin, and crystal burst weapon tiers', () => {
    const cfg = getShipConfig('nova');
    expect(cfg.cost).toBe(1200);
    expect(cfg.skinName).toBe('STARLIGHT');

    const bonus5 = getShipMasteryBonus('nova', 5);
    expect(bonus5.skinUnlocked).toBe(true);
    expect(bonus5.dmgBonus).toBeCloseTo(0.3);

    const p = new Player();
    const pool = new ObjectPool(24, createPlayerBullet);
    p.reset({ hull: 0, weapon: 3, magnet: 0, emp: 0, greed: 0 }, 'nova', 5, -2, 1.35);
    expect(p.maxHp).toBe(1); // 3 - 2 from Glass Cannon
    expect(p.tryFire(pool)).toBe(true);
    expect(pool.activeCount()).toBe(6); // NOVA T4 fires 6 projectiles
  });

  it('computes Pilot Gear Rank C-S costs and equipped Core + Charm bonuses', () => {
    expect(getGearUpgradeCost(0)).toBe(60);
    expect(getGearUpgradeCost(3)).toBe(320);
    expect(getGearUpgradeCost(4)).toBeNull();
    expect(getGearRankLabel(1)).toBe('C');
    expect(getGearRankLabel(4)).toBe('S');

    const gear = createDefaultGearState();
    gear.ranks.glass_cannon = 4; // Rank S
    gear.ranks.emergency_emp = 3; // Rank A
    gear.equippedCore = 'glass_cannon';
    gear.equippedCharm = 'emergency_emp';

    const fx = getGearEffectBonus(gear);
    expect(fx.dmgMult).toBeCloseTo(1.35);
    expect(fx.hpDelta).toBe(-2);
    expect(fx.emergencyEmpCharges).toBe(2);
  });

  it('applies progressive +15% Loop 3+ HP scaling on W11+', () => {
    const w6 = getWaveScript(6); // loopTier = 1
    const w11 = getWaveScript(11); // loopTier = 2
    expect(w6.hpScale).toBeCloseTo(1.69, 2);
    expect(w11.hpScale).toBeCloseTo(2.46, 2);
  });
});


describe('v2.0.0: In-Run Ship EXP & 3-Form Evolution (MK-I -> MK-II -> APEX)', () => {
  it('computes enemy EXP rewards and evolution form thresholds accurately', () => {
    expect(getEnemyExpReward('spider', false)).toBe(8);
    expect(getEnemyExpReward('spider', true)).toBe(12);
    expect(getEnemyExpReward('miniboss', false)).toBe(65);
    expect(getEnemyExpReward('boss', false)).toBe(160);
    expect(getEvoFormForLevel(1)).toBe(1);
    expect(getEvoFormForLevel(3)).toBe(1);
    expect(getEvoFormForLevel(4)).toBe(2);
    expect(getEvoFormForLevel(7)).toBe(2);
    expect(getEvoFormForLevel(8)).toBe(3);
    expect(getExpRequiredForNextLevel(10)).toBe(0);
  });

  it('levels up and evolves Player from MK-I to MK-II STRIKER and MK-III APEX with bonus APEX shots', () => {
    const p = new Player();
    const pool = new ObjectPool(24, createPlayerBullet);
    p.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');
    expect(p.level).toBe(1);
    expect(p.evoForm).toBe(1);

    // 140 EXP -> Lv.4 MK-II STRIKER (auto-upgrades weapon T1 -> T2 + adds 2 wingtip cannons)
    const mk2 = p.addExp(140);
    expect(mk2.leveledUp).toBe(true);
    expect(mk2.evolved).toBe(true);
    expect(mk2.weaponUpgraded).toBe(true);
    expect(mk2.newLevel).toBe(4);
    expect(mk2.newForm).toBe(2);
    expect(p.weaponLevel).toBe(2);

    expect(p.tryFire(pool)).toBe(true);
    expect(pool.activeCount()).toBe(4); // 2 base T2 + 2 MK-II wingtip cannons
    pool.clear();
    p.fireCooldown = 0;

    // +560 EXP (total 700) -> Lv.8 MK-III APEX (auto-upgrades weapon T2 -> T3 + free +1 Pierce + 2 APEX lances)
    const apex = p.addExp(560);
    expect(apex.evolved).toBe(true);
    expect(apex.weaponUpgraded).toBe(true);
    expect(apex.newLevel).toBe(8);
    expect(apex.newForm).toBe(3);
    expect(p.weaponLevel).toBe(3);

    expect(p.tryFire(pool)).toBe(true);
    expect(pool.activeCount()).toBe(5); // 3 base T3 + 2 APEX wing-crest lances
    expect(pool.items[0].pierceLeft).toBe(1);
    expect(pool.items[0].dmg).toBeCloseTo(1.4 * 1.22);

    // Evolving to APEX while already at T4 triggers free 8s T5 Overclock
    const pT4 = new Player();
    pT4.reset({ hull: 0, weapon: 3, magnet: 0, emp: 0, greed: 0 }, 'phantom');
    const apexT4 = pT4.addExp(700);
    expect(apexT4.overclockTriggered).toBe(true);
    expect(pT4.overclockTimer).toBe(8.0);
  });

  it('expands 16-bit ship sprite dimensions cleanly across MK-I, MK-II, and MK-III APEX', () => {
    const base = SHIP_SPRITES.vanguard.rows;
    const f1 = buildEvolvedRows(base, 1);
    const f2 = buildEvolvedRows(base, 2);
    const f3 = buildEvolvedRows(base, 3);
    expect(f2[0].length).toBeGreaterThan(f1[0].length);
    expect(f3[0].length).toBeGreaterThan(f2[0].length);
    expect(f3.length).toBeGreaterThan(f2.length);
  });
});


describe('v2.1.0: Upgraded 16-Bit Weapon & Enemy Power Styles', () => {
  it('assigns distinct NOVA crystal and APEX lance player bullet styles', () => {
    const nova = new Player();
    const pool = new ObjectPool(24, createPlayerBullet);
    nova.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'nova');
    expect(nova.tryFire(pool)).toBe(true);
    expect(pool.items[0].kind).toBe('crystal');

    const van = new Player();
    const pool2 = new ObjectPool(24, createPlayerBullet);
    van.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');
    van.addExp(700); // MK-III APEX
    expect(van.tryFire(pool2)).toBe(true);
    expect(pool2.items.some((b) => b.active && b.kind === 'lance')).toBe(true);
  });

  it('assigns distinct boss enemy power kinds (fang, fireball, void_star, needle)', () => {
    const boss = new Boss();
    const bullets = new ObjectPool(48, createEnemyBullet);
    boss.spawn(1, 20); // Eldritch Overlord -> void_star
    boss.y = boss.targetY;
    boss.shootTimer = 0.01;
    boss.update(0.02, bullets);
    expect(bullets.items.some((b) => b.active && b.kind === 'void_star')).toBe(true);
  });
});


describe('v2.2.0: 16-Bit Chiptune BGM Sequencer & Evolution Fanfare', () => {
  it('switches BGM tracks cleanly and respects mute and bgmEnabled toggles', () => {
    const audio = new AudioSynth(false, true);
    expect(audio.getBgmTrack()).toBe('none');
    expect(audio.isBgmEnabled()).toBe(true);

    audio.setBgmTrack('stage');
    expect(audio.getBgmTrack()).toBe('stage');

    audio.setBgmTrack('boss');
    expect(audio.getBgmTrack()).toBe('boss');

    audio.setBgmTrack('boss2');
    expect(audio.getBgmTrack()).toBe('boss2');

    expect(audio.toggleBgm()).toBe(false);
    expect(audio.isBgmEnabled()).toBe(false);

    expect(audio.toggleMute()).toBe(true);
    expect(audio.isMuted()).toBe(true);

    audio.stopBgm();
    expect(audio.getBgmTrack()).toBe('none');
  });
});


describe('v2.3.0: Boss Rush Mode Gauntlet', () => {
  it('generates immediate back-to-back boss stages cycling all 5 bosses into MK-2+', () => {
    const s1 = getBossRushScript(1);
    const s2 = getBossRushScript(2);
    const s3 = getBossRushScript(3);
    const s4 = getBossRushScript(4);
    const s5 = getBossRushScript(5);
    const s6 = getBossRushScript(6);

    expect(s1.isBoss).toBe(true);
    expect(s1.events).toHaveLength(1);
    expect(s1.events[0].type).toBe('boss');
    expect(s1.subtitle).toContain('ABYSSAL KRAKEN');
    expect(s2.subtitle).toContain('SOLAR PHOENIX');
    expect(s3.subtitle).toContain('VOID HYDRA');
    expect(s4.subtitle).toContain('ELDRITCH OVERLORD');
    expect(s5.subtitle).toContain('CHRONO WEAVER');
    expect(s6.subtitle).toContain('ABYSSAL KRAKEN');
    expect(s6.subtitle).toContain('MK-2');
    expect(getBossConfig(6 * 5).displayName).toContain('ABYSSAL KRAKEN');
  });

  it('WaveDirector loads Boss Rush stages and emits the boss spawn immediately after 1.4s', () => {
    const dir = new WaveDirector();
    const script = dir.loadBossRushStage(2);
    expect(script.isBoss).toBe(true);
    expect(dir.update(1.0)).toHaveLength(0);
    const spawns = dir.update(0.5);
    expect(spawns).toHaveLength(1);
    expect(spawns[0].type).toBe('boss');
  });
});


describe('v2.4.0: 16-Bit Projectile Sprite Design System', () => {
  it('provides valid 2-frame rectangular pixel grids for all 5 player weapon kinds', () => {
    const kinds = ['plasma', 'laser', 'lance', 'crystal', 'missile'] as const;
    for (const kind of kinds) {
      const set = PLAYER_PROJECTILE_SPRITES[kind];
      expect(set.frames).toHaveLength(2);
      for (const frame of set.frames) {
        expect(frame.length).toBeGreaterThanOrEqual(8);
        const w = frame[0].length;
        expect(w).toBeGreaterThanOrEqual(5);
        for (const row of frame) {
          expect(row.length).toBe(w);
        }
      }
    }
  });

  it('derives valid 3-tone hex shading ramps for bullet palettes', () => {
    const ramp = getBulletToneRamp('#c084fc', '#f5d0fe');
    expect(ramp.deep).toMatch(/^#[0-9a-f]{6}$/);
    expect(ramp.mid).toBe('#c084fc');
    expect(ramp.glow).toMatch(/^#[0-9a-f]{6}$/);
    expect(ramp.high).toBe('#f5d0fe');
  });
});


describe('v2.4.1: Projectile Sprite Offscreen Bitmap Cache', () => {
  it('pre-bakes and reuses cached projectile canvases across identical bullet renders', () => {
    clearProjectileBitmapCache();
    expect(getProjectileBitmapCacheSize()).toBe(0);

    let createdCanvases = 0;
    let drawImageCalls = 0;
    const origDoc = globalThis.document;
    Object.defineProperty(globalThis, 'document', {
      value: {
        createElement: () => {
          createdCanvases++;
          return {
            width: 0,
            height: 0,
            getContext: () => ({
              globalAlpha: 1,
              fillStyle: '',
              fillRect: () => undefined,
            }),
          };
        },
      },
      configurable: true,
    });

    try {
      const mockCtx = {
        drawImage: () => {
          drawImageCalls++;
        },
        save: () => undefined,
        restore: () => undefined,
        fillRect: () => undefined,
        globalAlpha: 1,
        fillStyle: '',
      } as unknown as CanvasRenderingContext2D;

      const b = createPlayerBullet();
      b.kind = 'crystal';
      b.color = '#c084fc';
      b.core = '#f5d0fe';

      renderPlayerProjectileSprite(mockCtx, b, 0);
      renderPlayerProjectileSprite(mockCtx, b, 0);
      renderPlayerProjectileSprite(mockCtx, b, 0);

      expect(createdCanvases).toBe(1);
      expect(getProjectileBitmapCacheSize()).toBe(1);
      expect(drawImageCalls).toBe(3);
    } finally {
      Object.defineProperty(globalThis, 'document', {
        value: origDoc,
        configurable: true,
      });
      clearProjectileBitmapCache();
    }
  });
});


describe('v2.5.0: Mandatory Patch Update Gate', () => {
  it('compares semantic versions accurately for mandatory update detection', () => {
    expect(isNewerVersion('2.5.1', '2.5.0')).toBe(true);
    expect(isNewerVersion('v2.10.0', '2.9.9')).toBe(true);
    expect(isNewerVersion('3.0.0', '2.99.99')).toBe(true);
    expect(isNewerVersion('2.5.0', '2.5.0')).toBe(false);
    expect(isNewerVersion('2.4.9', '2.5.0')).toBe(false);
    expect(isNewerVersion('invalid', '2.5.0')).toBe(false);
  });

  it('detects remote version updates and gracefully allows offline play on network error', async () => {
    const mockNewer = (async () =>
      ({
        ok: true,
        json: async () => ({ version: '2.6.0' }),
      }) as Response) as typeof fetch;
    expect(await checkForRemoteUpdate('2.5.0', mockNewer)).toBe('2.6.0');

    const mockSame = (async () =>
      ({
        ok: true,
        json: async () => ({ version: '2.5.0' }),
      }) as Response) as typeof fetch;
    expect(await checkForRemoteUpdate('2.5.0', mockSame)).toBeNull();

    const mockOffline = (async () => {
      throw new Error('offline');
    }) as typeof fetch;
    expect(await checkForRemoteUpdate('2.5.0', mockOffline)).toBeNull();
  });
});


describe('v2.6.0: Phase 2 Refactor (ShopService & VfxSystem)', () => {
  it('handles upgrade, ship unlock, mastery, and gear purchases via pure ShopService', () => {
    const save = new SaveManager('nonexistent').load();
    save.totalScrap = 2000;

    expect(purchaseUpgrade(save, 'hull')).toEqual({ ok: true, sfx: 'powerUp' });
    expect(save.upgrades.hull).toBe(1);

    expect(selectOrPurchaseShip(save, 'phantom')).toEqual({ ok: true, sfx: 'powerUp' });
    expect(save.unlockedShips).toContain('phantom');
    expect(save.selectedShip).toBe('phantom');
    expect(selectOrPurchaseShip(save, 'phantom').ok).toBe(false);

    expect(purchaseShipMastery(save, 'phantom')).toEqual({ ok: true, sfx: 'powerUp' });
    expect(save.shipMastery.phantom).toBe(1);

    expect(purchaseOrEquipGear(save, 'od_coil')).toEqual({ ok: true, sfx: 'powerUp' });
    expect(save.gear.equippedCore).toBe('od_coil');
    expect(purchaseGearUpgrade(save, 'od_coil')).toEqual({ ok: true, sfx: 'powerUp' });
    expect(save.gear.ranks.od_coil).toBe(2);
    // Toggle unequip
    expect(purchaseOrEquipGear(save, 'od_coil')).toEqual({ ok: true, sfx: 'select' });
    expect(save.gear.equippedCore).toBeNull();
  });

  it('spawns pooled explosions, rings, and floating texts via VfxSystem', () => {
    const particles = new ObjectPool(32, createParticle);
    const texts = new ObjectPool(8, createFloatingText);

    emitExplosion(particles, 100, 120, false);
    expect(particles.activeCount()).toBe(9); // 1 ring + 8 sparks

    emitRingParticle(particles, 50, 50, '#67e8f9', 20);
    expect(particles.activeCount()).toBe(10);

    emitFloatingText(texts, 80, 90, '+100', '#fde047');
    expect(texts.activeCount()).toBe(1);
  });
});


describe('v2.9.0: Save Backup Export/Import & Shake Accessibility', () => {
  it('round-trips SaveData via portable SV2 backup code and rejects invalid inputs', () => {
    const base = new SaveManager('nonexistent_backup').load();
    base.highScore = 888888;
    base.bestWave = 14;
    base.bestBossRush = 5;
    base.totalScrap = 1234;
    base.shakeEnabled = false;
    base.selectedShip = 'titan';
    base.unlockedShips = ['vanguard', 'titan'];

    const code = exportSaveCode(base);
    expect(code.startsWith('SV2:')).toBe(true);

    const restored = importSaveCode(code);
    expect(restored).not.toBeNull();
    expect(restored?.highScore).toBe(888888);
    expect(restored?.bestWave).toBe(14);
    expect(restored?.bestBossRush).toBe(5);
    expect(restored?.totalScrap).toBe(1234);
    expect(restored?.shakeEnabled).toBe(false);
    expect(restored?.selectedShip).toBe('titan');
    expect(restored?.unlockedShips).toEqual(['vanguard', 'titan']);

    expect(importSaveCode('BAD:abc')).toBeNull();
    expect(importSaveCode('SV2:not-base64!!!')).toBeNull();
    expect(importSaveCode('')).toBeNull();
  });
});
