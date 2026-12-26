import { BackgroundFX } from './BackgroundFX';
import type { PlayerBullet, PlayerBulletKind } from '../entities/Projectile';

/**
 * 16-Bit Arcade Projectile Design System (v2.4.0)
 *
 * Visual Hierarchy Contract:
 * - Player shots use 3-tone translucent energy shading (Glow -> Body -> Highlight)
 *   with aerodynamic vertical silhouettes and ZERO heavy black ink outlines.
 * - Enemy shots retain 100% opacity + #0a0816 ink rims + pure white cores so
 *   threats always read first in dense bullet curtains.
 *
 * Grid Legend:
 *  '.' = transparent
 *  'G' = soft translucent outer glow (alpha 0.24)
 *  'T' = fading kinetic tail wake (alpha 0.34)
 *  'D' = deep shaded bevel / fin (alpha 0.62)
 *  'M' = primary saturated energy body (alpha 0.78)
 *  'H' = luminous forward core / spearhead (alpha 0.92)
 *  'F' = missile outer thruster flame (#f97316, alpha 0.72)
 *  'Y' = missile inner thruster core (#fef08a, alpha 0.88)
 */

interface ProjectileSpriteSet {
  readonly frames: readonly (readonly string[])[];
}

const PLASMA_SPRITES: ProjectileSpriteSet = {
  frames: [
    [
      '..G..',
      '.GMG.',
      '.MHM.',
      'GMHMG',
      'DMHMD',
      '.DMD.',
      '.TMT.',
      '..T..',
      '..G..',
    ],
    [
      '..G..',
      '.GMG.',
      '.MHM.',
      'GMHMG',
      'DMHMD',
      '.DMD.',
      '.TTT.',
      '..T..',
      '.....',
    ],
  ],
};

const LASER_SPRITES: ProjectileSpriteSet = {
  frames: [
    [
      '..H..',
      '.GMG.',
      '.MHM.',
      'GMHMG',
      'GMHMG',
      'GMHMG',
      '.MHM.',
      '.MHM.',
      '.DMD.',
      '.DMD.',
      '.TMT.',
      '..T..',
      '..G..',
    ],
    [
      '..H..',
      '.GMG.',
      '.MHM.',
      'GMHMG',
      'GMHMG',
      'GMHMG',
      '.MHM.',
      '.DMD.',
      '.DMD.',
      '.TMT.',
      '..T..',
      '..G..',
      '.....',
    ],
  ],
};

const LANCE_SPRITES: ProjectileSpriteSet = {
  frames: [
    [
      '...H...',
      '..GMG..',
      '..MHM..',
      '.GMHMG.',
      '.MHHHM.',
      'GDMHMDG',
      'G.MHM.G',
      '..MHM..',
      '..MHM..',
      '..DMD..',
      '..DMD..',
      '..TMT..',
      '...T...',
      '...G...',
    ],
    [
      '...H...',
      '..GMG..',
      '..MHM..',
      '.GMHMG.',
      '.MHHHM.',
      'GDMHMDG',
      '..MHM..',
      '..MHM..',
      '..DMD..',
      '..DMD..',
      '..TMT..',
      '...T...',
      '...G...',
      '.......',
    ],
  ],
};

const CRYSTAL_SPRITES: ProjectileSpriteSet = {
  frames: [
    [
      '..H..',
      '.GHD.',
      '.MHD.',
      'GMHMD',
      '.MHD.',
      '.MMD.',
      '..MD.',
      '..TD.',
      '..T..',
      '..G..',
    ],
    [
      '..H..',
      '.GHD.',
      '.MHD.',
      'GMHMD',
      '.MHD.',
      '.DMD.',
      '..MD.',
      '..T..',
      '..G..',
      '.....',
    ],
  ],
};

const MISSILE_SPRITES: ProjectileSpriteSet = {
  frames: [
    [
      '..H..',
      '.MHM.',
      '.MMD.',
      '.MMD.',
      'DMMMD',
      'D.M.D',
      '.FYF.',
      '..F..',
      '..G..',
    ],
    [
      '..H..',
      '.MHM.',
      '.MMD.',
      '.MMD.',
      'DMMMD',
      'D.M.D',
      '.FFF.',
      '..Y..',
      '.....',
    ],
  ],
};

export const PLAYER_PROJECTILE_SPRITES: Readonly<Record<PlayerBulletKind, ProjectileSpriteSet>> = {
  plasma: PLASMA_SPRITES,
  laser: LASER_SPRITES,
  lance: LANCE_SPRITES,
  crystal: CRYSTAL_SPRITES,
  missile: MISSILE_SPRITES,
};

