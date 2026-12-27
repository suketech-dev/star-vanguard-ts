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
    evoAccent2: '#9c9c9c',
    evoAccent3: '#c3c3c3',
    evoCore3: '#d7d7d7',
    palette: {
      k: '#000000', // deep ink outline
      d: '#3f3f3f', // panel shadow / recess
      b: '#727272', // hull shade
      m: '#d3d3d3', // hull mid bright
      l: '#f4f4f4', // hull highlight
      w: '#ffffff', // pure specular glint
      a: '#414141', // crimson stripe dark
      r: '#777777', // crimson stripe bright
      c: '#515151', // canopy deep sapphire
      g: '#9c9c9c', // canopy mid cyan
      s: '#dbdbdb', // canopy highlight
      e: '#a7a7a7', // thruster housing amber
      y: '#d7d7d7', // nozzle glow
    },
    skinPalette: {
      k: '#000000',
      d: '#1c1c1c',
      b: '#3a3a3a',
      m: '#5c5c5c',
      l: '#999999',
      w: '#ffffff',
      a: '#686868',
      r: '#d7d7d7',
      c: '#515151',
      g: '#c3c3c3',
      s: '#eeeeee',
      e: '#a7a7a7',
      y: '#e9e9e9',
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
    evoAccent2: '#c3c3c3',
    evoAccent3: '#808080',
    evoCore3: '#c3c3c3',
    palette: {
      k: '#000000',
      d: '#191919', // abyssal stealth shadow
      b: '#4c4c4c', // stealth indigo (high contrast)
      m: '#757575', // bright cobalt facet
      l: '#b8b8b8', // luminous violet-blue edge
      c: '#656565', // blade dark cyan
      g: '#9c9c9c', // blade neon
      s: '#c3c3c3', // luminous cyan edge
      w: '#ffffff', // specular glint
      y: '#d7d7d7', // core reactor glint
      p: '#808080', // phase accent
    },
    skinPalette: {
      k: '#000000',
      d: '#282828',
      b: '#4b4b4b',
      m: '#858585',
      l: '#dddddd',
      c: '#656565',
      g: '#dbdbdb',
      s: '#ffffff',
      w: '#ffffff',
      y: '#d7d7d7',
      p: '#c3c3c3',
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
    evoAccent2: '#a7a7a7',
    evoAccent3: '#d7d7d7',
    evoCore3: '#a7a7a7',
    palette: {
      k: '#000000',
      d: '#282828', // recessed dark steel
      b: '#535353', // heavy hull plate (high contrast)
      m: '#a1a1a1', // crisp mid armor bevel
      l: '#d3d3d3', // bright upper plate
      s: '#e7e7e7', // specular metal edge
      a: '#686868', // amber dark trim
      g: '#a7a7a7', // amber mid
      y: '#d7d7d7', // gold highlight
      v: '#585858', // emerald visor dark
      e: '#a7a7a7', // emerald visor bright
      w: '#ffffff', // glint
    },
    skinPalette: {
      k: '#000000',
      d: '#000000',
      b: '#181818',
      m: '#272727',
      l: '#535353',
      s: '#d7d7d7',
      a: '#686868',
      g: '#a7a7a7',
      y: '#e9e9e9',
      v: '#515151',
      e: '#c3c3c3',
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
    evoAccent2: '#a1a1a1',
    evoAccent3: '#d7d7d7',
    evoCore3: '#c3c3c3',
    palette: {
      k: '#000000',
      d: '#212121', // deep void violet
      b: '#474747', // royal purple
      m: '#808080', // radiant violet
      l: '#e0e0e0', // lavender highlight
      p: '#828282', // starlight rose
      h: '#dfdfdf', // rose specular
      c: '#9c9c9c', // crystal cyan mid
      s: '#c3c3c3', // crystal cyan bright
      w: '#ffffff', // pure starlight
    },
    skinPalette: {
      k: '#000000',
      d: '#393939',
      b: '#515151',
      m: '#a9a9a9',
      l: '#fafafa',
      p: '#a7a7a7',
      h: '#d7d7d7',
      c: '#9c9c9c',
      s: '#c3c3c3',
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
    evoAccent2: '#9d9d9d',
    evoAccent3: '#d7d7d7',
    evoCore3: '#bebebe',
    palette: {
      k: '#000000',
      d: '#363636',
      b: '#525252',
      m: '#808080',
      l: '#bdbdbd',
      p: '#a7a7a7',
      h: '#d7d7d7',
      c: '#6a6a6a',
      s: '#bebebe',
      w: '#ffffff',
    },
    skinPalette: {
      k: '#000000',
      d: '#3c3c3c',
      b: '#565656',
      m: '#a0a0a0',
      l: '#f7f7f7',
      p: '#a7a7a7',
      h: '#d7d7d7',
      c: '#9c9c9c',
      s: '#d8d8d8',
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
 * Uses mirrored left-half augmentation with crisp #000000 ink outlines so every ship visibly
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
      const color = tint ? (ch === 'k' ? '#000000' : tint) : palette[ch];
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
          const color = tint ? (ch === 'k' ? '#000000' : tint) : pal[ch];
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
      k: '#000000',
      d: '#3f3f3f',
      b: '#727272',
      m: '#d3d3d3',
      l: '#fafafa',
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
