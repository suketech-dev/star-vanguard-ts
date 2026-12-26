/**
 * Hand-crafted 16-Bit SNES/Arcade Pixel Art Player Starfighter Sprite Atlas (v3.7.0 Overhaul)
 * Covers all 4 ships (Vanguard, Phantom, Titan, Nova) x Lv5 Ace Skins x 3 Evolution Forms (MK-I, MK-II, MK-III APEX)
 * + Wingman Drones. Uses mirrored half-width pixel matrices with OffscreenCanvas pre-baking for crisp 60 FPS.
 */

import type { EvoForm } from '../data/evolution';
import type { ShipId } from '../data/ships';

type Palette = Record<string, string>;

interface ShipSpriteDef {
  rows: readonly string[];
  palette: Palette;
  skinPalette: Palette;
  evoAccent2: string; // MK-II STRIKER energy trim
  evoAccent3: string; // MK-III APEX radiant crest
  evoCore3: string;   // MK-III APEX bright core
}

function expandMirrored(rows: readonly string[]): string[] {
  return rows.map((row) => row + row.split('').reverse().join(''));
}

export const SHIP_SPRITES: Record<ShipId, ShipSpriteDef> = {
  // 1. VANGUARD (28x26) — Razor Delta-Wing Ace Starfighter (Classic White/Crimson -> Lv5 Crimson Gold Ace)
  vanguard: {
    evoAccent2: '#38bdf8',
    evoAccent3: '#67e8f9',
    evoCore3: '#fde047',
    palette: {
      k: '#0a0816', // deep ink outline
      d: '#334155', // panel shadow / recess
      b: '#64748b', // hull shade
      m: '#cbd5e1', // hull mid bright
      l: '#f1f5f9', // hull highlight
      w: '#ffffff', // pure specular glint
      a: '#991b1b', // crimson stripe dark
      r: '#ef4444', // crimson stripe bright
      c: '#0369a1', // canopy deep sapphire
      g: '#38bdf8', // canopy mid cyan
      s: '#bae6fd', // canopy highlight
      e: '#f59e0b', // thruster housing amber
      y: '#fde047', // nozzle glow
    },
    skinPalette: {
      k: '#0a0816',
      d: '#450a0a',
      b: '#7f1d1d',
      m: '#dc2626',
      l: '#f87171',
      w: '#ffffff',
      a: '#b45309',
      r: '#fde047',
      c: '#0369a1',
      g: '#67e8f9',
      s: '#e0f2fe',
      e: '#f59e0b',
      y: '#fef08a',
    },
    rows: [
      '............kk',
      '...........krr',
      '...........kar',
      '..........kmll',
      '..........kmlw',
      '.........kbmll',
      '.........kbmll',
      '........kbbmll',
      '........kbcggs',
      '.......kbbcgsw',
      '.......kbbcgss',
      '......kdbbccgg',
      '..kk..kdbbmlll',
      '.kllk.kdbmrmll',
      '.kmmkkdbmmrmll',
      'kbbmkkbmmrrmll',
      'kbbmkbmmlrrmll',
      'kdbmmblllrbmll',
      'kddbmmmllabmll',
      'kddbbbmddbbmll',
      '.kkddbbdbbbmll',
      '...kkkkdbbbmel',
      '.......kdbbeel',
      '........kdkeyy',
      '........kk.kk.',
      '..............',
    ],
  },

  // 2. PHANTOM (28x26) — Forward-Swept Stealth Scythe Interceptor (Indigo/Neon Cyan -> Lv5 Ghost Ice)
  phantom: {
    evoAccent2: '#67e8f9',
    evoAccent3: '#a855f7',
    evoCore3: '#67e8f9',
    palette: {
      k: '#0a0816',
      d: '#17133b', // abyssal stealth shadow
      b: '#4338ca', // stealth indigo (high contrast)
      m: '#6366f1', // bright cobalt facet
      l: '#a5b4fc', // luminous violet-blue edge
      c: '#0284c7', // blade dark cyan
      g: '#38bdf8', // blade neon
      s: '#67e8f9', // luminous cyan edge
      w: '#ffffff', // specular glint
      y: '#fde047', // core reactor glint
      p: '#a855f7', // phase accent
    },
    skinPalette: {
      k: '#0a0816',
      d: '#083344',
      b: '#155e75',
      m: '#06b6d4',
      l: '#a5f3fc',
      c: '#0284c7',
      g: '#bae6fd',
      s: '#ffffff',
      w: '#ffffff',
      y: '#fde047',
      p: '#67e8f9',
    },
    rows: [
      '............kk',
      '...........kss',
      '...........kgs',
      '..........kcgs',
      '..kk......kmll',
      '.ksk.....kbmll',
      '.kgk.....kbmll',
      'kcgk....kbbcgs',
      'kcsk....kbcgsw',
      'kcgk...kbbcgss',
      'kcbk...kbbccgg',
      'kdbk..kbbbmpyy',
      'kdbkkdbbbbmmll',
      'kdbbkbmmmmllmm',
      'kddbbmmllllmmm',
      'kddbbbmmdbbmmm',
      '.kddbbbbdbbmll',
      '..kkddbbdbbmll',
      '....kkkkdbbmll',
      '.......kdbbmll',
      '.......kddbsgl',
      '........kdkssg',
      '........kk.kk.',
      '..............',
      '..............',
      '..............',
    ],
  },

  // 3. TITAN (30x26) — Heavy Twin-Boom Armored Gunship (Gunmetal/Amber -> Lv5 Obsidian Gold)
  titan: {
    evoAccent2: '#f59e0b',
    evoAccent3: '#fde047',
    evoCore3: '#4ade80',
    palette: {
      k: '#0a0816',
      d: '#1e293b', // recessed dark steel
      b: '#475569', // heavy hull plate (high contrast)
      m: '#94a3b8', // crisp mid armor bevel
      l: '#cbd5e1', // bright upper plate
      s: '#e2e8f0', // specular metal edge
      a: '#b45309', // amber dark trim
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
      '...........kkkk',
      '..........kggyy',
      '.........kagyyg',
      '...kk....kbmmss',
      '..kyyk..kbbmlls',
      '.kagggk.kbbmlls',
      '.kagymk.kbbmlls',
      'kaggmmkkbbvvwee',
      'kagmmmkbbbveeee',
      'kdbmmmkbbbvvvee',
      'kdbmmmkbbbbmlls',
      'kdbmmmbbmmbmlls',
      'kddbbmmmllbmlls',
      'kddbbmmmllbmlls',
      'kddbbmmmdbbmlls',
      'kddbbbmmdbbmlls',
      'kddbbbbbbbbmlls',
      'kddbbdbbbbbmlls',
      '.kkddkdbbbbmlls',
      '...kk.kdbbbmmms',
      '......kddbbaggs',
      '.......kdkkaggy',
      '........kkk.kkk',
      '...............',
      '...............',
      '...............',
    ],
  },

  // 4. NOVA (30x26) — Crystalline Starlight Valkyrie (Royal Violet/Rose -> Lv5 Celestial Gold)
  nova: {
    evoAccent2: '#f472b6',
    evoAccent3: '#fde047',
    evoCore3: '#67e8f9',
    palette: {
      k: '#0a0816',
      d: '#3b0764', // deep void violet
      b: '#6b21a8', // royal purple
      m: '#a855f7', // radiant violet
      l: '#e9d5ff', // lavender highlight
      p: '#ec4899', // starlight rose
      h: '#fbcfe8', // rose specular
      c: '#38bdf8', // crystal cyan mid
      s: '#67e8f9', // crystal cyan bright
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
      c: '#38bdf8',
      s: '#67e8f9',
      w: '#ffffff',
    },
    rows: [
      '.............kk',
      '............kph',
      '............kpw',
      '...........kmml',
      '...........kmll',
      '..kk......kbmll',
      '.kphk.....kbmll',
      'kpwwk....kbbmll',
      'kphmk....kbbpph',
      '.kmmk...kbbpwhh',
      '..kkkk..kbbppph',
      '.kmmllkkbbbmmll',
      'kdmllmmkbbbmmll',
      'kdbmmkdkbbbmmll',
      'kdbmk..kbbbmmll',
      'kdbmk.kbbbbmmll',
      '.kdbkkdbbbbmmll',
      '..kkddbbbbbmmll',
      '....kkdbbbbmlll',
      '......kdbbbmllw',
      '.......kdbmcssl',
      '........kdkcssl',
      '........kkk.kk.',
      '...............',
      '...............',
      '...............',
    ],
  },

  // 5. SPECTRE (30x26) — Emerald Cyber-Assassin (Teal/Emerald -> Lv5 Celestial Gold)
  spectre: {
    evoAccent2: '#34d399',
    evoAccent3: '#fde047',
    evoCore3: '#5eead4',
    palette: {
      k: '#0a0816',
      d: '#064e3b',
      b: '#047857',
      m: '#10b981',
      l: '#6ee7b7',
      p: '#f59e0b',
      h: '#fde047',
      c: '#0d9488',
      s: '#5eead4',
      w: '#ffffff',
    },
    skinPalette: {
      k: '#0a0816',
      d: '#134e4a',
      b: '#0f766e',
      m: '#2dd4bf',
      l: '#ecfdf5',
      p: '#f59e0b',
      h: '#fde047',
      c: '#38bdf8',
      s: '#a7f3d0',
      w: '#ffffff',
    },
    rows: [
      '..............k',
      '.............kk',
      '............ksk',
      '...........kmmk',
      '..........kbmlk',
      '.........kbbmlk',
      '........kbbbmlk',
      '...k...kbbbbpkk',
      '..ksk.kbbbbpwhk',
      '.kmmkkbbbbbpwhk',
      'kdmllkbbbbbpppk',
      'kdbmlkbbbbbmmmk',
      'kdbmk.kbbbbmmmk',
      '.kdbk..kbbbmmmk',
      '..kdk..kbbbmmmk',
      '...kk...kbbmmmk',
      '........kbbmmmk',
      '.........kbmmmk',
      '.........kdmllk',
      '..........kdslk',
      '...........kcss',
      '...........kcss',
      '...........k.kk',
      '...............',
      '...............',
      '...............',
    ],
  },
};

