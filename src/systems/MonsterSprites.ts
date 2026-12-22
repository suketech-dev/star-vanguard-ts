/**
 * Hand-crafted 16-Bit SNES/Arcade Pixel Art Monster Sprite Atlas
 * Uses half-width mirrored pixel matrices + offscreen Canvas caching
 * for razor-sharp, 60 FPS mobile rendering with zero blur.
 */

export type Palette = Record<string, string>;

export interface SpriteDef {
  /** Half-width rows (mirrored horizontally) or full rows if mirrored === false */
  frames: readonly (readonly string[])[];
  palette: Palette;
  /** If true (default), each row is mirrored around center. */
  mirrored?: boolean;
  /** If true and mirrored, the last char of each half-row is the single center pixel (odd width). */
  oddCenter?: boolean;
}

function expandRows(rows: readonly string[], mirrored: boolean, oddCenter: boolean): string[] {
  if (!mirrored) return [...rows];
  return rows.map((row) => {
    const rev = (oddCenter ? row.slice(0, -1) : row).split('').reverse().join('');
    return row + rev;
  });
}

// ============================================================================
// 16-BIT MONSTER SPRITE DEFINITIONS (2-Frame Animated, Hue-Shifted Palettes)
// ============================================================================

export const MONSTER_SPRITES: Record<string, SpriteDef> = {
  // 1. VOID ARACHNID (22x18) — 6-legged cosmic spider with glossy carapace, 3 neon eyes & fangs
  spider: {
    oddCenter: false,
    palette: {
      k: '#0a0816', // ink outline
      d: '#1e1b4b', // deep indigo shadow
      b: '#1d4ed8', // cobalt base
      m: '#0284c7', // ocean mid
      l: '#38bdf8', // cyan highlight
      s: '#bae6fd', // specular glint
      g: '#4ade80', // neon green eye
      y: '#fde047', // gold center eye
      w: '#ffffff', // ivory fang
    },
    frames: [
      [
        '........kkk',
        '......kkbmm',
        '.....kbmlls',
        'kk..kdbmllm',
        'klkkdbmmmmm',
        '.kkddbbbbbm',
        '...kkdbbbbd',
        'kkk..kdbbbd',
        'klkkkdbmmbd',
        '.kkdbmmllbd',
        '...kdbmmbbd',
        '..kkdbbbbbb',
        '.klkdbggbby',
        '.kk.kdbgbby',
        '....kddbbbb',
        '...kkwkddbb',
        '...kwwk.kkk',
        '....kk.....',
      ],
      [
        '........kkk',
        '......kkbmm',
        '.kkk.kbmlls',
        'klkkkdbmllm',
        '.kk.kdbmmmm',
        '....kdbbbbm',
        '..kkkdbbbbd',
        '.klk.kdbbbd',
        '.kk.kdbmmbd',
        '...kdbmllbd',
        'kkk.kdbmmbd',
        'klkkdbbbbbb',
        '.kk.kdbgbby',
        '....kdbgbby',
        '...kddbbbbb',
        '...kwkkddbb',
        '...kwwk.kkk',
        '....kk.....',
      ],
    ],
  },

  // 2. BIO-MANTA RAVAGER (32x22) — Swept emerald space manta with flapping wings & acid maw
  cruiser: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#052e16',
      b: '#15803d',
      m: '#22c55e',
      l: '#86efac',
      s: '#dcfce7',
      y: '#fde047',
      r: '#f43f5e',
      w: '#ffffff',
    },
    frames: [
      [
        '..............kk',
        '.............kyk',
        '..............km',
        '.............kdm',
        '............kdbm',
        '....kkk.....kdbm',
        '..kkdmmkk..kdbmb',
        '.kdmmllmkk.kdbmb',
        'kdmllsmmbkkdbmmb',
        'kdmbmmmbbddbmmmb',
        '.kddbbmbbdbmmllb',
        '..kkddbbddbmmlsb',
        '....kkddbdbmmllb',
        '......kkddbmmbmb',
        '.......kddbbmmbb',
        '.......kdbbmbbdb',
        '........kdbbykdb',
        '........kdbbywdb',
        '.........kddbbdk',
        '.........kdkmmmk',
        '..........kkmllk',
        '...........kkkk.',
      ],
      [
        '..............kk',
        '.............ksk',
        '..............km',
        '.............kdm',
        '............kdbm',
        '............kdbm',
        '...........kdbmb',
        '......kkk..kdbmb',
        '...kkdmmbkkdbmmb',
        '..kdmmllmbdbmmmb',
        '.kdmllsmbbdbmllb',
        'kddmbmmbbdbmmlsb',
        'kkddbbbbbdbmmllb',
        '.kkddbbbbdbmmbmb',
        '...kkddbbdbbmmbb',
        '.....kkddbbmbbdb',
        '.......kkdbbykdb',
        '........kdbbywdb',
        '.........kddbbdk',
        '.........kdkmmmk',
        '..........kkmllk',
        '...........kkkk.',
      ],
    ],
  },

  // 3. CRIMSON IMP (24x18) — Horned demon bat that flaps & dives
  chaser: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#4c0519',
      b: '#9f1239',
      m: '#e11d48',
      l: '#fb7185',
      h: '#e2e8f0', // horn
      y: '#fde047', // eye
      w: '#ffffff', // fang
    },
    frames: [
      [
        '......kk....',
        '.....khwk...',
        '.....khhk...',
        '.kkk..khkk..',
        'kdmkk.kdbmkk',
        'kdmmkkdbmmlm',
        'kdbmmdbmmllm',
        '.kdbbbbmllmm',
        '..kkdbbbmmmm',
        '....kkdbmmmb',
        '.....kdbbbbb',
        '.....kdbyykb',
        '.....kdbywkb',
        '......kdbbbb',
        '......kdkkkk',
        '......kdwkmm',
        '.......kkdkk',
        '........kkk.',
      ],
      [
        '......kk....',
        '.....khwk...',
        '.....khhk...',
        '......khkk..',
        '......kdbmkk',
        '.....kdbmmlm',
        '...kkdbmmllm',
        '.kkdmbmmllmm',
        'kdmmbbbmmmmm',
        'kdbmbbdbmmmb',
        'kddbbkdbbbbb',
        '.kkdkkdbyykb',
        '...kk.kdbywk',
        '......kdbbbb',
        '......kdkkkk',
        '......kdwkmm',
        '.......kkdkk',
        '........kkk.',
      ],
    ],
  },

  // 3b. CRIMSON IMP LOCK-ON FLASH (Golden Warning Palette)
  chaser_lock: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#78350f',
      b: '#d97706',
      m: '#f59e0b',
      l: '#fde047',
      h: '#ffffff',
      y: '#ffffff',
      w: '#ffffff',
    },
    frames: [
      [
        '......kk....',
        '.....khwk...',
        '.....khhk...',
        '.kkk..khkk..',
        'kdmkk.kdbmkk',
        'kdmmkkdbmmlm',
        'kdbmmdbmmllm',
        '.kdbbbbmllmm',
        '..kkdbbbmmmm',
        '....kkdbmmmb',
        '.....kdbbbbb',
        '.....kdbyykb',
        '.....kdbywkb',
        '......kdbbbb',
        '......kdkkkk',
        '......kdwkmm',
        '.......kkdkk',
        '........kkk.',
      ],
      [
        '......kk....',
        '.....khwk...',
        '.....khhk...',
        '......khkk..',
        '......kdbmkk',
        '.....kdbmmlm',
        '...kkdbmmllm',
        '.kkdmbmmllmm',
        'kdmmbbbmmmmm',
        'kdbmbbdbmmmb',
        'kddbbkdbbbbb',
        '.kkdkkdbyykb',
        '...kk.kdbywk',
        '......kdbbbb',
        '......kdkkkk',
        '......kdwkmm',
        '.......kkdkk',
        '........kkk.',
      ],
    ],
  },

  // 4. CYCLOPS BRAIN-EYE (24x22) — Ridged alien brain dome + SINGLE giant cyclops eyeball + 4 writhing tentacles
  turret: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#3b0764',
      b: '#6b21a8',
      m: '#9333ea',
      l: '#c084fc',
      s: '#f3e8ff',
      e: '#fef9c3', // sclera
      i: '#f59e0b', // iris
      r: '#dc2626', // iris rim
      w: '#ffffff', // glint
    },
    frames: [
      [
        '........kkkk',
        '......kkmmmm',
        '.....kmmllsm',
        '....kmllssml',
        '...kbmllmmmb',
        '..kdbmmbbmmb',
        '..kdbmkkkkkk',
        '.kdbbkeeeeee',
        '.kdbkeewwrri',
        '.kdbkeewrrii',
        '.kdbkeerriik',
        '.kdbkeerriik',
        '.kdbbkerrrik',
        '..kdbkeeerri',
        '..kdbbkeeeee',
        '...kddkkkkkk',
        '...kkdbbbbdd',
        '..kdk.kdbkdk',
        '.kdmkkdbk.km',
        '.kdbk.kdk.kb',
        '..kdk..kk.kd',
        '..kk......kk',
      ],
      [
        '........kkkk',
        '......kkmmmm',
        '.....kmmllsm',
        '....kmllssml',
        '...kbmllmmmb',
        '..kdbmmbbmmb',
        '..kdbmkkkkkk',
        '.kdbbkeeeeee',
        '.kdbkeewwrri',
        '.kdbkeewrrii',
        '.kdbkeerriik',
        '.kdbkeerriik',
        '.kdbbkerrrik',
        '..kdbkeeerri',
        '..kdbbkeeeee',
        '...kddkkkkkk',
        '...kkdbbbbdd',
        '...kdkkdbkdk',
        '...kdmkkdkkm',
        '..kdbk.kdkkb',
        '.kdk...kk.kd',
        '.kk.......kk',
      ],
    ],
  },

  // 4b. CYCLOPS BRAIN-EYE CHARGING (Crimson glowing eye)
  turret_charge: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#3b0764',
      b: '#7e22ce',
      m: '#a855f7',
      l: '#d8b4fe',
      s: '#ffffff',
      e: '#fef08a',
      i: '#f43f5e',
      r: '#9f1239',
      w: '#ffffff',
    },
    frames: [
      [
        '........kkkk',
        '......kkmmmm',
        '.....kmmllsm',
        '....kmllssml',
        '...kbmllmmmb',
        '..kdbmmbbmmb',
        '..kdbmkkkkkk',
        '.kdbbkeeeeee',
        '.kdbkeewwrri',
        '.kdbkeewrrii',
        '.kdbkeerriik',
        '.kdbkeerriik',
        '.kdbbkerrrik',
        '..kdbkeeerri',
        '..kdbbkeeeee',
        '...kddkkkkkk',
        '...kkdbbbbdd',
        '..kdk.kdbkdk',
        '.kdmkkdbk.km',
        '.kdbk.kdk.kb',
        '..kdk..kk.kd',
        '..kk......kk',
      ],
    ],
  },

  // 5. AEGIS BEETLE (26x19) — Solid armored cobalt crystal crab with snapping pincers & crab legs
  shielder: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#0f172a',
      b: '#1e3a8a',
      m: '#2563eb',
      l: '#38bdf8',
      s: '#bae6fd',
      c: '#67e8f9', // crystal pincer
      r: '#f43f5e', // red eye
      w: '#ffffff',
    },
    frames: [
      [
        '........kkkkk',
        '......kkbbmll',
        '.....kbbmllss',
        '....kdbmmllbm',
        '.kk.kdbmmmbbm',
        'klkkdbbbmmbdm',
        '.kkddbbbbbbdm',
        '...kdbbbbbbdm',
        'kk.kdbbbbbddm',
        'klkdbbbbbbddm',
        '.kkddbbbbbddm',
        '...kddbbbdddb',
        '...kdbbrrkbbb',
        '..kkdbbrwkddb',
        '.kckkddddbbdb',
        'kccwk.kddbbdb',
        'kcsk...kkdddb',
        '.kck.....kkkk',
        '..kk.........',
      ],
      [
        '........kkkkk',
        '......kkbbmll',
        '.....kbbmllss',
        '..kk.kdbmllbm',
        '.klkkdbmmmbbm',
        '..kkdbbbmmbdm',
        '...kdbbbbbbdm',
        '.kk.kdbbbbbdm',
        'klkkdbbbbbddm',
        '.kkddbbbbbddm',
        '...kddbbbbddm',
        '...kddbbbdddb',
        '...kdbbrrkbbb',
        '..kkdbbrwkddb',
        '..kckkdddbbdb',
        '.kccwk.kdbbdb',
        '..kcsk..kdddb',
        '...kck...kkkk',
        '....kk.......',
      ],
    ],
  },

  // 6. BROOD MOTHER HIVE (34x25) — Royal amber queen monster with crown & pulsing green egg sacs
  carrier: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#451a03',
      b: '#92400e',
      m: '#d97706',
      l: '#f59e0b',
      y: '#fde047', // crown gold
      e: '#15803d', // egg sac dark
      g: '#22c55e', // egg sac mid
      v: '#86efac', // egg sac highlight
      c: '#67e8f9', // queen eye
      w: '#ffffff',
    },
    frames: [
      [
        '...............kk',
        '.........kk...kyy',
        '........kyk..kyyy',
        '........kyyk.klyy',
        '........klykkdlmm',
        '.......kkdmmbmmmm',
        '......kdbmmllllmm',
        '.....kdbmmllmmbbm',
        '..kkkkdbmmmmbbbbm',
        '.keeggkdbmmbbddbm',
        'kegvvgkdbmbbdmbbm',
        'kegvgvkdbmbdmlmbm',
        'keegggkdbmbdmmbbm',
        'keeeggkdbmbdbbbbm',
        '.keeegkdbbbdbbbbm',
        '..kkkkkdbcckdbbbm',
        '......kdbcwkdbbbm',
        '......kddbbkccbbm',
        '.......kddbbcwdbm',
        '.......kddbbbbddb',
        '........kddbbbddb',
        '........kdkkdddbb',
        '........kyyk.kkkk',
        '.........kyk.....',
        '..........kk.....',
      ],
      [
        '...............kk',
        '.........kk...kyy',
        '........kyk..kyyy',
        '........kyyk.klyy',
        '........klykkdlmm',
        '.......kkdmmbmmmm',
        '......kdbmmllllmm',
        '.kkkk.kdbmllmmbbm',
        'keggvk.kdbmmbbbbm',
        'kegvvvkdbmmbbddbm',
        'kegvvwkdbmbbdmbbm',
        'kegvvgkdbmbdmlmbm',
        'keegggkdbmbdmmbbm',
        'keeeggkdbmbdbbbbm',
        '.keeegkdbbbdbbbbm',
        '..kkkkkdbcckdbbbm',
        '......kdbcwkdbbbm',
        '......kddbbkccbbm',
        '.......kddbbcwdbm',
        '.......kddbbbbddb',
        '........kddbbbddb',
        '.......kdkkkdddbb',
        '.......kyyk..kkkk',
        '........kyk......',
        '.........kk......',
      ],
    ],
  },

  // 6b. BROOD MOTHER LAUNCHING (Glowing Lime Egg Sacs!)
  carrier_launch: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#451a03',
      b: '#92400e',
      m: '#d97706',
      l: '#f59e0b',
      y: '#fde047',
      e: '#22c55e',
      g: '#4ade80',
      v: '#dcfce7',
      c: '#67e8f9',
      w: '#ffffff',
    },
    frames: [
      [
        '...............kk',
        '.........kk...kyy',
        '........kyk..kyyy',
        '........kyyk.klyy',
        '........klykkdlmm',
        '.......kkdmmbmmmm',
        '......kdbmmllllmm',
        '.kkkk.kdbmllmmbbm',
        'keggvk.kdbmmbbbbm',
        'kegvvvkdbmmbbddbm',
        'kegvvwkdbmbbdmbbm',
        'kegvvgkdbmbdmlmbm',
        'keegggkdbmbdmmbbm',
        'keeeggkdbmbdbbbbm',
        '.keeegkdbbbdbbbbm',
        '..kkkkkdbcckdbbbm',
        '......kdbcwkdbbbm',
        '......kddbbkccbbm',
        '.......kddbbcwdbm',
        '.......kddbbbbddb',
        '........kddbbbddb',
        '.......kdkkkdddbb',
        '.......kyyk..kkkk',
        '........kyk......',
        '.........kk......',
      ],
    ],
  },

  // 7. MIMIC CHEST (22x16) — Classic 16-bit RPG Treasure Chest Monster with snapping teeth & tongue
  chest: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#78350f', // wood dark
      b: '#b45309', // wood mid
      m: '#d97706', // wood lit
      g: '#f59e0b', // gold trim
      y: '#fde047', // gold highlight / eye
      r: '#e11d48', // mimic tongue
      p: '#fb7185', // tongue highlight
      w: '#ffffff', // sharp teeth
    },
    frames: [
      [
        '...kkkkkkkk',
        '..kgyyyyyyg',
        '.kgygmmmmgy',
        '.kggbbbbbbg',
        '.kggddddddg',
        '.kgygggggyg',
        '.kggggggggg',
        '.kggkkkkkkk',
        '.kggkkyykkr',
        '.kggkwkwwkp',
        '.kggkkkkkkk',
        '.kggddddddg',
        '.kggbbbbbbg',
        '.kgygmmmmgy',
        '..kgyggggyg',
        '...kkkkkkkk',
      ],
      [
        '...kkkkkkkk',
        '..kgyyyyyyg',
        '.kgygmmmmgy',
        '.kggbbbbbbg',
        '.kgygggggyg',
        '.kggkkkkkkk',
        '.kggkkyykkk',
        '.kggkwkwwkk',
        '.kggkkrrppk',
        '.kggkrrpppk',
        '.kggkwkwwkk',
        '.kggkkkkkkk',
        '.kggddddddg',
        '.kgygmmmmgy',
        '..kgyggggyg',
        '...kkkkkkkk',
      ],
    ],
  },

  // 8. MAGMA SKULL COMET (20x18) — Blazing obsidian demon skull meteor
  meteor: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      o: '#ea580c', // flame outer
      f: '#f97316', // flame mid
      y: '#fde047', // flame core
      d: '#292524', // volcanic rock dark
      b: '#57534e', // rock mid
      l: '#a8a29e', // skull highlight
      w: '#fef9c3', // glowing teeth
    },
    frames: [
      [
        '........oo',
        '.......ofy',
        '......ofyo',
        '.....kofyk',
        '....kddffk',
        '...kdbblbk',
        '..kdbllblb',
        '..kdblbbbd',
        '.kdbbbbbdb',
        '.kdbkkkbbd',
        '.kdbkyfkbd',
        '.kdbkffkbd',
        '.kdbbkkbbd',
        '..kdbbbkdb',
        '..kddbbddb',
        '...kdkwkdk',
        '...kdkwkdk',
        '....kkkkkk',
      ],
      [
        '.......oo.',
        '......ofyo',
        '.....ofyyf',
        '....kkofyk',
        '....kddffk',
        '...kdbblbk',
        '..kdbllblb',
        '..kdblbbbd',
        '.kdbbbbbdb',
        '.kdbkkkbbd',
        '.kdbkyykbd',
        '.kdbkyfkbd',
        '.kdbbkkbbd',
        '..kdbbbkdb',
        '..kddbbddb',
        '...kdkwkdk',
        '...kdkwkdk',
        '....kkkkkk',
      ],
    ],
  },

  // 9. W3 MINI-BOSS: CRIMSON WYVERN (42x28) — Full 16-bit Dragon Kaiju with scalloped wings & golden horns
  wyvern: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#450a0a', // deep scale shadow
      b: '#991b1b', // crimson scale
      m: '#dc2626', // bright scale
      l: '#f87171', // scale rim
      o: '#f97316', // wing fire / maw
      g: '#f59e0b', // gold horn/claw
      y: '#fde047', // bright gold / eye
      w: '#ffffff', // fang / glint
    },
    frames: [
      [
        '...................kk',
        '..................kyy',
        '.................kgyy',
        '................kdbmm',
        '....kkkk........kdbmm',
        '..kkggmkk......kdbmmm',
        '.kgygmmmkk....kkdbmmm',
        'kggmmllmmkk..kgykdbmm',
        'kdmllmmbbmkk.kggkdbmm',
        'kdmmbbbbbbmkkdggkdbmm',
        '.kdmbbddbbmmkdbbkbmmm',
        '.kddbbddbbbmkdbmbmmmm',
        '..kddbbkdbbbkdbmmmlll',
        '...kkddkkdbbkdbmmllmm',
        '.....kk..kkdkdbmmllmm',
        '..........kdkdbmmllmm',
        '..........kdkdbmmmbbm',
        '...........kkdbmmmbbm',
        '...........kdbbmbbmbm',
        '...........kdbkyykbbm',
        '...........kdbkywkbbm',
        '............kdbbbbmbm',
        '............kddbbbbdm',
        '............kdkkkkddd',
        '............kdwkooooo',
        '.............kwkoyyyo',
        '.............kdkkoyyy',
        '..............kkkkkkk',
      ],
      [
        '..................kk.',
        '.................kyy.',
        '.................kgyy',
        '................kdbmm',
        '................kdbmm',
        '...............kdbmmm',
        '..............kkdbmmm',
        '.............kgykdbmm',
        '......kkkk...kggkdbmm',
        '...kkggmmkk..dggkdbmm',
        '..kgygmmbbkk.dbbkbmmm',
        '.kggmmllbbmkkdbmbmmmm',
        'kdmllmmbbbbbkdbmmmlll',
        'kdmmbbddbbbbkdbmmllmm',
        'kddbbddbbkdbkdbmmllmm',
        '.kkddbbkk.kdkdbmmllmm',
        '...kkddk..kdkdbmmmbbm',
        '.....kk....kkdbmmmbbm',
        '...........kdbbmbbmbm',
        '...........kdbkyykbbm',
        '...........kdbkywkbbm',
        '............kdbbbbmbm',
        '............kddbbbbdm',
        '............kdkkkkddd',
        '............kdwkooooo',
        '.............kwkoyyyo',
        '.............kdkkoyyy',
        '..............kkkkkkk',
      ],
    ],
  },

  // 10. W8+ MINI-BOSS: TWIN-HEADED VOID FIEND (42x23) — Indigo/Violet Gargoyle with twin horned heads & cyan core
  void_fiend: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#1e1b4b', // abyssal shadow
      b: '#4c1d95', // deep violet
      m: '#7c3aed', // royal purple
      l: '#a78bfa', // lavender rim
      c: '#06b6d4', // cyan glow
      s: '#67e8f9', // bright cyan
      h: '#e2e8f0', // bone horn
      w: '#ffffff', // fang / sparkle
    },
    frames: [
      [
        '...................kk',
        '..................klk',
        '...kkkk..........kmml',
        '.kkssmmkk.......kdbmm',
        'kssmmllmmkk....kdbmmb',
        'kdmmllmmbbkk..kdbmmbb',
        'kdmbbbbbbmmkkkdbmmbbb',
        '.kdmbbddbbmmkdbmmmbbb',
        '.kddbbddbbbmkdbmmcsbb',
        '..kkdbkkdbbbkdbmcswcb',
        '....kk..kkdkkdbmcssbb',
        '.........khk.kdbmmbbb',
        '........khwk.kdbmmbbb',
        '........khhkkkdbmmbbb',
        '........kdbmmkkdbbbbb',
        '.......kdbmmllkkdbbbd',
        '.......kdbmmllmkddbdd',
        '.......kdbksskbkkdddk',
        '.......kdbkswkbk.kkk.',
        '........kdbmmbbk.....',
        '........kdkkkkbk.....',
        '........kdwkkwdk.....',
        '.........kk..kk......',
      ],
      [
        '...................kk',
        '..................ksk',
        '.................kmml',
        '................kdbmm',
        '...............kdbmmb',
        '......kkkk....kdbmmbb',
        '...kkssmmkk..kdbmmbbb',
        '..kssmmllmmkkdbmmmbbb',
        '.kdmmllmmbbmkdbmmcsbb',
        'kdmbbbbddbbmkdbmcswcb',
        'kddbbddbbkdbkdbmcssbb',
        '.kkddbbkkkhkkdbmmbbb.',
        '...kkddkkhwk.kdbmmbbb',
        '.....kk.khhkkkdbmmbbb',
        '........kdbmmkkdbbbbb',
        '.......kdbmmllkkdbbbd',
        '.......kdbmmllmkddbdd',
        '.......kdbksskbkkdddk',
        '.......kdbkswkbk.kkk.',
        '........kdbmmbbk.....',
        '........kdkkkkbk.....',
        '........kdwkkwdk.....',
        '.........kk..kk......',
      ],
    ],
  },

  // ==========================================================================
  // STAGE BOSSES (4 Cosmic Kaiju)
  // ==========================================================================

  // 11. W5 BOSS: ABYSSAL KRAKEN BODY (48x33) — Flared mantle fins, bioluminescent spots, fierce eyes & plasma beak
  boss_kraken_body: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#1e1b4b', // deep abyss indigo
      b: '#3730a3', // kraken hide
      m: '#4f46e5', // mid ridge
      l: '#818cf8', // highlight
      c: '#38bdf8', // bio-luminescent spots
      s: '#bae6fd', // bright spot glint
      r: '#f43f5e', // angry eye / beak glow
      y: '#fde047', // glowing pupil / phase 2
      w: '#ffffff', // fangs / specular
    },
    frames: [
      [
        '.....................kkk',
        '...................kkmml',
        '..................kmmlls',
        '.................kmllssm',
        '................kbmllmmm',
        '...............kdbmmllmb',
        '..............kdbmmcsbmb',
        '.............kdbmmcsbbmb',
        '......kkkk..kdbmmbbbbmmb',
        '....kkmmllkkdbmmbbbbmmmb',
        '..kkmmllssmmbmmbbcsbmmmb',
        '.kmmllssmmmmmmbbcsbbmmmb',
        'kdmllmmmmbbbbmmbbbbmmllb',
        'kdbmmbbbbbbbbmmbbbmmllsb',
        'kddbbbbddddbbbmmbbmmllbb',
        '.kkddbbddddbbbbmmmmmmbbb',
        '...kkkddbbbbbbbbmmmmbbbb',
        '......kkddbbbbbbbbbbbbbb',
        '........kdbbbkkkkkkbbbbb',
        '........kdbbkkrrrrkkbbbb',
        '........kdbkkrrwwyrkkbbb',
        '........kdbkkrryyrrkkbbb',
        '........kdbbkkrrrrkkbbbb',
        '........kdbbbbkkkkbbbbbb',
        '.........kdbbbbbbbbbbbbb',
        '.........kddbbbbbbkkkbbb',
        '..........kddbbbbkrrrkbb',
        '..........kddbbbkryyyrkb',
        '...........kddbbkrywwyrk',
        '...........kddbbkkrryrrk',
        '............kddbbkwwwwkk',
        '............kddbbkwkkwkk',
        '.............kkkddkkkk..',
      ],
      [
        '.....................kkk',
        '...................kkmml',
        '..................kmmlls',
        '.................kmllssm',
        '................kbmllmmm',
        '...............kdbmmllmb',
        '..............kdbmmssbmb',
        '.............kdbmmccbbmb',
        '.....kkkk...kdbmmbbbbmmb',
        '...kkmmllkk.dbmmbbbbmmmb',
        '.kkmmllssmmbmmmbbssbmmmb',
        'kmmllssmmmmmmmbbccbbmmmb',
        'kdmllmmmmbbbbmmbbbbmmllb',
        'kdbmmbbbbbbbbmmbbbmmllsb',
        'kddbbbbddddbbbmmbbmmllbb',
        '.kkddbbddddbbbbmmmmmmbbb',
        '...kkkddbbbbbbbbmmmmbbbb',
        '......kkddbbbbbbbbbbbbbb',
        '........kdbbbkkkkkkbbbbb',
        '........kdbbkkrrrrkkbbbb',
        '........kdbkkrrwwyrkkbbb',
        '........kdbkkrryyrrkkbbb',
        '........kdbbkkrrrrkkbbbb',
        '........kdbbbbkkkkbbbbbb',
        '.........kdbbbbbbbbbbbbb',
        '.........kddbbbbbbkkkbbb',
        '..........kddbbbbkrrrkbb',
        '..........kddbbbkryyyrkb',
        '...........kddbbkrywwyrk',
        '...........kddbbkkrryrrk',
        '............kddbbkwwwwkk',
        '............kddbbkwkkwkk',
        '.............kkkddkkkk..',
      ],
    ],
  },

  // 12a. W10 BOSS: SOLAR PHOENIX BODY (36x35) — Seamless blazing cosmic firebird with golden crest & solar heart
  boss_phoenix_body: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#7c2d12', // ember shadow
      b: '#c2410c', // deep flame
      m: '#ea580c', // bright orange
      o: '#f59e0b', // amber gold
      y: '#fde047', // solar gold
      w: '#ffffff', // white-hot core
      r: '#f43f5e', // fierce ruby eye
    },
    frames: [
      [
        '................oo',
        '...............oyy',
        '.............koyyy',
        '............kmooyy',
        '...........kmmooyy',
        '..........kbmmooyy',
        '.........kdbmmooyw',
        '........kdbmmooyww',
        '.......kdbmmmooyww',
        '......kdbmmmmooyyo',
        '.....kdbmmmmoooooo',
        '.....kdbmmmmooooom',
        '....kdbmmmmmooommm',
        '....kdbmmmoookkmmm',
        '...kdbmmmooyywwwww',
        '...kdbmmmooywwwwww',
        '...kdbmmmooyywwwww',
        '...kdbmmmmooyyyyww',
        '....kdbmmmmooooyyo',
        '....kdbmmmmmmmmmmm',
        '.....kdbmmmmmmmmmm',
        '.....kdbmmbbmmmmmm',
        '......kdbmkkkbmmmm',
        '......kdbkwwrkbmmm',
        '......kdbkwrrkbmmm',
        '.......kdbkkkbmmmm',
        '.......kddbbmmmmmm',
        '........kddbmmoooo',
        '.........kddboyyyy',
        '..........kdboywww',
        '...........kboyyyy',
        '............kboyyy',
        '.............kbyyy',
        '..............kyyy',
        '...............kkk',
      ],
      [
        '...............oo.',
        '..............oyyy',
        '.............koyyy',
        '............kmooyw',
        '...........kmmooyw',
        '..........kbmmooyw',
        '.........kdbmmooyy',
        '........kdbmmooyww',
        '.......kdbmmmooyww',
        '......kdbmmmmooyyo',
        '.....kdbmmmmoooooo',
        '.....kdbmmmmooooom',
        '....kdbmmmmmooommm',
        '....kdbmmmoookkmmm',
        '...kdbmmmooyywwwww',
        '...kdbmmmooywwwwww',
        '...kdbmmmooyywwwww',
        '...kdbmmmmooyyyyww',
        '....kdbmmmmooooyyo',
        '....kdbmmmmmmmmmmm',
        '.....kdbmmmmmmmmmm',
        '.....kdbmmbbmmmmmm',
        '......kdbmkkkbmmmm',
        '......kdbkwwrkbmmm',
        '......kdbkwrrkbmmm',
        '.......kdbkkkbmmmm',
        '.......kddbbmmmmmm',
        '........kddbmmoooo',
        '.........kddboyyyy',
        '..........kdboywww',
        '...........kboyyyy',
        '............kboyyy',
        '.............kbyyy',
        '..............kyyy',
        '...............kkk',
      ],
    ],
  },

  // 12b. W10 BOSS: SOLAR PHOENIX DESTRUCTIBLE WING (28x24, lush multi-feathered blazing fire wing; flipX for right)
  boss_phoenix_wing: {
    mirrored: false,
    palette: {
      k: '#0a0816',
      d: '#7c2d12',
      b: '#c2410c',
      m: '#ea580c',
      o: '#f59e0b',
      y: '#fde047',
      w: '#ffffff',
    },
    frames: [
      [
        '................kkkkkkkk....',
        '.............kkkooooyyyyk...',
        '..........kkkooooyyywwwwyk..',
        '.......kkkooooyyywwyyyyook..',
        '.....kkooooyyyyoooommmmbbk..',
        '...kkooooyyyooommmmbbbbddk..',
        '..kooooyyooommmbbbddddbmmk..',
        '.koyyyooommmbbbddkkmmbmmok..',
        'koyyoommmbbbddkk..kmmmooyk..',
        'kwyoommbbbddkk...kmmmooywk..',
        'kwyommbbddkk....kmmmooyyk...',
        '.kyommbbdk.....kmmmooyyk....',
        '.kyommbdk.....kmmmooyyk.....',
        '..kyomdk.....kmmmooywk......',
        '..koydk.....kmmmooyyk.......',
        '...kydk....kmmmooyyk........',
        '...kdk....kmmmooyk..........',
        '....k.....kmmoyyk...........',
        '..........kmmoyk............',
        '...........kmyk.............',
        '...........kyk..............',
        '............k...............',
      ],
      [
        '................kkkkkkkk....',
        '.............kkkooooyyyyk...',
        '..........kkkooooyyywwwwyk..',
        '........kkooooyyywwyyyyook..',
        '......kooooyyyyoooommmmbbk..',
        '....kkooooyyooommmmbbbbddk..',
        '...kooooyyooommmbbbddddbmk..',
        '..koyyyooommmbbbddkkmmbmok..',
        '.koyyoommmbbbddkk..kmmmooyk.',
        '.kwyoommbbbddkk...kmmmooywk.',
        '..kyommbbddkk....kmmmooyyk..',
        '..kyommbbdk.....kmmmooyyk...',
        '...kyombdk.....kmmmooyyk....',
        '...kyomdk.....kmmmooywk.....',
        '....kydk.....kmmmooyyk......',
        '....kdk.....kmmmooyyk.......',
        '.....k.....kmmmooyk.........',
        '...........kmmoyyk..........',
        '...........kmmoyk...........',
        '............kmyk............',
        '............kyk.............',
        '.............k..............',
      ],
    ],
  },

  // 13a. W15 BOSS: VOID HYDRA ALPHA HEAD (42x30) — Seamless horned venomous dragon-serpent head
  boss_hydra_body: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#2e1065', // deep void purple
      b: '#581c87', // serpent scale dark
      m: '#7e22ce', // serpent scale mid
      l: '#a855f7', // scale highlight
      s: '#d8b4fe', // specular
      g: '#15803d', // venom dark
      v: '#4ade80', // venom neon
      y: '#fde047', // reptile eye
      w: '#ffffff', // giant fang
    },
    frames: [
      [
        '.....kk..............',
        '....kvwk.............',
        '....kvvk.............',
        '....kgvk.............',
        '.....kgvk.....kkkkkkk',
        '.....kdgvk..kkmmmllss',
        '......kdgvkkmmllssmmm',
        '......kdbggmmllmmmmmm',
        '.......kdbmmllmmbbmmm',
        '......kdbmmllmmbbmmmm',
        '.....kdbmmmllmmbmmmmm',
        '....kdbmmmmmmmbmmmmmm',
        '....kdbmmbbbmmbmmllmm',
        '...kdbmmbbbbmmbmmlsmm',
        '...kdbmmbbbbmmbmmllmm',
        '...kdbmbkkkkmmbmmmmmm',
        '...kdbmkkyyykmbmmmmmm',
        '...kdbmkkywkkmbmmmmmm',
        '....kdbmkkkmmbbmmmmmm',
        '....kdbmmmmbbbmmmmbbm',
        '.....kdbmmbbbbmmmbbbm',
        '.....kddbbbbbkkkkkkkk',
        '......kddbbbkgggggggg',
        '......kddbbkgvvvvvvvv',
        '.......kddbkvwvvvvvvv',
        '.......kddbkwwvvvvvvv',
        '........kddkwwkgggggg',
        '........kddkwwkkkkkkk',
        '.........kdkwk.......',
        '..........kkk........',
      ],
      [
        '.....kk..............',
        '....kvwk.............',
        '....kvvk.............',
        '....kgvk.............',
        '.....kgvk.....kkkkkkk',
        '.....kdgvk..kkmmmllss',
        '......kdgvkkmmllssmmm',
        '......kdbggmmllmmmmmm',
        '.......kdbmmllmmbbmmm',
        '......kdbmmllmmbbmmmm',
        '.....kdbmmmllmmbmmmmm',
        '....kdbmmmmmmmbmmmmmm',
        '....kdbmmbbbmmbmmllmm',
        '...kdbmmbbbbmmbmmlsmm',
        '...kdbmmbbbbmmbmmllmm',
        '...kdbmbkkkkmmbmmmmmm',
        '...kdbmkkyyykmbmmmmmm',
        '...kdbmkkywkkmbmmmmmm',
        '....kdbmkkkmmbbmmmmmm',
        '....kdbmmmmbbbmmmmbbm',
        '.....kdbmmbbbbmmmbbbm',
        '.....kddbbbbbkkkkkkkk',
        '......kddbbbkgggggggg',
        '......kddbbkgvvwwwwvv',
        '.......kddbkvwvwwwwvv',
        '.......kddbkwwvvvvvvv',
        '........kddkwwkgggggg',
        '........kddkwwkkkkkkk',
        '.........kdkwk.......',
        '..........kkk........',
      ],
    ],
  },

  // 13b. W15 BOSS: VOID HYDRA SIDE HEAD (22x17) — Seamless destructible viper head with neon horns & fangs
  boss_hydra_head: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#2e1065',
      b: '#581c87',
      m: '#7e22ce',
      l: '#a855f7',
      s: '#d8b4fe',
      v: '#4ade80',
      y: '#fde047',
      w: '#ffffff',
    },
    frames: [
      [
        '..kk.......',
        '.kvwk......',
        '.kvvk.kkkkk',
        '..kvkkmmlss',
        '..kdbmmllmm',
        '.kdbmmllmmm',
        '.kdbmmmmmmm',
        '.kdbmbmmbbm',
        '.kdbkvykbbm',
        '.kdbkvwkbbm',
        '..kdbmmbbbm',
        '..kddbbbbdm',
        '...kdkkkddd',
        '...kdwkvvvv',
        '....kwkvvvv',
        '....kdkkkkk',
        '.....kk....',
      ],
    ],
  },

  // 14a. W20+ BOSS: ELDRITCH OVERLORD CORE (42x30) — SINGLE Giant Cosmic Demon Eyeball with vertical slit pupil
  boss_eldritch_body: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      d: '#1e1b4b', // outer eldritch flesh
      b: '#4c1d95', // purple sinew
      m: '#7e22ce', // ridged flesh
      l: '#c084fc', // highlight
      c: '#9f1239', // bloodshot veins
      r: '#dc2626', // crimson iris
      o: '#f59e0b', // fiery inner iris
      y: '#fde047', // golden iris flare
      e: '#fef9c3', // sclera
      w: '#ffffff', // glossy eye glint
    },
    frames: [
      [
        '...................kk',
        '................kkklm',
        '.............kkkmllbm',
        '...........kkmmllbbdm',
        '.........kkmllmmbbddm',
        '........kmllmbbbbbddm',
        '.......kbmbbkkkkkkkkk',
        '......kdbbkkeecceeeee',
        '.....kdbbkeeecceeeeee',
        '....kdbbkeeeekkkkkkkk',
        '...kdbbkeeekrrrrrrrrr',
        '..kdbbkeeekrroooooyyy',
        '..kdbkeeeekrowwyyykky',
        '.kdbbkeeekrrowwyyykkr',
        '.kdbkeeeekrrooyyyykkk',
        '.kdbkeeeekrrooyyyykkk',
        '.kdbkeeeekrrooyyyykkk',
        '.kdbbkeeekrrooyyyykkr',
        '..kdbkeeeekrroooooyyy',
        '..kdbbkeeekrrrrrrrrrr',
        '...kdbbkeeeekkkkkkkkk',
        '....kdbbkeeecceeeeeee',
        '.....kdbbkkeecceeeeee',
        '......kdbbbkkkkkkkkkk',
        '.......kdbmmbbbbbbddm',
        '........kdbmmllbbbddm',
        '.........kkdbmmllbddm',
        '...........kkdbmmlbdm',
        '.............kkdbmbdm',
        '................kkkkk',
      ],
      [
        '...................kk',
        '................kkklm',
        '.............kkkmllbm',
        '...........kkmmllbbdm',
        '.........kkmllmmbbddm',
        '........kmllmbbbbbddm',
        '.......kbmbbkkkkkkkkk',
        '......kdbbkkeecceeeee',
        '.....kdbbkeeecceeeeee',
        '....kdbbkeeeekkkkkkkk',
        '...kdbbkeeekrrrrrrrrr',
        '..kdbbkeeekrrooyyyyyy',
        '..kdbkeeeekrowwyyykky',
        '.kdbbkeeekrrowwyyykkr',
        '.kdbkeeeekrrooyyyykkr',
        '.kdbkeeeekrrooyyyykkk',
        '.kdbkeeeekrrooyyyykkk',
        '.kdbbkeeekrrooyyyykkr',
        '..kdbkeeeekrrooyyyyyy',
        '..kdbbkeeekrrrrrrrrrr',
        '...kdbbkeeeekkkkkkkkk',
        '....kdbbkeeecceeeeeee',
        '.....kdbbkkeecceeeeee',
        '......kdbbbkkkkkkkkkk',
        '.......kdbmmbbbbbbddm',
        '........kdbmmllbbbddm',
        '.........kkdbmmllbddm',
        '...........kkdbmmlbdm',
        '.............kkdbmbdm',
        '................kkkkk',
      ],
    ],
  },

  // 14b. W20+ BOSS: ORBITING WATCHER EYE (14x10)
  boss_watcher_eye: {
    oddCenter: false,
    palette: {
      k: '#0a0816',
      b: '#581c87',
      l: '#a855f7',
      e: '#fef9c3',
      r: '#f43f5e',
      y: '#fde047',
      w: '#ffffff',
    },
    frames: [
      [
        '....kkk',
        '..kkblb',
        '.kbleee',
        'kblewre',
        'kbleyrk',
        'kbleyrk',
        'kbleerk',
        '.kbleee',
        '..kkblb',
        '....kkk',
      ],
    ],
  },
};