interface ToneRamp {
  readonly deep: string;
  readonly mid: string;
  readonly glow: string;
  readonly high: string;
}

const rampCache = new Map<string, ToneRamp>();

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [248, 250, 252];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    clampByte(r).toString(16).padStart(2, '0') +
    clampByte(g).toString(16).padStart(2, '0') +
    clampByte(b).toString(16).padStart(2, '0')
  );
}

/**
 * Derives a cohesive 16-bit 3-tone pixel shading ramp from a bullet's base color + core.
 */
export function getBulletToneRamp(color: string, core: string): ToneRamp {
  const key = `${color}|${core}`;
  const cached = rampCache.get(key);
  if (cached) return cached;

  const [r, g, b] = hexToRgb(color);
  // Deep bevel: darker & slightly cooler for crisp 16-bit shading
  const deep = rgbToHex(r * 0.56, g * 0.52, Math.min(255, b * 0.68 + 12));
  // Soft outer glow: slightly brighter tint of base color
  const glow = rgbToHex(r + (255 - r) * 0.25, g + (255 - g) * 0.25, b + (255 - b) * 0.25);

  const ramp: ToneRamp = {
    deep,
    mid: color,
    glow,
    high: core,
  };
  rampCache.set(key, ramp);
  return ramp;
}

const bitmapCache = new Map<string, HTMLCanvasElement>();

export function getProjectileBitmapCacheSize(): number {
  return bitmapCache.size;
}

export function clearProjectileBitmapCache(): void {
  bitmapCache.clear();
}

function drawSpritePixels(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  ox: number,
  oy: number,
  color: string,
  core: string,
  baseScale: number
): void {
  const ramp = getBulletToneRamp(color, core);
  const h = rows.length;
  const w = rows[0].length;
  for (let ry = 0; ry < h; ry++) {
    const row = rows[ry];
    for (let rx = 0; rx < w; rx++) {
      const ch = row[rx];
      if (ch === '.') continue;
      let fill = ramp.mid;
      let alpha = 0.84 * baseScale;
      if (ch === 'G') {
        fill = ramp.glow;
        alpha = 0.30 * baseScale;
      } else if (ch === 'T') {
        fill = ramp.mid;
        alpha = 0.34 * baseScale;
      } else if (ch === 'D') {
        fill = ramp.deep;
        alpha = 0.62 * baseScale;
      } else if (ch === 'H') {
        fill = ramp.high;
        alpha = 0.96 * baseScale;
      } else if (ch === 'F') {
        fill = '#f97316';
        alpha = 0.72;
      } else if (ch === 'Y') {
        fill = '#fef08a';
        alpha = 0.88;
      }
      ctx.globalAlpha = alpha;
      BackgroundFX.pRect(ctx, ox + rx, oy + ry, 1, 1, fill);
    }
  }
}

function getOrBakeProjectileBitmap(
  kind: PlayerBulletKind,
  frameIdx: number,
  color: string,
  core: string
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${kind}|${frameIdx}|${color}|${core}`;
  const cached = bitmapCache.get(key);
  if (cached) return cached;

  const rows = PLAYER_PROJECTILE_SPRITES[kind].frames[frameIdx];
  const h = rows.length;
  const w = rows[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const bctx = canvas.getContext('2d');
  if (!bctx) return null;

  const baseScale = kind === 'lance' || kind === 'laser' ? 1.0 : 0.92;
  drawSpritePixels(bctx, rows, 0, 0, color, core, baseScale);
  bitmapCache.set(key, canvas);
  return canvas;
}

export function renderPlayerProjectileSprite(
  ctx: CanvasRenderingContext2D,
  b: PlayerBullet,
  time = 0
): void {
  const effectiveKind: PlayerBulletKind =
    b.kind === 'laser' && b.pierceLeft > 0 ? 'lance' : b.kind;
  const spriteSet = PLAYER_PROJECTILE_SPRITES[effectiveKind];
  const frameIdx = Math.floor(time * 10) % spriteSet.frames.length;
  const rows = spriteSet.frames[frameIdx];

  const h = rows.length;
  const w = rows[0].length;
  const ox = Math.floor(b.x) - Math.floor(w / 2);
  const oy = Math.floor(b.y) - Math.floor(h / 2);

  const bitmap = getOrBakeProjectileBitmap(effectiveKind, frameIdx, b.color, b.core);
  if (bitmap) {
    ctx.drawImage(bitmap, ox, oy);
    return;
  }

  // Headless / fallback path
  const baseScale = effectiveKind === 'lance' || effectiveKind === 'laser' ? 1.0 : 0.92;
  ctx.save();
  drawSpritePixels(ctx, rows, ox, oy, b.color, b.core, baseScale);
  ctx.restore();
}
