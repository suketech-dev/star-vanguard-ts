/**
 * Crisp 3x5 (plus 1px spacing) bitmap pixel font renderer.
 * Draws integer-snapped fillRect glyphs with zero canvas anti-aliasing blur.
 * Supports both in-game canvas rendering and crisp DOM title canvases.
 */
const GLYPHS: Readonly<Record<string, readonly string[]>> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '111', '011'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '!': ['010', '010', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
  ':': ['000', '010', '000', '010', '000'],
  '/': ['001', '001', '010', '100', '100'],
  ' ': ['000', '000', '000', '000', '000'],
};

export class PixelFont {
  static measureWidth(text: string, scale = 1): number {
    if (!text.length) return 0;
    return (text.length * 4 - 1) * Math.max(1, Math.floor(scale));
  }

  static drawCentered(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    cy: number,
    color: string,
    scale = 1,
    shadowColor?: string
  ): void {
    const s = Math.max(1, Math.floor(scale));
    const upper = text.toUpperCase();
    const w = PixelFont.measureWidth(upper, s);
    const startX = Math.floor(cx - w / 2);
    const startY = Math.floor(cy - (5 * s) / 2);

    if (shadowColor) {
      PixelFont.drawAt(ctx, upper, startX + s, startY + s, shadowColor, s);
    }
    PixelFont.drawAt(ctx, upper, startX, startY, color, s);
  }

  /**
   * Renders one or more lines of crisp bitmap pixel text directly into a dedicated canvas element.
   */
  static drawToCanvas(
    canvas: HTMLCanvasElement,
    lines: readonly string[],
    color: string,
    scale = 2,
    shadowColor = '#0a0816',
    deepShadowColor?: string
  ): void {
    const s = Math.max(1, Math.floor(scale));
    const upperLines = lines.map((l) => l.toUpperCase());
    const maxW = Math.max(
      1,
      ...upperLines.map((l) => PixelFont.measureWidth(l, s))
    );
    const padX = s * 2;
    const padY = s * 2;
    const lineGap = s * 2;
    const totalH = upperLines.length * (5 * s) + Math.max(0, upperLines.length - 1) * lineGap;

    canvas.width = maxW + padX * 2;
    canvas.height = totalH + padY * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    upperLines.forEach((line, idx) => {
      const lw = PixelFont.measureWidth(line, s);
      const x = Math.floor((canvas.width - lw) / 2);
      const y = padY + idx * (5 * s + lineGap);
      if (deepShadowColor) {
        PixelFont.drawAt(ctx, line, x + s * 2, y + s * 2, deepShadowColor, s);
      }
      PixelFont.drawAt(ctx, line, x + s, y + s, shadowColor, s);
      PixelFont.drawAt(ctx, line, x, y, color, s);
    });
  }

  private static drawAt(
    ctx: CanvasRenderingContext2D,
    upper: string,
    x: number,
    y: number,
    color: string,
    s: number
  ): void {
    ctx.fillStyle = color;
    for (let i = 0; i < upper.length; i++) {
      const glyph = GLYPHS[upper[i]] ?? GLYPHS[' '];
      const gx = x + i * 4 * s;
      for (let row = 0; row < 5; row++) {
        const line = glyph[row];
        for (let col = 0; col < 3; col++) {
          if (line[col] === '1') {
            ctx.fillRect(gx + col * s, y + row * s, s, s);
          }
        }
      }
    }
  }
}
