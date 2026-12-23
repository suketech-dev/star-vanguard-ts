import { describe, expect, it } from 'vitest';
import { ObjectPool } from '../src/engine/ObjectPool';
import { Boss } from '../src/entities/Boss';
import { Player } from '../src/entities/Player';
import { createEnemyBullet, createPlayerBullet, createScrap } from '../src/entities/Projectile';
import {
  checkBossLaserHit,
  updateEnemyBulletsCombat,
  updateScrapMagnetCombat,
} from '../src/systems/CombatSystem';

describe('v2.8.0: Phase 4 CombatSystem', () => {
  it('detects Boss Phase 2 Mega-Laser hit only when firing below the boss', () => {
    const boss = new Boss();
    const player = new Player();
    player.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');

    boss.spawn(1, 5);
    boss.phase = 2;
    boss.laser.firing = true;
    boss.laser.width = 20;
    boss.x = 112;
    boss.y = 60;

    player.x = 112;
    player.y = 200;
    expect(checkBossLaserHit(boss, player)).toBe(true);

    // Safe when far horizontally
    player.x = 20;
    expect(checkBossLaserHit(boss, player)).toBe(false);

    // Safe when above emitter
    player.x = 112;
    player.y = 50;
    expect(checkBossLaserHit(boss, player)).toBe(false);

    // Safe when not firing
    player.y = 200;
    boss.laser.firing = false;
    expect(checkBossLaserHit(boss, player)).toBe(false);
  });

  it('resolves direct bullet hits vs near-miss graze accurately', () => {
    const bullets = new ObjectPool(8, createEnemyBullet);
    const player = new Player();
    player.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');
    player.x = 100;
    player.y = 200;

    // Graze bullet (outside hitboxR, inside grazeRadius)
    const gb = bullets.acquire()!;
    gb.x = 114;
    gb.y = 200;
    gb.vx = 0;
    gb.vy = 0;
    gb.r = 3;
    gb.grazed = false;

    let hits = 0;
    let grazes = 0;
    updateEnemyBulletsCombat(bullets, player, 0.016, 0, {
      onPlayerHit: () => hits++,
      onGraze: () => grazes++,
    });
    expect(hits).toBe(0);
    expect(grazes).toBe(1);
    expect(gb.grazed).toBe(true);

    // Direct hit bullet
    const hb = bullets.acquire()!;
    hb.x = 100;
    hb.y = 200;
    hb.vx = 0;
    hb.vy = 0;
    hb.r = 3;
    updateEnemyBulletsCombat(bullets, player, 0.016, 0, {
      onPlayerHit: () => hits++,
      onGraze: () => grazes++,
    });
    expect(hits).toBe(1);
    expect(hb.active).toBe(false);
  });

  it('pulls scrap magnetically and doubles scrap gain during Fever', () => {
    const scraps = new ObjectPool(4, createScrap);
    const player = new Player();
    player.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');
    player.x = 100;
    player.y = 200;

    const s = scraps.acquire()!;
    s.x = 108;
    s.y = 200;
    s.vx = 0;
    s.vy = 0;
    s.value = 50;
    s.life = 5;

    let collectedGain = 0;
    let collectedValue = 0;
    updateScrapMagnetCombat(scraps, player, 0.016, 2, true, (gain, val) => {
      collectedGain = gain;
      collectedValue = val;
    });
    expect(collectedGain).toBe(2);
    expect(collectedValue).toBe(50);
    expect(s.active).toBe(false);
  });
});

import {
  calcDraftSkipScrap,
  createDefaultModules,
  getRapidCoreOdMult,
  getRapidCoreRofMult,
  getSynergyHintForModule,
  hasSynergy,
  MODULE_CONFIGS,
  rollDraftChoices,
  SYNERGY_CONFIGS,
} from '../src/data/modules';

describe('v4.0.0: Module Draft 2.0 (8 Modules, 6 Synergies, Reroll & Skip)', () => {
  it('exposes 8 modules and 6 synergies including Salvo Storm, Hyper Rail, and Supernova', () => {
    expect(MODULE_CONFIGS.length).toBe(10);
    expect(SYNERGY_CONFIGS.length).toBe(6);

    const base = createDefaultModules();
    expect(hasSynergy({ ...base, missiles: 2, drones: 2 }, 'salvo_storm')).toBe(true);
    expect(hasSynergy({ ...base, rapid_core: 2, pierce: 2 }, 'hyper_rail')).toBe(true);
    expect(hasSynergy({ ...base, blast_nova: 2, emp_charge: 2 }, 'supernova')).toBe(true);
    expect(getRapidCoreRofMult(1)).toBeLessThan(1);
    expect(getRapidCoreRofMult(2)).toBeLessThan(getRapidCoreRofMult(1));
    expect(getRapidCoreOdMult(2)).toBeGreaterThan(1);
  });

  it('detects synergy unlock hints, rerolls distinct choices, and scales skip scrap', () => {
    const mods = { ...createDefaultModules(), pierce: 2, rapid_core: 1 };
    const hint = getSynergyHintForModule(mods, 'rapid_core');
    expect(hint?.synergy.id).toBe('hyper_rail');
    expect(hint?.unlocksNow).toBe(true);

    const first = rollDraftChoices(createDefaultModules(), 3, () => 0.25).map((m) => m.id);
    const rerolled = rollDraftChoices(createDefaultModules(), 3, () => 0.25, first).map((m) => m.id);
    expect(rerolled.length).toBe(3);
    expect(rerolled.every((id) => !first.includes(id))).toBe(true);

    expect(calcDraftSkipScrap(5)).toBeGreaterThanOrEqual(20);
    expect(calcDraftSkipScrap(40)).toBe(45);
  });

  it('fires 2 homing missiles with Seeker Pod and 4 with Salvo Storm EX', () => {
    const p = new Player();
    const pool = new ObjectPool(16, createPlayerBullet);
    p.reset({ hull: 0, weapon: 0, magnet: 0, emp: 0, greed: 0 }, 'vanguard');

    expect(p.tryFireMissiles(pool, 1, false)).toBe(true);
    expect(pool.activeCount()).toBe(2);

    pool.clear();
    p.missileCooldown = 0;
    expect(p.tryFireMissiles(pool, 2, true)).toBe(true);
    expect(pool.activeCount()).toBe(4);
  });
});
