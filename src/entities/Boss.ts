import { getBossConfig, type BossArchetype, type BossBlueprint } from '../data/bosses';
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

export interface BossSubPart {
  id: 'left' | 'right';
  label: string;
  offsetX: number;
  offsetY: number;
  r: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
}

export interface BossHitResult {
  hit: boolean;
  destroyedSubPart?: { label: string; x: number; y: number };
  armorDeflected?: boolean;
}

/**
 * Multi-phase Stage Boss state machine with 4 distinct 16-bit archetypes:
 * - W5  (dreadnought): IRON DREADNOUGHT — armored fortress, 5-way fan, Phase 2 spiral + central beam
 * - W10 (seraph):      SOLAR SERAPH — crystal wings (destructible left/right wings), twin flank beams + solar rings
 * - W15 (hydra):       VOID HYDRA — 3-headed segmented serpent (destructible side heads), aimed venom + sweeping beam
 * - W20 (omega_core):  OMEGA CORE — planetary core with counter-rotating armor rings + Phase 2 bullet-hell spiral
 */
export class Boss {
  public active = false;
  public archetype: BossArchetype = 'dreadnought';
  public config: BossBlueprint = getBossConfig(5);
  public name = 'IRON DREADNOUGHT';
  public x = LOGICAL_W / 2;
  public y = -48;
  public targetY = 96;
  public hp = 250;
  public maxHp = 250;
  public r = 28;
  public phase: 1 | 2 = 1;
  public age = 0;
  public shootTimer = 1.2;
  public ringTimer = 2.6;
  public spiralAngle = 0;
  public ringAngle = 0;
  public sweepDir = 1;
  public hitFlash = 0;
  public subParts: BossSubPart[] = [];
  public laser: BossLaserState = {
    timer: 0,
    firing: false,
    locked: false,
    x: LOGICAL_W / 2,
    width: 18,
  };

  spawn(hpScale: number, waveNum: number): void {
    const cfg = getBossConfig(waveNum);
    this.active = true;
    this.archetype = cfg.archetype;
    this.config = cfg;
    this.name = cfg.displayName;
    this.x = LOGICAL_W / 2;
    this.y = -48;
    this.hp = Math.round(cfg.baseHp * hpScale);
    this.maxHp = this.hp;
    this.phase = 1;
    this.age = 0;
    this.shootTimer = 1.05;
    this.ringTimer = 2.3;
    this.spiralAngle = 0;
    this.ringAngle = 0;
    this.sweepDir = 1;
    this.hitFlash = 0;
    this.laser = {
      timer: 0,
      firing: false,
      locked: false,
      x: this.x,
      width: cfg.laserWidth,
    };

    const partHp = Math.max(35, Math.round(this.maxHp * 0.22));
    if (this.archetype === 'seraph') {
      this.subParts = [
        { id: 'left', label: 'WING BREAK!', offsetX: -32, offsetY: 2, r: 13, hp: partHp, maxHp: partHp, alive: true, hitFlash: 0 },
        { id: 'right', label: 'WING BREAK!', offsetX: 32, offsetY: 2, r: 13, hp: partHp, maxHp: partHp, alive: true, hitFlash: 0 },
      ];
    } else if (this.archetype === 'hydra') {
      this.subParts = [
        { id: 'left', label: 'HEAD SEVERED!', offsetX: -30, offsetY: 12, r: 11, hp: partHp, maxHp: partHp, alive: true, hitFlash: 0 },
        { id: 'right', label: 'HEAD SEVERED!', offsetX: 30, offsetY: 12, r: 11, hp: partHp, maxHp: partHp, alive: true, hitFlash: 0 },
      ];
    } else {
      this.subParts = [];
    }
  }

