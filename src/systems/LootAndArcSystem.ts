import type { Boss } from '../entities/Boss';
import type { Enemy } from '../entities/Enemy';
import type { EnemyBullet, ScrapItem } from '../entities/Projectile';
import type { ObjectPool } from '../engine/ObjectPool';
import type { PowerUpItem, PowerUpKind } from '../types';

const POWER_UP_POOL: PowerUpKind[] = ['P', 'S', 'B', 'H', 'M', 'X'];

/**
 * Spawns scrap nut/bolt pickups from the pool around (x, y).
 */
export function spawnScrapItems(
  scraps: ObjectPool<ScrapItem>,
  x: number,
  y: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const s = scraps.acquire();
    if (!s) break;
    s.x = x + (Math.random() * 14 - 7);
    s.y = y + (Math.random() * 10 - 5);
    s.vx = (Math.random() - 0.5) * 65;
    s.vy = -38 - Math.random() * 28;
    s.value = 50;
    s.kind = i % 2 === 0 ? 'nut' : 'bolt';
    s.life = 7;
  }
}

/**
 * Spawns a floating power-up capsule at (x, y).
 */
export function spawnPowerUpItem(
  powerUps: PowerUpItem[],
  x: number,
  y: number,
  kind?: PowerUpKind
): void {
  const chosen = kind ?? POWER_UP_POOL[Math.floor(Math.random() * POWER_UP_POOL.length)];
  powerUps.push({
    x,
    y,
    vy: 42,
    kind: chosen,
    r: 8,
    age: 0,
  });
}

/**
 * Spawns a 4-way diagonal fireball burst when a volatile elite explodes.
 */
export function spawnVolatileBurst(
  enemyBullets: ObjectPool<EnemyBullet>,
  x: number,
  y: number
): void {
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const b = enemyBullets.acquire();
    if (!b) break;
    b.x = x;
    b.y = y;
    b.vx = dx * 76;
    b.vy = dy * 76;
    b.r = 2.8;
    b.color = '#f97316';
    b.core = '#fef08a';
    b.kind = 'fireball';
    b.grazed = false;
  }
}

/**
 * Clears active enemy bullets within `radius` of (x, y) (or all if radius >= 999).
 */
export function clearBulletsInRadius(
  enemyBullets: ObjectPool<EnemyBullet>,
  x: number,
  y: number,
  radius: number,
  onClear?: (bx: number, by: number) => void
): number {
  let cleared = 0;
  const clearAll = radius >= 999;
  const rSq = radius * radius;
  for (const b of enemyBullets.items) {
    if (!b.active) continue;
    const dx = b.x - x;
    const dy = b.y - y;
    if (clearAll || dx * dx + dy * dy <= rSq) {
      b.active = false;
      cleared += 1;
      onClear?.(b.x, b.y);
    }
  }
  return cleared;
}

/**
 * Finds the nearest living enemy index within `maxRadius` for Chain Arc lightning.
 */
export function findChainArcTargetIndex(
  enemies: readonly Pick<Enemy, 'x' | 'y'>[],
  fromX: number,
  fromY: number,
  excludeEnemy: Pick<Enemy, 'x' | 'y'> | null,
  maxRadius = 76
): number {
  let targetIdx = -1;
  let bestDistSq = maxRadius * maxRadius;
  for (let i = 0; i < enemies.length; i++) {
    const candidate = enemies[i];
    if (candidate === excludeEnemy) continue;
    const dx = candidate.x - fromX;
    const dy = candidate.y - fromY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      targetIdx = i;
    }
  }
  return targetIdx;
}

/**
 * Finds the nearest target coordinate among active enemies and the boss (if active).
 */
export function findNearestTarget(
  enemies: readonly Pick<Enemy, 'x' | 'y'>[],
  boss: Pick<Boss, 'active' | 'x' | 'y'>,
  x: number,
  y: number
): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestDistSq = Infinity;

  for (const e of enemies) {
    const dx = e.x - x;
    const dy = e.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestDistSq) {
      bestDistSq = d;
      best = { x: e.x, y: e.y };
    }
  }
  if (boss.active) {
    const dx = boss.x - x;
    const dy = boss.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestDistSq) {
      best = { x: boss.x, y: boss.y };
    }
  }
  return best;
}
