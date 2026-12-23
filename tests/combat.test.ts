import { describe, expect, it } from 'vitest';
import { ObjectPool } from '../src/engine/ObjectPool';
import { Boss } from '../src/entities/Boss';
import { Player } from '../src/entities/Player';
import { createEnemyBullet, createScrap } from '../src/entities/Projectile';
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