  reset(): void {
    this.active = false;
    this.subParts = [];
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

  getSubPartWorldPos(part: BossSubPart): { x: number; y: number } {
    if (this.archetype === 'hydra') {
      const sign = part.id === 'left' ? -1 : 1;
      const swayX = Math.sin(this.age * 2.6 + (sign < 0 ? 0 : Math.PI)) * 5;
      const swayY = Math.cos(this.age * 3.1 + (sign < 0 ? 0 : 1.4)) * 4;
      return { x: this.x + part.offsetX + swayX, y: this.y + part.offsetY + swayY };
    }
    return { x: this.x + part.offsetX, y: this.y + part.offsetY };
  }

  applyBulletHit(bx: number, by: number, br: number, dmg: number): BossHitResult {
    if (!this.active) return { hit: false };

    // 1. Check destructible sub-parts first (Solar Seraph wings / Void Hydra side heads)
    for (const part of this.subParts) {
      if (!part.alive) continue;
      const pos = this.getSubPartWorldPos(part);
      const dx = bx - pos.x;
      const dy = by - pos.y;
      if (dx * dx + dy * dy <= (part.r + br) * (part.r + br)) {
        part.hp -= dmg;
        part.hitFlash = 0.08;
        this.hp = Math.max(1, this.hp - dmg * 0.45);
        this.hitFlash = 0.04;
        if (part.hp <= 0) {
          part.alive = false;
          this.hp = Math.max(1, this.hp - Math.round(this.maxHp * 0.06));
          return {
            hit: true,
            destroyedSubPart: { label: part.label, x: pos.x, y: pos.y },
          };
        }
        return { hit: true };
      }
    }

    // 2. Check main hull hitbox
    const halfW = this.archetype === 'omega_core' ? 24 : 30;
    const halfH = this.archetype === 'omega_core' ? 24 : 20;
    if (
      Math.abs(bx - this.x) <= halfW + br &&
      Math.abs(by - this.y) <= halfH + br
    ) {
      // Omega Core Phase 1 rotating armor rings deflect bullets hitting solid armor segments
      if (this.archetype === 'omega_core' && this.phase === 1) {
        const hitAngle = Math.atan2(by - this.y, bx - this.x);
        const rel = ((hitAngle - this.ringAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sector = rel % (Math.PI / 2);
        if (sector < Math.PI * 0.24) {
          this.hp -= dmg * 0.35;
          this.hitFlash = 0.04;
          return { hit: true, armorDeflected: true };
        }
      }
      this.hp -= dmg;
      this.hitFlash = 0.07;
      return { hit: true };
    }

    return { hit: false };
  }

  getLaserBeams(): number[] {
    if (!this.active || this.phase !== 2 || !this.laser.firing) return [];
    if (this.archetype === 'seraph') {
      const aliveWings = this.subParts.filter((p) => p.alive);
      if (aliveWings.length === 2) return [this.laser.x - 28, this.laser.x + 28];
      if (aliveWings.length === 1) {
        return [this.laser.x + (aliveWings[0].id === 'left' ? -28 : 28)];
      }
      return [this.laser.x];
    }
    if (this.archetype === 'omega_core') {
      return [this.laser.x - 24, this.laser.x + 24];
    }
    return [this.laser.x];
  }

  update(
    dt: number,
    enemyBullets: ObjectPool<EnemyBullet>,
    onLaserStart?: () => void,
    playerX = LOGICAL_W / 2,
    playerY = 320
  ): void {
    if (!this.active) return;
    this.age += dt;
    this.ringAngle += dt * (this.phase === 2 ? 2.4 : 1.35);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    for (const part of this.subParts) {
      if (part.hitFlash > 0) part.hitFlash = Math.max(0, part.hitFlash - dt);
    }

    if (this.y < this.targetY) {
      this.y = Math.min(this.targetY, this.y + 42 * dt);
      return;
    }

    const patrolAmp = this.archetype === 'omega_core' ? 54 : this.phase === 2 ? 62 : 48;
    const patrolSpeed =
      this.archetype === 'hydra'
        ? this.phase === 2
          ? 1.05
          : 0.72
        : this.phase === 2
          ? 1.22
          : 0.78;
    if (!this.laser.locked) {
      this.x = LOGICAL_W / 2 + Math.sin(this.age * patrolSpeed) * patrolAmp;
    }

    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.shootTimer = 0.6;
      this.ringTimer = 1.6;
      this.laser.timer = 2.6;
      this.laser.firing = false;
      this.laser.locked = false;
    }

    // Phase 2 Laser state machine (Hydra sweeps beam horizontally while firing!)
    if (this.phase === 2) {
      if (!this.laser.locked) {
        this.laser.x = this.x;
      }
      this.laser.timer -= dt;
      if (!this.laser.firing && this.laser.timer <= 0.85) {
        this.laser.locked = true;
      }
      if (this.laser.firing && this.archetype === 'hydra') {
        this.laser.x += this.sweepDir * 36 * dt;
        if (this.laser.x < 36) this.sweepDir = 1;
        if (this.laser.x > LOGICAL_W - 36) this.sweepDir = -1;
      }
      if (this.laser.timer <= 0) {
        if (!this.laser.firing) {
          this.laser.firing = true;
          this.laser.locked = true;
          this.sweepDir = playerX >= this.x ? 1 : -1;
          this.laser.timer = this.archetype === 'hydra' ? 1.55 : 1.35;
          onLaserStart?.();
        } else {
          this.laser.firing = false;
          this.laser.locked = false;
          this.laser.timer = this.archetype === 'omega_core' ? 2.6 : 3.1;
        }
      }
    }

    // Secondary ring bursts for Seraph (Phase 2) & Omega Core (Both Phases)
    if (this.archetype === 'omega_core' || (this.archetype === 'seraph' && this.phase === 2)) {
      this.ringTimer -= dt;
      if (this.ringTimer <= 0) {
        this.ringTimer = this.phase === 2 ? 2.2 : 2.9;
        const count = this.archetype === 'omega_core' ? (this.phase === 2 ? 14 : 10) : 10;
        for (let i = 0; i < count; i++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = (i / count) * Math.PI * 2 + this.ringAngle * 0.5;
          b.x = this.x;
          b.y = this.y + 6;
          b.vx = Math.cos(ang) * 90;
          b.vy = Math.sin(ang) * 90;
          b.r = 2.8;
          b.color = this.archetype === 'seraph' ? '#fde047' : '#f43f5e';
          b.core = '#ffffff';
          b.grazed = false;
        }
      }
    }

    // Primary attack patterns per archetype
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      if (this.archetype === 'seraph') {
        const aliveWings = this.subParts.filter((p) => p.alive);
        this.shootTimer = this.phase === 2 ? 0.65 : 0.85;
        for (const wing of aliveWings) {
          const pos = this.getSubPartWorldPos(wing);
          const dirs = this.phase === 2 ? [-0.22, 0, 0.22] : [-0.14, 0.14];
          for (const ang of dirs) {
            const b = enemyBullets.acquire();
            if (!b) break;
            b.x = pos.x;
            b.y = pos.y + 8;
            b.vx = Math.sin(ang) * 118;
            b.vy = Math.cos(ang) * 118;
            b.r = 3;
            b.color = '#f59e0b';
            b.core = '#fef9c3';
            b.grazed = false;
          }
        }
        // Center solar lance shot
        const c = enemyBullets.acquire();
        if (c) {
          const dx = playerX - this.x;
          const dy = Math.max(20, playerY - this.y);
          const len = Math.hypot(dx, dy) || 1;
          c.x = this.x;
          c.y = this.y + 18;
          c.vx = (dx / len) * 132;
          c.vy = (dy / len) * 132;
          c.r = 3.2;
          c.color = '#fde047';
          c.core = '#ffffff';
          c.grazed = false;
        }
      } else if (this.archetype === 'hydra') {
        this.shootTimer = this.phase === 2 ? 0.62 : 0.82;
        // Aimed venom bolts from surviving side heads
        for (const head of this.subParts) {
          if (!head.alive) continue;
          const pos = this.getSubPartWorldPos(head);
          const dx = playerX - pos.x;
          const dy = Math.max(20, playerY - pos.y);
          const len = Math.hypot(dx, dy) || 1;
          const b = enemyBullets.acquire();
          if (!b) break;
          b.x = pos.x;
          b.y = pos.y + 6;
          b.vx = (dx / len) * 124;
          b.vy = (dy / len) * 124;
          b.r = 3;
          b.color = '#4ade80';
          b.core = '#dcfce7';
          b.grazed = false;
        }
        // Center head wave spread
        for (let i = -1; i <= 1; i++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = i * 0.28 + Math.sin(this.age * 3) * 0.16;
          b.x = this.x;
          b.y = this.y + 18;
          b.vx = Math.sin(ang) * 112;
          b.vy = Math.cos(ang) * 112;
          b.r = 3;
          b.color = '#c084fc';
          b.core = '#ffffff';
          b.grazed = false;
        }
      } else if (this.archetype === 'omega_core') {
        this.shootTimer = this.phase === 2 ? 0.21 : 0.34;
        this.spiralAngle += this.phase === 2 ? 0.48 : 0.38;
        const arms = this.phase === 2 ? 3 : 2;
        for (let k = 0; k < arms; k++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = this.spiralAngle + (k * Math.PI * 2) / arms;
          b.x = this.x;
          b.y = this.y + 10;
          b.vx = Math.sin(ang) * 112;
          b.vy = Math.cos(ang) * 112;
          b.r = 3;
          b.color = k % 2 === 0 ? '#fde047' : '#f43f5e';
          b.core = '#ffffff';
          b.grazed = false;
        }
      } else {
        // IRON DREADNOUGHT (classic 5-way fan -> 2-arm spiral)
        if (this.phase === 1) {
          this.shootTimer = 0.9;
          for (let i = -2; i <= 2; i++) {
            const b = enemyBullets.acquire();
            if (!b) break;
            const ang = i * 0.22;
            b.x = this.x + i * 5;
            b.y = this.y + 20;
            b.vx = Math.sin(ang) * 114;
            b.vy = Math.cos(ang) * 114;
            b.r = 3.2;
            b.color = '#f43f5e';
            b.core = '#fff1f2';
            b.grazed = false;
          }
        } else {
          this.shootTimer = 0.25;
          this.spiralAngle += 0.42;
          for (let k = 0; k < 2; k++) {
            const b = enemyBullets.acquire();
            if (!b) break;
            const ang = this.spiralAngle + k * Math.PI;
            b.x = this.x;
            b.y = this.y + 16;
            b.vx = Math.sin(ang) * 108;
            b.vy = Math.cos(ang) * 108;
            b.r = 3;
            b.color = '#c084fc';
            b.core = '#fdf4ff';
            b.grazed = false;
          }
        }
      }
    }
  }

  private renderLasers(ctx: CanvasRenderingContext2D, y: number, pulse: boolean): void {
    if (this.phase !== 2 || this.y < this.targetY) return;
    const xs =
      this.archetype === 'seraph'
        ? this.subParts.filter((p) => p.alive).length > 0
          ? this.subParts
              .filter((p) => p.alive)
              .map((p) => this.laser.x + (p.id === 'left' ? -28 : 28))
          : [this.laser.x]
        : this.archetype === 'omega_core'
          ? [this.laser.x - 24, this.laser.x + 24]
          : [this.laser.x];

    for (const rawLx of xs) {
      const lx = Math.floor(rawLx);
      if (!this.laser.firing && this.laser.locked) {
        for (let ly = y + 20; ly < 400; ly += 10) {
          BackgroundFX.pRect(ctx, lx - 1, ly, 2, 5, this.config.beamMid);
        }
        BackgroundFX.drawPixelFilledCircle(ctx, lx, y + 20, pulse ? 5 : 3, this.config.beamMid);
      } else if (this.laser.firing) {
        const hw = Math.floor(this.laser.width / 2);
        BackgroundFX.pRect(ctx, lx - hw, y + 20, this.laser.width, 400 - y, this.config.beamOuter);
        BackgroundFX.pRect(
          ctx,
          lx - hw + 2,
          y + 20,
          Math.max(2, this.laser.width - 4),
          400 - y,
          this.config.beamMid
        );
        BackgroundFX.pRect(ctx, lx - 1, y + 20, 2, 400 - y, '#ffffff');
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);
    const flash = this.hitFlash > 0;
    const pulse = Math.floor(this.age * 12) % 2 === 0;
    const wave = Math.floor(Math.sin(this.age * 5) * 3);

    this.renderLasers(ctx, y, pulse);
    BackgroundFX.drawPixelShadow(ctx, x + 4, y + 28, 34, 9);

    const armorDark = flash ? '#cbd5e1' : this.config.armorDark;
    const armorMid = flash ? '#f8fafc' : this.config.armorMid;
    const armorLit = flash ? '#ffffff' : this.config.armorLit;
    const trim = flash ? '#ffffff' : this.config.trim;

    if (this.archetype === 'seraph') {
      // W10 BOSS: SOLAR PHOENIX — Flaming cosmic bird kaiju with destructible wings
      // Blazing tail feathers above
      BackgroundFX.pRect(ctx, x - 8, y - 30 - (pulse ? 3 : 0), 16, 10, '#ea580c');
      BackgroundFX.pRect(ctx, x - 5, y - 28, 10, 6, '#fde047');

      // Destructible blazing phoenix wings
      for (const wing of this.subParts) {
        if (!wing.alive) continue;
        const pos = this.getSubPartWorldPos(wing);
        const wx = Math.floor(pos.x);
        const wy = Math.floor(pos.y) + wave;
        const wFlash = wing.hitFlash > 0;
        const sign = wing.id === 'left' ? -1 : 1;
        BackgroundFX.pRect(ctx, wx - 15, wy - 12, 30, 22, '#0a0816');
        BackgroundFX.pRect(ctx, wx - 13, wy - 10, 26, 18, wFlash ? '#ffffff' : '#ea580c');
        BackgroundFX.pRect(ctx, wx - 11, wy - 8, 22, 12, wFlash ? '#ffffff' : '#f59e0b');
        // Feathered tips
        for (let f = 0; f < 3; f++) {
          BackgroundFX.pRect(ctx, wx + (sign < 0 ? -15 + f * 5 : 5 + f * 3), wy + 6, 4, 8 - f * 2, wFlash ? '#ffffff' : '#fde047');
        }
        const wRatio = Math.max(0, wing.hp / wing.maxHp);
        BackgroundFX.pRect(ctx, wx - 10, wy - 16, 20, 3, '#0a0816');
        BackgroundFX.pRect(ctx, wx - 9, wy - 15, Math.max(1, Math.round(18 * wRatio)), 1, '#fde047');
      }

      // Phoenix body, golden crest & fierce eyes
      BackgroundFX.pRect(ctx, x - 15, y - 21, 30, 42, '#0a0816');
      BackgroundFX.pRect(ctx, x - 13, y - 19, 26, 38, armorDark);
      BackgroundFX.pRect(ctx, x - 11, y - 17, 22, 32, armorMid);
      BackgroundFX.pRect(ctx, x - 7, y - 15, 14, 24, armorLit);
      // Phoenix beak & eyes
      BackgroundFX.pRect(ctx, x - 8, y + 6, 4, 3, '#ffffff');
      BackgroundFX.pRect(ctx, x + 4, y + 6, 4, 3, '#ffffff');
      BackgroundFX.pRect(ctx, x - 7, y + 7, 2, 2, '#f43f5e');
      BackgroundFX.pRect(ctx, x + 5, y + 7, 2, 2, '#f43f5e');
      BackgroundFX.pRect(ctx, x - 4, y + 16, 8, 9, '#fde047');
      BackgroundFX.pRect(ctx, x - 2, y + 21, 4, 6, '#ffffff');
      // Solar heart
      BackgroundFX.drawPixelFilledCircle(ctx, x, y - 2, pulse ? 7 : 6, '#0a0816');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y - 2, pulse ? 5 : 4, '#fde047');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y - 2, 2, '#ffffff');
    } else if (this.archetype === 'hydra') {
      // W15 BOSS: VOID HYDRA — 3-headed venomous space serpent kaiju
      for (const head of this.subParts) {
        if (!head.alive) continue;
        const pos = this.getSubPartWorldPos(head);
        const hx = Math.floor(pos.x);
        const hy = Math.floor(pos.y);
        // Scaly serpent neck segments
        for (let s = 1; s <= 3; s++) {
          const t = s / 4;
          const nx = Math.floor(x + (hx - x) * t);
          const ny = Math.floor(y + (hy - y) * t);
          BackgroundFX.pRect(ctx, nx - 5, ny - 5, 10, 10, '#0a0816');
          BackgroundFX.pRect(ctx, nx - 4, ny - 4, 8, 8, '#581c87');
          BackgroundFX.pRect(ctx, nx - 2, ny - 2, 4, 4, '#9333ea');
        }
        const hFlash = head.hitFlash > 0;
        // Serpent side head with horns, neon eyes & white fangs
        BackgroundFX.pRect(ctx, hx - 11, hy - 10, 22, 19, '#0a0816');
        BackgroundFX.pRect(ctx, hx - 9, hy - 8, 18, 15, hFlash ? '#ffffff' : '#7e22ce');
        BackgroundFX.pRect(ctx, hx - 7, hy - 6, 14, 8, hFlash ? '#ffffff' : '#a855f7');
        BackgroundFX.pRect(ctx, hx - 10, hy - 12, 3, 5, '#4ade80');
        BackgroundFX.pRect(ctx, hx + 7, hy - 12, 3, 5, '#4ade80');
        BackgroundFX.pRect(ctx, hx - 6, hy + 1, 3, 3, '#4ade80');
        BackgroundFX.pRect(ctx, hx + 3, hy + 1, 3, 3, '#4ade80');
        BackgroundFX.pRect(ctx, hx - 6, hy + 7, 2, 4, '#ffffff');
        BackgroundFX.pRect(ctx, hx + 4, hy + 7, 2, 4, '#ffffff');

        const hRatio = Math.max(0, head.hp / head.maxHp);
        BackgroundFX.pRect(ctx, hx - 9, hy - 15, 18, 3, '#0a0816');
        BackgroundFX.pRect(ctx, hx - 8, hy - 14, Math.max(1, Math.round(16 * hRatio)), 1, '#4ade80');
      }
      // Central alpha hydra head & scaly carapace
      BackgroundFX.pRect(ctx, x - 19, y - 21, 38, 42, '#0a0816');
      BackgroundFX.pRect(ctx, x - 17, y - 19, 34, 38, armorDark);
      BackgroundFX.pRect(ctx, x - 14, y - 16, 28, 32, armorMid);
      BackgroundFX.pRect(ctx, x - 10, y - 13, 20, 22, armorLit);
      // Alpha horns
      BackgroundFX.pRect(ctx, x - 16, y - 25, 4, 9, '#4ade80');
      BackgroundFX.pRect(ctx, x + 12, y - 25, 4, 9, '#4ade80');
      // Alpha eyes & venomous fanged maw
      BackgroundFX.pRect(ctx, x - 10, y - 2, 5, 4, '#fde047');
      BackgroundFX.pRect(ctx, x + 5, y - 2, 5, 4, '#fde047');
      BackgroundFX.pRect(ctx, x - 8, y + 12, 3, 8, '#ffffff');
      BackgroundFX.pRect(ctx, x + 5, y + 12, 3, 8, '#ffffff');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y + 8, 8, '#0a0816');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y + 8, pulse ? 6 : 5, '#4ade80');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y + 8, 2, '#ffffff');
    } else if (this.archetype === 'omega_core') {
      // W20+ BOSS: ELDRITCH OVERLORD — Giant demon eyeball surrounded by orbiting watcher eyes
      const outerR = this.phase === 2 ? 34 : 30;
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, outerR, this.phase === 2 ? '#f43f5e' : '#581c87');

      // 4 orbiting armored watcher-eye minions
      for (let i = 0; i < 4; i++) {
        const a = this.ringAngle + (i * Math.PI) / 2;
        const ax = Math.floor(x + Math.cos(a) * outerR);
        const ay = Math.floor(y + Math.sin(a) * outerR);
        BackgroundFX.drawPixelFilledCircle(ctx, ax, ay, 6, '#0a0816');
        BackgroundFX.drawPixelFilledCircle(ctx, ax, ay, 4, '#fef9c3');
        BackgroundFX.pRect(ctx, ax - 1, ay - 2, 2, 4, this.phase === 2 ? '#f43f5e' : '#f59e0b');
      }
      // 4 inner counter-rotating crimson fangs
      for (let i = 0; i < 4; i++) {
        const a = -this.ringAngle * 1.4 + (i * Math.PI) / 2;
        const ix = Math.floor(x + Math.cos(a) * 20);
        const iy = Math.floor(y + Math.sin(a) * 20);
        BackgroundFX.pRect(ctx, ix - 3, iy - 3, 6, 6, '#f43f5e');
        BackgroundFX.pRect(ctx, ix - 1, iy - 1, 2, 2, '#ffffff');
      }

      // Giant Eldritch Eyeball body
      BackgroundFX.drawPixelFilledCircle(ctx, x, y, 17, '#0a0816');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y, 15, armorDark);
      BackgroundFX.drawPixelFilledCircle(ctx, x, y, 12, '#fef9c3');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y, pulse ? 8 : 7, '#dc2626');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y, 5, '#fde047');
      // Vertical slit demon pupil
      BackgroundFX.pRect(ctx, x - 1, y - 6, 2, 12, '#0a0816');
      BackgroundFX.pRect(ctx, x - 4, y - 4, 2, 2, '#ffffff');
    } else {
      // W5 BOSS: ABYSSAL KRAKEN — Giant deep-space armored squid kaiju with waving tentacles
      // 4 waving tentacles on flanks
      for (const [side, tx, ty] of [
        [-1, -34, 4],
        [-1, -24, 14],
        [1, 28, 4],
        [1, 18, 14],
      ] as const) {
        const sway = side * wave;
        BackgroundFX.pRect(ctx, x + tx, y + ty, 8, 16, '#0a0816');
        BackgroundFX.pRect(ctx, x + tx + 1, y + ty + 1, 6, 14, armorDark);
        BackgroundFX.pRect(ctx, x + tx + 2, y + ty + 2, 4, 10, armorMid);
        BackgroundFX.pRect(ctx, x + tx + 1 + sway, y + ty + 14, 6, 8, '#0a0816');
        BackgroundFX.pRect(ctx, x + tx + 2 + sway, y + ty + 15, 4, 6, trim);
      }

      // Broad spiked kraken mantle fins
      BackgroundFX.pRect(ctx, x - 34, y - 14, 68, 18, '#0a0816');
      BackgroundFX.pRect(ctx, x - 32, y - 12, 64, 14, armorDark);
      BackgroundFX.pRect(ctx, x - 30, y - 10, 60, 10, armorMid);
      BackgroundFX.pRect(ctx, x - 26, y - 10, 52, 3, armorLit);

      // Central bulbous kraken head & brow
      BackgroundFX.pRect(ctx, x - 21, y - 25, 42, 46, '#0a0816');
      BackgroundFX.pRect(ctx, x - 19, y - 23, 38, 42, armorDark);
      BackgroundFX.pRect(ctx, x - 16, y - 20, 32, 36, armorMid);
      BackgroundFX.pRect(ctx, x - 12, y - 18, 24, 24, armorLit);
      // Glowing angry kraken eyes
      BackgroundFX.pRect(ctx, x - 13, y - 4, 9, 6, '#0a0816');
      BackgroundFX.pRect(ctx, x + 4, y - 4, 9, 6, '#0a0816');
      BackgroundFX.pRect(ctx, x - 12, y - 3, 7, 4, this.phase === 2 ? '#fde047' : '#f43f5e');
      BackgroundFX.pRect(ctx, x + 5, y - 3, 7, 4, this.phase === 2 ? '#fde047' : '#f43f5e');
      BackgroundFX.pRect(ctx, x - 10, y - 2, 2, 2, '#ffffff');
      BackgroundFX.pRect(ctx, x + 7, y - 2, 2, 2, '#ffffff');
      // Glowing beak/maw core
      BackgroundFX.drawPixelFilledCircle(ctx, x, y + 10, 8, '#0a0816');
      BackgroundFX.drawPixelFilledCircle(ctx, x, y + 10, pulse ? 6 : 5, this.config.coreColor);
      BackgroundFX.pRect(ctx, x - 4, y + 15, 2, 4, '#ffffff');
      BackgroundFX.pRect(ctx, x + 2, y + 15, 2, 4, '#ffffff');
    }

    // Top boss HP bar
    const hpRatio = Math.max(0, this.hp / this.maxHp);
    const barW = 166;
    const bx = Math.floor((LOGICAL_W - barW) / 2);
    const by = 10;
    BackgroundFX.pRect(ctx, bx - 2, by - 2, barW + 4, 10, '#0a0816');
    BackgroundFX.pRect(ctx, bx - 1, by - 1, barW + 2, 8, '#312e81');
    BackgroundFX.pRect(ctx, bx, by, barW, 6, '#1e1b4b');
    const fillW = Math.round(barW * hpRatio);
    if (fillW > 0) {
      BackgroundFX.pRect(
        ctx,
        bx,
        by,
        fillW,
        6,
        this.phase === 2 ? '#f43f5e' : this.config.trim
      );
      BackgroundFX.pRect(ctx, bx, by, fillW, 2, '#ffffff');
    }
    PixelFont.drawCentered(ctx, this.name, LOGICAL_W / 2, by + 13, '#fde047', 1, '#0a0816');
  }
}
