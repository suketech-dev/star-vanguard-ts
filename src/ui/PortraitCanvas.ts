import { MAX_MASTERY_LEVEL, type ShipId } from '../data/ships';
import { drawPlayerShipSprite } from '../systems/ShipSprites';
import type { PilotMood } from '../types';

/**
 * Redesigned 16-bit Neo-Arcade Pilot Portraits (v4.18.0)
 * 5 distinct hero silhouettes on a mood-reactive cockpit canopy frame:
 * - vanguard: Commander Ace (white/crimson flight helm, flowing scarf, gold angled visor)
 * - phantom:  Cyber Recon (indigo stealth helm, twin cyan antennas, HUD slit visor)
 * - titan:    Heavy Juggernaut (gunmetal battle-helm, brass brow crest, twin crimson optics)
 * - nova:     Celestial Android (pearl-violet chassis, floating halo ear-crystals, neon eyes)
 * - spectre:  Void Assassin (obsidian-emerald hooded cloak, gold clasp, glowing slit eyes)
 */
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

  // Mood-reactive cockpit backdrop + rim LED strip
  const bgTop = mood === 'hit' ? '#3b0712' : mood === 'power' ? '#0c2740' : '#0f0c29';
  const bgMid = mood === 'hit' ? '#5e0b1e' : mood === 'power' ? '#133a5c' : '#1b1742';
  const rimCol =
    mood === 'hit'
      ? '#ef4444'
      : mood === 'power'
        ? '#fde047'
        : shipId === 'spectre'
          ? '#34d399'
          : shipId === 'nova'
            ? '#f472b6'
            : shipId === 'titan'
              ? '#f59e0b'
              : shipId === 'phantom'
                ? '#67e8f9'
                : '#38bdf8';

  p(0, 0, 24, 24, bgTop);
  p(0, 6, 24, 18, bgMid);
  // Subtle starfield twinkle dots behind pilot
  p(2, 3, 1, 1, '#e2e8f0');
  p(20, 5, 1, 1, rimCol);
  p(3, 14, 1, 1, rimCol);
  // Corner cockpit LED brackets
  p(0, 0, 24, 1, rimCol);
  p(0, 0, 1, 5, rimCol);
  p(23, 0, 1, 5, rimCol);

  if (shipId === 'spectre') {
    // SPECTRE — Hooded Emerald Void Assassin
    // Cloak shoulders + golden clasp pin
    p(1, 17, 22, 7, '#060814');
    p(2, 18, 20, 6, '#064e3b');
    p(4, 19, 16, 5, '#047857');
    p(10, 19, 4, 2, '#f59e0b');
    p(11, 19, 2, 1, '#fef08a');
    p(9, 21, 6, 3, '#10b981');
    // Deep pointed shadow cowl
    p(4, 2, 16, 16, '#060814');
    p(6, 1, 12, 3, '#060814');
    p(5, 3, 14, 14, '#064e3b');
    p(7, 2, 10, 3, '#0f766e');
    p(6, 4, 12, 2, '#2dd4bf'); // top rim sheen
    // Deep dark mask cavity
    p(6, 7, 12, 9, '#090914');
    p(7, 13, 10, 4, '#134e4a');
    p(9, 14, 6, 2, '#0f766e');
    // Razor emerald glowing eyes (mood reactive)
    const eye = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#34d399';
    if (mood === 'hit') {
      p(8, 9, 2, 2, eye);
      p(14, 9, 2, 2, eye);
    } else {
      p(7, 9, 4, 2, eye);
      p(13, 9, 4, 2, eye);
      p(8, 9, 2, 1, '#ffffff');
      p(14, 9, 2, 1, '#ffffff');
    }
    p(10, 15, 4, 1, '#5eead4');
  } else if (shipId === 'nova') {
    // NOVA — Celestial Pearl-Violet Android
    // Armored torso + glowing pink heart reactor
    p(2, 18, 20, 6, '#0a0816');
    p(3, 19, 18, 5, '#4c1d95');
    p(5, 19, 14, 5, '#7e22ce');
    p(9, 19, 6, 5, '#e2e8f0');
    p(10, 20, 4, 3, mood === 'hit' ? '#ef4444' : '#f472b6');
    p(11, 20, 2, 1, '#ffffff');
    // Floating halo ear-crystals
    p(2, 6, 2, 7, '#0a0816');
    p(2, 7, 2, 5, '#c084fc');
    p(2, 7, 1, 2, '#ffffff');
    p(20, 6, 2, 7, '#0a0816');
    p(20, 7, 2, 5, '#c084fc');
    p(21, 7, 1, 2, '#ffffff');
    // Pearl-white head + violet crown crest
    p(5, 3, 14, 15, '#0a0816');
    p(6, 4, 12, 13, '#cbd5e1');
    p(7, 4, 10, 11, '#f8fafc');
    p(6, 2, 12, 3, '#a855f7');
    p(8, 2, 8, 1, '#f5d0fe');
    p(11, 1, 2, 3, '#fde047'); // tiny star jewel
    // Sleek dark visor face + expressive neon eyes
    p(6, 8, 12, 6, '#131029');
    const eye = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#f472b6';
    if (mood === 'power') {
      p(7, 9, 4, 3, eye);
      p(13, 9, 4, 3, eye);
      p(8, 9, 2, 1, '#ffffff');
      p(14, 9, 2, 1, '#ffffff');
    } else {
      p(8, 10, 3, 2, eye);
      p(13, 10, 3, 2, eye);
      p(8, 10, 1, 1, '#ffffff');
      p(13, 10, 1, 1, '#ffffff');
    }
    p(10, 15, 4, 1, '#c084fc');
  } else if (shipId === 'phantom') {
    // PHANTOM — Cyber Recon Stealth Pilot
    // Sleek high-collar suit + cyan power seams
    p(2, 17, 20, 7, '#0a0816');
    p(3, 18, 18, 6, '#1e1b4b');
    p(5, 18, 14, 6, '#3730a3');
    p(6, 18, 1, 6, '#67e8f9');
    p(17, 18, 1, 6, '#67e8f9');
    p(9, 20, 6, 4, '#0284c7');
    // Twin swept stealth antenna fins
    p(4, 2, 2, 6, '#0a0816');
    p(4, 3, 1, 4, '#67e8f9');
    p(18, 2, 2, 6, '#0a0816');
    p(19, 3, 1, 4, '#67e8f9');
    // Angular indigo flight helmet
    p(5, 3, 14, 15, '#0a0816');
    p(6, 4, 12, 13, '#312e81');
    p(7, 4, 10, 10, '#4f46e5');
    p(8, 2, 8, 2, '#67e8f9');
    p(10, 3, 4, 1, '#e0f2fe');
    // Asymmetric neon cyan tactical slit visor
    p(5, 9, 14, 4, '#060814');
    const vCol = mood === 'hit' ? '#ef4444' : mood === 'power' ? '#fde047' : '#22d3ee';
    p(6, 10, 12, 2, vCol);
    p(7, 10, 5, 1, '#ffffff');
    p(15, 11, 2, 1, '#fef08a'); // HUD scan dot
    // Breath mask + mic line
    p(7, 14, 10, 3, '#1e293b');
    p(9, 15, 6, 1, '#38bdf8');
  } else if (shipId === 'titan') {
    // TITAN — Heavy Armored Juggernaut
    // Broad steel pauldrons + amber hazard stripes
    p(0, 17, 24, 7, '#0a0816');
    p(1, 18, 22, 6, '#475569');
    p(3, 18, 18, 6, '#64748b');
    p(2, 19, 3, 2, '#f59e0b');
    p(19, 19, 3, 2, '#f59e0b');
    p(8, 20, 8, 4, '#d97706');
    p(10, 20, 4, 4, '#fde047');
    // Heavy squared battle-helm + brass brow crest
    p(3, 2, 18, 16, '#0a0816');
    p(4, 3, 16, 14, '#475569');
    p(5, 4, 14, 11, '#94a3b8');
    p(6, 2, 12, 3, '#d97706');
    p(7, 3, 10, 1, '#fde047');
    p(11, 1, 2, 3, '#fef08a');
    // Twin crimson heavy split-visor optics
    p(5, 9, 14, 5, '#0a0816');
    const vCol = mood === 'hit' ? '#fef08a' : mood === 'power' ? '#4ade80' : '#f43f5e';
    p(6, 10, 5, 3, vCol);
    p(13, 10, 5, 3, vCol);
    p(7, 10, 2, 1, '#ffffff');
    p(14, 10, 2, 1, '#ffffff');
    // Riveted steel respirator jaw
    p(6, 14, 12, 4, '#334155');
    p(8, 15, 8, 2, '#cbd5e1');
    p(9, 16, 1, 1, '#0a0816');
    p(11, 16, 2, 1, '#0a0816');
    p(14, 16, 1, 1, '#0a0816');
  } else {
    // VANGUARD — Classic Commander Ace (White/Crimson + Gold Visor + Flowing Scarf)
    // Flight jacket + bold crimson scarf across collar
    p(2, 17, 20, 7, '#0a0816');
    p(3, 18, 18, 6, '#334155');
    p(5, 18, 14, 6, '#cbd5e1');
    p(6, 17, 12, 3, '#dc2626');
    p(7, 17, 10, 1, '#f87171');
    p(13, 19, 3, 5, '#ef4444'); // scarf tail
    // White/silver aero-helmet + crimson top fin
    p(4, 3, 16, 14, '#0a0816');
    p(5, 4, 14, 12, '#cbd5e1');
    p(6, 4, 12, 10, '#f8fafc');
    p(10, 1, 4, 7, '#0a0816');
    p(11, 2, 2, 5, '#dc2626');
    p(11, 2, 1, 3, '#fca5a5');
    // Swept side earpods
    p(3, 9, 2, 5, '#dc2626');
    p(19, 9, 2, 5, '#dc2626');
    // Wrap-around golden angled visor
    p(5, 8, 14, 5, '#0a0816');
    if (mood === 'hit') {
      p(6, 9, 12, 3, '#ef4444');
      p(7, 9, 5, 1, '#fef08a');
    } else if (mood === 'power') {
      p(6, 9, 12, 3, '#38bdf8');
      p(7, 9, 6, 1, '#ffffff');
    } else {
      p(6, 9, 12, 3, '#f59e0b');
      p(7, 9, 5, 1, '#fde047');
      p(14, 9, 3, 3, '#b45309');
    }
    // Expressive jaw & smile/grit
    p(8, 13, 8, 4, '#fed7aa');
    p(9, 14, 6, 2, mood === 'hit' ? '#991b1b' : '#ffffff');
    p(10, 15, 4, 1, mood === 'hit' ? '#ef4444' : '#7c2d12');
  }

  // Lv5 Mastery Ace Diamond Star Badge in top-right corner
  if (masteryLv >= MAX_MASTERY_LEVEL) {
    p(18, 1, 5, 5, '#0a0816');
    p(20, 1, 1, 5, '#fde047');
    p(18, 3, 5, 1, '#fde047');
    p(19, 2, 3, 3, '#fde047');
    p(20, 3, 1, 1, '#ffffff');
  }
}

export function drawShipPreview(canvas: HTMLCanvasElement, shipId: ShipId, skin = false): void {
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  // Deep Abyssal Citadel miniature bay backdrop
  ctx.fillStyle = skin ? '#24143e' : '#0b0920';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = skin ? 'rgba(253, 224, 71, 0.16)' : 'rgba(103, 232, 249, 0.12)';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillStyle = '#334155';
  ctx.fillRect(4, 5, 1, 1);
  ctx.fillRect(26, 7, 1, 1);
  ctx.fillRect(6, 25, 1, 1);
  ctx.fillRect(24, 24, 1, 1);
  if (skin) {
    ctx.fillStyle = '#0a0816';
    ctx.fillRect(25, 1, 6, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(27, 2, 2, 4);
    ctx.fillRect(26, 3, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(27, 3, 1, 1);
  }
  drawPlayerShipSprite(ctx, shipId, 16, 16, skin);
}