/**
 * Builds an upgraded 16-bit pixel matrix for MK-II (STRIKER) and MK-III (APEX) evolution forms.
 * Uses mirrored left-half augmentation with crisp #0a0816 ink outlines so every ship visibly
 * grows wingtip cannons (MK-II) and floating radiant APEX wing-crests, nose crown & tail fins (MK-III).
 */
export function buildEvolvedRows(
  rows: readonly string[],
  evoForm: EvoForm,
  shipId?: ShipId
): string[] {
  if (evoForm <= 1) return expandMirrored(rows);

  const padX = evoForm === 3 ? 4 : 2;
  const padTop = evoForm === 3 ? 2 : 1;
  const padBot = evoForm === 3 ? 2 : 1;
  const halfW = (rows[0]?.length ?? 14) + padX;
  const h = rows.length + padTop + padBot;

  const grid: string[][] = Array.from({ length: h }, () => Array.from({ length: halfW }, () => '.'));

  // Copy base half-sprite into padded grid
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      grid[y + padTop][x + padX] = r[x];
    }
  }

  const put = (x: number, y: number, ch: string) => {
    if (y >= 0 && y < h && x >= 0 && x < halfW) {
      grid[y][x] = ch;
    }
  };

  // Ship-tailored vertical placement for MK-II STRIKER wingtip pods
  const podX = padX - 2;
  const podY =
    shipId === 'phantom'
      ? padTop + 7
      : shipId === 'titan'
        ? padTop + 8
        : shipId === 'nova'
          ? padTop + 9
          : shipId === 'spectre'
            ? padTop + 8
            : padTop + 10;

  // Crisp 1px ink border around wingtip cannon barrel & pod
  for (let dy = -2; dy <= 7; dy++) {
    put(podX, podY + dy, 'k');
    put(podX + 3, podY + dy, 'k');
  }
  put(podX + 1, podY - 3, 'k');
  put(podX + 2, podY - 3, 'k');
  put(podX + 1, podY + 8, 'k');
  put(podX + 2, podY + 8, 'k');
  // Cannon tip + glowing striker barrel
  put(podX + 1, podY - 2, 'X');
  put(podX + 2, podY - 2, 'w');
  put(podX + 1, podY - 1, 'X');
  put(podX + 2, podY - 1, 'X');
  // Armored pod body with specular ridge
  for (let dy = 0; dy <= 5; dy++) {
    put(podX + 1, podY + dy, dy < 2 ? 'l' : 'm');
    put(podX + 2, podY + dy, dy === 2 || dy === 3 ? 'X' : 'b');
  }
  put(podX + 1, podY + 6, 'd');
  put(podX + 2, podY + 6, 'd');
  put(podX + 1, podY + 7, 'X');
  put(podX + 2, podY + 7, 'd');
  // Wing strut bridge connecting pod to main hull
  put(podX + 3, podY + 3, 'm');
  put(podX + 3, podY + 4, 'X');
  put(podX + 3, podY + 5, 'b');

  // MK-III APEX: Floating outer energy wing-crest blades + nose crown + twin tail stabilizers
  if (evoForm >= 3) {
    const bladeY = Math.max(2, podY - 4);
    put(1, bladeY - 1, 'k');
    put(2, bladeY - 1, 'k');
    for (let dy = 0; dy <= 11; dy++) {
      // Swept scythe curvature on Phantom/Nova, armored fin on Vanguard/Titan
      const bx = shipId === 'titan' ? 0 : dy < 4 ? 1 : 0;
      put(bx, bladeY + dy, 'k');
      put(bx + 1, bladeY + dy, dy <= 2 ? 'w' : dy <= 7 ? 'Y' : 'Z');
      put(bx + 2, bladeY + dy, dy <= 6 ? 'Z' : 'k');
      if (bx + 3 < podX + 1) put(bx + 3, bladeY + dy, 'k');
    }
    put(0, bladeY + 12, 'k');
    put(1, bladeY + 12, 'k');

    // Nose APEX crown spike (extends 2px above nose)
    put(halfW - 1, 0, 'w');
    put(halfW - 2, 0, 'k');
    put(halfW - 1, 1, 'Y');
    put(halfW - 2, 1, 'Z');
    put(halfW - 3, 1, 'k');

    // Rear tail stabilizer fins with radiant core
    const tailY = h - 6;
    put(halfW - 5, tailY, 'k');
    put(halfW - 4, tailY, 'Z');
    put(halfW - 5, tailY + 1, 'k');
    put(halfW - 4, tailY + 1, 'Y');
    put(halfW - 3, tailY + 1, 'k');
    put(halfW - 5, tailY + 2, 'k');
    put(halfW - 4, tailY + 2, 'w');
    put(halfW - 3, tailY + 2, 'k');
    put(halfW - 4, tailY + 3, 'k');
  }

  return expandMirrored(grid.map((row) => row.join('')));
}

// Upgraded 10x9 Mini-Fighter Wingman Drone
const DRONE_ROWS: readonly string[] = [
  '...kk',
  '..kml',
  '.kbm.',
  'kbbcl',
  'kbcwl',
  'kbmcl',
  'kdbml',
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
  tint?: string,
  evoForm: EvoForm = 1
): void {
  const def = SHIP_SPRITES[shipId] ?? SHIP_SPRITES.vanguard;
  const key = `ship:${shipId}:${skin ? 1 : 0}:e${evoForm}:${tint ?? ''}`;
  let cached = shipCache.get(key);
  if (!cached) {
    const expanded = buildEvolvedRows(def.rows, evoForm, shipId);
    const basePal = skin ? def.skinPalette : def.palette;
    const pal: Palette = {
      ...basePal,
      X: def.evoAccent2,
      Y: def.evoCore3,
      Z: def.evoAccent3,
    };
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
