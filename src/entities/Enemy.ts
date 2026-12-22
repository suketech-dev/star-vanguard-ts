import type { ObjectPool } from '../engine/ObjectPool';
import type { PendingSpawn } from '../systems/WaveDirector';
import { BackgroundFX } from '../systems/BackgroundFX';
import { LOGICAL_W, type EliteModifier, type EnemyKind } from '../types';
import type { EnemyBullet } from './Projectile';

export interface Enemy {
  kind: EnemyKind;
  x: number;
  y: number;
  baseX: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  r: number;
  score: number;
  age: number;
  shootTimer: number;
  hitFlash: number;
  pattern: string;
  phaseOffset: number;
  state: number; // chaser (0=descend,1=lock,2=dive) / miniboss (shot cycle) / shielder (0=shieldUp,1=down)
  stateTimer: number;
  elite?: EliteModifier;
  variant?: number; // miniboss: 0=Crimson Gunship (W3), 1=Twin-Core Interceptor (W8+)
}

const ELITE_POOL: readonly EliteModifier[] = ['armored', 'volatile', 'frenzied'];

export function rollEliteModifier(
  loopTier: number,
  rng: () => number = Math.random
): EliteModifier | undefined {
  if (loopTier < 1) return undefined;
  const chance = Math.min(0.45, 0.24 + (loopTier - 1) * 0.06);
  if (rng() >= chance) return undefined;
  return ELITE_POOL[Math.floor(rng() * ELITE_POOL.length)];
}

function applyEliteModifiers(e: Enemy, elite: EliteModifier | undefined): Enemy {
  if (!elite) return e;
  e.elite = elite;
  if (elite === 'armored') {
    e.hp = Math.round(e.hp * 1.7);
    e.maxHp = e.hp;
    e.score = Math.round(e.score * 1.5);
  } else if (elite === 'volatile') {
    e.hp = Math.round(e.hp * 1.15);
    e.maxHp = e.hp;
    e.score = Math.round(e.score * 1.35);
  } else if (elite === 'frenzied') {
    e.vy *= 1.3;
    e.score = Math.round(e.score * 1.4);
  }
  return e;
}

