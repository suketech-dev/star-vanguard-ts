import { BackgroundFX } from './BackgroundFX';
import type { PowerUpItem, PowerUpKind } from '../types';

export interface PowerUpPalette {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
  readonly glow: string;
}

export const POWERUP_PALETTES: Record<PowerUpKind, PowerUpPalette> = {
  P: { main: '#22d3ee', light: '#e0f2fe', dark: '#0e7490', glow: '#67e8f9' },
  S: { main: '#38bdf8', light: '#f0f9ff', dark: '#0369a1', glow: '#7dd3fc' },
  B: { main: '#fbbf24', light: '#fef9c3', dark: '#b45309', glow: '#fde047' },
  H: { main: '#4ade80', light: '#dcfce7', dark: '#15803d', glow: '#86efac' },
  M: { main: '#c084fc', light: '#f5d0fe', dark: '#7e22ce', glow: '#e879f9' },
  X: { main: '#f472b6', light: '#fdf2f8', dark: '#be185d', glow: '#f9a8d4' },
};

function drawKindGlyph(
  ctx: CanvasRenderingContext2D,
  kind: PowerUpKind,
  px: number,
  py: number,
  pal: PowerUpPalette,
  pulse: boolean
): void {
  if (kind === 'P') {
    // Twin upward energy chevron (Weapon Power)
    BackgroundFX.pRect(ctx, px - 1, py - 4, 2, 2, '#ffffff');
    BackgroundFX.pRect(ctx, px - 3, py - 2, 2, 2, pal.light);
    BackgroundFX.pRect(ctx, px + 1, py - 2, 2, 2, pal.light);
    BackgroundFX.pRect(ctx, px - 4, py, 2, 2, pal.main);
    BackgroundFX.pRect(ctx, px + 2, py, 2, 2, pal.main);
    BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 4, pulse ? '#ffffff' : pal.glow);
    BackgroundFX.pRect(ctx, px - 2, py + 2, 4, 1, pal.light);
  } else if (kind === 'S') {
    // Armored hex shield crest
    BackgroundFX.pRect(ctx, px - 4, py - 4, 8, 5, pal.main);
    BackgroundFX.pRect(ctx, px - 3, py + 1, 6, 2, pal.main);
    BackgroundFX.pRect(ctx, px - 2, py + 3, 4, 1, pal.main);
    BackgroundFX.pRect(ctx, px - 1, py + 4, 2, 1, pal.main);
    BackgroundFX.pRect(ctx, px - 3, py - 3, 6, 3, pal.light);
    BackgroundFX.pRect(ctx, px - 2, py - 2, 4, 3, '#0e7490');
    BackgroundFX.pRect(ctx, px - 1, py - 2, 2, 4, pulse ? '#ffffff' : pal.glow);
  } else if (kind === 'B') {
    // Solar-Gold EMP core orb with top igniter
    BackgroundFX.pRect(ctx, px - 1, py - 5, 2, 2, pulse ? '#ffffff' : '#f97316');
    BackgroundFX.pRect(ctx, px - 2, py - 3, 4, 1, pal.dark);
    BackgroundFX.pRect(ctx, px - 3, py - 2, 6, 6, pal.main);
    BackgroundFX.pRect(ctx, px - 4, py - 1, 8, 4, pal.main);
    BackgroundFX.pRect(ctx, px - 2, py - 1, 4, 4, pal.light);
    BackgroundFX.pRect(ctx, px - 1, py, 2, 2, '#0a0816');
    BackgroundFX.pRect(ctx, px - 2, py - 1, 1, 1, '#ffffff');
  } else if (kind === 'H') {
    // Emerald repair cross
    BackgroundFX.pRect(ctx, px - 2, py - 4, 4, 8, pal.light);
    BackgroundFX.pRect(ctx, px - 4, py - 2, 8, 4, pal.light);
    BackgroundFX.pRect(ctx, px - 1, py - 3, 2, 6, pulse ? '#ffffff' : pal.main);
    BackgroundFX.pRect(ctx, px - 3, py - 1, 6, 2, pulse ? '#ffffff' : pal.main);
  } else if (kind === 'M') {
    // Violet U-magnet with glowing poles
    BackgroundFX.pRect(ctx, px - 4, py - 3, 2, 6, pal.main);
    BackgroundFX.pRect(ctx, px + 2, py - 3, 2, 6, pal.main);
    BackgroundFX.pRect(ctx, px - 3, py + 2, 6, 2, pal.main);
    BackgroundFX.pRect(ctx, px - 2, py + 1, 4, 1, pal.dark);
    BackgroundFX.pRect(ctx, px - 4, py - 4, 2, 2, pulse ? '#ffffff' : '#f43f5e');
    BackgroundFX.pRect(ctx, px + 2, py - 4, 2, 2, pulse ? '#ffffff' : '#67e8f9');
  } else {
    // Neon-Magenta Fever x2 twin star
    BackgroundFX.pRect(ctx, px - 1, py - 4, 2, 8, pal.light);
    BackgroundFX.pRect(ctx, px - 4, py - 1, 8, 2, pal.light);
    BackgroundFX.pRect(ctx, px - 2, py - 2, 4, 4, pal.main);
    BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 2, pulse ? '#ffffff' : pal.glow);
    BackgroundFX.pRect(ctx, px - 3, py - 3, 1, 1, '#ffffff');
    BackgroundFX.pRect(ctx, px + 2, py + 2, 1, 1, '#ffffff');
  }
}

