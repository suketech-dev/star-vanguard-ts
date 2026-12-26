import { LOGICAL_H, LOGICAL_W } from '../types';

export interface BgStar {
  x: number;
  y: number;
  speed: number;
  size: 1 | 2;
  layer: 0 | 1 | 2;
  color: string;
  twinkle: boolean;
  phase: number;
}

interface OutpostBeacon {
  x: number;
  y: number;
  color: string;
  phase: number;
}

/**
 * 16-bit Canvas Background Design Tokens (tuned for crisp 3/4 top-down depth
 * while keeping luminance controlled so enemy bullets pop clearly).
 */
const BG_TOKENS = {
  // v4.16.0: Abyssal Citadel Deep-Space Palette (~55% lower terrain luminance for bullet clarity)
  void: '#04030c',
  nebulaIndigo: '#0d0a26',
  nebulaViolet: '#1a123d',
  nebulaTeal: '#082032',
  planetDark: '#120e2b',
  planetMid: '#1e1845',
  planetLit: '#352a6b',
  planetRing: '#38bdf8',
  ink: '#070612',
  cliffShadow: '#0a0916',
  cliffWallDark: '#121528',
  cliffWallMid: '#1a203b',
  cliffWallLit: '#242c4f',
  plateauDark: '#151a30',
  plateauBase: '#1c233f',
  plateauLit: '#252f52',
  plateauRim: '#344570',
  plateauSpec: '#4a6296',
  craterDeep: '#0d1020',
  grateDark: '#0c0f1d',
  grateMid: '#1f2842',
  grateMetal: '#303f66',
  pipeSteel: '#445882',
  crystalDark: '#0369a1',
  crystalCyan: '#38bdf8',
  crystalMint: '#4ade80',
  beaconAmber: '#f59e0b',
} as const;

