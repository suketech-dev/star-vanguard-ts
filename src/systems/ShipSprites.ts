/**
 * Hand-crafted 16-Bit SNES/Arcade Pixel Art Player Starfighter Sprite Atlas
 * Covers all 4 ships (Vanguard, Phantom, Titan, Nova) + Lv5 Ace Skins + Wingman Drones.
 * Uses mirrored half-width pixel matrices with OffscreenCanvas pre-baking for crisp 60 FPS.
 */

import type { ShipId } from '../data/ships';

type Palette = Record<string, string>;

interface ShipSpriteDef {
  rows: readonly string[];
  palette: Palette;
  skinPalette: Palette;
}

function expandMirrored(rows: readonly string[]): string[] {
  return rows.map((row) => row + row.split('').reverse().join(''));
}

export const SHIP_SPRITES: Record<ShipId, ShipSpriteDef> = {
  // 1. VANGUARD (26x24) — Classic 16-bit delta-wing starfighter (Standard White/Red -> Lv5 Crimson Ace Gold)
  vanguard: {
    palette: {
      k: '#0a0816', // ink outline
      d: '#475569', // slate shadow
      b: '#94a3b8', // hull mid
      m: '#cbd5e1', // hull bright
      l: '#f8fafc', // specular white
      a: '#b91c1c', // crimson stripe dark
      r: '#ef4444', // crimson stripe bright
      c: '#0284c7', // canopy dark
      g: '#38bdf8', // canopy mid
      s: '#bae6fd', // canopy glint
      w: '#ffffff', // pure shine
      e: '#f59e0b', // thruster housing
    },
    skinPalette: {
      k: '#0a0816',
      d: '#450a0a',
      b: '#991b1b',
      m: '#dc2626',
      l: '#f87171',
      a: '#d97706',
      r: '#fde047',
      c: '#0369a1',
      g: '#67e8f9',
      s: '#e0f2fe',
      w: '#ffffff',
      e: '#fde047',
    },
    rows: [
      '...........kk',
      '..........krr',
      '..........kar',
      '.........kmml',
      '.........kmll',
      '........kbmll',
      '........kbmll',
      '.......kbbmll',
      '.......kbcggs',
      '......kbbcgsw',
      '......kbbcgss',
      '.kk...kbbccgg',
      'kllk.kdbbmmll',
      'kmmkkdbmmrmll',
      'kbmkkbmmrrmll',
      'kbbkbmmrrrmll',
      'kdbbmllrrbmll',
      'kddbmmmrrbmll',
      'kddbbbbabbbml',
      '.kkddbbdbbbml',
      '...kkkkdbbbll',
      '.......kdbbel',
      '........kdkee',
      '.........kkk.',
    ],
  },

  // 2. PHANTOM (26x24) — Swept-forward stealth scythe interceptor (Standard Indigo/Cyan -> Lv5 Ghost Ice)
  phantom: {
    palette: {
      k: '#0a0816',
      d: '#1e1b4b', // abyss shadow
      b: '#312e81', // stealth indigo
      m: '#4f46e5', // cobalt highlight
      l: '#818cf8', // bright edge
      c: '#0284c7', // blade dark
      g: '#38bdf8', // blade neon
      s: '#67e8f9', // bright cyan
      w: '#ffffff', // specular
      y: '#fde047', // core glint
    },
    skinPalette: {
      k: '#0a0816',
      d: '#083344',
      b: '#155e75',
      m: '#06b6d4',
      l: '#a5f3fc',
      c: '#38bdf8',
      g: '#bae6fd',
      s: '#ffffff',
      w: '#ffffff',
      y: '#fde047',
    },
    rows: [
      '...........kk',
      '..........kss',
      '..........kgs',
      '.........kcgs',
      '.........kmml',
      '..kk.....kbml',
      '.ksk....kbbml',
      '.kgk....kbcgs',
      'kcgk...kbcgsw',
      'kcsk...kbcgss',
      'kcgk..kbbccgg',
      'kcbk..kbbmmyy',
      'kdbkkdbbbmmll',
      'kdbbkbmmmllmm',
      'kddbbmmlllmmm',
      'kddbbbmmbbmmm',
      '.kddbbbbdbmml',
      '..kkddbbdbmml',
      '....kkkkdbmll',
      '.......kdbmml',
      '.......kddbsl',
      '........kdksg',
      '.........kkk.',
      '.............',
    ],
  },

  // 3. TITAN (28x24) — Heavy twin-hull armored gunship (Standard Steel/Amber -> Lv5 Obsidian Gold)
  titan: {
    palette: {
      k: '#0a0816',
      d: '#1e293b', // dark steel
      b: '#334155', // hull steel
      m: '#64748b', // mid armor
      l: '#94a3b8', // lit bevel
      s: '#cbd5e1', // specular metal
      a: '#b45309', // amber dark
      g: '#f59e0b', // amber mid
      y: '#fde047', // gold highlight
      v: '#15803d', // emerald visor dark
      e: '#4ade80', // emerald visor bright
      w: '#ffffff', // glint
    },
    skinPalette: {
      k: '#0a0816',
      d: '#09090b',
      b: '#18181b',
      m: '#27272a',
      l: '#52525b',
      s: '#fde047',
      a: '#b45309',
      g: '#f59e0b',
      y: '#fef08a',
      v: '#0369a1',
      e: '#67e8f9',
      w: '#ffffff',
    },
    rows: [
      '..........kkkk',
      '.........kggyy',
      '........kagyyg',
      '........kbmmss',
      '.......kbbmlls',
      '..kkk..kbbmlls',
      '.kgyyk.kbbmlls',
      'kagggkkbbvvwee',
      'kaggmkbbbveeee',
      'kagmmkbbbvvvee',
      'kdbmmkbbbbmlls',
      'kdbmmkbbbbmlls',
      'kdbmmbbmmbmlls',
      'kddbbmmllbmlls',
      'kddbbmmllbmlls',
      'kddbbmmbbbmlls',
      'kddbbbbbbbmlls',
      'kddbbdbbbbmlls',
      '.kkddkdbbbmlls',
      '...kk.kdbbmmms',
      '......kddbbggs',
      '.......kdkkagy',
      '........kkk.kk',
      '..............',
    ],
  },

  // 4. NOVA (28x24) — Ethereal crystalline starlight fighter (Standard Violet/Pink -> Lv5 Starlight Gold)
  nova: {
    palette: {
      k: '#0a0816',
      d: '#3b0764', // deep void violet
      b: '#6b21a8', // royal purple
      m: '#a855f7', // radiant violet
      l: '#d8b4fe', // lavender sheen
      p: '#ec4899', // starlight pink
      h: '#fbcfe8', // bright pink
      c: '#67e8f9', // crystal cyan
      w: '#ffffff', // pure starlight
    },
    skinPalette: {
      k: '#0a0816',
      d: '#4c1d95',
      b: '#7e22ce',
      m: '#e879f9',
      l: '#f8fafc',
      p: '#f59e0b',
      h: '#fde047',
      c: '#67e8f9',
      w: '#ffffff',
    },
    rows: [
      '............kk',
      '...........kph',
      '...........kpw',
      '..........kmml',
      '..........kmll',
      '.kk......kbmll',
      'kphk.....kbmll',
      'kpwk....kbbmll',
      'kphk....kbbpph',
      '.kk....kbbpwhh',
      '..kkkk.kbbppph',
      '.kmmllkbbbmmll',
      'kdmllmkbbbmmll',
      'kdbmmkdkbbmmll',
      'kdbmk..kbbmmll',
      'kdbmk.kbbbmmll',
      '.kdbkkdbbbmmll',
      '..kkddbbbbmmll',
      '....kkdbbbmlll',
      '......kdbbmllw',
      '.......kdbmccl',
      '........kdkccl',
      '.........kkkk.',
      '..............',
    ],
  },
};

