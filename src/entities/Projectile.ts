import { BackgroundFX } from '../systems/BackgroundFX';
import { renderPlayerProjectileSprite } from '../systems/ProjectileSprites';

export type PlayerBulletKind = 'plasma' | 'laser' | 'missile' | 'lance' | 'crystal';
export type EnemyBulletKind = 'orb' | 'fang' | 'fireball' | 'void_star' | 'needle';

export interface PlayerBullet {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  color: string;
  core: string;
  homing: boolean;
  kind: PlayerBulletKind;
  pierceLeft: number;
  lastHitEnemy: object | null;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

export interface EnemyBullet {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  core: string;
  kind: EnemyBulletKind;
  grazed: boolean;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  ring: boolean;
}

export interface ScrapItem {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  kind: 'nut' | 'bolt';
  life: number;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
}

export function createPlayerBullet(): PlayerBullet {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 3,
    dmg: 1,
    color: '#fde047',
    core: '#ffffff',
    homing: false,
    kind: 'plasma',
    pierceLeft: 0,
    lastHitEnemy: null,
  };
}

export function createEnemyBullet(): EnemyBullet {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 3,
    color: '#f43f5e',
    core: '#fff1f2',
    kind: 'orb',
    grazed: false,
  };
}

export function createParticle(): Particle {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.3,
    size: 2,
    color: '#fde047',
    ring: false,
  };
}

export function createScrap(): ScrapItem {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    value: 50,
    kind: 'nut',
    life: 8,
  };
}

export function createFloatingText(): FloatingText {
  return {
    active: false,
    x: 0,
    y: 0,
    vy: -24,
    life: 0.6,
    maxLife: 0.6,
    text: '',
    color: '#fde047',
  };
}

/**
 * Gently steers a homing projectile toward the closest target coordinate.
 */
export function applyHomingSteering(
  bullet: PlayerBullet,
  targetX: number,
  targetY: number,
  dt: number,
  turnRate = 520,
  speed = 290
): void {
  const dx = targetX - bullet.x;
  const dy = targetY - bullet.y;
  const d = Math.hypot(dx, dy) || 1;
  bullet.vx += (dx / d) * turnRate * dt;
  bullet.vy += (dy / d) * turnRate * dt;
  const cur = Math.hypot(bullet.vx, bullet.vy) || 1;
  bullet.vx = (bullet.vx / cur) * speed;
  bullet.vy = (bullet.vy / cur) * speed;
}

export function renderPlayerBullet(
  ctx: CanvasRenderingContext2D,
  b: PlayerBullet,
  time = 0
): void {
  renderPlayerProjectileSprite(ctx, b, time);
}

export function renderEnemyBullet(
  ctx: CanvasRenderingContext2D,
  b: EnemyBullet,
  time = 0
): void {
  const x = Math.floor(b.x);
  const y = Math.floor(b.y);
  const r = Math.max(2, Math.floor(b.r));
  const f = Math.floor(time * 14) % 2;
  const ink = '#070612';

  if (b.kind === 'void_star') {
    // v4.19.0: Crisp rotating 4-point Void Shuriken Gem
    if (f === 0) {
      BackgroundFX.pRect(ctx, x - 1, y - 5, 2, 10, ink);
      BackgroundFX.pRect(ctx, x - 5, y - 1, 10, 2, ink);
      BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, ink);
      BackgroundFX.pRect(ctx, x - 1, y - 4, 2, 8, b.color);
      BackgroundFX.pRect(ctx, x - 4, y - 1, 8, 2, b.color);
      BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, '#ffffff');
      BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, b.core);
    } else {
      BackgroundFX.pRect(ctx, x - 4, y - 4, 8, 8, ink);
      BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, b.color);
      BackgroundFX.pRect(ctx, x - 4, y - 4, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x + 2, y - 4, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x - 4, y + 2, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x + 2, y + 2, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, '#ffffff');
      BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, b.core);
    }
  } else if (b.kind === 'fireball') {
    // v4.19.0: Molten Plasma Drop with crisp stepped ember ring
    const len = Math.hypot(b.vx, b.vy) || 1;
    const tx = Math.round(-(b.vx / len) * 4);
    const ty = Math.round(-(b.vy / len) * 4);
    BackgroundFX.pRect(ctx, x + tx - 2, y + ty - 2, 4, 4, ink);
    BackgroundFX.pRect(ctx, x + tx - 1, y + ty - 1, 2, 2, f === 0 ? '#f97316' : '#fbbf24');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r + 1, ink);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r, b.color);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, Math.max(1, r - 1), f === 0 ? '#fef08a' : '#ffffff');
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
  } else if (b.kind === 'fang') {
    // v4.19.0: High-contrast Crimson/Venom Spearhead Dart
    const len = Math.hypot(b.vx, b.vy) || 1;
    const fx = Math.round((b.vx / len) * 3.5);
    const fy = Math.round((b.vy / len) * 3.5);
    const bx = Math.round(-(b.vx / len) * 3);
    const by = Math.round(-(b.vy / len) * 3);
    BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, ink);
    BackgroundFX.pRect(ctx, x + fx - 2, y + fy - 2, 4, 4, ink);
    BackgroundFX.pRect(ctx, x + bx - 1, y + by - 1, 3, 3, ink);
    BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, b.color);
    BackgroundFX.pRect(ctx, x + fx - 1, y + fy - 1, 2, 2, '#ffffff');
    BackgroundFX.pRect(ctx, x + bx, y + by, 1, 1, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, f === 0 ? '#ffffff' : b.core);
  } else if (b.kind === 'needle') {
    // v4.19.0: Razor Twin-Edged Laser Needle with white-hot spine
    const len = Math.hypot(b.vx, b.vy) || 1;
    const dx = Math.round((b.vx / len) * 4);
    const dy = Math.round((b.vy / len) * 4);
    BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, ink);
    BackgroundFX.pRect(ctx, x + dx - 1, y + dy - 1, 3, 3, ink);
    BackgroundFX.pRect(ctx, x - dx - 1, y - dy - 1, 3, 3, ink);
    BackgroundFX.pRect(ctx, x - dx, y - dy, 2, 2, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
    BackgroundFX.pRect(ctx, x + dx, y + dy, 2, 2, f === 0 ? '#ffffff' : b.core);
  } else {
    // v4.19.0: Jewel-rimmed Bullet-Hell Pearl (instant threat readability)
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r + 1, ink);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r, b.color);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, Math.max(1, r - 1), f === 0 ? '#ffffff' : b.core);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
  }
}