/** Deterministic pseudo-random hash in [0, 1] for crisp, repeatable pixel textures. */
function hash2(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Smooth 1D organic contour helper for rocky cliff silhouettes. */
function rockWave(x: number, seed: number): number {
  return (
    Math.sin(x * 0.048 + seed) * 7.5 +
    Math.cos(x * 0.115 - seed * 1.7) * 4.0 +
    Math.sin(x * 0.24 + seed * 0.6) * 2.0
  );
}

/**
 * Pure 16-bit pixel drawing primitives + 3-layer true parallax background:
 * - Layer 0 (0.28x): Deep cosmic void, dithered swirl nebula, cosmic rays & ringed planet.
 * - Layer 1 (0.85x): Hand-sculpted 2-tier stratified asteroid cliffs, eroded archipelago,
 *   3/4 oval craters, sunken outpost grates + conduits, crystal veins & sculpted islets.
 * - Layer 2 (1.45x): Fast star dust streaks & 4-point twinkling pixel sparkles.
 */
export class BackgroundFX {
  private readonly tileH = 512;
  private spaceTile: HTMLCanvasElement;
  private terrainTile: HTMLCanvasElement;
  private spaceScrollY = 0;
  private terrainScrollY = 0;
  private time = 0;
  private stars: BgStar[] = [];
  private beacons: OutpostBeacon[] = [];

  public shakeTimer = 0;
  public shakeMag = 0;

  constructor() {
    this.spaceTile = this.buildSpaceTile();
    this.terrainTile = this.buildTerrainTile();
    this.initStars();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 68; i++) {
      const layer = (i % 3) as 0 | 1 | 2;
      const speed = layer === 0 ? 16 : layer === 1 ? 42 : 84;
      const color =
        layer === 0
          ? '#4c4675'
          : layer === 1
            ? i % 2 === 0
              ? '#38bdf8'
              : '#8b85b8'
            : '#f8fafc';
      this.stars.push({
        x: Math.floor(Math.random() * LOGICAL_W),
        y: Math.floor(Math.random() * LOGICAL_H),
        speed,
        size: layer === 2 && i % 5 === 0 ? 2 : 1,
        layer,
        color,
        twinkle: layer === 1 && i % 6 === 0,
        phase: (i * 0.7) % (Math.PI * 2),
      });
    }
  }

  private buildSpaceTile(): HTMLCanvasElement {
    const off = document.createElement('canvas');
    off.width = LOGICAL_W;
    off.height = this.tileH;
    const g = off.getContext('2d')!;
    g.imageSmoothingEnabled = false;

    const pRect = (x: number, y: number, w: number, h: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };

    pRect(0, 0, LOGICAL_W, this.tileH, BG_TOKENS.void);

    const twoPi = Math.PI * 2;
    for (let y = 0; y < this.tileH; y += 2) {
      const wy = (y / this.tileH) * twoPi;
      for (let x = 0; x < LOGICAL_W; x += 2) {
        const checker = ((x >> 1) + (y >> 1)) % 2 === 0;
        const swirl =
          Math.sin(x * 0.036 + Math.sin(wy * 2) * 1.4 + wy) +
          Math.cos(wy * 2 - x * 0.022);

        if (swirl > 1.15) {
          pRect(x, y, 2, 2, checker ? BG_TOKENS.nebulaTeal : BG_TOKENS.nebulaIndigo);
        } else if (swirl > 0.55 && checker) {
          pRect(x, y, 2, 2, BG_TOKENS.nebulaIndigo);
        } else if (swirl < -0.95 && checker) {
          pRect(x, y, 2, 2, BG_TOKENS.nebulaViolet);
        }
      }
    }

    const streaks = [28, 34, 174, 180, 184];
    for (const sx of streaks) {
      for (let y = 0; y < this.tileH; y += 4) {
        if ((y + sx) % 8 === 0) {
          pRect(sx, y, 1, 2, '#132a47');
        }
      }
    }

    // Distant ringed pixel planet in deep space chasm
    const px = 166;
    const py = 392;
    for (let dx = -34; dx <= 34; dx++) {
      const ry = Math.floor(Math.sin((dx / 34) * 1.2) * 5) - 2;
      if (Math.abs(dx) > 16) {
        pRect(px + dx, py + ry, 1, 2, '#1e3a5f');
      }
    }
    BackgroundFX.drawPixelFilledCircle(g, px, py, 20, BG_TOKENS.planetDark);
    BackgroundFX.drawPixelFilledCircle(g, px - 3, py - 3, 16, BG_TOKENS.planetMid);
    BackgroundFX.drawPixelFilledCircle(g, px - 6, py - 6, 9, BG_TOKENS.planetLit);
    for (let dy = -18; dy <= 18; dy += 2) {
      for (let dx = 2; dx <= 18; dx += 2) {
        if (dx * dx + dy * dy <= 19 * 19) {
          pRect(px + dx, py + dy, 1, 1, BG_TOKENS.void);
        }
      }
    }
    for (let dx = -34; dx <= 34; dx++) {
      const ry = Math.floor(Math.sin((dx / 34) * 1.2) * 5) + 4;
      if (dx % 2 === 0 || Math.abs(dx) > 18) {
        pRect(px + dx, py + ry, 1, 2, BG_TOKENS.planetRing);
      }
    }

    for (let i = 0; i < 28; i++) {
      const sx = ((i * 61 + 13) % (LOGICAL_W - 6)) + 3;
      const sy = ((i * 89 + 23) % (this.tileH - 6)) + 3;
      if (i % 4 === 0) {
        pRect(sx - 2, sy, 5, 1, '#1e4e68');
        pRect(sx, sy - 2, 1, 5, '#1e4e68');
        pRect(sx, sy, 1, 1, '#67e8f9');
      } else {
        pRect(sx, sy, 1, 1, i % 2 === 0 ? '#38bdf8' : '#312e81');
      }
    }

    return off;
  }

  private buildTerrainTile(): HTMLCanvasElement {
    const off = document.createElement('canvas');
    off.width = LOGICAL_W;
    off.height = this.tileH;
    const g = off.getContext('2d')!;
    g.imageSmoothingEnabled = false;

    const pRect = (x: number, y: number, w: number, h: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };

    const drawCliffBand = (
      xStart: number,
      xEnd: number,
      topBase: number,
      botBase: number,
      wallH: number,
      seed: number,
      raised: boolean
    ) => {
      const topYs = new Int16Array(LOGICAL_W);
      const botYs = new Int16Array(LOGICAL_W);

      for (let x = xStart; x < xEnd; x++) {
        // Quantize slightly in 2px micro-steps for crisp 16-bit rock facets
        const qx = x & ~1;
        topYs[x] = Math.floor(topBase + rockWave(qx, seed));
        botYs[x] = Math.floor(botBase + rockWave(qx, seed + 4.2));
      }

      // 1. Cast drop shadow onto lower surface/void with checkerboard dither fade
      for (let x = xStart; x < xEnd; x++) {
        const by = botYs[x];
        const shadowH = raised ? 8 : 11;
        pRect(x, by + wallH, 1, shadowH - 3, BG_TOKENS.ink);
        for (let dy = shadowH - 3; dy < shadowH + 2; dy++) {
          if ((x + by + dy) % 2 === 0) {
            pRect(x, by + wallH + dy, 1, 1, BG_TOKENS.cliffShadow);
          }
        }
      }

      // 2. Sculpted plateau surface with organic 16-bit rock mottling & rim bevel
      for (let x = xStart; x < xEnd; x++) {
        const ty = topYs[x];
        const by = botYs[x];
        const h = Math.max(8, by - ty);

        // Top outer dark ink outline
        pRect(x, ty - 1, 1, 1, BG_TOKENS.ink);
        // Base plateau fill
        pRect(x, ty, 1, h, raised ? BG_TOKENS.plateauLit : BG_TOKENS.plateauBase);

        // Organic 2x2 textured rock patches & hairline cracks
        for (let y = ty + 3; y < by - 3; y += 2) {
          const n = hash2(x >> 2, y >> 2);
          if (n > 0.84) {
            pRect(x, y, 1, 2, raised ? BG_TOKENS.plateauRim : BG_TOKENS.plateauLit);
          } else if (n < 0.16) {
            pRect(x, y, 1, 2, raised ? BG_TOKENS.plateauBase : BG_TOKENS.plateauDark);
          }
        }

        // Top sunlit rim bevel
        pRect(x, ty, 1, 2, BG_TOKENS.plateauRim);
        if (x > xStart && topYs[x] < topYs[x - 1]) {
          pRect(x, ty, 2, 1, BG_TOKENS.plateauSpec);
        }

        // Bottom cliff lip highlight before the drop-off
        pRect(x, by - 3, 1, 2, BG_TOKENS.plateauRim);
        if (x > xStart && botYs[x] > botYs[x - 1]) {
          pRect(x, by - 3, 1, 1, BG_TOKENS.plateauSpec);
        }
        pRect(x, by - 1, 1, 1, BG_TOKENS.ink);
      }

      // 3. Stratified vertical cliff wall with columnar rock facets & sedimentary cracks
      for (let x = xStart; x < xEnd; x++) {
        const by = botYs[x];
        const colIdx = Math.floor((x + Math.sin(x * 0.08) * 3) / 9);
        const colShade = hash2(colIdx, Math.floor(seed * 10));
        const isSeam = (x + Math.floor(rockWave(x, seed) * 0.4)) % 11 === 0;

        for (let dy = 0; dy < wallH; dy++) {
          const y = by + dy;
          let c: string = BG_TOKENS.cliffWallMid;

          if (dy === wallH - 1) {
            c = BG_TOKENS.ink;
          } else if (isSeam && dy > 1 && dy < wallH - 2) {
            c = BG_TOKENS.ink;
          } else if (dy < 3) {
            // Immediate overhang shade under lip
            c = colShade > 0.55 ? BG_TOKENS.cliffWallLit : BG_TOKENS.cliffWallMid;
          } else if (dy === Math.floor(wallH * 0.55)) {
            // Horizontal sedimentary strata line
            c = BG_TOKENS.cliffWallDark;
          } else if (dy === Math.floor(wallH * 0.55) + 1) {
            c = colShade > 0.4 ? BG_TOKENS.cliffWallLit : BG_TOKENS.cliffWallMid;
          } else if (dy > wallH - 5) {
            c = BG_TOKENS.cliffWallDark;
          } else {
            c = colShade > 0.65 ? BG_TOKENS.cliffWallLit : colShade < 0.3 ? BG_TOKENS.cliffWallDark : BG_TOKENS.cliffWallMid;
          }
          pRect(x, y, 1, 1, c);
        }

        // Crisp vertical corner highlight next to a vertical seam
        if (isSeam && x + 1 < xEnd) {
          pRect(x + 1, by + 1, 1, Math.max(2, wallH - 4), BG_TOKENS.plateauRim);
        }
      }
    };

    // Eroded dark-slate archipelago crust below the main cliff (y = 266..324, Ref 1000031761.jpg)
    for (let y = 268; y < 326; y += 2) {
      const fade = (y - 268) / 58;
      for (let x = 0; x < LOGICAL_W; x += 2) {
        const wave =
          Math.sin(x * 0.08 + y * 0.09) * 0.5 +
          Math.cos(x * 0.14 - y * 0.06) * 0.5;
        const density = wave + (1 - fade * 1.55);
        if (density > 0.25) {
          pRect(x, y + 2, 2, 2, BG_TOKENS.ink);
          pRect(x, y, 2, 2, density > 0.72 ? BG_TOKENS.plateauDark : BG_TOKENS.cliffWallDark);
          if (density > 0.95) {
            pRect(x, y, 2, 1, BG_TOKENS.plateauLit);
          }
        } else if (density > 0.08 && hash2(x, y) > 0.86) {
          // Tiny teal mineral flecks in eroded rock pools
          pRect(x, y, 1, 1, BG_TOKENS.crystalCyan);
        }
      }
    }

    // Tier 1: Full-width main asteroid shelf
    drawCliffBand(0, LOGICAL_W, 38, 254, 18, 1.2, false);

    // Tier 2: Sculpted elevated upper terrace (spans across middle-upper shelf)
    drawCliffBand(14, LOGICAL_W - 14, 96, 158, 14, 7.8, true);

    // Subtle rock fissures across the plateau
    const drawCrack = (sx: number, sy: number, len: number, dir: number) => {
      let cx = sx;
      let cy = sy;
      for (let i = 0; i < len; i++) {
        pRect(cx, cy, 2, 1, BG_TOKENS.cliffWallDark);
        pRect(cx, cy + 1, 2, 1, BG_TOKENS.plateauRim);
        cx += dir;
        if (i % 3 === 0) cy += 1;
      }
    };
    drawCrack(26, 62, 18, 1);
    drawCrack(178, 198, 22, -1);
    drawCrack(74, 228, 16, 1);

    // 3/4 Perspective Oval Stepped Craters (top-inside shadow, bottom-inside sunlit rim)
    const drawOvalCrater = (cx: number, cy: number, rx: number, ry: number) => {
      for (let dy = -ry - 1; dy <= ry + 1; dy++) {
        for (let dx = -rx - 1; dx <= rx + 1; dx++) {
          const dist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
          if (dist > 1.18) continue;
          if (dist > 0.95) {
            // Outer rim highlight on bottom-right, dark edge on top-left
            const c = dy > 0 ? BG_TOKENS.plateauRim : BG_TOKENS.cliffWallDark;
            pRect(cx + dx, cy + dy, 1, 1, c);
          } else if (dist > 0.62) {
            // Sloped inner crater wall
            const c = dy < -1 ? BG_TOKENS.ink : dy > 1 ? BG_TOKENS.cliffWallLit : BG_TOKENS.cliffWallMid;
            pRect(cx + dx, cy + dy, 1, 1, c);
          } else {
            // Deep crater bowl
            const c = dy < 0 ? BG_TOKENS.craterDeep : BG_TOKENS.cliffWallDark;
            pRect(cx + dx, cy + dy, 1, 1, c);
          }
        }
      }
    };

    drawOvalCrater(48, 128, 14, 9);
    drawOvalCrater(164, 122, 16, 10);
    drawOvalCrater(110, 212, 15, 9);
    drawOvalCrater(186, 222, 11, 7);
    drawOvalCrater(34, 222, 10, 6);
    drawOvalCrater(116, 66, 11, 7);

    // Sunken Metal Outpost Grates + Steel Conduit Pipes + Blinking Beacons
    const grates = [
      { x: 78, y: 120, pipeDir: -1 },
      { x: 136, y: 192, pipeDir: 1 },
    ];
    this.beacons = [];
    for (let idx = 0; idx < grates.length; idx++) {
      const gr = grates[idx];
      // Connecting armored conduit pipe
      const pipeX = gr.pipeDir < 0 ? gr.x - 16 : gr.x + 22;
      pRect(pipeX, gr.y + 4, 16, 6, BG_TOKENS.ink);
      pRect(pipeX, gr.y + 5, 16, 4, BG_TOKENS.grateMid);
      pRect(pipeX, gr.y + 5, 16, 1, BG_TOKENS.pipeSteel);
      for (let px = 3; px < 14; px += 5) {
        pRect(pipeX + px, gr.y + 5, 1, 4, BG_TOKENS.ink);
      }

      // Recessed outpost frame
      pRect(gr.x - 1, gr.y - 1, 24, 18, BG_TOKENS.ink);
      pRect(gr.x, gr.y, 22, 16, BG_TOKENS.grateDark);
      pRect(gr.x + 1, gr.y + 1, 20, 14, BG_TOKENS.grateMetal);
      pRect(gr.x + 1, gr.y + 1, 20, 1, BG_TOKENS.plateauSpec);
      // Inner recessed vent louvers with subtle cyan reactor glow
      pRect(gr.x + 3, gr.y + 3, 14, 10, BG_TOKENS.grateDark);
      for (let gx = 4; gx < 16; gx += 3) {
        pRect(gr.x + gx, gr.y + 4, 1, 8, '#0c4a6e');
        pRect(gr.x + gx + 1, gr.y + 4, 1, 8, BG_TOKENS.grateMid);
      }
      // Corner rivets
      pRect(gr.x + 1, gr.y + 1, 1, 1, BG_TOKENS.plateauSpec);
      pRect(gr.x + 20, gr.y + 1, 1, 1, BG_TOKENS.plateauSpec);
      pRect(gr.x + 1, gr.y + 14, 1, 1, BG_TOKENS.ink);
      pRect(gr.x + 20, gr.y + 14, 1, 1, BG_TOKENS.ink);

      this.beacons.push({
        x: gr.x + 18,
        y: gr.y + 3,
        color: idx === 0 ? BG_TOKENS.crystalCyan : BG_TOKENS.beaconAmber,
        phase: idx * 2.4,
      });
    }

    // Faceted Glowing Crystal Clusters with dithered floor bounce light
    const drawCrystalCluster = (cx: number, cy: number, mainC: string) => {
      // Subtle 1px dithered glow on surrounding rock
      for (let dy = -3; dy <= 7; dy += 2) {
        for (let dx = -3; dx <= 7; dx += 2) {
          if (dx * dx + dy * dy <= 28) {
            pRect(cx + dx, cy + dy, 1, 1, BG_TOKENS.crystalDark);
          }
        }
      }
      pRect(cx - 1, cy + 2, 8, 5, BG_TOKENS.ink);
      // Left mini shard
      pRect(cx - 1, cy + 1, 2, 4, mainC);
      pRect(cx - 1, cy + 1, 1, 2, '#f8fafc');
      // Center tall shard
      pRect(cx + 1, cy - 3, 3, 8, mainC);
      pRect(cx + 2, cy - 4, 1, 4, '#ffffff');
      // Right angled shard
      pRect(cx + 4, cy, 2, 5, mainC);
      pRect(cx + 4, cy, 1, 2, '#dcfce7');
    };

    drawCrystalCluster(24, 168, BG_TOKENS.crystalCyan);
    drawCrystalCluster(194, 162, BG_TOKENS.crystalMint);
    drawCrystalCluster(130, 84, BG_TOKENS.crystalCyan);
    drawCrystalCluster(64, 246, BG_TOKENS.crystalMint);

    // Sculpted Floating Asteroid Islets in the lower space chasm (y = 336..490)
    const drawIslet = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
      const cliffH = 7;
      for (let dx = -rx; dx <= rx; dx++) {
        const norm = dx / rx;
        const arch = Math.sqrt(Math.max(0, 1 - norm * norm));
        const jag = Math.sin(dx * 0.45 + seed) * 1.4;
        const topY = Math.floor(cy - ry * arch + jag);
        const botY = Math.floor(cy + ry * 0.65 * arch - jag * 0.5);
        if (botY <= topY) continue;

        // Ink outline + cast shadow
        pRect(cx + dx, topY - 1, 1, 1, BG_TOKENS.ink);
        pRect(cx + dx, botY + cliffH, 1, 3, BG_TOKENS.ink);

        // Lit rocky top
        pRect(cx + dx, topY, 1, botY - topY, BG_TOKENS.plateauBase);
        pRect(cx + dx, topY, 1, 2, BG_TOKENS.plateauRim);
        if (hash2(cx + dx, topY) > 0.72) {
          pRect(cx + dx, topY + 2, 1, 2, BG_TOKENS.plateauLit);
        }

        // Stratified cliff underside
        const isSeam = (dx + Math.floor(seed)) % 7 === 0;
        pRect(
          cx + dx,
          botY,
          1,
          cliffH,
          isSeam ? BG_TOKENS.ink : dx % 3 === 0 ? BG_TOKENS.cliffWallDark : BG_TOKENS.cliffWallMid
        );
      }
      // Small crater + crystal glint on islet
      pRect(cx - 3, cy - 1, 4, 3, BG_TOKENS.craterDeep);
      pRect(cx - 2, cy + 2, 3, 1, BG_TOKENS.plateauRim);
      pRect(cx + Math.floor(rx * 0.4), cy - 2, 2, 2, BG_TOKENS.crystalCyan);
    };

    drawIslet(34, 354, 16, 9, 1.3);
    drawIslet(184, 376, 18, 10, 3.7);
    drawIslet(96, 440, 14, 8, 5.2);
    drawIslet(156, 476, 12, 7, 2.4);
    drawIslet(42, 470, 10, 6, 6.1);

    return off;
  }

  reset(): void {
    this.spaceScrollY = 0;
    this.terrainScrollY = 0;
    this.time = 0;
    this.shakeTimer = 0;
    this.shakeMag = 0;
  }

  addShake(mag: number, dur = 0.14): void {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTimer = Math.max(this.shakeTimer, dur);
  }

  update(dt: number, speedMultiplier = 1): void {
    this.time += dt;
    this.spaceScrollY = (this.spaceScrollY + 9 * speedMultiplier * dt) % this.tileH;
    this.terrainScrollY = (this.terrainScrollY + 28 * speedMultiplier * dt) % this.tileH;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.y += s.speed * speedMultiplier * dt;
      if (s.y >= LOGICAL_H) {
        s.y -= LOGICAL_H;
        s.x = Math.floor(Math.random() * LOGICAL_W);
      }
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeMag = 0;
    }
  }

  getShakeOffset(): { ox: number; oy: number } {
    if (this.shakeTimer <= 0 || this.shakeMag <= 0) return { ox: 0, oy: 0 };
    const m = Math.ceil(this.shakeMag);
    return {
      ox: Math.floor((Math.random() * 2 - 1) * m),
      oy: Math.floor((Math.random() * 2 - 1) * m),
    };
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Layer 0: Deep Space Nebula + Ringed Planet (slow parallax)
    const sy0 = Math.floor(this.spaceScrollY);
    ctx.drawImage(this.spaceTile, 0, sy0 - this.tileH);
    ctx.drawImage(this.spaceTile, 0, sy0);

    // Layer 1: Stratified Abyssal Citadel Terrain (mid parallax)
    const sy1 = Math.floor(this.terrainScrollY);
    ctx.drawImage(this.terrainTile, 0, sy1 - this.tileH);
    ctx.drawImage(this.terrainTile, 0, sy1);

    // v4.16.0: Atmospheric depth veil so terrain recedes cleanly behind bullets & pickups
    ctx.fillStyle = 'rgba(5, 4, 16, 0.28)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Ultra-faint scrolling orbital grid for crisp speed perception with zero visual noise
    const gridStep = 40;
    const gridOff = Math.floor(this.terrainScrollY * 0.85) % gridStep;
    ctx.fillStyle = 'rgba(103, 232, 249, 0.045)';
    for (let gy = gridOff - gridStep; gy < LOGICAL_H; gy += gridStep) {
      ctx.fillRect(0, gy, LOGICAL_W, 1);
    }
    for (let gx = 28; gx < LOGICAL_W; gx += 56) {
      ctx.fillRect(gx, 0, 1, LOGICAL_H);
    }

    // Subtle left/right corridor vignette focusing eyes on active combat lane
    ctx.fillStyle = 'rgba(4, 3, 12, 0.32)';
    ctx.fillRect(0, 0, 6, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 6, 0, 6, LOGICAL_H);
    ctx.fillStyle = 'rgba(4, 3, 12, 0.16)';
    ctx.fillRect(6, 0, 6, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 12, 0, 6, LOGICAL_H);

    // Blinking outpost beacons + shimmering terrain crystal sparkles
    for (const b of this.beacons) {
      if (Math.sin(this.time * 4.5 + b.phase) > 0.1) {
        const by1 = (b.y + sy1) % this.tileH;
        if (by1 >= 0 && by1 < LOGICAL_H) {
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x, by1, 2, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(b.x, by1, 1, 1);
        }
      }
    }
    const crystalNodes: readonly [number, number, string, number][] = [
      [26, 165, '#67e8f9', 0.4],
      [196, 159, '#86efac', 2.1],
      [132, 81, '#67e8f9', 3.7],
      [66, 243, '#86efac', 5.0],
    ];
    for (const [cx, cy, cc, ph] of crystalNodes) {
      if (Math.sin(this.time * 3.8 + ph) > 0.45) {
        const ny = (cy + sy1) % this.tileH;
        if (ny >= 2 && ny < LOGICAL_H - 2) {
          ctx.fillStyle = cc;
          ctx.fillRect(cx - 2, ny, 5, 1);
          ctx.fillRect(cx, ny - 2, 1, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx, ny, 1, 1);
        }
      }
    }

    // Subtle deep-space shooting star streak (1 periodic streak for alive arcade atmosphere)
    const shootCycle = this.time % 5.5;
    if (shootCycle < 0.65) {
      const t = shootCycle / 0.65;
      const sx = Math.floor(195 - t * 140);
      const sy = Math.floor(36 + t * 185);
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(sx + 4, sy - 6, 2, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx + 2, sy - 3, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Layer 2: Multi-speed parallax stars & 4-point pixel sparkles
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const ix = Math.floor(s.x);
      const iy = Math.floor(s.y);
      if (s.twinkle && Math.sin(this.time * 5 + s.phase) > 0.35) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ix - 1, iy, 3, 1);
        ctx.fillRect(ix, iy - 1, 1, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix, iy, 1, 1);
      } else {
        ctx.fillStyle = s.color;
        ctx.fillRect(ix, iy, s.size, s.layer === 2 ? s.size + 1 : s.size);
      }
    }
  }

  // ---- Pure 16-bit Pixel Primitives ----

  static pRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string
  ): void {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  static drawPixelFilledCircle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    color: string
  ): void {
    const ix = Math.floor(cx);
    const iy = Math.floor(cy);
    const ir = Math.floor(r);
    if (ir <= 0) return;
    ctx.fillStyle = color;
    for (let dy = -ir; dy <= ir; dy++) {
      const span = Math.floor(Math.sqrt(ir * ir - dy * dy));
      ctx.fillRect(ix - span, iy + dy, span * 2 + 1, 1);
    }
  }

  static drawPixelRing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    color: string
  ): void {
    const ix = Math.floor(cx);
    const iy = Math.floor(cy);
    const or = Math.floor(outerR);
    const ir = Math.max(0, Math.floor(innerR));
    if (or <= 0) return;
    ctx.fillStyle = color;
    for (let dy = -or; dy <= or; dy++) {
      const os = Math.floor(Math.sqrt(or * or - dy * dy));
      if (Math.abs(dy) >= ir) {
        ctx.fillRect(ix - os, iy + dy, os * 2 + 1, 1);
      } else {
        const is = Math.floor(Math.sqrt(ir * ir - dy * dy));
        if (os > is) {
          ctx.fillRect(ix - os, iy + dy, os - is, 1);
          ctx.fillRect(ix + is + 1, iy + dy, os - is, 1);
        }
      }
    }
  }

  static drawPixelOutlineCircle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    color: string
  ): void {
    let x = Math.floor(r);
    let y = 0;
    let err = 1 - x;
    const icx = Math.floor(cx);
    const icy = Math.floor(cy);
    ctx.fillStyle = color;
    while (x >= y) {
      ctx.fillRect(icx + x, icy + y, 1, 1);
      ctx.fillRect(icx + y, icy + x, 1, 1);
      ctx.fillRect(icx - y, icy + x, 1, 1);
      ctx.fillRect(icx - x, icy + y, 1, 1);
      ctx.fillRect(icx - x, icy - y, 1, 1);
      ctx.fillRect(icx - y, icy - x, 1, 1);
      ctx.fillRect(icx + y, icy - x, 1, 1);
      ctx.fillRect(icx + x, icy - y, 1, 1);
      y++;
      if (err < 0) {
        err += 2 * y + 1;
      } else {
        x--;
        err += 2 * (y - x) + 1;
      }
    }
  }

  static drawPixelShadow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number
  ): void {
    const ix = Math.floor(cx);
    const iy = Math.floor(cy);
    const irx = Math.floor(rx);
    const iry = Math.floor(ry);
    ctx.fillStyle = '#070512';
    for (let dy = -iry; dy <= iry; dy++) {
      const span = Math.floor(irx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (iry * iry))));
      for (let dx = -span; dx <= span; dx++) {
        if ((dx + dy) % 2 === 0) {
          ctx.fillRect(ix + dx, iy + dy, 1, 1);
        }
      }
    }
  }

  static drawMuzzleFlash(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    outerColor: string,
    midColor: string,
    coreColor: string,
    size = 1
  ): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const s = Math.max(1, Math.floor(size));
    BackgroundFX.pRect(ctx, ix - 2 * s, iy - 5 * s, 4 * s, 5 * s, outerColor);
    BackgroundFX.pRect(ctx, ix - 3 * s, iy - 3 * s, 6 * s, 2 * s, outerColor);
    BackgroundFX.pRect(ctx, ix - s, iy - 6 * s, 2 * s, 6 * s, midColor);
    BackgroundFX.pRect(ctx, ix - 2 * s, iy - 2 * s, 4 * s, 2 * s, midColor);
    BackgroundFX.pRect(ctx, ix - s, iy - 3 * s, 2 * s, 3 * s, coreColor);
  }
}