/**
 * Renders redesigned 16-bit Power-Up energy beacons with bespoke per-type glyphs,
 * comet fall trails, rotating orbital pips, and crisp readability over bullet curtains.
 */
export function renderPowerUps(
  ctx: CanvasRenderingContext2D,
  powerUps: readonly PowerUpItem[],
  time: number
): void {
  const pulse = Math.floor(time * 8) % 2 === 0;
  for (const pu of powerUps) {
    const pal = POWERUP_PALETTES[pu.kind];
    const px = Math.floor(pu.x);
    const py = Math.floor(pu.y + Math.sin(time * 6 + pu.x) * 1.4);

    // Subtle rising comet tail so drops clearly separate from static terrain & enemy shots
    BackgroundFX.pRect(ctx, px - 1, py - 13, 2, 3, pal.dark);
    BackgroundFX.pRect(ctx, px - 1, py - 16, 1, 2, pal.glow);
    if (pulse) {
      BackgroundFX.pRect(ctx, px + 2, py - 12, 1, 2, pal.light);
    }

    // Soft outer beacon ring + 2 counter-orbiting energy pips
    const haloR = pulse ? 11 : 10;
    BackgroundFX.drawPixelOutlineCircle(ctx, px, py, haloR, '#0a0816');
    const orbAng = time * 4.2 + pu.age * 2;
    for (let i = 0; i < 2; i++) {
      const a = orbAng + i * Math.PI;
      const ox = Math.floor(px + Math.cos(a) * haloR);
      const oy = Math.floor(py + Math.sin(a) * haloR);
      BackgroundFX.pRect(ctx, ox - 1, oy - 1, 2, 2, i === 0 ? '#ffffff' : pal.glow);
    }

    // Octagonal beveled capsule housing
    BackgroundFX.pRect(ctx, px - 6, py - 8, 12, 16, '#0a0816');
    BackgroundFX.pRect(ctx, px - 8, py - 6, 16, 12, '#0a0816');
    BackgroundFX.pRect(ctx, px - 5, py - 7, 10, 14, pal.main);
    BackgroundFX.pRect(ctx, px - 7, py - 5, 14, 10, pal.main);
    // Dark recessed interior for maximum icon contrast
    BackgroundFX.pRect(ctx, px - 5, py - 5, 10, 10, '#0f0c24');
    BackgroundFX.pRect(ctx, px - 4, py - 4, 8, 8, '#171233');
    // Glossy top bevel & bottom shadow lip
    BackgroundFX.pRect(ctx, px - 4, py - 7, 8, 1, '#ffffff');
    BackgroundFX.pRect(ctx, px - 4, py + 6, 8, 1, pal.dark);

    // Bespoke 16-bit icon glyph per power-up type
    drawKindGlyph(ctx, pu.kind, px, py, pal, pulse);
  }
}
