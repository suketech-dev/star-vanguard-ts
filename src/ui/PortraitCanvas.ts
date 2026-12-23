import { MAX_MASTERY_LEVEL, type ShipId } from '../data/ships';
import { drawPlayerShipSprite } from '../systems/ShipSprites';
import type { PilotMood } from '../types';

export function drawPilotPortrait(
  canvas: HTMLCanvasElement,
  mood: PilotMood,
  shipId: ShipId = 'vanguard',
  masteryLv = 0
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  p(0, 0, 24, 24, mood === 'hit' ? '#450a0a' : '#1b1833');
  p(0, 0, 24, 2, mood === 'hit' ? '#7f1d1d' : '#2d2950');

  if (shipId === 'spectre') {
    // Emerald cyber-assassin pilot: teal hood + glowing emerald slit visor
    p(2, 18, 20, 6, '#0a0816');
    p(3, 19, 18, 5, '#064e3b');
    p(5, 19, 14, 5, '#047857');
    p(9, 20, 6, 4, '#34d399');
    p(4, 3, 16, 15, '#0a0816');
    p(5, 4, 14, 13, '#064e3b');
    p(6, 4, 12, 11, '#0f766e');
    p(7, 2, 10, 2, '#5eead4');
    p(5, 9, 14, 4, '#0a0816');
    const sCol = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#34d399';
    p(7, 10, 10, 2, sCol);
    p(8, 10, 4, 1, '#ffffff');
    p(9, 15, 6, 1, '#fde047');
  } else if (shipId === 'nova') {
    // Android pilot: sleek silver-violet chassis + glowing pink pixel eyes
    p(2, 18, 20, 6, '#0a0816');
    p(3, 19, 18, 5, '#581c87');
    p(5, 19, 14, 5, '#a855f7');
    p(9, 20, 6, 4, '#f472b6');

    p(4, 3, 16, 15, '#0a0816');
    p(5, 4, 14, 13, '#cbd5e1');
    p(6, 4, 12, 11, '#f8fafc');
    p(6, 2, 12, 2, '#c084fc');
    p(3, 8, 2, 5, '#c084fc');
    p(19, 8, 2, 5, '#c084fc');

    p(6, 9, 12, 5, '#0a0816');
    const eyeCol = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#f472b6';
    p(8, 10, 3, 2, eyeCol);
    p(13, 10, 3, 2, eyeCol);
    p(8, 10, 1, 1, '#ffffff');
    p(13, 10, 1, 1, '#ffffff');
    p(9, 15, 6, 1, '#a855f7');
  } else if (shipId === 'phantom') {
    // Cyber stealth pilot: dark indigo helmet + sleek neon cyan visor
    p(2, 18, 20, 6, '#0a0816');
    p(3, 19, 18, 5, '#1e1b4b');
    p(5, 19, 14, 5, '#312e81');
    p(9, 20, 6, 4, '#67e8f9');

    p(4, 3, 16, 15, '#0a0816');
    p(5, 4, 14, 13, '#1e1b4b');
    p(6, 4, 12, 11, '#312e81');
    p(7, 2, 10, 2, '#67e8f9');

    p(5, 9, 14, 4, '#0a0816');
    const vColor = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#67e8f9';
    p(6, 10, 12, 2, vColor);
    p(7, 10, 5, 1, '#ffffff');
    p(8, 14, 8, 3, '#1e293b');
    p(9, 15, 6, 1, '#38bdf8');
  } else if (shipId === 'titan') {
    // Heavy armor pilot: slate/gold tank helmet + crimson heavy visor
    p(1, 18, 22, 6, '#0a0816');
    p(2, 19, 20, 5, '#334155');
    p(4, 19, 16, 5, '#64748b');
    p(8, 20, 8, 4, '#f59e0b');

    p(3, 2, 18, 16, '#0a0816');
    p(4, 3, 16, 14, '#475569');
    p(5, 4, 14, 11, '#64748b');
    p(7, 2, 10, 3, '#f59e0b');
    p(8, 3, 8, 1, '#fde047');

    p(6, 9, 12, 5, '#0a0816');
    const vColor = mood === 'hit' ? '#fef08a' : mood === 'power' ? '#4ade80' : '#f43f5e';
    p(7, 10, 10, 3, vColor);
    p(8, 10, 4, 1, '#ffffff');
    p(7, 14, 10, 4, '#334155');
    p(9, 15, 6, 2, '#94a3b8');
  } else {
    // Vanguard classic ace pilot: white/crimson helmet + gold visor
    p(2, 18, 20, 6, '#0a0816');
    p(3, 19, 18, 5, '#475569');
    p(5, 19, 14, 5, '#cbd5e1');
    p(9, 20, 6, 4, '#dc2626');

    p(4, 3, 16, 15, '#0a0816');
    p(5, 4, 14, 13, '#94a3b8');
    p(6, 4, 12, 11, '#e2e8f0');

    p(10, 1, 4, 8, '#0a0816');
    p(11, 2, 2, 6, '#dc2626');
    p(11, 2, 1, 3, '#f87171');

    p(6, 9, 12, 5, '#0a0816');
    if (mood === 'hit') {
      p(7, 10, 10, 3, '#ef4444');
      p(8, 10, 4, 1, '#fef08a');
    } else if (mood === 'power') {
      p(7, 10, 10, 3, '#38bdf8');
      p(8, 10, 5, 1, '#ffffff');
    } else {
      p(7, 10, 10, 3, '#f59e0b');
      p(8, 10, 5, 1, '#fde047');
      p(14, 10, 2, 3, '#b45309');
    }

    p(8, 14, 8, 4, '#fed7aa');
    p(9, 15, 6, 2, mood === 'hit' ? '#991b1b' : '#ffffff');
    p(10, 16, 4, 1, '#7c2d12');
  }

  // Lv5 Mastery Ace Star Badge in top-right corner
  if (masteryLv >= MAX_MASTERY_LEVEL) {
    p(19, 1, 4, 4, '#0a0816');
    p(20, 2, 2, 2, '#fde047');
  }
}

export function drawShipPreview(canvas: HTMLCanvasElement, shipId: ShipId, skin = false): void {
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = skin ? '#1f1638' : '#0c091e';
  ctx.fillRect(0, 0, 32, 32);
  // Subtle 16-bit starfield dots inside ship icon
  ctx.fillStyle = '#312e81';
  ctx.fillRect(4, 5, 1, 1);
  ctx.fillRect(26, 7, 1, 1);
  ctx.fillRect(6, 25, 1, 1);
  ctx.fillRect(24, 24, 1, 1);
  if (skin) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(26, 2, 4, 4);
  }
  drawPlayerShipSprite(ctx, shipId, 16, 16, skin);
}
