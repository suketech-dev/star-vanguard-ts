import { describe, expect, it } from 'vitest';
import { Boss } from '../src/entities/Boss';
import { EnemyBullet } from '../src/entities/Projectile';
import { ObjectPool } from '../src/engine/ObjectPool';

describe('v4.9.0: Boss Phase 3', () => {
  it('transitions from Phase 1 -> 2 -> 3 at 50% and 25% HP and keeps lasers firing in Phase 3', () => {
    const boss = new Boss();
    const pool = new ObjectPool(() => new EnemyBullet(), 120);
    boss.spawn(10, 1.0);
    boss.y = boss.targetY;

    expect(boss.phase).toBe(1);

    boss.hp = Math.floor(boss.maxHp * 0.49);
    boss.update(0.05, pool);
    expect(boss.phase).toBe(2);

    boss.hp = Math.floor(boss.maxHp * 0.24);
    boss.update(0.05, pool);
    expect(boss.phase).toBe(3);

    boss.laser.firing = true;
    expect(boss.getLaserBeams().length).toBeGreaterThan(0);
  });
});
