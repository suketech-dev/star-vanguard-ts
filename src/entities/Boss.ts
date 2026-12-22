import type { ObjectPool } from '../engine/ObjectPool';
import { BackgroundFX } from '../systems/BackgroundFX';
import { PixelFont } from '../systems/PixelFont';
import { LOGICAL_W } from '../types';
import type { EnemyBullet } from './Projectile';

export interface BossLaserState {
  timer: number;
  firing: boolean;
  locked: boolean;
  x: number;
  width: number;
}

/**
 * Multi-phase Dreadnought Boss state machine with 2 distinct variants:
 * - Variant 1 (W5): DREADNOUGHT MK-V — sweeping fan volleys, Phase 2 spiral + central locked laser.
 * - Variant 2 (W10+ Endless): OMEGA MK-2 — imperial crimson/gold armor, ring bursts + twin side lasers.
 */
export class Boss {
  public active = false;
  public variant: 1 | 2 = 1;
  public name = 'DREADNOUGHT MK-V';
  public x = LOGICAL_W / 2;
  public y = -48;
  public targetY = 98;
  public hp = 260;
  public maxHp = 260;
  public r = 28;
  public phase: 1 | 2 = 1;
  public age = 0;
  public shootTimer = 1.2;
  public ringTimer = 2.6;
  public spiralAngle = 0;
  public hitFlash = 0;
  public laser: BossLaserState = {
    timer: 0,
    firing: false,
    locked: false,
    x: LOGICAL_W / 2,
    width: 18,
  };

  spawn(hpScale: number, waveNum: number): void {
    this.active = true;
    this.variant = waveNum >= 10 ? 2 : 1;
    this.name =
      this.variant === 2
        ? `OMEGA MK-${Math.floor(waveNum / 5)}`
        : 'DREADNOUGHT MK-V';
    this.x = LOGICAL_W / 2;
    this.y = -48;
    const baseHp = this.variant === 2 ? 310 : 250;
    this.hp = Math.round(baseHp * hpScale);
    this.maxHp = this.hp;
    this.phase = 1;
    this.age = 0;
    this.shootTimer = 1.1;
    this.ringTimer = 2.2;
    this.spiralAngle = 0;
    this.hitFlash = 0;
    this.laser = {
      timer: 0,
      firing: false,
      locked: false,
      x: this.x,
      width: this.variant === 2 ? 12 : 18,
    };
  }

  reset(): void {
    this.active = false;
    this.laser = {
      timer: 0,
      firing: false,
      locked: false,
      x: LOGICAL_W / 2,
      width: 18,
    };
  }

  cancelLaser(): void {
    this.laser.firing = false;
    this.laser.locked = false;
    this.laser.timer = 2.6;
  }

  getLaserBeams(): number[] {
    if (!this.active || this.phase !== 2 || !this.laser.firing) return [];
    if (this.variant === 2) {
      return [this.laser.x - 26, this.laser.x + 26];
    }
    return [this.laser.x];
  }

  update(
    dt: number,
    enemyBullets: ObjectPool<EnemyBullet>,
    onLaserStart?: () => void
  ): void {
    if (!this.active) return;
    this.age += dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

    if (this.y < this.targetY) {
      this.y = Math.min(this.targetY, this.y + 42 * dt);
      return;
    }

    const patrolAmp = this.phase === 2 ? 64 : 48;
    const patrolSpeed = this.phase === 2 ? (this.variant === 2 ? 1.28 : 1.15) : 0.78;
    if (!this.laser.locked) {
      this.x = LOGICAL_W / 2 + Math.sin(this.age * patrolSpeed) * patrolAmp;
    }

    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.shootTimer = 0.65;
      this.ringTimer = 1.8;
      this.laser.timer = 2.8;
      this.laser.firing = false;
      this.laser.locked = false;
    }

    if (this.phase === 2) {
      if (!this.laser.locked) {
        this.laser.x = this.x;
      }
      this.laser.timer -= dt;
      if (!this.laser.firing && this.laser.timer <= 0.9) {
        this.laser.locked = true;
      }
      if (this.laser.timer <= 0) {
        if (!this.laser.firing) {
          this.laser.firing = true;
          this.laser.locked = true;
          this.laser.timer = 1.4;
          onLaserStart?.();
        } else {
          this.laser.firing = false;
          this.laser.locked = false;
          this.laser.timer = this.variant === 2 ? 2.8 : 3.2;
        }
      }
    }

