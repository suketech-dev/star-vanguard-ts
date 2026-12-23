import { BackgroundFX } from '../systems/BackgroundFX';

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
  const x = Math.floor(b.x);
  const y = Math.floor(b.y);
  const f = Math.floor(time * 8) % 2;
  const big = b.r >= 3.4;

  // Ultra-clean arcade shmup clarity (v2.3.2):
  // All 4 ships use slim, low-glare translucent beams (alpha 0.38–0.62)
  // so 100%-opacity outlined enemy bullets always pop instantly.
  ctx.save();

  if (b.kind === 'lance' || (b.kind === 'laser' && b.pierceLeft > 0)) {
    // Slim piercing rail-lance (2x12 outer, 1x9 filament)
    ctx.globalAlpha = 0.44;
    BackgroundFX.pRect(ctx, x - 1, y - 6, 2, 12, b.color);
    ctx.globalAlpha = 0.62;
    BackgroundFX.pRect(ctx, x, y - 5, 1, 9, b.core);
    ctx.globalAlpha = 0.2;
    BackgroundFX.pRect(ctx, x, y + 6, 1, 2 + f, b.color);
  } else if (b.kind === 'crystal') {
    // Ultra-slim vertical prism needle (2x8)
    ctx.globalAlpha = 0.38;
    BackgroundFX.pRect(ctx, x, y - 4, 1, 8, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 2, 2, 4, b.color);
    ctx.globalAlpha = 0.52;
    BackgroundFX.pRect(ctx, x, y - 2, 1, 3, b.core);
    ctx.globalAlpha = 0.18;
    BackgroundFX.pRect(ctx, x, y + 4, 1, 2, b.color);
  } else if (b.kind === 'laser') {
    // Razor-thin vertical laser streak (2x10 / 2x11)
    const h = big ? 11 : 9;
    ctx.globalAlpha = 0.42;
    BackgroundFX.pRect(ctx, x - 1, y - Math.floor(h / 2), 2, h, b.color);
    ctx.globalAlpha = 0.58;
    BackgroundFX.pRect(ctx, x, y - Math.floor(h / 2) + 1, 1, h - 2, b.core);
    ctx.globalAlpha = 0.18;
    BackgroundFX.pRect(ctx, x, y + Math.ceil(h / 2), 1, 2, b.color);
  } else if (b.kind === 'missile') {
    // Compact micro homing dart (2x5 body, soft thruster)
    ctx.globalAlpha = 0.46;
    BackgroundFX.pRect(ctx, x - 1, y - 3, 2, 5, b.color);
    BackgroundFX.pRect(ctx, x - 2, y + 1, 4, 1, b.color);
    ctx.globalAlpha = 0.6;
    BackgroundFX.pRect(ctx, x, y - 3, 1, 2, b.core);
    ctx.globalAlpha = 0.36;
    BackgroundFX.pRect(ctx, x, y + 2, 1, 1 + f, '#fb923c');
  } else {
    // Compact tapered plasma bolt (2x5 / 2x6)
    const h = big ? 6 : 5;
    ctx.globalAlpha = 0.4;
    BackgroundFX.pRect(ctx, x - 1, y - Math.floor(h / 2), 2, h, b.color);
    ctx.globalAlpha = 0.54;
    BackgroundFX.pRect(ctx, x, y - Math.floor(h / 2) + 1, 1, h - 2, b.core);
    ctx.globalAlpha = 0.16;
    BackgroundFX.pRect(ctx, x, y + Math.ceil(h / 2), 1, 1 + f, b.color);
  }

  ctx.restore();
}

