import type { Boss } from '../entities/Boss';
import { renderEnemy, type Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import {
  renderEnemyBullet,
  renderPlayerBullet,
  type EnemyBullet,
  type FloatingText,
  type LightningArc,
  type Particle,
  type PlayerBullet,
  type ScrapItem,
} from '../entities/Projectile';
import { BackgroundFX } from '../systems/BackgroundFX';
import { PixelFont } from '../systems/PixelFont';
import { renderPixelLightningArc } from '../systems/VfxSystem';
import { LOGICAL_H, LOGICAL_W, type PowerUpItem } from '../types';
import type { ObjectPool } from './ObjectPool';

export interface MeteorWarningView {
  readonly x: number;
  readonly timer: number;
}

export interface RenderSceneState {
  readonly time: number;
  readonly bg: BackgroundFX;
  readonly meteorWarnings: readonly MeteorWarningView[];
  readonly scraps: ObjectPool<ScrapItem>;
  readonly powerUps: readonly PowerUpItem[];
  readonly enemies: readonly Enemy[];
  readonly boss: Boss;
  readonly arcs: readonly LightningArc[];
  readonly player: Player;
  readonly overdriveActive: boolean;
  readonly droneLevel: number;
  readonly playerBullets: ObjectPool<PlayerBullet>;
  readonly enemyBullets: ObjectPool<EnemyBullet>;
  readonly particles: ObjectPool<Particle>;
  readonly texts: ObjectPool<FloatingText>;
  readonly empFlash: number;
  readonly dimPlayerBullets?: boolean;
  readonly showHitbox?: boolean;
  readonly isFocused?: boolean;
}

export function renderGameScene(
  ctx: CanvasRenderingContext2D,
  state: RenderSceneState
): void {
  ctx.imageSmoothingEnabled = false;
  const { ox, oy } = state.bg.getShakeOffset();

  ctx.save();
  ctx.translate(ox, oy);

  state.bg.render(ctx);

  // Meteor warning markers (16-bit hazard beacon + dotted vertical danger line)
  for (const mw of state.meteorWarnings) {
    const mx = Math.floor(mw.x);
    const blink = Math.floor(mw.timer * 14) % 2 === 0;
    for (let ly = 32; ly < 160; ly += 10) {
      BackgroundFX.pRect(ctx, mx, ly, 1, 4, blink ? '#f43f5e' : '#7f1d1d');
    }
    if (blink) {
      BackgroundFX.pRect(ctx, mx - 6, 17, 12, 12, '#0a0816');
      BackgroundFX.pRect(ctx, mx - 5, 18, 10, 10, '#f43f5e');
      BackgroundFX.pRect(ctx, mx - 4, 19, 8, 8, '#be123c');
      BackgroundFX.pRect(ctx, mx - 1, 20, 2, 4, '#fde047');
      BackgroundFX.pRect(ctx, mx - 1, 25, 2, 2, '#ffffff');
    }
  }

  // Scraps (v4.13.0: high-contrast faceted 16-bit crystals & hex gears with twinkle cross)
  const glint = Math.floor(state.time * 10) % 2 === 0;
  for (const s of state.scraps.items) {
    if (!s.active) continue;
    const sx = Math.floor(s.x);
    const sy = Math.floor(s.y);
    if (s.kind === 'nut') {
      // Faceted diamond power crystal
      BackgroundFX.pRect(ctx, sx - 1, sy - 5, 2, 10, '#0a0816');
      BackgroundFX.pRect(ctx, sx - 3, sy - 3, 6, 6, '#0a0816');
      BackgroundFX.pRect(ctx, sx - 4, sy - 2, 8, 4, '#0a0816');
      BackgroundFX.pRect(ctx, sx - 2, sy - 2, 4, 4, '#f59e0b');
      BackgroundFX.pRect(ctx, sx - 1, sy - 4, 2, 8, '#fde047');
      BackgroundFX.pRect(ctx, sx - 3, sy - 1, 6, 2, '#fbbf24');
      BackgroundFX.pRect(ctx, sx - 1, sy - 2, 1, 2, '#ffffff');
      if (glint) {
        BackgroundFX.pRect(ctx, sx, sy - 6, 1, 1, '#fef9c3');
        BackgroundFX.pRect(ctx, sx + 4, sy - 1, 1, 1, '#fef9c3');
      }
    } else {
      // Beveled golden hex gear coin
      BackgroundFX.pRect(ctx, sx - 3, sy - 4, 6, 8, '#0a0816');
      BackgroundFX.pRect(ctx, sx - 4, sy - 3, 8, 6, '#0a0816');
      BackgroundFX.pRect(ctx, sx - 2, sy - 3, 4, 6, '#d97706');
      BackgroundFX.pRect(ctx, sx - 3, sy - 2, 6, 4, '#f59e0b');
      BackgroundFX.pRect(ctx, sx - 2, sy - 2, 4, 2, '#fde047');
      BackgroundFX.pRect(ctx, sx - 1, sy - 1, 2, 2, '#78350f');
      if (glint) {
        BackgroundFX.pRect(ctx, sx - 2, sy - 3, 1, 1, '#ffffff');
        BackgroundFX.pRect(ctx, sx + 2, sy + 2, 1, 1, '#fef08a');
      }
    }
  }

  // Power-ups (v4.13.0: octagonal halo energy pods with breathing target reticle)
  const puPulse = Math.floor(state.time * 8) % 2 === 0;
  for (const pu of state.powerUps) {
    const px = Math.floor(pu.x);
    const py = Math.floor(pu.y + Math.sin(state.time * 6 + pu.x) * 1.6);
    const c =
      pu.kind === 'P'
        ? '#67e8f9'
        : pu.kind === 'S'
          ? '#38bdf8'
          : pu.kind === 'B'
            ? '#fde047'
            : pu.kind === 'M'
              ? '#c084fc'
              : pu.kind === 'X'
                ? '#f472b6'
                : '#4ade80';
    // Breathing outer halo & target reticle brackets (distinct from enemy shots)
    const br = puPulse ? 10 : 9;
    BackgroundFX.drawPixelOutlineCircle(ctx, px, py, puPulse ? 10 : 9, '#0a0816');
    BackgroundFX.pRect(ctx, px - br, py - br, 3, 1, c);
    BackgroundFX.pRect(ctx, px - br, py - br, 1, 3, c);
    BackgroundFX.pRect(ctx, px + br - 2, py - br, 3, 1, c);
    BackgroundFX.pRect(ctx, px + br, py - br, 1, 3, c);
    BackgroundFX.pRect(ctx, px - br, py + br, 3, 1, c);
    BackgroundFX.pRect(ctx, px - br, py + br - 2, 1, 3, c);
    BackgroundFX.pRect(ctx, px + br - 2, py + br, 3, 1, c);
    BackgroundFX.pRect(ctx, px + br, py + br - 2, 1, 3, c);
    // Chamfered octagonal energy pod body
    BackgroundFX.pRect(ctx, px - 6, py - 8, 12, 16, '#0a0816');
    BackgroundFX.pRect(ctx, px - 8, py - 6, 16, 12, '#0a0816');
    BackgroundFX.pRect(ctx, px - 5, py - 7, 10, 14, c);
    BackgroundFX.pRect(ctx, px - 7, py - 5, 14, 10, c);
    // Dark recessed crystal core + side energy rails + glossy top cap
    BackgroundFX.pRect(ctx, px - 5, py - 5, 10, 10, '#0f0c24');
    BackgroundFX.pRect(ctx, px - 4, py - 4, 8, 8, '#191438');
    BackgroundFX.pRect(ctx, px - 6, py - 2, 1, 4, '#ffffff');
    BackgroundFX.pRect(ctx, px + 5, py - 2, 1, 4, '#ffffff');
    BackgroundFX.pRect(ctx, px - 4, py - 7, 8, 1, '#ffffff');
    BackgroundFX.pRect(ctx, px - 4, py + 6, 8, 1, '#0a0816');
    PixelFont.drawCentered(ctx, pu.kind, px, py, '#ffffff', 1, '#0a0816');
  }

  // Enemies & Boss
  for (const e of state.enemies) renderEnemy(ctx, e);
  state.boss.render(ctx);

  // Chain Arc pixel lightning
  for (const arc of state.arcs) {
    renderPixelLightningArc(ctx, arc);
  }

  // Player
  state.player.render(
    ctx,
    state.time,
    state.overdriveActive,
    state.droneLevel,
    state.showHitbox ?? true,
    state.isFocused ?? false
  );

  // Player bullets (optionally dimmed to keep enemy bullet curtains readable)
  if (state.dimPlayerBullets) {
    ctx.save();
    ctx.globalAlpha = 0.45;
  }
  for (const b of state.playerBullets.items) {
    if (b.active) renderPlayerBullet(ctx, b, state.time);
  }
  if (state.dimPlayerBullets) {
    ctx.restore();
  }

  // Particles (rendered beneath enemy bullets so explosions never hide lethal shots)
  for (const p of state.particles.items) {
    if (!p.active) continue;
    const ratio = 1 - p.life / p.maxLife;
    if (p.ring) {
      const outerR = Math.max(2, Math.floor(p.size * (0.35 + ratio * 0.9)));
      const innerR = Math.max(0, outerR - Math.max(2, Math.floor((1 - ratio) * 5)));
      BackgroundFX.drawPixelRing(ctx, p.x, p.y, outerR, innerR, p.color);
    } else {
      BackgroundFX.pRect(ctx, p.x, p.y, p.size, p.size, p.color);
    }
  }

  // Enemy bullets ALWAYS on top combat layer for bullet-hell clarity
  for (const b of state.enemyBullets.items) {
    if (b.active) renderEnemyBullet(ctx, b, state.time);
  }

  // Floating score/event text (crisp 3x5 bitmap pixel font)
  for (const t of state.texts.items) {
    if (!t.active) continue;
    PixelFont.drawCentered(ctx, t.text, t.x, t.y, t.color, 1, '#0a0816');
  }

  // Stepped 16-bit pixel EMP flash
  if (state.empFlash > 0) {
    if (state.empFlash > 0.28) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    } else {
      ctx.fillStyle = state.empFlash > 0.14 ? '#67e8f9' : '#0284c7';
      for (let fy = 0; fy < LOGICAL_H; fy += 4) {
        for (let fx = fy % 8 === 0 ? 0 : 2; fx < LOGICAL_W; fx += 4) {
          ctx.fillRect(fx, fy, 2, 2);
        }
      }
    }
  }

  ctx.restore();
}