    if (this.variant === 2) {
      this.ringTimer -= dt;
      if (this.ringTimer <= 0) {
        this.ringTimer = this.phase === 2 ? 2.4 : 3.1;
        const count = this.phase === 2 ? 12 : 8;
        for (let i = 0; i < count; i++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = (i / count) * Math.PI * 2 + this.age * 0.3;
          b.x = this.x;
          b.y = this.y + 8;
          b.vx = Math.cos(ang) * 92;
          b.vy = Math.sin(ang) * 92;
          b.r = 2.8;
          b.color = '#fde047';
          b.core = '#ffffff';
          b.grazed = false;
        }
      }
    }

    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      if (this.phase === 1) {
        this.shootTimer = this.variant === 2 ? 0.78 : 0.92;
        const span = this.variant === 2 ? 3 : 2;
        for (let i = -span; i <= span; i++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = i * 0.22;
          b.x = this.x + i * 5;
          b.y = this.y + 20;
          b.vx = Math.sin(ang) * (this.variant === 2 ? 124 : 114);
          b.vy = Math.cos(ang) * (this.variant === 2 ? 124 : 114);
          b.r = 3.2;
          b.color = this.variant === 2 ? '#f59e0b' : '#f43f5e';
          b.core = '#fff1f2';
          b.grazed = false;
        }
      } else {
        this.shootTimer = this.variant === 2 ? 0.22 : 0.26;
        this.spiralAngle += this.variant === 2 ? 0.5 : 0.42;
        const arms = this.variant === 2 ? 3 : 2;
        for (let k = 0; k < arms; k++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = this.spiralAngle + (k * Math.PI * 2) / arms;
          b.x = this.x;
          b.y = this.y + 16;
          b.vx = Math.sin(ang) * 108;
          b.vy = Math.cos(ang) * 108;
          b.r = 3;
          b.color = this.variant === 2 ? '#fb7185' : '#c084fc';
          b.core = '#fdf4ff';
          b.grazed = false;
        }
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);
    const flash = this.hitFlash > 0;
    const pulse = Math.floor(this.age * 12) % 2 === 0;

    // Laser telegraph or active beams (twin for Variant 2, central for Variant 1)
    if (this.phase === 2 && this.y >= this.targetY) {
      const xs =
        this.variant === 2 ? [this.laser.x - 26, this.laser.x + 26] : [this.laser.x];
      for (const rawLx of xs) {
        const lx = Math.floor(rawLx);
        if (!this.laser.firing && this.laser.locked) {
          for (let ly = y + 20; ly < 400; ly += 10) {
            BackgroundFX.pRect(
              ctx,
              lx - 1,
              ly,
              2,
              5,
              this.variant === 2 ? '#fde047' : '#f43f5e'
            );
          }
          // Muzzle charge orb
          BackgroundFX.drawPixelFilledCircle(
            ctx,
            lx,
            y + 20,
            pulse ? 5 : 3,
            this.variant === 2 ? '#fde047' : '#fb7185'
          );
        } else if (this.laser.firing) {
          const hw = Math.floor(this.laser.width / 2);
          BackgroundFX.pRect(
            ctx,
            lx - hw,
            y + 20,
            this.laser.width,
            400 - y,
            this.variant === 2 ? '#b45309' : '#be123c'
          );
          BackgroundFX.pRect(
            ctx,
            lx - hw + 2,
            y + 20,
            Math.max(2, this.laser.width - 4),
            400 - y,
            this.variant === 2 ? '#f59e0b' : '#fb7185'
          );
          BackgroundFX.pRect(ctx, lx - 1, y + 20, 2, 400 - y, '#ffffff');
        }
      }
    }

    BackgroundFX.drawPixelShadow(ctx, x + 4, y + 28, 34, 9);

    const armorDark = flash
      ? '#cbd5e1'
      : this.variant === 2
        ? '#450a0a'
        : this.phase === 2
          ? '#3b0764'
          : '#052e16';
    const armorMid = flash
      ? '#f8fafc'
      : this.variant === 2
        ? '#991b1b'
        : this.phase === 2
          ? '#6d28d9'
          : '#15803d';
    const armorLit = flash
      ? '#ffffff'
      : this.variant === 2
        ? '#dc2626'
        : this.phase === 2
          ? '#a855f7'
          : '#22c55e';
    const trim = flash
      ? '#ffffff'
      : this.variant === 2
        ? '#fde047'
        : this.phase === 2
          ? '#e9d5ff'
          : '#86efac';

    // Twin rear capital-ship ion thrusters
    for (const tx of [-14, 10]) {
      const th = pulse ? 8 : 5;
      BackgroundFX.pRect(ctx, x + tx, y - 24 - th, 4, th, this.variant === 2 ? '#ea580c' : '#0284c7');
      BackgroundFX.pRect(ctx, x + tx + 1, y - 24 - th + 2, 2, Math.max(2, th - 2), this.variant === 2 ? '#fde047' : '#67e8f9');
    }

    // Outer swept wing nacelles & armored pauldrons
    BackgroundFX.pRect(ctx, x - 38, y - 12, 76, 20, '#0a0816');
    BackgroundFX.pRect(ctx, x - 36, y - 10, 72, 16, armorDark);
    BackgroundFX.pRect(ctx, x - 34, y - 9, 68, 12, armorMid);
    BackgroundFX.pRect(ctx, x - 32, y - 9, 64, 3, armorLit);
    BackgroundFX.pRect(ctx, x - 30, y - 9, 60, 1, trim);

