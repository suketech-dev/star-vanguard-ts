import { BackgroundFX } from './BackgroundFX';
import { PixelFont } from './PixelFont';
import type { PowerUpItem, PowerUpKind } from '../types';

export interface PowerUpPalette {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
  readonly glow: string;
  readonly label: string;
}

export const POWERUP_PALETTES: Record<PowerUpKind, PowerUpPalette> = {
  P: { main: '#858585', light: '#eeeeee', dark: '#595959', glow: '#c3c3c3', label: 'PWR' },
  S: { main: '#656565', light: '#eeeeee', dark: '#454545', glow: '#9c9c9c', label: 'SHD' },
  B: { main: '#a7a7a7', light: '#ffffff', dark: '#686868', glow: '#d7d7d7', label: 'EMP' },
  H: { main: '#6f6f6f', light: '#ffffff', dark: '#484848', glow: '#a7a7a7', label: 'HP+' },
  M: { main: '#656565', light: '#eeeeee', dark: '#474747', glow: '#a4a4a4', label: 'MAG' },
  X: { main: '#666666', light: '#efefef', dark: '#454545', glow: '#a1a1a1', label: '2X' },
};

function drawFriendlyIcon(
  ctx: CanvasRenderingContext2D,
  kind: PowerUpKind,
  px: number,
  py: number,
  pal: PowerUpPalette
): void {
  if (kind === 'P') {
    // Clean upward arrow (Weapon Upgrade)
    BackgroundFX.pRect(ctx, px - 1, py - 4, 2, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 3, py - 2, 6, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 1, py, 2, 4, '#000000');
    BackgroundFX.pRect(ctx, px, py - 3, 1, 1, pal.glow);
    BackgroundFX.pRect(ctx, px - 1, py - 2, 2, 5, '#ffffff');
  } else if (kind === 'S') {
    // Clean flat shield badge
    BackgroundFX.pRect(ctx, px - 3, py - 3, 6, 4, '#000000');
    BackgroundFX.pRect(ctx, px - 2, py + 1, 4, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 1, py + 3, 2, 1, '#000000');
    BackgroundFX.pRect(ctx, px - 2, py - 2, 4, 3, pal.glow);
    BackgroundFX.pRect(ctx, px - 1, py + 1, 2, 1, pal.glow);
    BackgroundFX.pRect(ctx, px - 1, py - 2, 1, 2, '#ffffff');
  } else if (kind === 'B') {
    // Clean lightning bolt (EMP charge — not a spiky mine!)
    BackgroundFX.pRect(ctx, px, py - 4, 3, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 2, py - 2, 4, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 3, py, 5, 1, '#000000');
    BackgroundFX.pRect(ctx, px - 1, py + 1, 3, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 2, py + 3, 2, 1, '#000000');
    BackgroundFX.pRect(ctx, px + 1, py - 3, 1, 2, '#ffffff');
    BackgroundFX.pRect(ctx, px - 1, py - 1, 2, 2, pal.glow);
  } else if (kind === 'H') {
    // Bright medkit cross
    BackgroundFX.pRect(ctx, px - 1, py - 4, 2, 8, '#000000');
    BackgroundFX.pRect(ctx, px - 4, py - 1, 8, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 1, py - 3, 2, 6, pal.main);
    BackgroundFX.pRect(ctx, px - 3, py - 1, 6, 2, pal.main);
  } else if (kind === 'M') {
    // Clean wide U-magnet (friendly tool silhouette)
    BackgroundFX.pRect(ctx, px - 4, py - 3, 2, 5, '#000000');
    BackgroundFX.pRect(ctx, px + 2, py - 3, 2, 5, '#000000');
    BackgroundFX.pRect(ctx, px - 3, py + 2, 6, 2, '#000000');
    BackgroundFX.pRect(ctx, px - 4, py - 3, 2, 2, '#777777');
    BackgroundFX.pRect(ctx, px + 2, py - 3, 2, 2, '#9c9c9c');
  } else {
    // Clean bold X2 star tag
    PixelFont.drawCentered(ctx, '2X', px, py, '#000000', 1, pal.light);
  }
}

/**
 * Renders unmistakably FRIENDLY, collectible supply-badge Power-ups (v4.14.1):
 * - Pure-white flat rounded pill border (no dark core, no orbiting pips, no comet tail)
 * - Soft pastel-bright interior plate with animated shimmer glint
 * - Crisp mini text tag beneath (PWR / SHD / EMP / HP+ / MAG / 2X)
 */
export function renderPowerUps(
  ctx: CanvasRenderingContext2D,
  powerUps: readonly PowerUpItem[],
  time: number
): void {
  const pulse = Math.floor(time * 6) % 2 === 0;
  for (const pu of powerUps) {
    const pal = POWERUP_PALETTES[pu.kind];
    const px = Math.floor(pu.x);
    const py = Math.floor(pu.y + Math.sin(time * 5 + pu.x) * 1.2);

    // 1) Crisp flat white outer pill border (distinct from dark-outlined enemies & round bullets)
    BackgroundFX.pRect(ctx, px - 7, py - 7, 14, 14, '#ffffff');
    BackgroundFX.pRect(ctx, px - 8, py - 5, 16, 10, '#ffffff');
    // Subtle dark drop shadow strictly beneath for legibility on bright terrain
    BackgroundFX.pRect(ctx, px - 6, py + 7, 12, 1, 'rgba(10, 8, 22, 0.72)');

    // 2) Colored outer bezel trim (1px inside white edge)
    BackgroundFX.pRect(ctx, px - 6, py - 6, 12, 12, pal.main);
    BackgroundFX.pRect(ctx, px - 7, py - 4, 14, 8, pal.main);

    // 3) Bright pastel interior plate (NEVER dark/hostile)
    BackgroundFX.pRect(ctx, px - 5, py - 5, 10, 10, pal.light);
    BackgroundFX.pRect(ctx, px - 6, py - 3, 12, 6, pal.light);

    // 4) Soft diagonal shine shimmer (treasure/card feel)
    if (pulse) {
      BackgroundFX.pRect(ctx, px - 5, py - 5, 3, 1, '#ffffff');
      BackgroundFX.pRect(ctx, px - 5, py - 4, 2, 1, '#ffffff');
    }

    // 5) Crisp friendly icon inside the bright pill
    drawFriendlyIcon(ctx, pu.kind, px, py, pal);

    // 6) Tiny readable label tag right underneath (zero ambiguity!)
    PixelFont.drawCentered(ctx, pal.label, px, py + 11, pulse ? '#ffffff' : pal.glow, 1, '#000000');
  }
}
