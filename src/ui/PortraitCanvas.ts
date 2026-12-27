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
  const bgTop = mood === 'hit' ? '#181818' : mood === 'power' ? '#222222' : '#101010';
  const bgMid = mood === 'hit' ? '#262626' : mood === 'power' ? '#323232' : '#1d1d1d';
  const rimCol =
    mood === 'hit'
      ? '#ff3b30'
      : mood === 'power'
        ? '#d7d7d7'
        : shipId === 'spectre'
          ? '#9d9d9d'
          : shipId === 'nova'
            ? '#a1a1a1'
            : shipId === 'titan'
              ? '#a7a7a7'
              : shipId === 'phantom'
                ? '#c3c3c3'
                : '#9c9c9c';

  p(0, 0, 24, 24, bgTop);
  p(0, 6, 24, 18, bgMid);
  // Subtle starfield twinkle dots behind pilot
  p(2, 3, 1, 1, '#e7e7e7');
  p(20, 5, 1, 1, rimCol);
  p(3, 14, 1, 1, rimCol);
  // Corner cockpit LED brackets
  p(0, 0, 24, 1, rimCol);
  p(0, 0, 1, 5, rimCol);
  p(23, 0, 1, 5, rimCol);

  if (shipId === 'spectre') {
    // SPECTRE — Hooded Emerald Void Assassin
    // Cloak shoulders + golden clasp pin
    p(1, 17, 22, 7, '#000000');
    p(2, 18, 20, 6, '#363636');
    p(4, 19, 16, 5, '#525252');
    p(10, 19, 4, 2, '#a7a7a7');
    p(11, 19, 2, 1, '#e9e9e9');
    p(9, 21, 6, 3, '#808080');
    // Deep pointed shadow cowl
    p(4, 2, 16, 16, '#000000');
    p(6, 1, 12, 3, '#000000');
    p(5, 3, 14, 14, '#363636');
    p(7, 2, 10, 3, '#565656');
    p(6, 4, 12, 2, '#a0a0a0'); // top rim sheen
    // Deep dark mask cavity
    p(6, 7, 12, 9, '#000000');
    p(7, 13, 10, 4, '#3c3c3c');
    p(9, 14, 6, 2, '#565656');
    // Razor emerald glowing eyes (mood reactive)
    const eye = mood === 'hit' ? '#ff3b30' : mood === 'power' ? '#d7d7d7' : '#9d9d9d';
    if (mood === 'hit') {
      p(8, 9, 2, 2, eye);
      p(14, 9, 2, 2, eye);
    } else {
      p(7, 9, 4, 2, eye);
      p(13, 9, 4, 2, eye);
      p(8, 9, 2, 1, '#ffffff');
      p(14, 9, 2, 1, '#ffffff');
    }
    p(10, 15, 4, 1, '#bebebe');
  } else if (shipId === 'nova') {
    // NOVA — Celestial Pearl-Violet Android
    // Armored torso + glowing pink heart reactor
    p(2, 18, 20, 6, '#000000');
    p(3, 19, 18, 5, '#393939');
    p(5, 19, 14, 5, '#515151');
    p(9, 19, 6, 5, '#e7e7e7');
    p(10, 20, 4, 3, mood === 'hit' ? '#ff3b30' : '#a1a1a1');
    p(11, 20, 2, 1, '#ffffff');
    // Floating halo ear-crystals
    p(2, 6, 2, 7, '#000000');
    p(2, 7, 2, 5, '#a4a4a4');
    p(2, 7, 1, 2, '#ffffff');
    p(20, 6, 2, 7, '#000000');
    p(20, 7, 2, 5, '#a4a4a4');
    p(21, 7, 1, 2, '#ffffff');
    // Pearl-white head + violet crown crest
    p(5, 3, 14, 15, '#000000');
    p(6, 4, 12, 13, '#d3d3d3');
    p(7, 4, 10, 11, '#fafafa');
    p(6, 2, 12, 3, '#808080');
    p(8, 2, 8, 1, '#e0e0e0');
    p(11, 1, 2, 3, '#d7d7d7'); // tiny star jewel
    // Sleek dark visor face + expressive neon eyes
    p(6, 8, 12, 6, '#141414');
    const eye = mood === 'hit' ? '#ff3b30' : mood === 'power' ? '#d7d7d7' : '#a1a1a1';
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
    p(10, 15, 4, 1, '#a4a4a4');
  } else if (shipId === 'phantom') {
    // PHANTOM — Cyber Recon Stealth Pilot
    // Sleek high-collar suit + cyan power seams
    p(2, 17, 20, 7, '#000000');
    p(3, 18, 18, 6, '#212121');
    p(5, 18, 14, 6, '#3f3f3f');
    p(6, 18, 1, 6, '#c3c3c3');
    p(17, 18, 1, 6, '#c3c3c3');
    p(9, 20, 6, 4, '#656565');
    // Twin swept stealth antenna fins
    p(4, 2, 2, 6, '#000000');
    p(4, 3, 1, 4, '#c3c3c3');
    p(18, 2, 2, 6, '#000000');
    p(19, 3, 1, 4, '#c3c3c3');
    // Angular indigo flight helmet
    p(5, 3, 14, 15, '#000000');
    p(6, 4, 12, 13, '#383838');
    p(7, 4, 10, 10, '#5b5b5b');
    p(8, 2, 8, 2, '#c3c3c3');
    p(10, 3, 4, 1, '#eeeeee');
    // Asymmetric neon cyan tactical slit visor
    p(5, 9, 14, 4, '#000000');
    const vCol = mood === 'hit' ? '#ff3b30' : mood === 'power' ? '#d7d7d7' : '#a1a1a1';
    p(6, 10, 12, 2, vCol);
    p(7, 10, 5, 1, '#ffffff');
    p(15, 11, 2, 1, '#e9e9e9'); // HUD scan dot
    // Breath mask + mic line
    p(7, 14, 10, 3, '#282828');
    p(9, 15, 6, 1, '#9c9c9c');
  } else if (shipId === 'titan') {
    // TITAN — Heavy Armored Juggernaut
    // Broad steel pauldrons + amber hazard stripes
    p(0, 17, 24, 7, '#000000');
    p(1, 18, 22, 6, '#535353');
    p(3, 18, 18, 6, '#727272');
    p(2, 19, 3, 2, '#a7a7a7');
    p(19, 19, 3, 2, '#a7a7a7');
    p(8, 20, 8, 4, '#878787');
    p(10, 20, 4, 4, '#d7d7d7');
    // Heavy squared battle-helm + brass brow crest
    p(3, 2, 18, 16, '#000000');
    p(4, 3, 16, 14, '#535353');
    p(5, 4, 14, 11, '#a1a1a1');
    p(6, 2, 12, 3, '#878787');
    p(7, 3, 10, 1, '#d7d7d7');
    p(11, 1, 2, 3, '#e9e9e9');
    // Twin crimson heavy split-visor optics
    p(5, 9, 14, 5, '#000000');
    const vCol = mood === 'hit' ? '#e9e9e9' : mood === 'power' ? '#a7a7a7' : '#ff3b30';
    p(6, 10, 5, 3, vCol);
    p(13, 10, 5, 3, vCol);
    p(7, 10, 2, 1, '#ffffff');
    p(14, 10, 2, 1, '#ffffff');
    // Riveted steel respirator jaw
    p(6, 14, 12, 4, '#3f3f3f');
    p(8, 15, 8, 2, '#d3d3d3');
    p(9, 16, 1, 1, '#000000');
    p(11, 16, 2, 1, '#000000');
    p(14, 16, 1, 1, '#000000');
  } else {
    // VANGUARD — Classic Commander Ace (White/Crimson + Gold Visor + Flowing Scarf)
    // Flight jacket + bold crimson scarf across collar
    p(2, 17, 20, 7, '#000000');
    p(3, 18, 18, 6, '#3f3f3f');
    p(5, 18, 14, 6, '#d3d3d3');
    p(6, 17, 12, 3, '#ff3b30');
    p(7, 17, 10, 1, '#999999');
    p(13, 19, 3, 5, '#ff3b30'); // scarf tail
    // White/silver aero-helmet + crimson top fin
    p(4, 3, 16, 14, '#000000');
    p(5, 4, 14, 12, '#d3d3d3');
    p(6, 4, 12, 10, '#fafafa');
    p(10, 1, 4, 7, '#000000');
    p(11, 2, 2, 5, '#ff3b30');
    p(11, 2, 1, 3, '#bfbfbf');
    // Swept side earpods
    p(3, 9, 2, 5, '#ff3b30');
    p(19, 9, 2, 5, '#ff3b30');
    // Wrap-around golden angled visor
    p(5, 8, 14, 5, '#000000');
    if (mood === 'hit') {
      p(6, 9, 12, 3, '#ff3b30');
      p(7, 9, 5, 1, '#e9e9e9');
    } else if (mood === 'power') {
      p(6, 9, 12, 3, '#9c9c9c');
      p(7, 9, 6, 1, '#ffffff');
    } else {
      p(6, 9, 12, 3, '#a7a7a7');
      p(7, 9, 5, 1, '#d7d7d7');
      p(14, 9, 3, 3, '#686868');
    }
    // Expressive jaw & smile/grit
    p(8, 13, 8, 4, '#dedede');
    p(9, 14, 6, 2, mood === 'hit' ? '#ff3b30' : '#ffffff');
    p(10, 15, 4, 1, mood === 'hit' ? '#ff3b30' : '#424242');
  }

  // Lv5 Mastery Ace Diamond Star Badge in top-right corner
  if (masteryLv >= MAX_MASTERY_LEVEL) {
    p(18, 1, 5, 5, '#000000');
    p(20, 1, 1, 5, '#d7d7d7');
    p(18, 3, 5, 1, '#d7d7d7');
    p(19, 2, 3, 3, '#d7d7d7');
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
  ctx.fillStyle = skin ? '#1e1e1e' : '#0c0c0c';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = skin ? 'rgba(253, 224, 71, 0.16)' : 'rgba(103, 232, 249, 0.12)';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillStyle = '#3f3f3f';
  ctx.fillRect(4, 5, 1, 1);
  ctx.fillRect(26, 7, 1, 1);
  ctx.fillRect(6, 25, 1, 1);
  ctx.fillRect(24, 24, 1, 1);
  if (skin) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(25, 1, 6, 6);
    ctx.fillStyle = '#d7d7d7';
    ctx.fillRect(27, 2, 2, 4);
    ctx.fillRect(26, 3, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(27, 3, 1, 1);
  }
  drawPlayerShipSprite(ctx, shipId, 16, 16, skin);
}