    // Wing vents & armor panel seams
    for (const vx of [-30, -24, 20, 26]) {
      BackgroundFX.pRect(ctx, x + vx, y - 4, 4, 6, '#0a0816');
      BackgroundFX.pRect(ctx, x + vx + 1, y - 3, 2, 4, this.phase === 2 ? '#fb7185' : '#38bdf8');
    }

    // Heavy twin wingtip laser pylons
    for (const px of [-32, 24]) {
      BackgroundFX.pRect(ctx, x + px, y + 6, 8, 16, '#0a0816');
      BackgroundFX.pRect(ctx, x + px + 1, y + 7, 6, 14, '#334155');
      BackgroundFX.pRect(ctx, x + px + 2, y + 8, 4, 10, '#94a3b8');
      BackgroundFX.pRect(ctx, x + px + 2, y + 18, 4, 3, trim);
    }

    // Central armored citadel hull
    BackgroundFX.pRect(ctx, x - 21, y - 24, 42, 46, '#0a0816');
    BackgroundFX.pRect(ctx, x - 19, y - 22, 38, 42, armorDark);
    BackgroundFX.pRect(ctx, x - 17, y - 20, 34, 36, armorMid);
    BackgroundFX.pRect(ctx, x - 13, y - 18, 26, 28, armorLit);
    // Layered armored bow ram
    BackgroundFX.pRect(ctx, x - 12, y + 18, 24, 6, '#0a0816');
    BackgroundFX.pRect(ctx, x - 10, y + 18, 20, 4, armorMid);
    BackgroundFX.pRect(ctx, x - 6, y + 20, 12, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x - 4, y + 20, 8, 3, trim);

    // Armored dorsal bridge ribs & command slits
    BackgroundFX.pRect(ctx, x - 13, y - 18, 26, 2, trim);
    BackgroundFX.pRect(ctx, x - 10, y - 12, 20, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x - 8, y - 11, 6, 2, '#67e8f9');
    BackgroundFX.pRect(ctx, x + 2, y - 11, 6, 2, '#67e8f9');

    // Pulsing central reactor core + Phase 2 energy ring
    const coreR = pulse ? 7 : 6;
    BackgroundFX.drawPixelFilledCircle(ctx, x, y + 6, 9, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(
      ctx,
      x,
      y + 6,
      coreR,
      this.variant === 2 ? '#f59e0b' : this.phase === 2 ? '#f43f5e' : '#22c55e'
    );
    BackgroundFX.drawPixelFilledCircle(ctx, x, y + 6, 3, '#ffffff');
    if (this.phase === 2) {
      BackgroundFX.drawPixelOutlineCircle(
        ctx,
        x,
        y + 6,
        pulse ? 11 : 10,
        this.variant === 2 ? '#fde047' : '#f0abfc'
      );
    }

    // Floating 16-bit pixel HP bar attached behind the boss's rear thrusters
    const barW = 68;
    const halfW = Math.floor(barW / 2);
    const barX = Math.max(halfW + 4, Math.min(LOGICAL_W - halfW - 4, x));
    const barY = Math.max(12, y - 40);
    const ratio = Math.max(0, Math.min(1, this.hp / Math.max(1, this.maxHp)));
    const innerW = barW - 4;
    const fillW = ratio > 0 ? Math.max(1, Math.round(innerW * ratio)) : 0;

    const borderC = this.variant === 2 ? '#f59e0b' : '#f43f5e';
    const fillC = this.variant === 2 ? '#fde047' : this.phase === 2 ? '#f472b6' : '#f43f5e';
    const hiC = this.variant === 2 ? '#fef9c3' : '#fecdd3';

    PixelFont.drawCentered(
      ctx,
      `${this.name} P${this.phase}`,
      barX,
      barY - 5,
      hiC,
      1,
      '#0a0816'
    );

    BackgroundFX.pRect(ctx, barX - halfW, barY, barW, 7, '#0a0816');
    BackgroundFX.pRect(ctx, barX - halfW + 1, barY + 1, barW - 2, 5, borderC);
    BackgroundFX.pRect(ctx, barX - halfW + 2, barY + 2, innerW, 3, '#271019');

    if (fillW > 0) {
      BackgroundFX.pRect(ctx, barX - halfW + 2, barY + 2, fillW, 3, fillC);
      BackgroundFX.pRect(ctx, barX - halfW + 2, barY + 2, fillW, 1, hiC);
      // Segmented 16-bit notches every 8px
      for (let sx = 8; sx < fillW; sx += 8) {
        BackgroundFX.pRect(ctx, barX - halfW + 2 + sx, barY + 2, 1, 3, '#0a0816');
      }
    }
  }
}