const DRONE_ROWS: readonly string[] = [
  '..kk.',
  '.kmml',
  'kbmcl',
  'kbcwl',
  'kbmcl',
  '.kddl',
  '..kk.',
];

const shipCache = new Map<string, HTMLCanvasElement>();

function bakeMatrix(rows: readonly string[], palette: Palette, tint?: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  if (w === 0 || h === 0) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  if (!c) return null;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = tint ? (ch === 'k' ? '#0a0816' : tint) : palette[ch];
      if (!color) continue;
      c.fillStyle = color;
      c.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

export function drawPlayerShipSprite(
  ctx: CanvasRenderingContext2D,
  shipId: ShipId,
  cx: number,
  cy: number,
  skin = false,
  tint?: string
): void {
  const def = SHIP_SPRITES[shipId] ?? SHIP_SPRITES.vanguard;
  const key = `ship:${shipId}:${skin ? 1 : 0}:${tint ?? ''}`;
  let cached = shipCache.get(key);
  if (!cached) {
    const expanded = expandMirrored(def.rows);
    const pal = skin ? def.skinPalette : def.palette;
    const baked = bakeMatrix(expanded, pal, tint);
    if (baked) {
      shipCache.set(key, baked);
      cached = baked;
    } else {
      // Headless fallback
      const h = expanded.length;
      const w = expanded[0]?.length ?? 0;
      const ox = Math.floor(cx - w / 2);
      const oy = Math.floor(cy - h / 2);
      for (let y = 0; y < h; y++) {
        const row = expanded[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          if (ch === '.' || ch === ' ') continue;
          const color = tint ? (ch === 'k' ? '#0a0816' : tint) : pal[ch];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
      return;
    }
  }
  ctx.drawImage(cached, Math.floor(cx - cached.width / 2), Math.floor(cy - cached.height / 2));
}

export function drawDroneSprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  accent: string
): void {
  const key = `drone:${accent}`;
  let cached = shipCache.get(key);
  if (!cached) {
    const expanded = expandMirrored(DRONE_ROWS);
    const pal: Palette = {
      k: '#0a0816',
      d: '#334155',
      b: '#64748b',
      m: '#cbd5e1',
      l: '#f8fafc',
      c: accent,
      w: '#ffffff',
    };
    const baked = bakeMatrix(expanded, pal);
    if (baked) {
      shipCache.set(key, baked);
      cached = baked;
    } else {
      return;
    }
  }
  ctx.drawImage(cached, Math.floor(cx - cached.width / 2), Math.floor(cy - cached.height / 2));
}
