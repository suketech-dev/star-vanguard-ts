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
    const tierScale = 1 + Math.max(0, cfg.tier - 1) * 0.45;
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
            b.kind = 'void_star';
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

    this.renderLasers(ctx, y, pulse);
    BackgroundFX.drawPixelShadow(ctx, x + 4, y + 28, 34, 9);

    if (this.archetype === 'seraph') {
      // W10 BOSS: SOLAR PHOENIX — Blazing cosmic bird kaiju with destructible feathered fire wings
      // Animated tail ember sparks
      BackgroundFX.pRect(ctx, x - 3 + (pulse ? 1 : -1), y - 24, 6, 4, '#ea580c');
      BackgroundFX.pRect(ctx, x - 1, y - 27 - (pulse ? 2 : 0), 2, 4, '#fde047');

      for (const wing of this.subParts) {
        if (!wing.alive) continue;
        const pos = this.getSubPartWorldPos(wing);
        const wx = Math.floor(pos.x);
        const wy = Math.floor(pos.y) + wave;
        const wFlash = wing.hitFlash > 0;
        const isRight = wing.id === 'right';
        drawMonsterSprite(ctx, 'boss_phoenix_wing', wx, wy, frame, wFlash, isRight);

        const wRatio = Math.max(0, wing.hp / wing.maxHp);
        BackgroundFX.pRect(ctx, wx - 10, wy - 16, 20, 3, '#0a0816');
        BackgroundFX.pRect(ctx, wx - 9, wy - 15, Math.max(1, Math.round(18 * wRatio)), 1, '#fde047');
      }

      drawMonsterSprite(ctx, 'boss_phoenix_body', x, y, frame, flash);
    } else if (this.archetype === 'hydra') {
      // W15 BOSS: VOID HYDRA — 3-headed venomous space serpent kaiju
      for (const head of this.subParts) {
        if (!head.alive) continue;
        const pos = this.getSubPartWorldPos(head);
        const hx = Math.floor(pos.x);
        const hy = Math.floor(pos.y);
        // Overlapping scaly serpent neck rings
        for (let s = 1; s <= 4; s++) {
          const t = s / 5;
          const nx = Math.floor(x + (hx - x) * t);
          const ny = Math.floor(y + (hy - y) * t);
          BackgroundFX.drawPixelFilledCircle(ctx, nx, ny, 5, '#0a0816');
          BackgroundFX.drawPixelFilledCircle(ctx, nx, ny, 4, '#581c87');
          BackgroundFX.pRect(ctx, nx - 2, ny - 2, 3, 2, '#a855f7');
          if (s % 2 === 0) BackgroundFX.pRect(ctx, nx, ny, 2, 2, '#4ade80');
        }
        const hFlash = head.hitFlash > 0;
        drawMonsterSprite(ctx, 'boss_hydra_head', hx, hy, 0, hFlash);

        const hRatio = Math.max(0, head.hp / head.maxHp);
        BackgroundFX.pRect(ctx, hx - 9, hy - 14, 18, 3, '#0a0816');
        BackgroundFX.pRect(ctx, hx - 8, hy - 13, Math.max(1, Math.round(16 * hRatio)), 1, '#4ade80');
      }

      drawMonsterSprite(ctx, 'boss_hydra_body', x, y, frame, flash);
    } else if (this.archetype === 'omega_core') {
      // W20+ BOSS: ELDRITCH OVERLORD — Giant cosmic demon eyeball + orbiting watcher eyes & crimson fangs
      const outerR = this.phase === 2 ? 34 : 30;
      BackgroundFX.drawPixelOutlineCircle(ctx, x, y, outerR, this.phase === 2 ? '#f43f5e' : '#581c87');

      // 4 orbiting armored watcher-eye sprites
      for (let i = 0; i < 4; i++) {
        const a = this.ringAngle + (i * Math.PI) / 2;
        const ax = Math.floor(x + Math.cos(a) * outerR);
        const ay = Math.floor(y + Math.sin(a) * outerR);
        drawMonsterSprite(ctx, 'boss_watcher_eye', ax, ay, 0, flash);
      }
      // 4 inner counter-rotating crimson fangs
      for (let i = 0; i < 4; i++) {
        const a = -this.ringAngle * 1.4 + (i * Math.PI) / 2;
        const ix = Math.floor(x + Math.cos(a) * 23);
        const iy = Math.floor(y + Math.sin(a) * 23);
        BackgroundFX.pRect(ctx, ix - 3, iy - 3, 6, 6, '#0a0816');
        BackgroundFX.pRect(ctx, ix - 2, iy - 2, 4, 4, '#f43f5e');
        BackgroundFX.pRect(ctx, ix - 1, iy - 1, 2, 2, '#fde047');
      }

      drawMonsterSprite(ctx, 'boss_eldritch_body', x, y, frame, flash);
    } else {
      // W5 BOSS: ABYSSAL KRAKEN — Deep-space squid kaiju with 6 articulated waving tentacles & suction cups
      const tentacles: readonly [number, number, number][] = [
        [-26, 6, 0.0],
        [-17, 13, 1.1],
        [-8, 16, 2.2],
        [8, 16, 3.3],
        [17, 13, 4.4],
        [26, 6, 5.5],
      ];
      for (const [ox, oy, ph] of tentacles) {
        const side = ox < 0 ? -1 : 1;
        for (let seg = 0; seg < 4; seg++) {
          const sway = Math.round(Math.sin(this.age * 5.2 + ph + seg * 0.85) * (2 + seg * 1.2));
          const sx = x + ox + sway + side * seg;
          const sy = y + oy + seg * 5;
          const rad = Math.max(2, 4 - Math.floor(seg / 2));
          BackgroundFX.drawPixelFilledCircle(ctx, sx, sy, rad + 1, '#0a0816');
          BackgroundFX.drawPixelFilledCircle(ctx, sx, sy, rad, flash ? '#ffffff' : seg < 2 ? '#3730a3' : '#4f46e5');
          // Glowing cyan/pink suction cup dot
          if (seg >= 1) {
            BackgroundFX.pRect(ctx, sx - (side > 0 ? 1 : 0), sy, 2, 1, this.phase === 2 ? '#fde047' : '#38bdf8');
          }
        }
      }

      drawMonsterSprite(ctx, 'boss_kraken_body', x, y, frame, flash);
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
