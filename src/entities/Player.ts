import { getShipConfig, getShipMasteryBonus, type ShipId } from '../data/ships';
import type { UpgradesState } from '../data/upgrades';
import type { ObjectPool } from '../engine/ObjectPool';
import { BackgroundFX } from '../systems/BackgroundFX';
import { LOGICAL_H, LOGICAL_W, WEAPON_TIERS } from '../types';
import type { PlayerBullet } from './Projectile';

export interface FireOptions {
  overdrive?: boolean;
  pierce?: number;
  repairPodEx?: boolean;
}

export class Player {
  public x = LOGICAL_W / 2;
  public y = LOGICAL_H - 68;
  public readonly speed = 152;
  public hitboxR = 3.5; // Fair arcade core hitbox (2.5 for Phantom, 4.0 for Titan)
  public readonly bodyR = 11;

  public shipId: ShipId = 'vanguard';
  public masteryLevel = 0;
  public hp = 3;
  public maxHp = 3;
  public weaponLevel = 1;
  public weaponUpgradeLevel = 0;
  public gearDmgMult = 1.0;
  public shield = false;
  public bombs = 2;
  public invulnTimer = 0;
  public fireCooldown = 0;
  public droneFireCooldown = 0;
  public overclockTimer = 0;
  public muzzleTimer = 0;
  public thrustTick = 0;
  public bankTilt = 0;
  private afterimages: Array<{ x: number; y: number }> = [];

  reset(
    upgrades?: UpgradesState,
    shipId: ShipId = 'vanguard',
    masteryLevel = 0,
    gearHpDelta = 0,
    gearDmgMult = 1.0
  ): void {
    const ship = getShipConfig(shipId);
    this.shipId = ship.id;
    this.masteryLevel = Math.max(0, Math.min(5, Math.floor(masteryLevel)));
    this.hitboxR = ship.hitboxR;
    this.x = LOGICAL_W / 2;
    this.y = LOGICAL_H - 68;
    this.maxHp = Math.max(1, 3 + (upgrades?.hull ?? 0) + ship.hpBonus + gearHpDelta);
    this.hp = this.maxHp;
    this.gearDmgMult = Math.max(0.5, gearDmgMult);
    this.weaponUpgradeLevel = Math.max(0, Math.floor(upgrades?.weapon ?? 0));
    this.weaponLevel = Math.min(4, 1 + this.weaponUpgradeLevel);
    this.shield = false;
    this.bombs = Math.min(7, 2 + (upgrades?.emp ?? 0) + ship.empBonus);
    this.invulnTimer = 0;
    this.fireCooldown = 0;
    this.droneFireCooldown = 0;
    this.overclockTimer = 0;
    this.muzzleTimer = 0;
    this.thrustTick = 0;
    this.bankTilt = 0;
    this.afterimages = [];
  }

  move(dx: number, dy: number): void {
    const prevX = this.x;
    const prevY = this.y;
    this.x = Math.max(14, Math.min(LOGICAL_W - 14, this.x + dx));
    this.y = Math.max(44, Math.min(LOGICAL_H - 22, this.y + dy));
    if (Math.abs(dx) > 0.35) {
      this.bankTilt = Math.max(-1, Math.min(1, dx * 0.35));
    }
    if (this.shipId === 'phantom' && Math.hypot(this.x - prevX, this.y - prevY) > 2.2) {
      this.afterimages.unshift({ x: prevX, y: prevY });
      if (this.afterimages.length > 2) this.afterimages.pop();
    }
  }

