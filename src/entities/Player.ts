import {
  getEvoFormConfig,
  getEvoFormForLevel,
  getExpRequiredForNextLevel,
  MAX_SHIP_LEVEL,
  type EvoForm,
} from '../data/evolution';
import { getShipConfig, getShipMasteryBonus, type ShipId } from '../data/ships';
import type { UpgradesState } from '../data/upgrades';
import type { ObjectPool } from '../engine/ObjectPool';
import { BackgroundFX } from '../systems/BackgroundFX';
import { drawDroneSprite, drawPlayerShipSprite } from '../systems/ShipSprites';
import { LOGICAL_H, LOGICAL_W, WEAPON_TIERS } from '../types';
import type { PlayerBullet } from './Projectile';

export interface FireOptions {
  overdrive?: boolean;
  pierce?: number;
  repairPodEx?: boolean;
  rofMult?: number;
  hyperRailEx?: boolean;
}

export interface ExpGainResult {
  leveledUp: boolean;
  evolved: boolean;
  newLevel: number;
  newForm: EvoForm;
  weaponUpgraded: boolean;
  overclockTriggered: boolean;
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
  public level = 1;
  public exp = 0;
  public evoForm: EvoForm = 1;
  public evoFlashTimer = 0;
  public gearDmgMult = 1.0;
  public shield = false;
  public bombs = 2;
  public invulnTimer = 0;
  public dashTimer = 0;
  public dashCooldown = 0;
  public dashMaxCooldown = 4.5;
  public fireCooldown = 0;
  public droneFireCooldown = 0;
  public missileCooldown = 0;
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
    this.level = 1;
    this.exp = 0;
    this.evoForm = 1;
    this.evoFlashTimer = 0;
    this.shield = false;
    this.bombs = Math.min(5, 2 + (upgrades?.emp ?? 0) + ship.empBonus);
    this.invulnTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashMaxCooldown = ship.id === 'spectre' ? 3.3 : ship.id === 'phantom' ? 3.6 : 4.5;
    this.fireCooldown = 0;
    this.droneFireCooldown = 0;
    this.missileCooldown = 0;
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
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.droneFireCooldown > 0) {
      this.droneFireCooldown = Math.max(0, this.droneFireCooldown - dt);
    }
    if (this.missileCooldown > 0) {
      this.missileCooldown = Math.max(0, this.missileCooldown - dt);
    }
    if (this.overclockTimer > 0) {
      this.overclockTimer = Math.max(0, this.overclockTimer - dt);
    }
    if (this.muzzleTimer > 0) this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    if (this.evoFlashTimer > 0) this.evoFlashTimer = Math.max(0, this.evoFlashTimer - dt);
    this.bankTilt *= Math.max(0, 1 - dt * 10);
    if (Math.abs(this.bankTilt) < 0.05) this.bankTilt = 0;
    if (this.afterimages.length > 0 && Math.floor(this.thrustTick * 30) % 2 === 0) {
      this.afterimages.pop();
    }
    this.thrustTick += dt;
  }

  addExp(amount: number): ExpGainResult {
    const gain = Math.max(0, Math.floor(amount));
    const prevLevel = this.level;
    const prevForm = this.evoForm;
    if (gain > 0 && this.level < MAX_SHIP_LEVEL) {
      this.exp += gain;
      while (this.level < MAX_SHIP_LEVEL) {
        const req = getExpRequiredForNextLevel(this.level);
        if (req <= 0 || this.exp < req) break;
        this.exp -= req;
        this.level += 1;
      }
      if (this.level >= MAX_SHIP_LEVEL) {
        this.exp = 0;
      }
      this.evoForm = getEvoFormForLevel(this.level);
    }
    const evolved = this.evoForm > prevForm;
    let weaponUpgraded = false;
    let overclockTriggered = false;
    if (evolved) {
      this.evoFlashTimer = 0.75;
      // Auto weapon tier floor + APEX T4 free Overclock
      if (this.evoForm === 2 && this.weaponLevel < 2) {
        this.weaponLevel = 2;
        weaponUpgraded = true;
      } else if (this.evoForm >= 3) {
        if (this.weaponLevel < 3) {
          this.weaponLevel = 3;
          weaponUpgraded = true;
        } else if (this.weaponLevel >= 4) {
          this.overclockTimer = Math.max(this.overclockTimer, 8.0);
          overclockTriggered = true;
        }
      }
    }
    return {
      leveledUp: this.level > prevLevel,
      evolved,
      newLevel: this.level,
      newForm: this.evoForm,
      weaponUpgraded,
      overclockTriggered,
    };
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
    const evoCfg = getEvoFormConfig(this.evoForm);
    const modRofMult = options?.rofMult ?? 1;
    const hyperRailEx = options?.hyperRailEx === true;
    baseCooldown *= mastery.rofMult * evoCfg.rofMult * modRofMult;
    if (overdrive) baseCooldown *= 0.74;
    this.fireCooldown = baseCooldown;
    this.muzzleTimer = 0.06;

    const weaponOverclockBonus = Math.max(0, this.weaponUpgradeLevel - 3) * 0.15;
    const dmgBonus = (overdrive ? 0.25 : 0) + mastery.dmgBonus + weaponOverclockBonus;
    const totalDmgMult = this.gearDmgMult * evoCfg.dmgMult * (hyperRailEx ? 1.2 : 1);
    const evoRadiusBonus = this.evoForm >= 3 ? 0.55 : this.evoForm === 2 ? 0.3 : 0;
    const evoPierceBonus = (this.evoForm >= 3 ? 1 : 0) + (hyperRailEx ? 1 : 0);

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
      b.dmg = (dmg + dmgBonus) * totalDmgMult;
      b.color = color;
      b.core = overdrive ? '#e9e9e9' : this.evoForm >= 3 ? '#ffffff' : core;
      b.kind = kind;
      b.homing = homing;
      b.r = r + evoRadiusBonus;
      b.pierceLeft = pierce + evoPierceBonus;
      b.lastHitEnemy = null;
    };

    const px = this.x;
    const py = this.y - 10;

    if (this.shipId === 'spectre') {
      if (lvl === 1) {
        spawnBullet(px - 4, py - 2, 0, -430, 0.92, '#9d9d9d', '#ffffff', 'lance', false, 2.7);
        spawnBullet(px + 4, py - 2, 0, -430, 0.92, '#9d9d9d', '#ffffff', 'lance', false, 2.7);
      } else if (lvl === 2) {
        spawnBullet(px - 5, py - 3, 0, -450, 1.05, '#9d9d9d', '#ffffff', 'lance', false, 2.8);
        spawnBullet(px + 5, py - 3, 0, -450, 1.05, '#9d9d9d', '#ffffff', 'lance', false, 2.8);
        spawnBullet(px, py - 6, 0, -470, 1.1, '#bebebe', '#ffffff', 'crystal', false, 2.8);
      } else if (lvl === 3) {
        spawnBullet(px - 4, py - 4, 0, -460, 1.15, '#9d9d9d', '#ffffff', 'lance', false, 2.9);
        spawnBullet(px + 4, py - 4, 0, -460, 1.15, '#9d9d9d', '#ffffff', 'lance', false, 2.9);
        spawnBullet(px - 12, py + 2, -62, -260, 1.1, '#bebebe', '#d7d7d7', 'missile', true, 2.8);
        spawnBullet(px + 12, py + 2, 62, -260, 1.1, '#bebebe', '#d7d7d7', 'missile', true, 2.8);
      } else {
        spawnBullet(px - 5, py - 5, 0, -480, 1.25, '#9d9d9d', '#ffffff', 'lance', false, 3.0);
        spawnBullet(px + 5, py - 5, 0, -480, 1.25, '#9d9d9d', '#ffffff', 'lance', false, 3.0);
        spawnBullet(px, py - 8, 0, -500, 1.35, '#d7d7d7', '#ffffff', 'crystal', false, 3.1);
        spawnBullet(px - 13, py + 3, -72, -270, 1.2, '#bebebe', '#d7d7d7', 'missile', true, 3.0);
        spawnBullet(px + 13, py + 3, 72, -270, 1.2, '#bebebe', '#d7d7d7', 'missile', true, 3.0);
        if (overclock) {
          spawnBullet(px - 16, py, -36, -420, 1.15, '#d7d7d7', '#ffffff', 'lance', false, 2.8);
          spawnBullet(px + 16, py, 36, -420, 1.15, '#d7d7d7', '#ffffff', 'lance', false, 2.8);
        }
      }
      if (this.evoForm >= 2) {
        spawnBullet(px - 12, py - 1, -20, -410, 0.75, '#bebebe', '#ffffff', 'crystal', false, 2.5);
        spawnBullet(px + 12, py - 1, 20, -410, 0.75, '#bebebe', '#ffffff', 'crystal', false, 2.5);
      }
      return true;
    }
    if (this.shipId === 'nova') {
      if (lvl === 1) {
        spawnBullet(px - 4, py - 2, -14, -360, 0.85, '#a4a4a4', '#ffffff', 'crystal', false, 3.0);
        spawnBullet(px + 4, py - 2, 14, -360, 0.85, '#a4a4a4', '#ffffff', 'crystal', false, 3.0);
      } else if (lvl === 2) {
        spawnBullet(px, py - 4, 0, -400, 1.2, '#a1a1a1', '#ffffff', 'laser', false, 3.1);
        spawnBullet(px - 8, py, -34, -350, 0.95, '#a4a4a4', '#e0e0e0', 'crystal', false, 2.8);
        spawnBullet(px + 8, py, 34, -350, 0.95, '#a4a4a4', '#e0e0e0', 'crystal', false, 2.8);
      } else if (lvl === 3) {
        spawnBullet(px - 3, py - 4, 0, -420, 1.25, '#a1a1a1', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px + 3, py - 4, 0, -420, 1.25, '#a1a1a1', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px - 10, py + 2, -52, -350, 1.0, '#a4a4a4', '#e0e0e0', 'crystal', false, 2.8);
        spawnBullet(px + 10, py + 2, 52, -350, 1.0, '#a4a4a4', '#e0e0e0', 'crystal', false, 2.8);
      } else {
        spawnBullet(px - 4, py - 5, 0, -440, 1.35, '#a1a1a1', '#ffffff', 'laser', false, 3.3);
        spawnBullet(px + 4, py - 5, 0, -440, 1.35, '#a1a1a1', '#ffffff', 'laser', false, 3.3);
        spawnBullet(px - 10, py + 1, -48, -370, 1.0, '#a4a4a4', '#ffffff', 'crystal', false, 2.9);
        spawnBullet(px + 10, py + 1, 48, -370, 1.0, '#a4a4a4', '#ffffff', 'crystal', false, 2.9);
        spawnBullet(px - 14, py + 5, -86, -210, 1.35, '#a9a9a9', '#ffffff', 'missile', true, 3.4);
        spawnBullet(px + 14, py + 5, 86, -210, 1.35, '#a9a9a9', '#ffffff', 'missile', true, 3.4);
        if (overclock) {
          spawnBullet(px, py - 8, 0, -460, 1.6, '#d7d7d7', '#ffffff', 'lance', false, 3.5);
          spawnBullet(px - 15, py - 1, -24, -410, 1.15, '#c3c3c3', '#ffffff', 'crystal', false, 2.8);
          spawnBullet(px + 15, py - 1, 24, -410, 1.15, '#c3c3c3', '#ffffff', 'crystal', false, 2.8);
        }
      }
      if (this.evoForm === 2) {
        spawnBullet(px - 14, py, -18, -380, 0.6, '#a1a1a1', '#ffffff', 'crystal', false, 2.5);
        spawnBullet(px + 14, py, 18, -380, 0.6, '#a1a1a1', '#ffffff', 'crystal', false, 2.5);
      } else if (this.evoForm >= 3) {
        spawnBullet(px - 16, py - 2, -24, -415, 1.05, '#d7d7d7', '#ffffff', 'crystal', false, 2.9);
        spawnBullet(px + 16, py - 2, 24, -415, 1.05, '#d7d7d7', '#ffffff', 'crystal', false, 2.9);
      }
      return true;
    }

    if (this.shipId === 'phantom') {
      if (lvl === 1) {
        spawnBullet(px, py - 2, 0, -410, 1.3, '#c3c3c3', '#ffffff', 'laser', false, 2.8);
      } else if (lvl === 2) {
        spawnBullet(px - 3, py - 2, 0, -420, 1.25, '#c3c3c3', '#ffffff', 'laser', false, 2.8);
        spawnBullet(px + 3, py - 2, 0, -420, 1.25, '#c3c3c3', '#ffffff', 'laser', false, 2.8);
      } else if (lvl === 3) {
        spawnBullet(px, py - 4, 0, -440, 1.6, '#808080', '#ffffff', 'laser', false, 3.0);
        spawnBullet(px - 5, py, 0, -420, 1.15, '#c3c3c3', '#eeeeee', 'laser', false, 2.6);
        spawnBullet(px + 5, py, 0, -420, 1.15, '#c3c3c3', '#eeeeee', 'laser', false, 2.6);
      } else {
        spawnBullet(px - 3, py - 4, 0, -450, 2.0, '#a4a4a4', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px + 3, py - 4, 0, -450, 2.0, '#a4a4a4', '#ffffff', 'laser', false, 3.2);
        spawnBullet(px - 8, py, -16, -420, 1.25, '#c3c3c3', '#ffffff', 'laser', false, 2.6);
        spawnBullet(px + 8, py, 16, -420, 1.25, '#c3c3c3', '#ffffff', 'laser', false, 2.6);
        if (overclock) {
          spawnBullet(px - 12, py + 2, -28, -430, 1.4, '#d7d7d7', '#ffffff', 'laser', false, 2.8);
          spawnBullet(px + 12, py + 2, 28, -430, 1.4, '#d7d7d7', '#ffffff', 'laser', false, 2.8);
        }
      }
      if (this.evoForm === 2) {
        spawnBullet(px - 13, py, 0, -445, 0.6, '#c3c3c3', '#ffffff', 'laser', false, 2.4);
        spawnBullet(px + 13, py, 0, -445, 0.6, '#c3c3c3', '#ffffff', 'laser', false, 2.4);
      } else if (this.evoForm >= 3) {
        spawnBullet(px - 15, py - 2, 0, -475, 1.15, '#a4a4a4', '#ffffff', 'lance', false, 2.8);
        spawnBullet(px + 15, py - 2, 0, -475, 1.15, '#a4a4a4', '#ffffff', 'lance', false, 2.8);
      }
      return true;
    }

    if (this.shipId === 'titan') {
      if (lvl === 1) {
        spawnBullet(px - 5, py, -10, -300, 0.85, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.2);
        spawnBullet(px + 5, py, 10, -300, 0.85, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.2);
      } else if (lvl === 2) {
        spawnBullet(px - 7, py, -14, -310, 1.0, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.2);
        spawnBullet(px + 7, py, 14, -310, 1.0, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.2);
        spawnBullet(px, py - 2, 0, -210, 1.5, '#a7a7a7', '#ffffff', 'missile', true, 3.5);
      } else if (lvl === 3) {
        spawnBullet(px - 6, py, -18, -320, 1.15, '#d7d7d7', '#ffffff', 'plasma', false, 3.2);
        spawnBullet(px + 6, py, 18, -320, 1.15, '#d7d7d7', '#ffffff', 'plasma', false, 3.2);
        spawnBullet(px - 13, py + 4, -84, -200, 1.45, '#a7a7a7', '#ffffff', 'missile', true, 3.5);
        spawnBullet(px + 13, py + 4, 84, -200, 1.45, '#a7a7a7', '#ffffff', 'missile', true, 3.5);
      } else {
        spawnBullet(px, py - 3, 0, -350, 1.65, '#d7d7d7', '#ffffff', 'laser', false, 3.4);
        spawnBullet(px - 9, py + 2, -48, -320, 1.15, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.0);
        spawnBullet(px + 9, py + 2, 48, -320, 1.15, '#a7a7a7', '#e9e9e9', 'plasma', false, 3.0);
        spawnBullet(px - 14, py + 5, -95, -195, 1.9, '#a7a7a7', '#ffffff', 'missile', true, 3.6);
        spawnBullet(px + 14, py + 5, 95, -195, 1.9, '#a7a7a7', '#ffffff', 'missile', true, 3.6);
        if (overclock) {
          spawnBullet(px - 15, py, -42, -230, 1.65, '#c3c3c3', '#e9e9e9', 'missile', true, 3.4);
          spawnBullet(px + 15, py, 42, -230, 1.65, '#c3c3c3', '#e9e9e9', 'missile', true, 3.4);
        }
      }
      if (this.evoForm === 2) {
        spawnBullet(px - 14, py + 1, -12, -335, 0.65, '#a7a7a7', '#e9e9e9', 'plasma', false, 2.8);
        spawnBullet(px + 14, py + 1, 12, -335, 0.65, '#a7a7a7', '#e9e9e9', 'plasma', false, 2.8);
      } else if (this.evoForm >= 3) {
        spawnBullet(px - 16, py + 1, -68, -230, 1.3, '#d7d7d7', '#ffffff', 'missile', true, 3.3);
        spawnBullet(px + 16, py + 1, 68, -230, 1.3, '#d7d7d7', '#ffffff', 'missile', true, 3.3);
      }
      return true;
    }

    if (lvl === 1) {
      spawnBullet(px, py, 0, -320, 1.2, '#a7a7a7', '#e9e9e9', 'plasma', false, 3);
    } else if (lvl === 2) {
      spawnBullet(px - 6, py + 2, 0, -340, 1.1, '#9c9c9c', '#eeeeee', 'laser', false, 3);
      spawnBullet(px + 6, py + 2, 0, -340, 1.1, '#9c9c9c', '#eeeeee', 'laser', false, 3);
    } else if (lvl === 3) {
      spawnBullet(px, py - 2, 0, -360, 1.4, '#a7a7a7', '#ffffff', 'laser', false, 3);
      spawnBullet(px - 8, py + 4, -46, -330, 1.05, '#898989', '#ffffff', 'plasma', false, 2.5);
      spawnBullet(px + 8, py + 4, 46, -330, 1.05, '#898989', '#ffffff', 'plasma', false, 2.5);
    } else {
      spawnBullet(px - 4, py - 2, 0, -380, 1.2, '#a1a1a1', '#ffffff', 'laser', false, 3.2);
      spawnBullet(px + 4, py - 2, 0, -380, 1.2, '#a1a1a1', '#ffffff', 'laser', false, 3.2);
      spawnBullet(px - 10, py + 4, -68, -320, 0.85, '#a4a4a4', '#e0e0e0', 'plasma', false, 2.5);
      spawnBullet(px + 10, py + 4, 68, -320, 0.85, '#a4a4a4', '#e0e0e0', 'plasma', false, 2.5);
      spawnBullet(px - 13, py + 6, -90, -200, 1.15, '#a7a7a7', '#ffffff', 'missile', true, 3.5);
      spawnBullet(px + 13, py + 6, 90, -200, 1.15, '#a7a7a7', '#ffffff', 'missile', true, 3.5);
      if (overclock) {
        spawnBullet(px - 14, py, -24, -400, 1.15, '#c3c3c3', '#e9e9e9', 'laser', false, 2.8);
        spawnBullet(px + 14, py, 24, -400, 1.15, '#c3c3c3', '#e9e9e9', 'laser', false, 2.8);
      }
    }
    if (this.evoForm === 2) {
      spawnBullet(px - 13, py, -10, -385, 0.55, '#9c9c9c', '#eeeeee', 'laser', false, 2.5);
      spawnBullet(px + 13, py, 10, -385, 0.55, '#9c9c9c', '#eeeeee', 'laser', false, 2.5);
    } else if (this.evoForm >= 3) {
      spawnBullet(px - 15, py - 2, -14, -425, 1.05, '#c3c3c3', '#ffffff', 'lance', false, 2.9);
      spawnBullet(px + 15, py - 2, 14, -425, 1.05, '#c3c3c3', '#ffffff', 'lance', false, 2.9);
    }
    return true;
  }

  /**
   * Fires homing micro-missiles from the SEEKER POD module (upgraded to 4-missile salvo with SALVO STORM EX).
   */
  tryFireMissiles(
    pool: ObjectPool<PlayerBullet>,
    missileLevel: number,
    salvoStormEx = false,
    options?: FireOptions
  ): boolean {
    if (missileLevel <= 0 || this.missileCooldown > 0) return false;
    const overdrive = options?.overdrive === true;
    const baseCd = salvoStormEx ? 0.62 : missileLevel >= 2 ? 0.78 : 1.15;
    this.missileCooldown = overdrive ? baseCd * 0.78 : baseCd;

    const dmg = (missileLevel >= 2 ? 1.55 : 1.15) * (salvoStormEx ? 1.15 : 1) * this.gearDmgMult;
    const offsets = salvoStormEx ? [-15, -7, 7, 15] : [-12, 12];
    const vxSpread = salvoStormEx ? [-96, -42, 42, 96] : [-72, 72];
    for (let i = 0; i < offsets.length; i++) {
      const b = pool.acquire();
      if (!b) break;
      b.x = this.x + offsets[i];
      b.y = this.y - 4;
      b.vx = vxSpread[i];
      b.vy = -195;
      b.dmg = dmg;
      b.color = salvoStormEx ? '#d7d7d7' : '#a8a8a8';
      b.core = '#ffffff';
      b.kind = 'missile';
      b.homing = true;
      b.r = salvoStormEx ? 3.4 : 3.1;
      b.pierceLeft = 0;
      b.lastHitEnemy = null;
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
    const color = repairPodEx ? '#c3c3c3' : '#a7a7a7';
    for (const ox of [-17, 17]) {
      const b = pool.acquire();
      if (!b) break;
      b.x = this.x + ox;
      b.y = this.y + 1;
      b.vx = 0;
      b.vy = -360;
      b.dmg = dmg;
      b.color = color;
      b.core = overdrive ? '#e9e9e9' : '#ffffff';
      b.kind = 'plasma';
      b.homing = false;
      b.r = 2.5;
      b.pierceLeft = pierce;
      b.lastHitEnemy = null;
    }
    return true;
  }

  triggerDash(overdriveActive = false): boolean {
    if (this.dashCooldown > 0) return false;
    this.dashTimer = 0.28;
    this.invulnTimer = Math.max(this.invulnTimer, 0.34);
    const baseCd = this.shipId === 'spectre' ? 3.3 : this.shipId === 'phantom' ? 3.6 : 4.5;
    this.dashMaxCooldown = overdriveActive ? Number((baseCd * 0.8).toFixed(2)) : baseCd;
    this.dashCooldown = this.dashMaxCooldown;
    return true;
  }

  render(
    ctx: CanvasRenderingContext2D,
    time: number,
    overdriveActive = false,
    droneLevel = 0,
    showHitbox = true,
    isFocused = false
  ): void {
    if (this.invulnTimer > 0 && this.dashTimer <= 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      return;
    }

    const px = Math.floor(this.x);
    const py = Math.floor(this.y);
    const tilt = Math.round(this.bankTilt);
    const skin = this.masteryLevel >= 5;
    const tier = WEAPON_TIERS[Math.min(3, Math.max(0, this.weaponLevel - 1))];
    const overclock = this.weaponLevel >= 4 && this.overclockTimer > 0;
    const flicker = Math.floor(this.thrustTick * 24) % 2 === 0;
    const sparkTick = Math.floor(time * 12);

    // Phantom 2-frame neon pixel ghost ship afterimage trail
    if (this.shipId === 'phantom' && this.afterimages.length > 0) {
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        const ai = this.afterimages[i];
        const c = i === 0 ? (skin ? '#dddddd' : '#9c9c9c') : '#3b3b3b';
        drawPlayerShipSprite(ctx, 'phantom', Math.floor(ai.x), Math.floor(ai.y), skin, c, this.evoForm);
      }
    }

    // Dithered ground shadow
    BackgroundFX.drawPixelShadow(ctx, px + 3, py + 13, this.shipId === 'titan' ? 13 : 11, 4);

    // Overdrive golden arcade aura + rising energy sparks
    if (overdriveActive) {
      const odR = 17 + (Math.floor(time * 14) % 2);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, odR, '#d7d7d7');
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, odR + 1, '#a7a7a7');
      for (let i = 0; i < 4; i++) {
        const ang = time * 4 + (i * Math.PI) / 2;
        const sx = Math.floor(px + Math.cos(ang) * (odR + 1));
        const sy = Math.floor(py + Math.sin(ang) * (odR + 1));
        BackgroundFX.pRect(ctx, sx - 1, sy - 1, 2, 2, '#ffffff');
      }
    }

    // Wingman Drones (16-bit sprite + thruster flame)
    if (droneLevel > 0) {
      const bob = Math.floor(Math.sin(time * 8) * 1.5);
      const droneAccent = droneLevel >= 2 ? '#d7d7d7' : '#a7a7a7';
      for (const side of [-1, 1]) {
        const dx = px + side * 18;
        const dy = py + 4 + (side < 0 ? bob : -bob);
        BackgroundFX.pRect(ctx, dx - 1, dy + 4, 2, flicker ? 4 : 2, '#ff6961');
        BackgroundFX.pRect(ctx, dx, dy + 4, 1, flicker ? 2 : 1, '#e9e9e9');
        drawDroneSprite(ctx, dx, dy, droneAccent);
      }
    }

    // Ship-specific animated tapered 3-layer plasma thrusters (v3.7.0)
    const drawPlume = (nx: number, ny: number, w: number, h: number, outer: string, mid: string) => {
      BackgroundFX.pRect(ctx, nx, ny, w, h, outer);
      if (h > 3) BackgroundFX.pRect(ctx, nx + Math.floor(w / 2), ny + h, 1, 2, outer);
      if (w >= 2) BackgroundFX.pRect(ctx, nx + (w > 2 ? 1 : 0), ny, Math.max(1, w - 2), Math.max(2, h - 2), mid);
      BackgroundFX.pRect(ctx, nx + Math.floor(w / 2), ny, 1, Math.max(1, Math.floor(h / 2)), '#ffffff');
    };
    const flameH = flicker ? (overdriveActive ? 10 : 8) : 5;
    if (this.shipId === 'nova') {
      drawPlume(px - 5 + tilt, py + 10, 3, flameH, '#808080', '#a1a1a1');
      drawPlume(px + 2 + tilt, py + 10, 3, flameH, '#808080', '#a1a1a1');
    } else if (this.shipId === 'phantom') {
      drawPlume(px - 5 + tilt, py + 10, 3, flameH, '#656565', '#c3c3c3');
      drawPlume(px + 2 + tilt, py + 10, 3, flameH, '#656565', '#c3c3c3');
    } else if (this.shipId === 'titan') {
      drawPlume(px - 6 + tilt, py + 10, 4, flameH + 1, '#ff3b30', '#d7d7d7');
      drawPlume(px + 2 + tilt, py + 10, 4, flameH + 1, '#ff3b30', '#d7d7d7');
    } else {
      drawPlume(px - 4 + tilt, py + 10, 3, flameH, overdriveActive ? '#a7a7a7' : '#ff3b30', '#d7d7d7');
      drawPlume(px + 1 + tilt, py + 10, 3, flameH, overdriveActive ? '#a7a7a7' : '#ff3b30', '#d7d7d7');
    }

    // MK-II / MK-III outer wingtip booster flames
    if (this.evoForm >= 2) {
      const wingH = flicker ? 5 : 3;
      const wingColor = this.evoForm >= 3 ? '#d7d7d7' : '#9c9c9c';
      BackgroundFX.pRect(ctx, px - 12 + tilt, py + 7, 2, wingH, wingColor);
      BackgroundFX.pRect(ctx, px + 10 + tilt, py + 7, 2, wingH, wingColor);
      BackgroundFX.pRect(ctx, px - 12 + tilt, py + 7, 1, Math.max(1, wingH - 2), '#ffffff');
      BackgroundFX.pRect(ctx, px + 11 + tilt, py + 7, 1, Math.max(1, wingH - 2), '#ffffff');
    }

    // Hand-crafted 16-bit Starfighter Sprite (with MK-I / MK-II / MK-III APEX Evolution)
    drawPlayerShipSprite(ctx, this.shipId, px + tilt, py, skin, undefined, this.evoForm);

    // MK-III APEX subtle wing-crest energy sparkles
    if (this.evoForm >= 3 && !overdriveActive) {
      const sparkC = sparkTick % 2 === 0 ? '#d7d7d7' : '#c3c3c3';
      const sy = py - 4 + (sparkTick % 3);
      BackgroundFX.pRect(ctx, px - 17 + tilt, sy, 2, 2, sparkC);
      BackgroundFX.pRect(ctx, px + 15 + tilt, sy, 2, 2, sparkC);
    }

    // Evolution transformation shockwave ring
    if (this.evoFlashTimer > 0) {
      const prog = 1 - this.evoFlashTimer / 0.75;
      const ringR = Math.round(12 + prog * 26);
      BackgroundFX.drawPixelOutlineCircle(
        ctx,
        px,
        py,
        ringR,
        this.evoForm >= 3 ? '#d7d7d7' : '#c3c3c3'
      );
      if (ringR > 16) {
        BackgroundFX.drawPixelOutlineCircle(ctx, px, py, ringR - 3, '#ffffff');
      }
    }

    // Overclock weapon wingtip glow
    if (overclock) {
      const wc = sparkTick % 2 === 0 ? '#c3c3c3' : '#d7d7d7';
      BackgroundFX.pRect(ctx, px - 12 + tilt, py - 2, 2, 3, wc);
      BackgroundFX.pRect(ctx, px + 10 + tilt, py - 2, 2, 3, wc);
    }

    // Port/Starboard wingtip navigation strobes (16-bit arcade detail)
    if (Math.floor(time * 5) % 2 === 0) {
      const wingSpan = this.shipId === 'titan' || this.shipId === 'nova' ? 13 : 12;
      BackgroundFX.pRect(ctx, px - wingSpan + tilt, py + 2, 1, 1, '#ff6961');
      BackgroundFX.pRect(ctx, px + wingSpan - 1 + tilt, py + 2, 1, 1, '#9c9c9c');
    }

    // Phase Dash afterimage aura & speed streaks (v4.3.0)
    if (this.dashTimer > 0) {
      const dashR = 12 + (Math.floor(time * 24) % 3);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, dashR, '#c3c3c3');
      BackgroundFX.pRect(ctx, px - 7, py + 8, 2, 7, '#c3c3c3');
      BackgroundFX.pRect(ctx, px + 5, py + 8, 2, 7, '#c3c3c3');
      BackgroundFX.pRect(ctx, px - 1, py + 11, 2, 9, '#ffffff');
    }

    // Focus Mode outer precision ring (v4.9.0)
    if (isFocused) {
      const focusR = 11 + (Math.floor(time * 10) % 2);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, focusR, '#c3c3c3');
      for (let i = 0; i < 4; i++) {
        const a = time * 4 + (i * Math.PI) / 2;
        const fx = Math.floor(px + Math.cos(a) * focusR);
        const fy = Math.floor(py + Math.sin(a) * focusR);
        BackgroundFX.pRect(ctx, fx, fy, 2, 2, '#d7d7d7');
      }
    }

    // Crisp fair arcade core hitbox indicator (always shown while focused)
    if (showHitbox || isFocused) {
      const hbColor = isFocused
        ? '#c3c3c3'
        : Math.floor(time * 12) % 2 === 0
          ? '#ff6961'
          : '#d7d7d7';
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, Math.max(2, Math.round(this.hitboxR)), hbColor);
      BackgroundFX.pRect(ctx, px - 1, py, 3, 1, isFocused ? '#d7d7d7' : '#ff6961');
      BackgroundFX.pRect(ctx, px, py - 1, 1, 3, isFocused ? '#d7d7d7' : '#ff6961');
      BackgroundFX.pRect(ctx, px, py, 1, 1, '#ffffff');
    }

    // Shimmering 16-bit Energy Shield with rotating crystal nodes
    if (this.shield) {
      const pulseR = 15 + (Math.floor(time * 8) % 2);
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, pulseR, '#c3c3c3');
      BackgroundFX.drawPixelOutlineCircle(ctx, px, py, pulseR + 1, '#656565');
      for (let i = 0; i < 4; i++) {
        const a = -time * 2.5 + (i * Math.PI) / 2;
        const nx = Math.floor(px + Math.cos(a) * pulseR);
        const ny = Math.floor(py + Math.sin(a) * pulseR);
        BackgroundFX.pRect(ctx, nx - 1, ny - 1, 2, 2, '#ffffff');
      }
    }

    // Crisp Muzzle Flash
    if (this.muzzleTimer > 0) {
      const mOuter = overdriveActive ? '#a7a7a7' : overclock ? '#656565' : tier.outer;
      const mMid = overdriveActive ? '#d7d7d7' : overclock ? '#c3c3c3' : tier.mid;
      if (this.weaponLevel === 1 && this.shipId !== 'titan') {
        BackgroundFX.drawMuzzleFlash(ctx, px, py - 12, mOuter, mMid, tier.core, 1);
      } else {
        BackgroundFX.drawMuzzleFlash(ctx, px - 6, py - 7, mOuter, mMid, tier.core, 1);
        BackgroundFX.drawMuzzleFlash(ctx, px + 6, py - 7, mOuter, mMid, tier.core, 1);
      }
    }
  }
}