export function createEnemyFromSpawn(sp: PendingSpawn, playerX: number): Enemy | null {
  if (sp.type === 'boss') return null;

  const hpMul = sp.hpScale;
  const spdMul = sp.speedScale;
  const loopTier = sp.loopTier ?? 0;

  if (sp.type === 'miniboss') {
    const hp = Math.round(34 * hpMul);
    return {
      kind: 'miniboss',
      x: LOGICAL_W / 2,
      y: -30,
      baseX: LOGICAL_W / 2,
      vx: 0,
      vy: 44,
      hp,
      maxHp: hp,
      r: 17,
      score: 1600,
      age: 0,
      shootTimer: 1.05,
      hitFlash: 0,
      pattern: sp.pattern,
      phaseOffset: 0,
      state: 0,
      stateTimer: 0,
      variant: loopTier % 2,
    };
  }

  if (sp.type === 'shielder') {
    let x = LOGICAL_W / 2;
    if (sp.pattern === 'flanks') x = sp.idx % 2 === 0 ? 48 : LOGICAL_W - 48;
    else if (sp.pattern === 'trio') x = [42, LOGICAL_W / 2, LOGICAL_W - 42][sp.idx % 3];
    const hp = Math.round(12 * hpMul);
    return applyEliteModifiers(
      {
        kind: 'shielder',
        x,
        y: -24,
        baseX: x,
        vx: 0,
        vy: 28 * spdMul,
        hp,
        maxHp: hp,
        r: 13,
        score: 580,
        age: 0,
        shootTimer: 1.35 + (sp.idx % 2) * 0.25,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: sp.idx * 1.1,
        state: 0, // 0 = frontal shield UP
        stateTimer: 2.2,
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'carrier') {
    const x = sp.pattern === 'flanks' ? (sp.idx % 2 === 0 ? 54 : LOGICAL_W - 54) : LOGICAL_W / 2;
    const hp = Math.round(22 * hpMul);
    return applyEliteModifiers(
      {
        kind: 'carrier',
        x,
        y: -30,
        baseX: x,
        vx: 0,
        vy: 20 * spdMul,
        hp,
        maxHp: hp,
        r: 16,
        score: 980,
        age: 0,
        shootTimer: 1.75,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: sp.idx * 1.5,
        state: 0,
        stateTimer: 2.2, // minion deploy timer
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'spider') {
    let x = LOGICAL_W / 2;
    let phase = 0;
    if (sp.pattern === 'lineLeft') x = 42 + sp.idx * 14;
    else if (sp.pattern === 'lineRight') x = LOGICAL_W - 42 - sp.idx * 14;
    else if (sp.pattern === 'vForm') {
      const mid = (sp.count - 1) / 2;
      x = LOGICAL_W / 2 + (sp.idx - mid) * 28;
    } else if (sp.pattern === 'dualSine') {
      x = sp.idx % 2 === 0 ? 58 : LOGICAL_W - 58;
      phase = sp.idx % 2 === 0 ? 0 : Math.PI;
    }
    x = Math.max(20, Math.min(LOGICAL_W - 20, x));
    return applyEliteModifiers(
      {
        kind: 'spider',
        x,
        y: -18 - sp.idx * 8,
        baseX: x,
        vx: 0,
        vy: 56 * spdMul,
        hp: Math.round(3 * hpMul),
        maxHp: Math.round(3 * hpMul),
        r: 10,
        score: 180,
        age: 0,
        shootTimer: 1.0 + Math.random() * 0.9,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: phase,
        state: 0,
        stateTimer: 0,
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'cruiser') {
    let x = LOGICAL_W / 2;
    if (sp.pattern === 'flanks') x = sp.idx % 2 === 0 ? 48 : LOGICAL_W - 48;
    else if (sp.pattern === 'trio') x = [42, LOGICAL_W / 2, LOGICAL_W - 42][sp.idx % 3];
    else x = LOGICAL_W / 2 + (Math.random() * 60 - 30);
    return applyEliteModifiers(
      {
        kind: 'cruiser',
        x,
        y: -26,
        baseX: x,
        vx: 0,
        vy: 34 * spdMul,
        hp: Math.round(9 * hpMul),
        maxHp: Math.round(9 * hpMul),
        r: 14,
        score: 520,
        age: 0,
        shootTimer: 0.95 + Math.random() * 0.45,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: sp.idx * 1.4,
        state: 0,
        stateTimer: 0,
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'chaser') {
    const spread = ((sp.idx % 3) - 1) * 52;
    const x = Math.max(24, Math.min(LOGICAL_W - 24, LOGICAL_W / 2 + spread));
    return applyEliteModifiers(
      {
        kind: 'chaser',
        x,
        y: -20 - sp.idx * 6,
        baseX: x,
        vx: 0,
        vy: 48 * spdMul,
        hp: Math.round(2 * hpMul),
        maxHp: Math.round(2 * hpMul),
        r: 9,
        score: 260,
        age: 0,
        shootTimer: 99,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: sp.idx * 0.5,
        state: 0,
        stateTimer: 0.7 + (sp.idx % 2) * 0.25,
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'turret') {
    let x = LOGICAL_W / 2;
    if (sp.pattern === 'flanks') x = sp.idx % 2 === 0 ? 44 : LOGICAL_W - 44;
    else if (sp.pattern === 'trio') x = [42, LOGICAL_W / 2, LOGICAL_W - 42][sp.idx % 3];
    return applyEliteModifiers(
      {
        kind: 'turret',
        x,
        y: -24,
        baseX: x,
        vx: 0,
        vy: 26 * spdMul,
        hp: Math.round(14 * hpMul),
        maxHp: Math.round(14 * hpMul),
        r: 13,
        score: 640,
        age: 0,
        shootTimer: 1.15,
        hitFlash: 0,
        pattern: sp.pattern,
        phaseOffset: 0,
        state: 0,
        stateTimer: 0,
      },
      rollEliteModifier(loopTier)
    );
  }

  if (sp.type === 'chest') {
    const x =
      sp.pattern === 'left'
        ? 44
        : sp.pattern === 'right'
          ? LOGICAL_W - 44
          : LOGICAL_W / 2;
    return {
      kind: 'chest',
      x,
      y: -20,
      baseX: x,
      vx: 0,
      vy: 40,
      hp: Math.round(4 * hpMul),
      maxHp: Math.round(4 * hpMul),
      r: 11,
      score: 350,
      age: 0,
      shootTimer: 99,
      hitFlash: 0,
      pattern: sp.pattern,
      phaseOffset: 0,
      state: 0,
      stateTimer: 0,
    };
  }

  const x =
    sp.pattern === 'aimed'
      ? Math.max(20, Math.min(LOGICAL_W - 20, playerX + (Math.random() * 34 - 17)))
      : 22 + Math.random() * (LOGICAL_W - 44);
  return {
    kind: 'meteor',
    x,
    y: -18,
    baseX: x,
    vx: 0,
    vy: 112 * spdMul,
    hp: Math.round(3 * hpMul),
    maxHp: Math.round(3 * hpMul),
    r: 10,
    score: 210,
    age: 0,
    shootTimer: 99,
    hitFlash: 0,
    pattern: sp.pattern,
    phaseOffset: 0,
    state: 0,
    stateTimer: 0,
  };
}

export function updateEnemy(
  e: Enemy,
  dt: number,
  playerX: number,
  playerY: number,
  enemyBullets: ObjectPool<EnemyBullet>,
  onSpawnMinion?: (x: number, y: number) => void
): void {
  e.age += dt;
  if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

  if (e.kind === 'miniboss') {
    if (e.y < 76) {
      e.y = Math.min(76, e.y + e.vy * dt);
    } else {
      e.x = LOGICAL_W / 2 + Math.sin(e.age * 1.45) * 60;
      e.y = 76 + Math.sin(e.age * 2.4) * 6;
    }
  } else if (e.kind === 'spider') {
    e.y += e.vy * dt;
    const amp = e.pattern === 'dualSine' ? 32 : 18;
    e.x = e.baseX + Math.sin(e.age * 3.1 + e.phaseOffset) * amp;
    e.x = Math.max(14, Math.min(LOGICAL_W - 14, e.x));
  } else if (e.kind === 'cruiser') {
    e.y += e.vy * dt;
    e.x = e.baseX + Math.sin(e.age * 1.6 + e.phaseOffset) * 14;
    e.x = Math.max(18, Math.min(LOGICAL_W - 18, e.x));
  } else if (e.kind === 'chaser') {
    if (e.state === 0) {
      e.y += e.vy * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0 && e.y > 42) {
        e.state = 1;
        e.stateTimer = 0.45;
      }
    } else if (e.state === 1) {
      e.y += e.vy * 0.2 * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        const dx = playerX - e.x;
        const dy = Math.max(40, playerY - e.y);
        const d = Math.hypot(dx, dy) || 1;
        const diveSpd = e.elite === 'frenzied' ? 205 : 168;
        e.vx = (dx / d) * diveSpd;
        e.vy = (dy / d) * diveSpd;
        e.state = 2;
      }
    } else {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
  } else if (e.kind === 'shielder') {
    e.y += e.vy * dt;
    e.x = e.baseX + Math.sin(e.age * 1.5 + e.phaseOffset) * 12;
    e.x = Math.max(18, Math.min(LOGICAL_W - 18, e.x));
    e.stateTimer -= dt;
    if (e.stateTimer <= 0) {
      e.state = e.state === 0 ? 1 : 0;
      e.stateTimer = e.state === 0 ? 2.2 : 1.4;
    }
  } else if (e.kind === 'carrier') {
    if (e.y < 68) {
      e.y = Math.min(68, e.y + e.vy * dt);
    } else {
      e.x = LOGICAL_W / 2 + Math.sin(e.age * 1.1 + e.phaseOffset) * 44;
      e.y += 4.5 * dt;
    }
    e.stateTimer -= dt;
    if (e.stateTimer <= 0 && e.y > 24 && e.y < 230) {
      e.stateTimer = 2.8;
      if (onSpawnMinion) {
        onSpawnMinion(e.x - 12, e.y + 10);
        onSpawnMinion(e.x + 12, e.y + 10);
      }
    }
  } else if (e.kind === 'turret') {
    e.y += e.vy * dt;
  } else if (e.kind === 'chest') {
    e.y += e.vy * dt;
    e.x = e.baseX + Math.sin(e.age * 2.2) * 8;
  } else {
    e.y += e.vy * dt;
  }

  // Firing logic (frenzied elites fire 38% faster)
  const fireRateMul = e.elite === 'frenzied' ? 1.38 : 1;
  e.shootTimer -= dt * fireRateMul;
  if (e.shootTimer <= 0 && e.y > 10 && e.y < 320) {
    if (e.kind === 'miniboss') {
      e.shootTimer = e.variant === 1 ? 0.96 : 1.05;
      e.state = (e.state + 1) % 2;
      if (e.variant === 1) {
        // W8+ Twin-Core Interceptor: alternating twin-core cross salvo & 3-way aimed cyan bolts
        if (e.state === 0) {
          for (const ox of [-10, 10]) {
            for (const ang of [-0.32, 0, 0.32]) {
              const b = enemyBullets.acquire();
              if (!b) break;
              b.x = e.x + ox;
              b.y = e.y + 10;
              b.vx = Math.sin(ang) * 124;
              b.vy = Math.cos(ang) * 124;
              b.r = 3.0;
              b.color = '#a855f7';
              b.core = '#e0f2fe';
              b.grazed = false;
            }
          }
        } else {
          const baseAng = Math.atan2(playerX - e.x, playerY - e.y);
          for (const offset of [-0.2, 0, 0.2]) {
            const b = enemyBullets.acquire();
            if (!b) break;
            const ang = baseAng + offset;
            b.x = e.x;
            b.y = e.y + 10;
            b.vx = Math.sin(ang) * 142;
            b.vy = Math.cos(ang) * 142;
            b.r = 3.2;
            b.color = '#67e8f9';
            b.core = '#ffffff';
            b.grazed = false;
          }
        }
      } else if (e.state === 0) {
        // W3 Crimson Gunship: 5-way fan burst
        for (const ang of [-0.52, -0.26, 0, 0.26, 0.52]) {
          const b = enemyBullets.acquire();
          if (!b) break;
          b.x = e.x;
          b.y = e.y + 12;
          b.vx = Math.sin(ang) * 118;
          b.vy = Math.cos(ang) * 118;
          b.r = 3.2;
          b.color = '#f43f5e';
          b.core = '#fef08a';
          b.grazed = false;
        }
      } else {
        // Twin aimed plasma shots from wing pods
        const baseAng = Math.atan2(playerX - e.x, playerY - e.y);
        for (const ox of [-12, 12]) {
          const b = enemyBullets.acquire();
          if (!b) break;
          b.x = e.x + ox;
          b.y = e.y + 8;
          b.vx = Math.sin(baseAng) * 138;
          b.vy = Math.cos(baseAng) * 138;
          b.r = 3.2;
          b.color = '#f59e0b';
          b.core = '#ffffff';
          b.grazed = false;
        }
      }
    } else if (e.kind === 'shielder') {
      e.shootTimer = 1.55;
      const baseAng = Math.atan2(playerX - e.x, playerY - e.y);
      for (const ox of [-6, 6]) {
        const b = enemyBullets.acquire();
        if (!b) break;
        b.x = e.x + ox;
        b.y = e.y + 10;
        b.vx = Math.sin(baseAng) * 114;
        b.vy = Math.cos(baseAng) * 114;
        b.r = 2.8;
        b.color = '#38bdf8';
        b.core = '#ffffff';
        b.grazed = false;
      }
    } else if (e.kind === 'carrier') {
      e.shootTimer = 1.95;
      for (const ang of [-0.34, 0, 0.34]) {
        const b = enemyBullets.acquire();
        if (!b) break;
        b.x = e.x;
        b.y = e.y + 14;
        b.vx = Math.sin(ang) * 102;
        b.vy = Math.cos(ang) * 102;
        b.r = 3.0;
        b.color = '#f59e0b';
        b.core = '#fef9c3';
        b.grazed = false;
      }
    } else if (e.kind === 'spider') {
      e.shootTimer = 1.65 + Math.random() * 0.6;
      const b = enemyBullets.acquire();
      if (b) {
        const dx = playerX - e.x;
        const dy = playerY - e.y;
        const d = Math.hypot(dx, dy) || 1;
        b.x = e.x;
        b.y = e.y + 8;
        b.vx = (dx / d) * 108;
        b.vy = (dy / d) * 108;
        b.r = 2.6;
        b.color = '#fb7185';
        b.core = '#fff1f2';
        b.grazed = false;
      }
    } else if (e.kind === 'cruiser') {
      e.shootTimer = 1.35 + Math.random() * 0.35;
      for (const ang of [-0.3, 0, 0.3]) {
        const b = enemyBullets.acquire();
        if (!b) break;
        b.x = e.x;
        b.y = e.y + 12;
        b.vx = Math.sin(ang) * 116;
        b.vy = Math.cos(ang) * 116;
        b.r = 3;
        b.color = '#4ade80';
        b.core = '#f0fdf4';
        b.grazed = false;
      }
    } else if (e.kind === 'turret') {
      e.shootTimer = 1.45;
      const baseAng = Math.atan2(playerX - e.x, playerY - e.y);
      for (const offset of [-0.18, 0.18]) {
        const b = enemyBullets.acquire();
        if (!b) break;
        const ang = baseAng + offset;
        b.x = e.x;
        b.y = e.y + 6;
        b.vx = Math.sin(ang) * 124;
        b.vy = Math.cos(ang) * 124;
        b.r = 3.2;
        b.color = '#f59e0b';
        b.core = '#fef9c3';
        b.grazed = false;
      }
    }
  }
}

function drawMiniHpBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  hp: number,
  maxHp: number,
  color: string,
  alwaysShow = false
): void {
  if ((!alwaysShow && hp >= maxHp) || hp <= 0) return;
  const hw = Math.floor(w / 2);
  const fill = Math.max(1, Math.round((hp / maxHp) * (w - 2)));
  BackgroundFX.pRect(ctx, x - hw, y, w, 4, '#0a0816');
  BackgroundFX.pRect(ctx, x - hw + 1, y + 1, w - 2, 2, '#271019');
  BackgroundFX.pRect(ctx, x - hw + 1, y + 1, fill, 2, color);
}

function drawEliteAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  elite: EliteModifier,
  pulse: boolean
): void {
  if (elite === 'armored') {
    const d = r + 3;
    const c = '#67e8f9';
    BackgroundFX.pRect(ctx, x - d, y - d, 4, 1, c);
    BackgroundFX.pRect(ctx, x - d, y - d, 1, 4, c);
    BackgroundFX.pRect(ctx, x + d - 3, y - d, 4, 1, c);
    BackgroundFX.pRect(ctx, x + d, y - d, 1, 4, c);
    BackgroundFX.pRect(ctx, x - d, y + d, 4, 1, c);
    BackgroundFX.pRect(ctx, x - d, y + d - 3, 1, 4, c);
    BackgroundFX.pRect(ctx, x + d - 3, y + d, 4, 1, c);
    BackgroundFX.pRect(ctx, x + d, y + d - 3, 1, 4, c);
  } else if (elite === 'volatile') {
    BackgroundFX.drawPixelOutlineCircle(ctx, x, y, r + (pulse ? 4 : 3), pulse ? '#fde047' : '#f97316');
  } else if (elite === 'frenzied') {
    const c = pulse ? '#f472b6' : '#c084fc';
    BackgroundFX.pRect(ctx, x - r - 3, y - 2, 2, 4, c);
    BackgroundFX.pRect(ctx, x + r + 2, y - 2, 2, 4, c);
  }
}

export function renderEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
  const x = Math.floor(e.x);
  const y = Math.floor(e.y);
  const flash = e.hitFlash > 0;
  const pulse = Math.floor(e.age * 10) % 2 === 0;
  const flap = Math.floor(Math.sin(e.age * 9) * 2);

  BackgroundFX.drawPixelShadow(ctx, x + 2, y + e.r + 3, e.r, 4);

  if (e.elite) {
    drawEliteAura(ctx, x, y, e.r, e.elite, pulse);
  }

  if (e.kind === 'miniboss' && e.variant === 1) {
    // W8+ MINI-BOSS: 16-bit Twin-Headed Void Fiend (Indigo/Violet/Cyan)
    const dark = flash ? '#cbd5e1' : '#1e1b4b';
    const base = flash ? '#f8fafc' : '#4c1d95';
    const mid = flash ? '#ffffff' : '#7c3aed';
    const cyan = flash ? '#ffffff' : '#67e8f9';

    // Flapping demonic bat wings
    BackgroundFX.pRect(ctx, x - 23, y - 6 + flap, 14, 10, '#0a0816');
    BackgroundFX.pRect(ctx, x - 22, y - 5 + flap, 12, 8, dark);
    BackgroundFX.pRect(ctx, x - 20, y - 4 + flap, 10, 4, mid);
    BackgroundFX.pRect(ctx, x - 22, y + 3 + flap, 3, 4, cyan);
    BackgroundFX.pRect(ctx, x + 9, y - 6 + flap, 14, 10, '#0a0816');
    BackgroundFX.pRect(ctx, x + 10, y - 5 + flap, 12, 8, dark);
    BackgroundFX.pRect(ctx, x + 10, y - 4 + flap, 10, 4, mid);
    BackgroundFX.pRect(ctx, x + 19, y + 3 + flap, 3, 4, cyan);

    // Armored beast torso & spine
    BackgroundFX.pRect(ctx, x - 11, y - 12, 22, 20, '#0a0816');
    BackgroundFX.pRect(ctx, x - 10, y - 11, 20, 18, dark);
    BackgroundFX.pRect(ctx, x - 8, y - 9, 16, 14, base);
    BackgroundFX.pRect(ctx, x - 4, y - 13, 8, 4, mid);

    // Twin horned fiend heads
    for (const hx of [-7, 7]) {
      BackgroundFX.pRect(ctx, x + hx - 6, y - 1, 12, 13, '#0a0816');
      BackgroundFX.pRect(ctx, x + hx - 5, y, 10, 11, base);
      BackgroundFX.pRect(ctx, x + hx - 4, y + 1, 8, 6, mid);
      // Curved horns
      BackgroundFX.pRect(ctx, x + hx - 5, y - 4, 2, 4, '#e2e8f0');
      BackgroundFX.pRect(ctx, x + hx + 3, y - 4, 2, 4, '#e2e8f0');
      // Glowing cyan eyes
      BackgroundFX.pRect(ctx, x + hx - 3, y + 4, 2, 2, pulse ? '#ffffff' : cyan);
      BackgroundFX.pRect(ctx, x + hx + 1, y + 4, 2, 2, pulse ? '#ffffff' : cyan);
      // White fangs
      BackgroundFX.pRect(ctx, x + hx - 3, y + 9, 2, 3, '#ffffff');
      BackgroundFX.pRect(ctx, x + hx + 1, y + 9, 2, 3, '#ffffff');
    }

    drawMiniHpBar(ctx, x, y - 22, 36, e.hp, e.maxHp, '#67e8f9', true);
    return;
  }

  if (e.kind === 'miniboss') {
    // W3 MINI-BOSS: 16-bit Crimson Wyvern (Dragon Kaiju)
    const dark = flash ? '#cbd5e1' : '#450a0a';
    const base = flash ? '#f8fafc' : '#991b1b';
    const mid = flash ? '#ffffff' : '#dc2626';
    const gold = flash ? '#ffffff' : '#f59e0b';

    // Spiked dragon tail waving above
    const tailWag = pulse ? 2 : -2;
    BackgroundFX.pRect(ctx, x - 3 + tailWag, y - 20, 6, 9, '#0a0816');
    BackgroundFX.pRect(ctx, x - 2 + tailWag, y - 19, 4, 7, base);
    BackgroundFX.pRect(ctx, x - 1 + tailWag, y - 21, 2, 3, gold);

    // Wide flapping crimson dragon wings
    BackgroundFX.pRect(ctx, x - 23, y - 7 + flap, 16, 14, '#0a0816');
    BackgroundFX.pRect(ctx, x - 22, y - 6 + flap, 14, 12, dark);
    BackgroundFX.pRect(ctx, x - 20, y - 4 + flap, 12, 8, base);
    BackgroundFX.pRect(ctx, x - 19, y - 5 + flap, 10, 2, mid);
    BackgroundFX.pRect(ctx, x - 22, y + 5 + flap, 3, 4, gold);

    BackgroundFX.pRect(ctx, x + 7, y - 7 + flap, 16, 14, '#0a0816');
    BackgroundFX.pRect(ctx, x + 8, y - 6 + flap, 14, 12, dark);
    BackgroundFX.pRect(ctx, x + 8, y - 4 + flap, 12, 8, base);
    BackgroundFX.pRect(ctx, x + 9, y - 5 + flap, 10, 2, mid);
    BackgroundFX.pRect(ctx, x + 19, y + 5 + flap, 3, 4, gold);

    // Armored dragon torso & horned head
    BackgroundFX.pRect(ctx, x - 10, y - 12, 20, 24, '#0a0816');
    BackgroundFX.pRect(ctx, x - 9, y - 11, 18, 22, dark);
    BackgroundFX.pRect(ctx, x - 7, y - 9, 14, 18, base);
    BackgroundFX.pRect(ctx, x - 5, y - 7, 10, 12, mid);
    // Golden crown horns
    BackgroundFX.pRect(ctx, x - 9, y - 14, 3, 6, gold);
    BackgroundFX.pRect(ctx, x + 6, y - 14, 3, 6, gold);
    // Fierce yellow dragon eyes
    BackgroundFX.pRect(ctx, x - 5, y + 2, 3, 2, '#fde047');
    BackgroundFX.pRect(ctx, x + 2, y + 2, 3, 2, '#fde047');
    // Fiery jaw & fangs
    BackgroundFX.pRect(ctx, x - 5, y + 8, 10, 5, '#0a0816');
    BackgroundFX.pRect(ctx, x - 3, y + 9, 6, 3, pulse ? '#fde047' : '#f97316');
    BackgroundFX.pRect(ctx, x - 5, y + 10, 2, 3, '#ffffff');
    BackgroundFX.pRect(ctx, x + 3, y + 10, 2, 3, '#ffffff');

    drawMiniHpBar(ctx, x, y - 24, 36, e.hp, e.maxHp, '#f43f5e', true);
    return;
  }

  if (e.kind === 'shielder') {
    // AEGIS BEETLE: Armored Cobalt Crystal Crab with frontal energy shield
    const dark = flash ? '#cbd5e1' : '#0f172a';
    const base = flash ? '#f8fafc' : '#1e3a8a';
    const lit = flash ? '#ffffff' : '#38bdf8';
    const legShift = pulse ? 1 : 0;

    // 4 beetle legs
    BackgroundFX.pRect(ctx, x - 15, y - 4 + legShift, 4, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - 14, y - 3 + legShift, 3, 2, lit);
    BackgroundFX.pRect(ctx, x + 11, y - 4 - legShift, 4, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x + 11, y - 3 - legShift, 3, 2, lit);
    BackgroundFX.pRect(ctx, x - 15, y + 2 - legShift, 4, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x + 11, y + 2 + legShift, 4, 3, '#0a0816');

    // Thick spiked shell carapace
    BackgroundFX.pRect(ctx, x - 12, y - 9, 24, 17, '#0a0816');
    BackgroundFX.pRect(ctx, x - 11, y - 8, 22, 15, dark);
    BackgroundFX.pRect(ctx, x - 9, y - 7, 18, 12, base);
    BackgroundFX.pRect(ctx, x - 7, y - 7, 14, 3, lit);
    BackgroundFX.pRect(ctx, x - 1, y - 8, 2, 12, dark);
    // Glowing red beetle eyes
    BackgroundFX.pRect(ctx, x - 5, y + 3, 3, 2, '#f43f5e');
    BackgroundFX.pRect(ctx, x + 2, y + 3, 3, 2, '#f43f5e');
    // Front pincers
    BackgroundFX.pRect(ctx, x - 10, y + 6, 4, 4, '#67e8f9');
    BackgroundFX.pRect(ctx, x + 6, y + 6, 4, 4, '#67e8f9');

    // Frontal crystal barrier when UP (state === 0)
    if (e.state === 0) {
      const flicker = e.stateTimer < 0.35 && pulse;
      if (!flicker) {
        BackgroundFX.pRect(ctx, x - 16, y + 10, 32, 4, '#0a0816');
        BackgroundFX.pRect(ctx, x - 15, y + 11, 30, 2, pulse ? '#67e8f9' : '#38bdf8');
        BackgroundFX.pRect(ctx, x - 11, y + 11, 22, 1, '#ffffff');
      }
    }

    drawMiniHpBar(ctx, x, y - 16, 24, e.hp, e.maxHp, '#38bdf8');
    return;
  }

  if (e.kind === 'carrier') {
    // BROOD MOTHER HIVE: Organic Amber Queen Monster with pulsing green egg sacs
    const dark = flash ? '#cbd5e1' : '#451a03';
    const base = flash ? '#f8fafc' : '#92400e';
    const mid = flash ? '#ffffff' : '#d97706';
    const gold = flash ? '#ffffff' : '#fde047';
    const sacPulse = pulse ? 1 : 0;

    // Pulsing organic egg sacs on flanks
    const launching = e.stateTimer < 0.5;
    BackgroundFX.drawPixelFilledCircle(ctx, x - 14, y + 2, 7 + sacPulse, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x - 14, y + 2, 5 + sacPulse, launching ? '#4ade80' : '#15803d');
    BackgroundFX.pRect(ctx, x - 16, y, 2, 2, '#dcfce7');
    BackgroundFX.drawPixelFilledCircle(ctx, x + 14, y + 2, 7 + sacPulse, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x + 14, y + 2, 5 + sacPulse, launching ? '#4ade80' : '#15803d');
    BackgroundFX.pRect(ctx, x + 12, y, 2, 2, '#dcfce7');

    // Queen carapace & spiked crown
    BackgroundFX.pRect(ctx, x - 13, y - 13, 26, 25, '#0a0816');
    BackgroundFX.pRect(ctx, x - 12, y - 12, 24, 23, dark);
    BackgroundFX.pRect(ctx, x - 10, y - 10, 20, 19, base);
    BackgroundFX.pRect(ctx, x - 8, y - 9, 16, 6, mid);
    BackgroundFX.pRect(ctx, x - 9, y - 15, 3, 4, gold);
    BackgroundFX.pRect(ctx, x - 2, y - 16, 4, 5, gold);
    BackgroundFX.pRect(ctx, x + 6, y - 15, 3, 4, gold);

    // 4 glowing cyan queen eyes & mandibles
    BackgroundFX.pRect(ctx, x - 7, y + 1, 3, 2, '#67e8f9');
    BackgroundFX.pRect(ctx, x + 4, y + 1, 3, 2, '#67e8f9');
    BackgroundFX.pRect(ctx, x - 4, y + 4, 2, 2, '#ffffff');
    BackgroundFX.pRect(ctx, x + 2, y + 4, 2, 2, '#ffffff');
    BackgroundFX.pRect(ctx, x - 5, y + 10, 3, 4, '#fef08a');
    BackgroundFX.pRect(ctx, x + 2, y + 10, 3, 4, '#fef08a');

    drawMiniHpBar(ctx, x, y - 21, 32, e.hp, e.maxHp, '#fde047', true);
    return;
  }

  if (e.kind === 'spider') {
    // VOID ARACHNID: 6-legged cosmic spider monster with 3 neon green eyes & fangs
    const stepA = pulse ? 1 : 0;
    const stepB = pulse ? 0 : 1;
    const dark = flash ? '#cbd5e1' : '#1e1b4b';
    const mid = flash ? '#f8fafc' : '#0f5c82';
    const lit = flash ? '#ffffff' : '#38bdf8';

    // 3 pairs of articulated insect legs
    for (const ly of [-7, -1, 5]) {
      const sh = ly === -1 ? stepB : stepA;
      BackgroundFX.pRect(ctx, x - 12, y + ly + sh, 6, 3, '#0a0816');
      BackgroundFX.pRect(ctx, x - 11, y + ly + 1 + sh, 4, 1, lit);
      BackgroundFX.pRect(ctx, x + 6, y + ly + (1 - sh), 6, 3, '#0a0816');
      BackgroundFX.pRect(ctx, x + 7, y + ly + 1 + (1 - sh), 4, 1, lit);
    }

    // Bulbous spider abdomen + head
    BackgroundFX.pRect(ctx, x - 7, y - 8, 14, 15, '#0a0816');
    BackgroundFX.pRect(ctx, x - 6, y - 7, 12, 13, dark);
    BackgroundFX.pRect(ctx, x - 5, y - 6, 10, 9, mid);
    BackgroundFX.pRect(ctx, x - 3, y - 6, 6, 2, lit);

    // 3 glowing neon spider eyes
    BackgroundFX.pRect(ctx, x - 4, y + 1, 2, 2, '#4ade80');
    BackgroundFX.pRect(ctx, x - 1, y, 2, 2, '#fde047');
    BackgroundFX.pRect(ctx, x + 2, y + 1, 2, 2, '#4ade80');
    // Chittering white fangs
    BackgroundFX.pRect(ctx, x - 4, y + 6, 2, 3 + stepA, '#ffffff');
    BackgroundFX.pRect(ctx, x + 2, y + 6, 2, 3 + stepB, '#ffffff');

    if (e.elite) drawMiniHpBar(ctx, x, y - 14, 18, e.hp, e.maxHp, '#67e8f9');
  } else if (e.kind === 'cruiser') {
    // BIO-MANTA RAVAGER: Flapping emerald space manta beast
    const dark = flash ? '#cbd5e1' : '#052e16';
    const base = flash ? '#f8fafc' : '#15803d';
    const mid = flash ? '#fef08a' : '#22c55e';
    const lit = flash ? '#ffffff' : '#86efac';

    // Whip tail stinger at top
    BackgroundFX.pRect(ctx, x - 1 + (pulse ? 1 : -1), y - 18, 2, 7, '#22c55e');
    BackgroundFX.pRect(ctx, x - 2 + (pulse ? 1 : -1), y - 20, 4, 2, '#fde047');

    // Flapping organic manta wings
    BackgroundFX.pRect(ctx, x - 18, y - 4 + flap, 36, 10, '#0a0816');
    BackgroundFX.pRect(ctx, x - 17, y - 3 + flap, 34, 8, dark);
    BackgroundFX.pRect(ctx, x - 15, y - 2 + flap, 30, 5, base);
    BackgroundFX.pRect(ctx, x - 13, y - 2 + flap, 26, 2, mid);
    BackgroundFX.pRect(ctx, x - 16, y + 4 + flap, 3, 4, lit);
    BackgroundFX.pRect(ctx, x + 13, y + 4 + flap, 3, 4, lit);

    // Muscular beast body & spine
    BackgroundFX.pRect(ctx, x - 9, y - 12, 18, 24, '#0a0816');
    BackgroundFX.pRect(ctx, x - 8, y - 11, 16, 22, dark);
    BackgroundFX.pRect(ctx, x - 6, y - 9, 12, 18, base);
    BackgroundFX.pRect(ctx, x - 4, y - 8, 8, 12, mid);

    // Twin fierce yellow eyes + acid maw
    BackgroundFX.pRect(ctx, x - 5, y + 3, 3, 2, '#fde047');
    BackgroundFX.pRect(ctx, x + 2, y + 3, 3, 2, '#fde047');
    BackgroundFX.pRect(ctx, x - 3, y + 8, 6, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x - 2, y + 9, 4, 2, pulse ? '#86efac' : '#4ade80');

    drawMiniHpBar(ctx, x, y - 22, 24, e.hp, e.maxHp, '#4ade80');
  } else if (e.kind === 'chaser') {
    // CRIMSON IMP: Horned demon bat that locks on and dives with open jaws
    const lockBlink = e.state === 1 && Math.floor(e.age * 20) % 2 === 0;
    const dark = flash ? '#cbd5e1' : '#4c0519';
    const mid = flash ? '#ffffff' : lockBlink ? '#f59e0b' : '#be123c';
    const lit = flash ? '#fef08a' : lockBlink ? '#fde047' : '#fb7185';
    const wingY = e.state === 2 ? -3 : flap;

    // Demon bat wings
    BackgroundFX.pRect(ctx, x - 12, y - 5 + wingY, 24, 6, '#0a0816');
    BackgroundFX.pRect(ctx, x - 11, y - 4 + wingY, 22, 4, dark);
    BackgroundFX.pRect(ctx, x - 10, y - 3 + wingY, 20, 2, mid);

    // Imp body & curved white horns
    BackgroundFX.pRect(ctx, x - 6, y - 7, 12, 15, '#0a0816');
    BackgroundFX.pRect(ctx, x - 5, y - 6, 10, 13, mid);
    BackgroundFX.pRect(ctx, x - 3, y - 5, 6, 8, lit);
    BackgroundFX.pRect(ctx, x - 7, y - 10, 2, 5, '#ffffff');
    BackgroundFX.pRect(ctx, x + 5, y - 10, 2, 5, '#ffffff');

    // Glowing yellow demon eyes & fanged dive jaw
    BackgroundFX.pRect(ctx, x - 4, y - 1, 2, 2, '#fde047');
    BackgroundFX.pRect(ctx, x + 2, y - 1, 2, 2, '#fde047');
    BackgroundFX.pRect(ctx, x - 3, y + 3, 6, e.state === 2 ? 4 : 2, '#0a0816');
    BackgroundFX.pRect(ctx, x - 3, y + 3, 1, 2, '#ffffff');
    BackgroundFX.pRect(ctx, x + 2, y + 3, 1, 2, '#ffffff');

    if (e.state === 1) {
      const c = lockBlink ? '#fde047' : '#f43f5e';
      BackgroundFX.pRect(ctx, x - 13, y - 11, 4, 1, c);
      BackgroundFX.pRect(ctx, x - 13, y - 11, 1, 4, c);
      BackgroundFX.pRect(ctx, x + 9, y - 11, 4, 1, c);
      BackgroundFX.pRect(ctx, x + 12, y - 11, 1, 4, c);
      BackgroundFX.pRect(ctx, x - 13, y + 11, 4, 1, c);
      BackgroundFX.pRect(ctx, x - 13, y + 8, 1, 4, c);
      BackgroundFX.pRect(ctx, x + 9, y + 11, 4, 1, c);
      BackgroundFX.pRect(ctx, x + 12, y + 8, 1, 4, c);
    }
  } else if (e.kind === 'turret') {
    // CYCLOPS BRAIN-EYE: Floating alien brain-eye monster with writhing tentacles
    const dark = flash ? '#cbd5e1' : '#3b0764';
    const base = flash ? '#f8fafc' : '#6b21a8';
    const mid = flash ? '#ffffff' : '#9333ea';
    const rim = flash ? '#ffffff' : '#e9d5ff';
    const charging = e.shootTimer < 0.35;
    const tent = pulse ? 1 : -1;

    // 4 writhing tentacles beneath
    for (const tx of [-8, -3, 2, 7]) {
      BackgroundFX.pRect(ctx, x + tx, y + 8, 3, 7, '#0a0816');
      BackgroundFX.pRect(ctx, x + tx + (tx < 0 ? tent : -tent), y + 9, 2, 6, mid);
    }

    // Ridged alien brain dome
    BackgroundFX.drawPixelFilledCircle(ctx, x, y - 1, 13, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y - 1, 11, dark);
    BackgroundFX.drawPixelFilledCircle(ctx, x, y - 2, 9, base);
    BackgroundFX.pRect(ctx, x - 6, y - 9, 12, 3, mid);
    BackgroundFX.pRect(ctx, x - 4, y - 9, 8, 1, rim);

    // Giant central cyclops eyeball
    BackgroundFX.drawPixelFilledCircle(ctx, x, y + 1, 7, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y + 1, 5, '#fef9c3');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y + 1, charging ? 4 : 3, charging ? '#f43f5e' : '#f59e0b');
    BackgroundFX.pRect(ctx, x - 1, y, 2, 2, '#0a0816');
    BackgroundFX.pRect(ctx, x - 2, y - 1, 1, 1, '#ffffff');

    drawMiniHpBar(ctx, x, y - 19, 26, e.hp, e.maxHp, '#f59e0b');
  } else if (e.kind === 'chest') {
    // MIMIC CHEST: 16-bit RPG Monster Treasure Chest with peeking eyes & teeth
    const bob = Math.floor(Math.sin(e.age * 5) * 1.5);
    const cy = y + bob;
    BackgroundFX.pRect(ctx, x - 11, cy - 9, 22, 18, '#0a0816');
    BackgroundFX.pRect(ctx, x - 10, cy - 8, 20, 16, flash ? '#ffffff' : '#92400e');
    BackgroundFX.pRect(ctx, x - 9, cy - 7, 18, 6, flash ? '#fef08a' : '#f59e0b');
    BackgroundFX.pRect(ctx, x - 9, cy - 7, 18, 2, '#fef08a');
    BackgroundFX.pRect(ctx, x - 9, cy + 2, 18, 5, flash ? '#fef08a' : '#d97706');
    // Dark mimic maw with glowing eyes & white teeth
    BackgroundFX.pRect(ctx, x - 9, cy - 2, 18, 4, '#0a0816');
    BackgroundFX.pRect(ctx, x - 5, cy - 1, 2, 2, '#fde047');
    BackgroundFX.pRect(ctx, x + 3, cy - 1, 2, 2, '#fde047');
    for (let tx = -7; tx <= 5; tx += 4) {
      BackgroundFX.pRect(ctx, x + tx, cy + 1, 2, 2, '#ffffff');
    }
    if (pulse) {
      BackgroundFX.pRect(ctx, x + 8, cy - 11, 1, 3, '#ffffff');
      BackgroundFX.pRect(ctx, x + 7, cy - 10, 3, 1, '#ffffff');
    }
  } else {
    // MAGMA SKULL COMET: Flaming demon skull meteor
    BackgroundFX.pRect(ctx, x - 5, y - 15 - (pulse ? 3 : 1), 10, 8, '#ea580c');
    BackgroundFX.pRect(ctx, x - 3, y - 13, 6, 5, '#fde047');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, e.r + 1, '#0a0816');
    BackgroundFX.drawPixelFilledCircle(ctx, x, y, e.r, flash ? '#ffffff' : '#44403c');
    BackgroundFX.drawPixelFilledCircle(ctx, x - 1, y - 1, e.r - 2, flash ? '#fef08a' : '#78716c');
    // Glowing fiery skull eyes & jaw
    BackgroundFX.pRect(ctx, x - 5, y - 2, 3, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x + 2, y - 2, 3, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - 4, y - 1, 2, 2, pulse ? '#fde047' : '#f97316');
    BackgroundFX.pRect(ctx, x + 2, y - 1, 2, 2, pulse ? '#fde047' : '#f97316');
    BackgroundFX.pRect(ctx, x - 3, y + 3, 6, 3, '#0a0816');
    BackgroundFX.pRect(ctx, x - 2, y + 3, 1, 2, '#fef08a');
    BackgroundFX.pRect(ctx, x + 1, y + 3, 1, 2, '#fef08a');
  }
}
