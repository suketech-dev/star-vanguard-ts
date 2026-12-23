import type { ObjectPool } from '../engine/ObjectPool';
import type { Boss } from '../entities/Boss';
import type { Player } from '../entities/Player';
import type { EnemyBullet, ScrapItem } from '../entities/Projectile';
import { LOGICAL_H, LOGICAL_W } from '../types';
import { CollisionSystem } from './CollisionSystem';

export interface EnemyBulletCallbacks {
  readonly onPlayerHit: () => void;
  readonly onGraze: () => void;
}

export interface ScrapCollectCallback {
  (gain: number, value: number): void;
}

/**
 * Checks whether the active Boss Phase 2 Mega-Laser beams intersect the player's hitbox.
 */
export function checkBossLaserHit(boss: Boss, player: Player): boolean {
  if (!boss.active || boss.phase !== 2 || !boss.laser.firing) return false;
  if (player.y <= boss.y + 16) return false;
  const hw = boss.laser.width * 0.5;
  for (const lx of boss.getLaserBeams()) {
    if (Math.abs(player.x - lx) <= hw + player.hitboxR) {
      return true;
    }
  }
  return false;
}

/**
 * Advances all active enemy bullets, resolves player damage hits and near-miss graze detection.
 */
export function updateEnemyBulletsCombat(
  enemyBullets: ObjectPool<EnemyBullet>,
  player: Player,
  dt: number,
  grazeBonus: number,
  callbacks: EnemyBulletCallbacks
): void {
  const grazeRadius = player.hitboxR + 13 + grazeBonus;

  for (const b of enemyBullets.items) {
    if (!b.active) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < -14 || b.y > LOGICAL_H + 14 || b.x < -14 || b.x > LOGICAL_W + 14) {
      b.active = false;
      continue;
    }
    if (CollisionSystem.circleHit(player.x, player.y, player.hitboxR, b.x, b.y, b.r)) {
      b.active = false;
      callbacks.onPlayerHit();
    } else if (!b.grazed && CollisionSystem.circleHit(player.x, player.y, grazeRadius, b.x, b.y, b.r)) {
      b.grazed = true;
      callbacks.onGraze();
    }
  }
}

/**
 * Updates scrap drop physics, magnetic pull toward the player, and collection rewards.
 */
export function updateScrapMagnetCombat(
  scraps: ObjectPool<ScrapItem>,
  player: Player,
  dt: number,
  magnetLevel: number,
  feverActive: boolean,
  onCollect: ScrapCollectCallback
): void {
  const magnetR = 56 + magnetLevel * 24;
  const pullSpeed = 240 + magnetLevel * 30;

  for (const s of scraps.items) {
    if (!s.active) continue;
    s.life -= dt;
    s.vy += 120 * dt;
    const dx = player.x - s.x;
    const dy = player.y - s.y;
    const d = Math.hypot(dx, dy);
    if (d < magnetR) {
      const pull = pullSpeed * dt;
      s.x += (dx / (d || 1)) * pull;
      s.y += (dy / (d || 1)) * pull;
    } else {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    if (d < 14) {
      s.active = false;
      onCollect(feverActive ? 2 : 1, s.value);
    } else if (s.y > LOGICAL_H + 16 || s.life <= 0) {
      s.active = false;
    }
  }
}