  updateTimers(dt: number): void {
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.droneFireCooldown > 0) {
      this.droneFireCooldown = Math.max(0, this.droneFireCooldown - dt);
    }
    if (this.overclockTimer > 0) {
      this.overclockTimer = Math.max(0, this.overclockTimer - dt);
    }
    if (this.muzzleTimer > 0) this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    this.bankTilt *= Math.max(0, 1 - dt * 10);
    if (Math.abs(this.bankTilt) < 0.05) this.bankTilt = 0;
    if (this.afterimages.length > 0 && Math.floor(this.thrustTick * 30) % 2 === 0) {
      this.afterimages.pop();
    }
    this.thrustTick += dt;
  }

  /**
   * Fires weapon pattern according to selected ship, mastery bonus, weapon tier (1..4), T5 Overclock & Graze Overdrive.
   */
  tryFire(pool: ObjectPool<PlayerBullet>, options?: FireOptions): boolean {
    if (this.fireCooldown > 0) return false;
    const lvl = this.weaponLevel;
    const overdrive = options?.overdrive === true;
    const pierce = Math.max(0, options?.pierce ?? 0);
    const overclock = lvl >= 4 && this.overclockTimer > 0;
    const mastery = getShipMasteryBonus(this.shipId, this.masteryLevel);

    let baseCooldown =
      overclock ? 0.095 : lvl >= 4 ? 0.11 : lvl === 3 ? 0.125 : lvl === 2 ? 0.135 : 0.15;
    if (this.shipId === 'phantom') baseCooldown *= 0.92;
    else if (this.shipId === 'titan') baseCooldown *= 1.12;
    else if (this.shipId === 'nova') baseCooldown *= 0.96;
    baseCooldown *= mastery.rofMult;
    if (overdrive) baseCooldown *= 0.74;
    this.fireCooldown = baseCooldown;
    this.muzzleTimer = 0.06;

    const weaponOverclockBonus = Math.max(0, this.weaponUpgradeLevel - 3) * 0.15;
    const dmgBonus = (overdrive ? 0.25 : 0) + mastery.dmgBonus + weaponOverclockBonus;

    const spawnBullet = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      dmg: number,
      color: string,
      core: string,
      kind: PlayerBullet['kind'] = 'plasma',
      homing = false,
      r = 3
    ) => {
      const b = pool.acquire();
      if (!b) return;
      b.x = x;
      b.y = y;
      b.vx = vx;
      b.vy = vy;
      b.dmg = (dmg + dmgBonus) * this.gearDmgMult;
      b.color = overdrive ? '#fde047' : color;
      b.core = overdrive ? '#ffffff' : core;
      b.kind = kind;
      b.homing = homing;
      b.r = r;
      b.pierceLeft = pierce;
      b.lastHitEnemy = null;
    };

    const px = this.x;
    const py = this.y - 10;

    if (this.shipId === 'nova') {
      if (lvl === 1) {
        spawnBullet(px - 4, py - 2, -14, -360, 1.05, '#c084fc', '#ffffff', 'plasma', false, 3.0);
        spawnBullet(px + 4, py - 2, 14, -360, 1.05, '#c084fc', '#ffffff', 'plasma', false, 3.0);
      } else if (lvl === 2) {
        spawnBullet(px, py - 4, 0, -400, 1.3, '#f472b6', '#ffffff', 'laser', false, 3.1);
        spawnBullet(px - 8, py, -34, -350, 0.95, '#c084fc', '#f5d0fe', 'plasma', false, 2.8);
        spawnBullet(px + 8, py, 34, -350, 0.95, '#c084fc', '#f5d0fe', 'plasma', false, 2.8);
      } else if (lvl === 3) {
        spawnBullet(px - 3, py - 4, 0, -420, 1.35, '#f472b6', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px + 3, py - 4, 0, -420, 1.35, '#f472b6', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px - 10, py + 2, -52, -350, 1.0, '#c084fc', '#f5d0fe', 'plasma', false, 2.8);
        spawnBullet(px + 10, py + 2, 52, -350, 1.0, '#c084fc', '#f5d0fe', 'plasma', false, 2.8);
      } else {
        spawnBullet(px - 4, py - 5, 0, -440, 1.45, '#f472b6', '#ffffff', 'laser', false, 3.3);
        spawnBullet(px + 4, py - 5, 0, -440, 1.45, '#f472b6', '#ffffff', 'laser', false, 3.3);
        spawnBullet(px - 10, py + 1, -48, -370, 1.1, '#c084fc', '#ffffff', 'plasma', false, 2.9);
        spawnBullet(px + 10, py + 1, 48, -370, 1.1, '#c084fc', '#ffffff', 'plasma', false, 2.9);
        spawnBullet(px - 14, py + 5, -86, -210, 1.55, '#e879f9', '#ffffff', 'missile', true, 3.4);
        spawnBullet(px + 14, py + 5, 86, -210, 1.55, '#e879f9', '#ffffff', 'missile', true, 3.4);
        if (overclock) {
          spawnBullet(px, py - 8, 0, -460, 1.8, '#fde047', '#ffffff', 'laser', false, 3.5);
          spawnBullet(px - 15, py - 1, -24, -410, 1.25, '#67e8f9', '#ffffff', 'laser', false, 2.8);
          spawnBullet(px + 15, py - 1, 24, -410, 1.25, '#67e8f9', '#ffffff', 'laser', false, 2.8);
        }
      }
      return true;
    }

    if (this.shipId === 'phantom') {
      if (lvl === 1) {
        spawnBullet(px, py - 2, 0, -410, 1.2, '#67e8f9', '#ffffff', 'laser', false, 2.8);
      } else if (lvl === 2) {
        spawnBullet(px - 3, py - 2, 0, -420, 1.15, '#67e8f9', '#ffffff', 'laser', false, 2.8);
        spawnBullet(px + 3, py - 2, 0, -420, 1.15, '#67e8f9', '#ffffff', 'laser', false, 2.8);
      } else if (lvl === 3) {
        spawnBullet(px, py - 4, 0, -440, 1.35, '#a855f7', '#ffffff', 'laser', false, 3.0);
        spawnBullet(px - 5, py, 0, -420, 1.05, '#67e8f9', '#e0f2fe', 'laser', false, 2.6);
        spawnBullet(px + 5, py, 0, -420, 1.05, '#67e8f9', '#e0f2fe', 'laser', false, 2.6);
      } else {
        spawnBullet(px - 3, py - 4, 0, -450, 1.5, '#c084fc', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px + 3, py - 4, 0, -450, 1.5, '#c084fc', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px - 8, py, -16, -420, 1.1, '#67e8f9', '#ffffff', 'laser', false, 2.6);
        spawnBullet(px + 8, py, 16, -420, 1.1, '#67e8f9', '#ffffff', 'laser', false, 2.6);
        if (overclock) {
          spawnBullet(px - 12, py + 2, -28, -430, 1.25, '#fde047', '#ffffff', 'laser', false, 2.8);
          spawnBullet(px + 12, py + 2, 28, -430, 1.25, '#fde047', '#ffffff', 'laser', false, 2.8);
        }
      }
      return true;
    }

    if (this.shipId === 'titan') {
      if (lvl === 1) {
        spawnBullet(px - 5, py, -10, -300, 0.8, '#f59e0b', '#fef08a', 'plasma', false, 3.2);
        spawnBullet(px + 5, py, 10, -300, 0.8, '#f59e0b', '#fef08a', 'plasma', false, 3.2);
      } else if (lvl === 2) {
        spawnBullet(px - 7, py, -14, -310, 0.95, '#f59e0b', '#fef08a', 'plasma', false, 3.2);
        spawnBullet(px + 7, py, 14, -310, 0.95, '#f59e0b', '#fef08a', 'plasma', false, 3.2);
        spawnBullet(px, py - 2, 0, -210, 1.4, '#4ade80', '#ffffff', 'missile', true, 3.5);
      } else if (lvl === 3) {
        spawnBullet(px - 6, py, -18, -320, 1.05, '#fde047', '#ffffff', 'plasma', false, 3.2);
        spawnBullet(px + 6, py, 18, -320, 1.05, '#fde047', '#ffffff', 'plasma', false, 3.2);
        spawnBullet(px - 13, py + 4, -84, -200, 1.45, '#4ade80', '#ffffff', 'missile', true, 3.5);
        spawnBullet(px + 13, py + 4, 84, -200, 1.45, '#4ade80', '#ffffff', 'missile', true, 3.5);
      } else {
        spawnBullet(px, py - 3, 0, -350, 1.5, '#fde047', '#ffffff', 'laser', false, 3.4);
        spawnBullet(px - 9, py + 2, -48, -320, 1.05, '#f59e0b', '#fef08a', 'plasma', false, 3.0);
        spawnBullet(px + 9, py + 2, 48, -320, 1.05, '#f59e0b', '#fef08a', 'plasma', false, 3.0);
        spawnBullet(px - 14, py + 5, -95, -195, 1.85, '#4ade80', '#ffffff', 'missile', true, 3.6);
        spawnBullet(px + 14, py + 5, 95, -195, 1.85, '#4ade80', '#ffffff', 'missile', true, 3.6);
        if (overclock) {
          spawnBullet(px - 15, py, -42, -230, 1.65, '#67e8f9', '#fef08a', 'missile', true, 3.4);
          spawnBullet(px + 15, py, 42, -230, 1.65, '#67e8f9', '#fef08a', 'missile', true, 3.4);
        }
      }
      return true;
    }

    if (lvl === 1) {
      spawnBullet(px, py, 0, -320, 1.0, '#f59e0b', '#fef08a', 'plasma', false, 3);
    } else if (lvl === 2) {
      spawnBullet(px - 6, py + 2, 0, -340, 1.0, '#38bdf8', '#e0f2fe', 'laser', false, 3);
      spawnBullet(px + 6, py + 2, 0, -340, 1.0, '#38bdf8', '#e0f2fe', 'laser', false, 3);
    } else if (lvl === 3) {
      spawnBullet(px, py - 2, 0, -360, 1.25, '#4ade80', '#f0fdf4', 'laser', false, 3);
      spawnBullet(px - 8, py + 4, -46, -330, 0.9, '#22c55e', '#dcfce7', 'plasma', false, 2.5);
      spawnBullet(px + 8, py + 4, 46, -330, 0.9, '#22c55e', '#dcfce7', 'plasma', false, 2.5);
    } else {
      spawnBullet(px - 4, py - 2, 0, -380, 1.35, '#f472b6', '#ffffff', 'laser', false, 3.2);
      spawnBullet(px + 4, py - 2, 0, -380, 1.35, '#f472b6', '#ffffff', 'laser', false, 3.2);
      spawnBullet(px - 10, py + 4, -68, -320, 0.95, '#c084fc', '#f5d0fe', 'plasma', false, 2.5);
      spawnBullet(px + 10, py + 4, 68, -320, 0.95, '#c084fc', '#f5d0fe', 'plasma', false, 2.5);
      spawnBullet(px - 13, py + 6, -90, -200, 1.6, '#4ade80', '#ffffff', 'missile', true, 3.5);
      spawnBullet(px + 13, py + 6, 90, -200, 1.6, '#4ade80', '#ffffff', 'missile', true, 3.5);
      if (overclock) {
        spawnBullet(px - 14, py, -24, -400, 1.2, '#67e8f9', '#fef08a', 'laser', false, 2.8);
        spawnBullet(px + 14, py, 24, -400, 1.2, '#67e8f9', '#fef08a', 'laser', false, 2.8);
      }
    }
    return true;
  }

  tryFireDrones(
    pool: ObjectPool<PlayerBullet>,
    droneLevel: number,
    options?: FireOptions
  ): boolean {
    if (droneLevel <= 0 || this.droneFireCooldown > 0) return false;
    const overdrive = options?.overdrive === true;
    const pierce = Math.max(0, options?.pierce ?? 0);
    const repairPodEx = options?.repairPodEx === true;
    const baseCd = repairPodEx ? 0.16 : droneLevel >= 2 ? 0.22 : 0.34;
    this.droneFireCooldown = overdrive ? baseCd * 0.78 : baseCd;

    const dmg = (repairPodEx ? 1.35 : droneLevel >= 2 ? 1.15 : 0.85) + (overdrive ? 0.2 : 0);
    const color = overdrive ? '#fde047' : repairPodEx ? '#67e8f9' : '#4ade80';
    for (const ox of [-17, 17]) {
      const b = pool.acquire();
      if (!b) break;
      b.x = this.x + ox;
      b.y = this.y + 1;
      b.vx = 0;
      b.vy = -360;
      b.dmg = dmg;
      b.color = color;
      b.core = '#ffffff';
      b.kind = 'plasma';
      b.homing = false;
      b.r = 2.5;
      b.pierceLeft = pierce;
      b.lastHitEnemy = null;
    }
    return true;
  }

  render(
    ctx: CanvasRenderingContext2D,
    time: number,
    overdriveActive = false,
    droneLevel = 0
  ): void {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      return;
    }

    const px = Math.floor(this.x);
    const py = Math.floor(this.y);
    const tilt = Math.round(this.bankTilt);
    const skin = this.masteryLevel >= 5;
    const tier = WEAPON_TIERS[Math.min(3, Math.max(0, this.weaponLevel - 1))];
    const overclock = this.weaponLevel >= 4 && this.overclockTimer > 0;
    const flicker = Math.floor(this.thrustTick * 24) % 2 === 0;

    // Phantom 2-frame neon pixel afterimage trail
    if (this.shipId === 'phantom' && this.afterimages.length > 0) {
      for (let i = 0; i < this.afterimages.length; i++) {
        const ai = this.afterimages[i];
        const ax = Math.floor(ai.x);
        const ay = Math.floor(ai.y);
        const c = i === 0 ? (skin ? '#e0f2fe' : '#38bdf8') : '#1e3a8a';
        BackgroundFX.pRect(ctx, ax - 8, ay, 16, 3, c);
        BackgroundFX.pRect(ctx, ax - 2, ay - 9, 4, 15, c);
      }
    }

    // Dithered ground shadow
    BackgroundFX.drawPixelShadow(ctx, px + 3, py + 12, this.shipId === 'titan' ? 12 : 10, 4);

    if (overdriveActive) {
      const odR = 16 + (Math.floor(time * 14) % 2);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, odR, '#fde047');
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, odR + 1, '#f59e0b');
    }

    if (droneLevel > 0) {
      const bob = Math.floor(Math.sin(time * 8) * 1.5);
      const droneAccent = droneLevel >= 2 ? '#fde047' : '#4ade80';
      for (const side of [-1, 1]) {
        const dx = px + side * 17;
        const dy = py + 4 + (side < 0 ? bob : -bob);
        BackgroundFX.pRect(ctx, dx - 3, dy - 3, 6, 6, '#0a0816');
        BackgroundFX.pRect(ctx, dx - 2, dy - 2, 4, 4, '#cbd5e1');
        BackgroundFX.pRect(ctx, dx - 1, dy - 1, 2, 2, droneAccent);
        BackgroundFX.pRect(ctx, dx - 1, dy + 3, 2, 2, '#f97316');
      }
    }

    if (this.shipId === 'nova') {
      const ringDark = skin ? '#7e22ce' : '#581c87';
      const ringMid = skin ? '#e879f9' : '#a855f7';
      const bodyMid = skin ? '#f8fafc' : '#c084fc';
      const accent = skin ? '#fde047' : '#f472b6';

      // Twin prismatic plasma thrusters
      BackgroundFX.pRect(ctx, px - 5, py + 9, 3, flicker ? 7 : 4, '#c084fc');
      BackgroundFX.pRect(ctx, px + 2, py + 9, 3, flicker ? 7 : 4, '#c084fc');
      BackgroundFX.pRect(ctx, px - 4, py + 9, 1, flicker ? 4 : 2, '#ffffff');
      BackgroundFX.pRect(ctx, px + 3, py + 9, 1, flicker ? 4 : 2, '#ffffff');

      // Crystal ring wing halo
      BackgroundFX.pRect(ctx, px - 13 + tilt, py - 2, 26, 8, '#0a0816');
      BackgroundFX.pRect(ctx, px - 12 + tilt, py - 1, 24, 6, ringDark);
      BackgroundFX.pRect(ctx, px - 11 + tilt, py, 22, 4, ringMid);
      BackgroundFX.pRect(ctx, px - 8 + tilt, py + 1, 16, 2, '#0a0816');

      // Orbiting crystal tips
      const bob = Math.floor(Math.sin(time * 10) * 1.5);
      BackgroundFX.pRect(ctx, px - 14 + tilt, py - 5 + bob, 4, 6, '#0a0816');
      BackgroundFX.pRect(ctx, px - 13 + tilt, py - 4 + bob, 2, 4, overclock ? '#fde047' : accent);
      BackgroundFX.pRect(ctx, px + 10 + tilt, py - 5 - bob, 4, 6, '#0a0816');
      BackgroundFX.pRect(ctx, px + 11 + tilt, py - 4 - bob, 2, 4, overclock ? '#fde047' : accent);

      // Sleek crystalline fuselage
      BackgroundFX.pRect(ctx, px - 4, py - 12, 8, 22, '#0a0816');
      BackgroundFX.pRect(ctx, px - 3, py - 11, 6, 20, ringDark);
      BackgroundFX.pRect(ctx, px - 2, py - 10, 4, 17, bodyMid);
      BackgroundFX.pRect(ctx, px - 1, py - 13, 2, 4, accent);

      // Starlight core visor
      BackgroundFX.pRect(ctx, px - 2, py - 4, 4, 6, '#0a0816');
      BackgroundFX.pRect(ctx, px - 1, py - 3, 2, 4, accent);
      BackgroundFX.pRect(ctx, px - 1, py - 2, 2, 2, '#ffffff');
    } else if (this.shipId === 'phantom') {
      const wingDark = skin ? '#0e7490' : '#312e81';
      const wingMid = skin ? '#67e8f9' : '#6366f1';
      const bodyDark = skin ? '#164e63' : '#1e1b4b';
      const bodyMid = skin ? '#e0f2fe' : '#4338ca';
      BackgroundFX.pRect(ctx, px - 4, py + 9, 2, flicker ? 7 : 4, '#0284c7');
      BackgroundFX.pRect(ctx, px + 2, py + 9, 2, flicker ? 7 : 4, '#0284c7');
      BackgroundFX.pRect(ctx, px - 4, py + 9, 2, flicker ? 4 : 2, '#67e8f9');
      BackgroundFX.pRect(ctx, px + 2, py + 9, 2, flicker ? 4 : 2, '#67e8f9');

      BackgroundFX.pRect(ctx, px - 11 + tilt, py - 1, 22, 6, '#0a0816');
      BackgroundFX.pRect(ctx, px - 10 + tilt, py, 20, 4, wingDark);
      BackgroundFX.pRect(ctx, px - 9 + tilt, py + 1, 18, 2, wingMid);
      BackgroundFX.pRect(ctx, px - 11 + tilt, py - 6, 3, 8, '#0a0816');
      BackgroundFX.pRect(ctx, px - 10 + tilt, py - 5, 2, 6, overclock ? '#fde047' : '#67e8f9');
      BackgroundFX.pRect(ctx, px + 8 + tilt, py - 6, 3, 8, '#0a0816');
      BackgroundFX.pRect(ctx, px + 8 + tilt, py - 5, 2, 6, overclock ? '#fde047' : '#67e8f9');

      BackgroundFX.pRect(ctx, px - 4, py - 12, 8, 21, '#0a0816');
      BackgroundFX.pRect(ctx, px - 3, py - 11, 6, 19, bodyDark);
      BackgroundFX.pRect(ctx, px - 2, py - 10, 4, 16, bodyMid);
      BackgroundFX.pRect(ctx, px - 1, py - 13, 2, 5, '#67e8f9');

      BackgroundFX.pRect(ctx, px - 2, py - 4, 4, 6, '#0284c7');
      BackgroundFX.pRect(ctx, px - 1, py - 3, 2, 4, '#67e8f9');
      BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 2, '#fde047');
    } else if (this.shipId === 'titan') {
      const hullDark = skin ? '#18181b' : '#334155';
      const hullMid = skin ? '#27272a' : '#475569';
      const coreMid = skin ? '#3f3f46' : '#64748b';
      const coreLit = skin ? '#fde047' : '#94a3b8';
      BackgroundFX.pRect(ctx, px - 6, py + 10, 4, flicker ? 7 : 5, '#ea580c');
      BackgroundFX.pRect(ctx, px + 2, py + 10, 4, flicker ? 7 : 5, '#ea580c');
      BackgroundFX.pRect(ctx, px - 5, py + 10, 2, flicker ? 4 : 3, '#fde047');
      BackgroundFX.pRect(ctx, px + 3, py + 10, 2, flicker ? 4 : 3, '#fde047');

      BackgroundFX.pRect(ctx, px - 14 + tilt, py - 1, 28, 9, '#0a0816');
      BackgroundFX.pRect(ctx, px - 13 + tilt, py, 26, 7, hullDark);
      BackgroundFX.pRect(ctx, px - 12 + tilt, py + 1, 24, 5, hullMid);
      BackgroundFX.pRect(ctx, px - 13 + tilt, py - 4, 5, 11, '#0a0816');
      BackgroundFX.pRect(ctx, px - 12 + tilt, py - 3, 3, 9, overclock ? '#67e8f9' : '#d97706');
      BackgroundFX.pRect(ctx, px + 8 + tilt, py - 4, 5, 11, '#0a0816');
      BackgroundFX.pRect(ctx, px + 9 + tilt, py - 3, 3, 9, overclock ? '#67e8f9' : '#d97706');

      BackgroundFX.pRect(ctx, px - 6, py - 10, 12, 20, '#0a0816');
      BackgroundFX.pRect(ctx, px - 5, py - 9, 10, 18, coreMid);
      BackgroundFX.pRect(ctx, px - 4, py - 8, 8, 15, coreLit);
      BackgroundFX.pRect(ctx, px - 3, py - 10, 6, 3, '#f59e0b');
      BackgroundFX.pRect(ctx, px - 2, py - 9, 4, 2, '#fde047');

      BackgroundFX.pRect(ctx, px - 3, py - 4, 6, 5, '#0a0816');
      BackgroundFX.pRect(ctx, px - 2, py - 3, 4, 3, '#4ade80');
      BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 2, '#f43f5e');
    } else {
      const wingDark = skin ? '#991b1b' : '#94a3b8';
      const wingLit = skin ? '#ef4444' : '#e2e8f0';
      const bodyMid = skin ? '#dc2626' : '#e2e8f0';
      const bodyLit = skin ? '#fde047' : '#f8fafc';
      const accent = skin ? '#fde047' : '#dc2626';
      BackgroundFX.pRect(
        ctx,
        px - 2,
        py + 10,
        4,
        flicker ? (overdriveActive ? 8 : 6) : 4,
        overdriveActive ? '#f59e0b' : '#ea580c'
      );
      BackgroundFX.pRect(ctx, px - 1, py + 10, 2, flicker ? 5 : 3, '#fde047');

      BackgroundFX.pRect(ctx, px - 12 + tilt, py + 1, 24, 6, '#0a0816');
      BackgroundFX.pRect(ctx, px - 11 + tilt, py + 2, 22, 4, wingDark);
      BackgroundFX.pRect(ctx, px - 10 + tilt, py + 3, 20, 2, wingLit);

      BackgroundFX.pRect(ctx, px - 12 + tilt, py - 2, 3, 8, '#0a0816');
      BackgroundFX.pRect(ctx, px - 11 + tilt, py - 1, 2, 6, overclock ? '#67e8f9' : wingLit);
      BackgroundFX.pRect(ctx, px + 9 + tilt, py - 2, 3, 8, '#0a0816');
      BackgroundFX.pRect(ctx, px + 9 + tilt, py - 1, 2, 6, overclock ? '#67e8f9' : wingLit);

      BackgroundFX.pRect(ctx, px - 7 + tilt, py + 2, 3, 5, accent);
      BackgroundFX.pRect(ctx, px + 4 + tilt, py + 2, 3, 5, accent);

      BackgroundFX.pRect(ctx, px - 4, py - 11, 8, 21, '#0a0816');
      BackgroundFX.pRect(ctx, px - 3, py - 10, 6, 19, bodyMid);
      BackgroundFX.pRect(ctx, px - 2, py - 9, 4, 16, bodyLit);
      BackgroundFX.pRect(ctx, px - 1, py - 12, 2, 4, accent);

      BackgroundFX.pRect(ctx, px - 2, py - 4, 4, 6, '#0284c7');
      BackgroundFX.pRect(ctx, px - 1, py - 3, 2, 4, '#67e8f9');
      BackgroundFX.pRect(ctx, px - 1, py - 3, 1, 2, '#ffffff');

      BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 2, '#f43f5e');
    }

    if (this.shield) {
      const pulseR = 14 + (Math.floor(time * 8) % 2);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, pulseR, '#67e8f9');
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, pulseR + 1, '#0284c7');
    }

    if (this.muzzleTimer > 0) {
      const mOuter = overdriveActive ? '#f59e0b' : overclock ? '#0284c7' : tier.outer;
      const mMid = overdriveActive ? '#fde047' : overclock ? '#67e8f9' : tier.mid;
      if (this.weaponLevel === 1 && this.shipId !== 'titan') {
        BackgroundFX.drawMuzzleFlash(ctx, px, py - 11, mOuter, mMid, tier.core, 1);
      } else {
        BackgroundFX.drawMuzzleFlash(ctx, px - 6, py - 6, mOuter, mMid, tier.core, 1);
        BackgroundFX.drawMuzzleFlash(ctx, px + 6, py - 6, mOuter, mMid, tier.core, 1);
      }
    }
  }
}