export function renderEnemyBullet(
  ctx: CanvasRenderingContext2D,
  b: EnemyBullet,
  time = 0
): void {
  const x = Math.floor(b.x);
  const y = Math.floor(b.y);
  const r = Math.max(2, Math.floor(b.r));
  const f = Math.floor(time * 12) % 2;

  if (b.kind === 'void_star') {
    // Rotating 2-frame 16-bit Eldritch / Spiral Bullet-Hell Star
    if (f === 0) {
      BackgroundFX.pRect(ctx, x - 1, y - 5, 2, 10, '#0a0816');
      BackgroundFX.pRect(ctx, x - 5, y - 1, 10, 2, '#0a0816');
      BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, '#0a0816');
      BackgroundFX.pRect(ctx, x - 1, y - 4, 2, 8, b.color);
      BackgroundFX.pRect(ctx, x - 4, y - 1, 8, 2, b.color);
      BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, b.core);
      BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
    } else {
      BackgroundFX.pRect(ctx, x - 4, y - 4, 8, 8, '#0a0816');
      BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, b.color);
      // Diagonal star spikes
      BackgroundFX.pRect(ctx, x - 4, y - 4, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x + 2, y - 4, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x - 4, y + 2, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x + 2, y + 2, 2, 2, b.color);
      BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, b.core);
      BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
    }
  } else if (b.kind === 'fireball') {
    // 2-frame blazing 16-bit Solar Ember / Magma Fireball with trailing flame tail
    const len = Math.hypot(b.vx, b.vy) || 1;
    const tx = Math.round(-(b.vx / len) * 4);
    const ty = Math.round(-(b.vy / len) * 4);
    // Trailing ember tail
    BackgroundFX.pRect(ctx, x + tx - 2, y + ty - 2, 4, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x + tx - 1, y + ty - 1, 2, 2, f === 0 ? '#ea580c' : '#f59e0b');
    // Main fire core
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r + 1, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, r, b.color);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, Math.max(1, r - 1), f === 0 ? '#fde047' : b.core);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
  } else if (b.kind === 'fang') {
    // 16-bit Bio-Venom Fang / Monster Claw Dart aligned to velocity
    const len = Math.hypot(b.vx, b.vy) || 1;
    const fx = Math.round((b.vx / len) * 3);
    const fy = Math.round((b.vy / len) * 3);
    const bx = Math.round(-(b.vx / len) * 3);
    const by = Math.round(-(b.vy / len) * 3);
    // Dark ink silhouette
    BackgroundFX.pRect(ctx, x - 3, y - 3, 6, 6, '#0a0816');
    BackgroundFX.pRect(ctx, x + fx - 2, y + fy - 2, 4, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x + bx - 1, y + by - 1, 3, 3, '#0a0816');
    // Fang body + venom tip
    BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, b.color);
    BackgroundFX.pRect(ctx, x + fx - 1, y + fy - 1, 2, 2, b.core);
    BackgroundFX.pRect(ctx, x + bx, y + by, 1, 1, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, '#ffffff');
  } else if (b.kind === 'needle') {
    // Razor-sharp elongated 16-bit energy dart
    const len = Math.hypot(b.vx, b.vy) || 1;
    const dx = Math.round((b.vx / len) * 3);
    const dy = Math.round((b.vy / len) * 3);
    BackgroundFX.pRect(ctx, x - 2, y - 2, 4, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x + dx - 1, y + dy - 1, 3, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - dx - 1, y - dy - 1, 3, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - dx, y - dy, 2, 2, b.color);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 2, 2, b.core);
    BackgroundFX.pRect(ctx, x + dx, y + dy, 2, 2, '#ffffff');
  } else {
    // High-contrast DoDonPachi-style pulsing bullet-hell orb with specular shine
    const pulseR = f === 0 ? r : Math.max(2, r);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, pulseR + 1, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, pulseR, b.color);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, Math.max(1, pulseR - 1), b.core);
    BackgroundFX.pRect(ctx, x - 1, y - 1, 1, 1, '#ffffff');
    if (f === 1) {
      BackgroundFX.pRect(ctx, x + 1, y + 1, 1, 1, b.core);
    }
  }
}