// ============================================================================
// OFFSCREEN CANVAS CACHE & FAST PIXEL-PERFECT RENDERER
// ============================================================================

const spriteCache = new Map<string, HTMLCanvasElement>();

function bakeCanvas(
  rows: readonly string[],
  palette: Palette,
  flash: boolean,
  flipX: boolean
): HTMLCanvasElement | null {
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
      const color = flash
        ? ch === 'k'
          ? '#0a0816'
          : '#ffffff'
        : palette[ch];
      if (!color) continue;
      c.fillStyle = color;
      const dx = flipX ? w - 1 - x : x;
      c.fillRect(dx, y, 1, 1);
    }
  }
  return canvas;
}

/**
 * Draws a cached 16-bit monster sprite centered at (cx, cy).
 * Automatically snaps to integer coordinates for crisp pixel art.
 */
export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  cy: number,
  frameIdx = 0,
  flash = false,
  flipX = false,
  scale = 1
): boolean {
  const def = MONSTER_SPRITES[name];
  if (!def) return false;

  const f = Math.abs(frameIdx) % def.frames.length;
  const key = `${name}:${f}:${flash ? 1 : 0}:${flipX ? 1 : 0}`;
  let cached = spriteCache.get(key);

  if (!cached) {
    const expanded = expandRows(
      def.frames[f],
      def.mirrored !== false,
      def.oddCenter === true
    );
    const baked = bakeCanvas(expanded, def.palette, flash, flipX);
    if (baked) {
      spriteCache.set(key, baked);
      cached = baked;
    } else {
      // Headless fallback (e.g., Vitest mock ctx without DOM)
      const h = expanded.length;
      const w = expanded[0]?.length ?? 0;
      const ox = Math.floor(cx - (w * scale) / 2);
      const oy = Math.floor(cy - (h * scale) / 2);
      for (let y = 0; y < h; y++) {
        const row = expanded[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          if (ch === '.' || ch === ' ') continue;
          const color = flash
            ? ch === 'k'
              ? '#0a0816'
              : '#ffffff'
            : def.palette[ch];
          if (!color) continue;
          ctx.fillStyle = color;
          const dx = flipX ? w - 1 - x : x;
          ctx.fillRect(ox + dx * scale, oy + y * scale, scale, scale);
        }
      }
      return true;
    }
  }

  const drawW = cached.width * scale;
  const drawH = cached.height * scale;
  const ox = Math.floor(cx - drawW / 2);
  const oy = Math.floor(cy - drawH / 2);
  ctx.drawImage(cached, ox, oy, drawW, drawH);
  return true;
}
