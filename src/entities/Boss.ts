import { getBossConfig, type BossArchetype, type BossBlueprint } from '../data/bosses';
import type { ObjectPool } from '../engine/ObjectPool';
import { BackgroundFX } from '../systems/BackgroundFX';
import { drawMonsterSprite } from '../systems/MonsterSprites';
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
  public hp = 360;
  public maxHp = 360;
  public r = 28;
  public phase: 1 | 2 | 3 = 1;
  public age = 0;
  public shootTimer = 1.2;
  public ringTimer = 2.6;
  public spiralAngle = 0;
  public ringAngle = 0;
  public sweepDir = 1;
  public hitFlash = 0;
  public hpTrailRatio = 1;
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
    const tierScale = Math.pow(2.15, Math.max(0, cfg.tier - 1));
    this.hp = Math.round(cfg.baseHp * hpScale * tierScale);
    this.maxHp = this.hp;
    this.phase = 1;
    this.age = 0;
    this.shootTimer = 1.05;
    this.ringTimer = 2.3;
    this.spiralAngle = 0;
    this.ringAngle = 0;
    this.sweepDir = 1;
    this.hitFlash = 0;
    this.hpTrailRatio = 1;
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
    if (!this.active || this.phase < 2 || !this.laser.firing) return [];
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
    if (this.archetype === 'chrono_weaver') {
      return [this.laser.x - 34, this.laser.x + 34];
    }
    return [this.laser.x];
  }

  update(
    dt: number,
    enemyBullets: ObjectPool<EnemyBullet>,
    onLaserStart?: () => void,
    playerX = LOGICAL_W / 2,
    playerY = 320,
    phaseTwoThreshold = 0.5,
    phaseThreeThreshold = 0.25
  ): void {
    if (!this.active) return;
    this.age += dt;
    this.ringAngle += dt * (this.phase === 3 ? 3.4 : this.phase === 2 ? 2.4 : 1.35);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    const targetRatio = Math.max(0, this.hp / Math.max(1, this.maxHp));
    if (this.hpTrailRatio > targetRatio) {
      this.hpTrailRatio = Math.max(targetRatio, this.hpTrailRatio - dt * 0.45);
    } else {
      this.hpTrailRatio = targetRatio;
    }
    for (const part of this.subParts) {
      if (part.hitFlash > 0) part.hitFlash = Math.max(0, part.hitFlash - dt);
    }

    if (this.y < this.targetY) {
      this.y = Math.min(this.targetY, this.y + 42 * dt);
      return;
    }

    const patrolAmp =
      this.archetype === 'omega_core' ? 54 : this.phase === 3 ? 66 : this.phase === 2 ? 62 : 48;
    const patrolSpeed =
      this.archetype === 'hydra'
        ? this.phase === 3
          ? 1.38
          : this.phase === 2
            ? 1.05
            : 0.72
        : this.phase === 3
          ? 1.56
          : this.phase === 2
            ? 1.22
            : 0.78;
    if (!this.laser.locked) {
      this.x = LOGICAL_W / 2 + Math.sin(this.age * patrolSpeed) * patrolAmp;
    }

    if (this.phase === 1 && this.hp <= this.maxHp * phaseTwoThreshold) {
      this.phase = 2;
      this.shootTimer = 0.6;
      this.ringTimer = 1.6;
      this.laser.timer = 2.6;
      this.laser.firing = false;
      this.laser.locked = false;
    }
    if (this.phase === 2 && this.hp <= this.maxHp * phaseThreeThreshold) {
      this.phase = 3;
      this.shootTimer = 0.4;
      this.ringTimer = 1.0;
      this.laser.timer = Math.min(this.laser.timer, 1.9);
      this.laser.firing = false;
      this.laser.locked = false;
    }

    // Phase 2 & 3 Laser state machine (Hydra sweeps beam horizontally while firing!)
    if (this.phase >= 2) {
      if (!this.laser.locked) {
        this.laser.x = this.x;
      }
      this.laser.timer -= dt;
      if (!this.laser.firing && this.laser.timer <= 0.85) {
        this.laser.locked = true;
      }
      if (this.laser.firing && this.archetype === 'hydra') {
        this.laser.x += this.sweepDir * (this.phase === 3 ? 48 : 36) * dt;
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
          this.laser.timer = this.phase === 3 ? (this.archetype === 'omega_core' ? 2.0 : 2.3) : (this.archetype === 'omega_core' ? 2.6 : 3.1);
        }
      }
    }

    // Secondary ring bursts for Seraph (Phase 2) & Omega Core (Both Phases)
    if (
      this.phase === 3 ||
      this.archetype === 'omega_core' ||
      this.archetype === 'chrono_weaver' ||
      (this.archetype === 'seraph' && this.phase >= 2)
    ) {
      this.ringTimer -= dt;
      if (this.ringTimer <= 0) {
        this.ringTimer = this.phase === 3 ? 1.75 : this.phase === 2 ? 2.2 : 2.9;
        const count =
          this.archetype === 'omega_core'
            ? this.phase === 3
              ? 16
              : this.phase === 2
                ? 14
                : 10
            : this.phase === 3
              ? 12
              : 10;
        for (let i = 0; i < count; i++) {
          const b = enemyBullets.acquire();
          if (!b) break;
          const ang = (i / count) * Math.PI * 2 + this.ringAngle * 0.5;
          b.x = this.x;
          b.y = this.y + 6;
          b.vx = Math.cos(ang) * 90;
          b.vy = Math.sin(ang) * 90;
          b.r = 2.8;
          b.color =
            this.archetype === 'chrono_weaver'
              ? '#5eead4'
              : this.archetype === 'seraph'
                ? '#fde047'
                : '#f43f5e';
          b.core = '#ffffff';
          b.kind = this.archetype === 'seraph' ? 'fireball' : 'void_star';
          b.grazed = false;
        }
      }
    }

    // Primary attack patterns per archetype
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      if (this.archetype === 'seraph') {
        const aliveWings = this.subParts.filter((p) => p.alive);
        this.shootTimer = this.phase === 3 ? 0.5 : this.phase === 2 ? 0.65 : 0.85;
        for (const wing of aliveWings) {
          const pos = this.getSubPartWorldPos(wing);
          const dirs = this.phase === 3 ? [-0.28, -0.1, 0.1, 0.28] : this.phase === 2 ? [-0.22, 0, 0.22] : [-0.14, 0.14];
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
            b.kind = 'fireball';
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
          c.kind = 'needle';
          c.grazed = false;
        }
      } else if (this.archetype === 'hydra') {
        this.shootTimer = this.phase === 3 ? 0.48 : this.phase === 2 ? 0.62 : 0.82;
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
          b.kind = 'fang';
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
          b.kind = 'void_star';
          b.grazed = false;
        }
      } else if (this.archetype === 'omega_core') {
        this.shootTimer = this.phase === 3 ? 0.16 : this.phase === 2 ? 0.21 : 0.34;
        this.spiralAngle += this.phase === 3 ? 0.56 : this.phase === 2 ? 0.48 : 0.38;
        const arms = this.phase === 3 ? 4 : this.phase === 2 ? 3 : 2;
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
          b.kind = 'void_star';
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
            b.kind = 'fang';
            b.grazed = false;
          }
        } else {
          this.shootTimer = this.phase === 3 ? 0.19 : 0.25;
          this.spiralAngle += this.phase === 3 ? 0.5 : 0.42;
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
            b.kind = 'void_star';
            b.grazed = false;
          }
        }
      }
    }
  }

  private renderLasers(ctx: CanvasRenderingContext2D, y: number, pulse: boolean): void {
    if (this.phase < 2 || this.y < this.targetY) return;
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
      const emitY = y + 20;
      if (!this.laser.firing && this.laser.locked) {
        // 16-bit converging charge reticle + pulsing danger sightline
        const chargeR = Math.max(3, Math.min(12, Math.round(this.laser.timer * 14)));
        BackgroundFX.drawPixelOutlineCircle(ctx, lx, emitY, chargeR, this.config.beamMid);
        BackgroundFX.drawPixelFilledCircle(ctx, lx, emitY, pulse ? 5 : 3, '#ffffff');
        BackgroundFX.drawPixelFilledCircle(ctx, lx, emitY, pulse ? 3 : 2, this.config.beamMid);
        for (let ly = emitY + 6; ly < 400; ly += 10) {
          BackgroundFX.pRect(ctx, lx - 1, ly, 2, 5, pulse ? '#ffffff' : this.config.beamMid);
        }
      } else if (this.laser.firing) {
        // Surging 16-bit Arcade Mega-Beam with dark ink edges, plasma waves & emitter flare
        const hw = Math.floor(this.laser.width / 2);
        const beamH = 400 - emitY;
        BackgroundFX.pRect(ctx, lx - hw - 1, emitY, this.laser.width + 2, beamH, '#0a0816');
        BackgroundFX.pRect(ctx, lx - hw, emitY, this.laser.width, beamH, this.config.beamOuter);
        BackgroundFX.pRect(
          ctx,
          lx - hw + 2,
          emitY,
          Math.max(2, this.laser.width - 4),
          beamH,
          this.config.beamMid
        );
        // Animated surging plasma energy bands scrolling down the beam
        const scroll = Math.floor(this.age * 90) % 14;
        for (let ly = emitY + scroll; ly < 400; ly += 14) {
          BackgroundFX.pRect(ctx, lx - hw - 2, ly, 2, 6, this.config.beamMid);
          BackgroundFX.pRect(ctx, lx + hw, ly, 2, 6, this.config.beamMid);
          BackgroundFX.pRect(ctx, lx - hw + 3, ly + 2, Math.max(2, this.laser.width - 6), 3, '#ffffff');
        }
        // Hot white inner core
        BackgroundFX.pRect(ctx, lx - (pulse ? 2 : 1), emitY, pulse ? 4 : 2, beamH, '#ffffff');
        // Blazing emitter orb at boss mouth/wing
        BackgroundFX.drawPixelFilledCircle(ctx, lx, emitY, hw + (pulse ? 3 : 1), this.config.beamOuter);
        BackgroundFX.drawPixelFilledCircle(ctx, lx, emitY, Math.max(3, hw - 1), this.config.beamMid);
        BackgroundFX.drawPixelFilledCircle(ctx, lx, emitY, pulse ? 4 : 2, '#ffffff');
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);
    const flash = this.hitFlash > 0;
    const pulse = Math.floor(this.age * 12) % 2 === 0;
    const frame = Math.floor(this.age * 6) % 2;
    const wave = Math.floor(Math.sin(this.age * 5) * 3);
    const hpRatio = Math.max(0, this.hp / Math.max(1, this.maxHp));

    this.renderLasers(ctx, y, pulse);
    BackgroundFX.drawPixelShadow(ctx, x + 4, y + 29, 36, 9);

    // Ambient under-boss energy halo for crisp separation over terrain (v4.13.0)
    BackgroundFX.drawPixelOutlineCircle(
      ctx,
      x,
      y,
      this.archetype === 'omega_core' ? 34 : 28,
      'rgba(103, 232, 249, 0.22)'
    );

    // Phase 2 Overload / Phase 3 Enraged Core Aura (v4.13.0)
    if (this.phase >= 2) {
      const baseR = this.archetype === 'omega_core' ? 37 : 31;
      const auraR = baseR + (pulse ? 2 : 0);
      if (this.phase === 3) {
        // Phase 3: double counter-rotating crimson-gold desperation flare + 6 embers
        BackgroundFX.drawPixelOutlineCircle(ctx, x, y, auraR + 3, pulse ? '#ef4444' : '#991b1b');
        BackgroundFX.drawPixelOutlineCircle(ctx, x, y, auraR, pulse ? '#fde047' : '#f43f5e');
        BackgroundFX.drawPixelOutlineCircle(ctx, x, y, auraR - 4, '#ffffff');
        for (let i = 0; i < 6; i++) {
          const ang = -this.age * 4.8 + (i * Math.PI) / 3;
          const sx = Math.floor(x + Math.cos(ang) * (auraR + 3));
          const sy = Math.floor(y + Math.sin(ang) * (auraR + 3));
          BackgroundFX.pRect(ctx, sx - 2, sy - 2, 4, 4, '#0a0816');
          BackgroundFX.pRect(ctx, sx - 1, sy - 1, 2, 2, i % 2 === 0 ? '#fde047' : '#ef4444');
        }
      } else {
        BackgroundFX.drawPixelOutlineCircle(ctx, x, y, auraR, pulse ? '#f43f5e' : '#b91c1c');
        BackgroundFX.drawPixelOutlineCircle(ctx, x, y, auraR - 3, '#fde047');
        for (let i = 0; i < 4; i++) {
          const ang = this.age * 3.6 + (i * Math.PI) / 2;
          const sx = Math.floor(x + Math.cos(ang) * auraR);
          const sy = Math.floor(y + Math.sin(ang) * auraR);
          BackgroundFX.pRect(ctx, sx - 1, sy - 1, 2, 2, i % 2 === 0 ? '#fde047' : '#ffffff');
        }
      }
    }

    if (this.archetype === 'seraph') {
      // W10 BOSS: SOLAR PHOENIX — Blazing cosmic bird kaiju with solar corona & feathered fire wings
      const coronaR = 23 + (pulse ? 2 : 0);
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y - 2, coronaR, this.phase >= 2 ? (this.phase === 3 ? '#ef4444' : '#f43f5e') : '#f59e0b');
      // Twin blazing tail ember plumes
      BackgroundFX.pRect(ctx, x - 5 + (pulse ? 1 : -1), y - 24, 10, 4, '#ea580c');
      BackgroundFX.pRect(ctx, x - 3, y - 28 - (pulse ? 2 : 0), 6, 5, '#f59e0b');
      BackgroundFX.pRect(ctx, x - 1, y - 31 - (pulse ? 2 : 0), 2, 4, '#fde047');

      for (const wing of this.subParts) {
        if (!wing.alive) continue;
        const pos = this.getSubPartWorldPos(wing);
        const wx = Math.floor(pos.x);
        const wy = Math.floor(pos.y) + wave;
        const wFlash = wing.hitFlash > 0;
        const isRight = wing.id === 'right';
        // Wingtip ember spark trail
        BackgroundFX.pRect(ctx, wx + (isRight ? 10 : -12), wy + (pulse ? 5 : 3), 2, 2, '#fde047');
        drawMonsterSprite(ctx, 'boss_phoenix_wing', wx, wy, frame, wFlash, isRight);

        const wRatio = Math.max(0, wing.hp / wing.maxHp);
        BackgroundFX.pRect(ctx, wx - 11, wy - 17, 22, 4, '#0a0816');
        BackgroundFX.pRect(ctx, wx - 10, wy - 16, 20, 2, '#1e1b4b');
        BackgroundFX.pRect(ctx, wx - 10, wy - 16, Math.max(1, Math.round(20 * wRatio)), 2, wRatio < 0.35 ? '#f43f5e' : '#fde047');
      }

      drawMonsterSprite(ctx, 'boss_phoenix_body', x, y, frame, flash);
    } else if (this.archetype === 'hydra') {
      // W15 BOSS: VOID HYDRA — 3-headed venomous space serpent kaiju with spiked necks & glowing sacs
      for (const head of this.subParts) {
        if (!head.alive) continue;
        const pos = this.getSubPartWorldPos(head);
        const hx = Math.floor(pos.x);
        const hy = Math.floor(pos.y);
        for (let s = 1; s <= 4; s++) {
          const t = s / 5;
          const nx = Math.floor(x + (hx - x) * t);
          const ny = Math.floor(y + (hy - y) * t);
          BackgroundFX.drawPixelFilledCircle(ctx, nx, ny, 5, '#0a0816');
          BackgroundFX.drawPixelFilledCircle(ctx, nx, ny, 4, '#581c87');
          BackgroundFX.pRect(ctx, nx - 2, ny - 2, 3, 2, '#a855f7');
          // Dorsal spine spike + pulsing toxic venom sac
          BackgroundFX.pRect(ctx, nx, ny - 5, 1, 2, '#d8b4fe');
          if (s % 2 === 0) {
            BackgroundFX.pRect(ctx, nx - 1, ny, 2, 2, pulse ? '#bef264' : '#4ade80');
          }
        }
        const hFlash = head.hitFlash > 0;
        drawMonsterSprite(ctx, 'boss_hydra_head', hx, hy, 0, hFlash);

        const hRatio = Math.max(0, head.hp / head.maxHp);
        BackgroundFX.pRect(ctx, hx - 10, hy - 15, 20, 4, '#0a0816');
        BackgroundFX.pRect(ctx, hx - 9, hy - 14, 18, 2, '#1e1b4b');
        BackgroundFX.pRect(ctx, hx - 9, hy - 14, Math.max(1, Math.round(18 * hRatio)), 2, hRatio < 0.35 ? '#f43f5e' : '#4ade80');
      }

      drawMonsterSprite(ctx, 'boss_hydra_body', x, y, frame, flash);
    } else if (this.archetype === 'omega_core') {
      // W20+ BOSS: ELDRITCH OVERLORD — Cosmic demon eyeball + dual counter-rotating rune rings & watcher eyes
      const outerR = this.phase === 3 ? 38 : this.phase === 2 ? 35 : 31;
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, outerR, this.phase >= 2 ? (this.phase === 3 ? '#ef4444' : '#f43f5e') : '#7e22ce');
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, 23, this.phase >= 2 ? '#fde047' : '#a855f7');

      // 4 orbiting armored watcher-eye sprites
      for (let i = 0; i < 4; i++) {
        const a = this.ringAngle + (i * Math.PI) / 2;
        const ax = Math.floor(x + Math.cos(a) * outerR);
        const ay = Math.floor(y + Math.sin(a) * outerR);
        drawMonsterSprite(ctx, 'boss_watcher_eye', ax, ay, 0, flash);
      }
      // 4 inner counter-rotating crimson fangs
      for (let i = 0; i < 4; i++) {
        const a = -this.ringAngle * 1.45 + (i * Math.PI) / 2;
        const ix = Math.floor(x + Math.cos(a) * 23);
        const iy = Math.floor(y + Math.sin(a) * 23);
        BackgroundFX.pRect(ctx, ix - 3, iy - 3, 6, 6, '#0a0816');
        BackgroundFX.pRect(ctx, ix - 2, iy - 2, 4, 4, '#f43f5e');
        BackgroundFX.pRect(ctx, ix - 1, iy - 1, 2, 2, pulse ? '#ffffff' : '#fde047');
      }

      drawMonsterSprite(ctx, 'boss_eldritch_body', x, y, frame, flash);
    } else if (this.archetype === 'chrono_weaver') {
      // W25+ BOSS: CHRONO WEAVER (v4.13.0) — Ornate 16-bit celestial clockwork hourglass kaiju
      const dialR = this.phase === 3 ? 38 : this.phase === 2 ? 34 : 30;
      const accent = this.phase === 3 ? '#ef4444' : this.phase === 2 ? '#fde047' : '#2dd4bf';
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, dialR, accent);
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, 22, this.phase === 3 ? '#f43f5e' : '#0f766e');
      // 12 clock-face tick marks around outer celestial ring
      for (let i = 0; i < 12; i++) {
        const ta = (i * Math.PI) / 6;
        const tx = Math.floor(x + Math.cos(ta) * (dialR - 3));
        const ty = Math.floor(y + Math.sin(ta) * (dialR - 3));
        BackgroundFX.pRect(ctx, tx - 1, ty - 1, 2, 2, i % 3 === 0 ? '#fde047' : '#5eead4');
      }
      // 6 counter-orbiting diamond rune satellites
      for (let i = 0; i < 6; i++) {
        const a = this.ringAngle * (i % 2 === 0 ? 1 : -1.2) + (i * Math.PI) / 3;
        const nx = Math.floor(x + Math.cos(a) * dialR);
        const ny = Math.floor(y + Math.sin(a) * dialR);
        BackgroundFX.pRect(ctx, nx - 1, ny - 5, 2, 10, '#0a0816');
        BackgroundFX.pRect(ctx, nx - 5, ny - 1, 10, 2, '#0a0816');
        BackgroundFX.pRect(ctx, nx - 3, ny - 3, 6, 6, '#0a0816');
        BackgroundFX.pRect(ctx, nx - 2, ny - 2, 4, 4, i % 2 === 0 ? '#2dd4bf' : '#fde047');
        BackgroundFX.pRect(ctx, nx - 1, ny - 1, 2, 2, pulse ? '#ffffff' : accent);
      }
      // Rotating pixel clock hands behind the hourglass frame
      const handAng = this.age * (this.phase === 3 ? 4.2 : 2.1);
      for (let s = 1; s <= 4; s++) {
        const hx = Math.floor(x + Math.cos(handAng) * (s * 4));
        const hy = Math.floor(y + Math.sin(handAng) * (s * 4));
        BackgroundFX.pRect(ctx, hx - 1, hy - 1, 2, 2, '#fef08a');
        const hx2 = Math.floor(x + Math.cos(-handAng * 0.5) * (s * 3));
        const hy2 = Math.floor(y + Math.sin(-handAng * 0.5) * (s * 3));
        BackgroundFX.pRect(ctx, hx2, hy2, 2, 2, '#5eead4');
      }
      // Ornate octagonal brass & teal hourglass core
      BackgroundFX.pRect(ctx, x - 14, y - 16, 28, 32, '#0a0816');
      BackgroundFX.pRect(ctx, x - 12, y - 15, 24, 30, flash ? '#ffffff' : '#115e59');
      // Brass crown & base caps with specular highlights
      BackgroundFX.pRect(ctx, x - 13, y - 16, 26, 5, '#0a0816');
      BackgroundFX.pRect(ctx, x - 12, y - 15, 24, 3, '#f59e0b');
      BackgroundFX.pRect(ctx, x - 11, y - 15, 22, 1, '#fef08a');
      BackgroundFX.pRect(ctx, x - 13, y + 11, 26, 5, '#0a0816');
      BackgroundFX.pRect(ctx, x - 12, y + 12, 24, 3, '#d97706');
      BackgroundFX.pRect(ctx, x - 11, y + 12, 22, 1, '#fde047');
      // Twin-pyramid sandglass interior + animated falling sand stream
      BackgroundFX.pRect(ctx, x - 9, y - 11, 18, 6, '#0f0c24');
      BackgroundFX.pRect(ctx, x - 6, y - 5, 12, 4, '#0f0c24');
      BackgroundFX.pRect(ctx, x - 2, y - 1, 4, 2, pulse ? '#ffffff' : '#fde047');
      BackgroundFX.pRect(ctx, x - 6, y + 1, 12, 4, '#0f0c24');
      BackgroundFX.pRect(ctx, x - 9, y + 5, 18, 6, '#0f0c24');
      BackgroundFX.pRect(ctx, x - 7, y - 10, 14, 3, this.phase === 3 ? '#f43f5e' : '#5eead4');
      BackgroundFX.pRect(ctx, x - 4, y - 7, 8, 2, '#99f6e4');
      BackgroundFX.pRect(ctx, x - 7, y + 7, 14, 3, '#fde047');
      BackgroundFX.pRect(ctx, x - 1, y + (frame * 2), 2, 3, '#fef9c3');
    } else {
      // W5 BOSS: ABYSSAL KRAKEN — Deep-space squid kaiju with 6 articulated 5-segment bioluminescent tentacles
      const tentacles: readonly [number, number, number][] = [
        [-27, 6, 0.0],
        [-17, 13, 1.1],
        [-8, 16, 2.2],
        [8, 16, 3.3],
        [17, 13, 4.4],
        [27, 6, 5.5],
      ];
      for (const [ox, oy, ph] of tentacles) {
        const side = ox < 0 ? -1 : 1;
        for (let seg = 0; seg < 5; seg++) {
          const sway = Math.round(Math.sin(this.age * 5.4 + ph + seg * 0.8) * (2 + seg * 1.25));
          const sx = x + ox + sway + side * seg;
          const sy = y + oy + seg * 4;
          const rad = Math.max(2, 4 - Math.floor(seg / 2));
          BackgroundFX.drawPixelFilledCircle(ctx, sx, sy, rad + 1, '#0a0816');
          BackgroundFX.drawPixelFilledCircle(
            ctx,
            sx,
            sy,
            rad,
            flash ? '#ffffff' : seg < 2 ? '#312e81' : seg < 4 ? '#4f46e5' : '#6366f1'
          );
          // Bioluminescent suction cup / Phase 2 bio-lightning tip
          if (seg >= 1) {
            const cupCol =
              seg === 4 && this.phase >= 2
                ? pulse
                  ? '#ffffff'
                  : '#fde047'
                : this.phase >= 2
                  ? '#f43f5e'
                  : '#67e8f9';
            BackgroundFX.pRect(ctx, sx - (side > 0 ? 1 : 0), sy, 2, 1, cupCol);
          }
        }
      }

      drawMonsterSprite(ctx, 'boss_kraken_body', x, y, frame, flash);
    }

    // Hull breakdown sparks when boss drops below 50% HP
    if (hpRatio < 0.5) {
      const sparkTick = Math.floor(this.age * 16);
      const sOffX = ((sparkTick * 13) % 30) - 15;
      const sOffY = ((sparkTick * 7) % 18) - 9;
      BackgroundFX.pRect(ctx, x + sOffX, y + sOffY, 2, 2, pulse ? '#ffffff' : '#fde047');
      if (hpRatio < 0.25) {
        const sOffX2 = (((sparkTick + 5) * 17) % 32) - 16;
        const sOffY2 = (((sparkTick + 3) * 11) % 18) - 9;
        BackgroundFX.pRect(ctx, x + sOffX2, y + sOffY2, 2, 2, '#f43f5e');
      }
    }

    // Upgraded 16-Bit Arcade Boss HP Gauge (Crest + Delayed Damage Trail + 50% Phase Notch + P2 Tag)
    const barW = 160;
    const bx = Math.floor((LOGICAL_W - barW) / 2) + 5;
    const by = 9;

    // 7x7 Boss Skull Crest emblem on left of HP bar
    const ex = bx - 11;
    const ey = by - 1;
    BackgroundFX.pRect(ctx, ex, ey, 9, 9, '#0a0816');
    BackgroundFX.pRect(ctx, ex + 1, ey + 1, 7, 7, this.phase >= 2 ? (this.phase === 3 ? '#ef4444' : '#f43f5e') : '#f59e0b');
    BackgroundFX.pRect(ctx, ex + 2, ey + 2, 5, 4, '#f8fafc');
    BackgroundFX.pRect(ctx, ex + 2, ey + 3, 1, 1, '#0a0816');
    BackgroundFX.pRect(ctx, ex + 6, ey + 3, 1, 1, '#0a0816');
    BackgroundFX.pRect(ctx, ex + 3, ey + 6, 3, 1, '#cbd5e1');

    // Outer beveled frame
    BackgroundFX.pRect(ctx, bx - 2, by - 2, barW + 4, 11, '#0a0816');
    BackgroundFX.pRect(ctx, bx - 1, by - 1, barW + 2, 9, this.phase >= 2 ? (this.phase === 3 ? '#ef4444' : '#f43f5e') : '#6f6a99');
    BackgroundFX.pRect(ctx, bx, by, barW, 7, '#121026');

    // Delayed damage trail bar (Street Fighter / Shmup style)
    const trailW = Math.round(barW * this.hpTrailRatio);
    const fillW = Math.round(barW * hpRatio);
    if (trailW > fillW) {
      BackgroundFX.pRect(ctx, bx + fillW, by, trailW - fillW, 7, '#fef08a');
    }

    // 3-tone shaded active HP fill
    if (fillW > 0) {
      BackgroundFX.pRect(ctx, bx, by, fillW, 7, this.phase >= 2 ? (this.phase === 3 ? '#ef4444' : '#f43f5e') : this.config.trim);
      BackgroundFX.pRect(ctx, bx, by, fillW, 2, '#ffffff');
      BackgroundFX.pRect(ctx, bx, by + 5, fillW, 2, '#0a0816');
    }

    // 50% Phase 2 threshold notch
    const midX = bx + Math.floor(barW / 2);
    BackgroundFX.pRect(ctx, midX, by - 1, 2, 9, '#0a0816');
    BackgroundFX.pRect(ctx, midX, by, 1, 7, '#fde047');

    // Boss Name + Phase Tag
    const titleLabel = this.phase === 3 ? `${this.name} [P3]` : this.phase === 2 ? `${this.name} [P2]` : this.name;
    PixelFont.drawCentered(
      ctx,
      titleLabel,
      LOGICAL_W / 2,
      by + 14,
      this.phase === 3 ? (pulse ? '#fde047' : '#ef4444') : this.phase === 2 ? (pulse ? '#fde047' : '#f43f5e') : '#fde047',
      1,
      '#0a0816'
    );
  }
}
