import { BackgroundFX } from '../systems/BackgroundFX';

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
  kind: 'plasma' | 'laser' | 'missile';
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
  b: PlayerBullet
): void {
  const x = Math.floor(b.x);
  const y = Math.floor(b.y);
  if (b.kind === 'laser') {
    // Sleek 16-bit tapered energy lance
    BackgroundFX.pRect(ctx, x - 2, y - 6, 4, 13, '#0a0816');
    BackgroundFX.pRect(ctx, x - 1, y - 7, 2, 14, b.color);
    BackgroundFX.pRect(ctx, x - 2, y - 4, 4, 8, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 6, 2, 7, b.core);
    BackgroundFX.pRect(ctx, x, y - 7, 1, 3, '#ffffff');
  } else if (b.kind === 'missile') {
    // Detailed 16-bit homing warhead with stabilizer fins & exhaust flame
    BackgroundFX.pRect(ctx, x - 2, y - 5, 4, 9, '#0a0816');
    BackgroundFX.pRect(ctx, x - 3, y, 6, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - 1, y - 4, 2, 7, b.color);
    BackgroundFX.pRect(ctx, x - 2, y + 1, 4, 2, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 4, 2, 2, b.core);
    // Exhaust plume
    BackgroundFX.pRect(ctx, x - 1, y + 3, 2, 3, '#ea580c');
    BackgroundFX.pRect(ctx, x, y + 3, 1, 2, '#fde047');
  } else {
    // Faceted 16-bit diamond plasma bolt
    BackgroundFX.pRect(ctx, x - 2, y - 5, 4, 10, '#0a0816');
    BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, '#0a0816');
    BackgroundFX.pRect(ctx, x - 2, y - 3, 4, 6, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 4, 2, 8, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 3, 2, 5, b.core);
  }
}

export function renderEnemyBullet(
  ctx: CanvasRenderingContext2D,
  b: EnemyBullet
): void {
  const x = Math.floor(b.x);
  const y = Math.floor(b.y);
  const r = Math.max(2, Math.floor(b.r));
  // High-contrast DoDonPachi-style bullet-hell orb with specular shine
  BackgroundFX.drawPixelFilledCircle(ctx, x, y, r + 1, '#0a0816');
  BackgroundFX.drawPixelFilledCircle(ctx, x, y, r, b.color);
  BackgroundFX.drawPixelFilledCircle(ctx, x, y, Math.max(1, r - 1), b.core);
  BackgroundFX.pRect(ctx, x - 1, y - 1, 1, 1, '#ffffff');
}
