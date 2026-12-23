import type { ObjectPool } from '../engine/ObjectPool';
import type { FloatingText, LightningArc, Particle } from '../entities/Projectile';
import { BackgroundFX } from './BackgroundFX';

const EXPLOSION_PALETTE = ['#ffffff', '#fef08a', '#f59e0b', '#fb7185', '#4ade80'] as const;

export function emitRingParticle(
  particles: ObjectPool<Particle>,
  x: number,
  y: number,
  color: string,
  size: number
): void {
  const p = particles.acquire();
  if (!p) return;
  p.x = x;
  p.y = y;
  p.vx = 0;
  p.vy = 0;
  p.life = 0.28;
  p.maxLife = 0.28;
  p.size = size;
  p.color = color;
  p.ring = true;
}

export function emitExplosion(
  particles: ObjectPool<Particle>,
  x: number,
  y: number,
  big = false
): void {
  emitRingParticle(particles, x, y, big ? '#bbf7d0' : '#dcfce7', big ? 22 : 13);
  const count = big ? 18 : 8;
  for (let i = 0; i < count; i++) {
    const p = particles.acquire();
    if (!p) break;
    const ang = Math.random() * Math.PI * 2;
    const spd = (big ? 45 : 32) + Math.random() * (big ? 110 : 65);
    p.x = x;
    p.y = y;
    p.vx = Math.cos(ang) * spd;
    p.vy = Math.sin(ang) * spd;
    p.life = 0.24 + Math.random() * 0.28;
    p.maxLife = p.life;
    p.size = big ? 3 : 2;
    p.color = EXPLOSION_PALETTE[i % EXPLOSION_PALETTE.length];
    p.ring = false;
  }
}

export function emitFloatingText(
  texts: ObjectPool<FloatingText>,
  x: number,
  y: number,
  text: string,
  color: string
): void {
  const t = texts.acquire();
  if (!t) return;
  t.x = x;
  t.y = y;
  t.vy = -26;
  t.life = 0.65;
  t.maxLife = 0.65;
  t.text = text;
  t.color = color;
}

export function renderPixelLightningArc(ctx: CanvasRenderingContext2D, arc: LightningArc): void {
  const steps = 6;
  let px = arc.x1;
  let py = arc.y1;
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const jitter = s < steps ? (s % 2 === 0 ? 4 : -4) : 0;
    const nx = arc.x1 + (arc.x2 - arc.x1) * t + jitter;
    const ny = arc.y1 + (arc.y2 - arc.y1) * t - jitter * 0.5;
    const dots = 4;
    for (let d = 0; d <= dots; d++) {
      const dt = d / dots;
      const bx = Math.floor(px + (nx - px) * dt);
      const by = Math.floor(py + (ny - py) * dt);
      BackgroundFX.pRect(ctx, bx - 1, by - 1, 2, 2, '#fde047');
      BackgroundFX.pRect(ctx, bx, by, 1, 1, '#ffffff');
    }
    px = nx;
    py = ny;
  }
}
