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
      k: '#000000', // ink outline
      d: '#141414', // deep indigo shadow
      b: '#3e3e3e', // cobalt base
      m: '#4f4f4f', // ocean mid
      l: '#7a7a7a', // cyan highlight
      s: '#ababab', // specular glint
      g: '#828282', // neon green eye
      y: '#a8a8a8', // gold center eye
      w: '#c7c7c7', // ivory fang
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
      k: '#000000',
      d: '#181818',
      b: '#434343',
      m: '#7d7d7d',
      l: '#9c9c9c',
      s: '#bbbbbb',
      y: '#a8a8a8',
      r: '#ff6961',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#161616',
      b: '#ff3b30',
      m: '#ff3b30',
      l: '#ff6961',
      h: '#b4b4b4', // horn
      y: '#a8a8a8', // eye
      w: '#c7c7c7', // fang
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
      k: '#000000',
      d: '#363636',
      b: '#6a6a6a',
      m: '#828282',
      l: '#a8a8a8',
      h: '#c7c7c7',
      y: '#c7c7c7',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#1a1a1a',
      b: '#373737',
      m: '#4e4e4e',
      l: '#808080',
      s: '#bababa',
      e: '#bfbfbf', // sclera
      i: '#828282', // iris
      r: '#ff3b30', // iris rim
      w: '#c7c7c7', // glint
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
      k: '#000000',
      d: '#1a1a1a',
      b: '#373737',
      m: '#686868',
      l: '#9b9b9b',
      s: '#c7c7c7',
      e: '#b5b5b5',
      i: '#ff6961',
      r: '#ff3b30',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#000000',
      b: '#2e2e2e',
      m: '#4b4b4b',
      l: '#7a7a7a',
      s: '#ababab',
      c: '#989898', // crystal pincer
      r: '#ff6961', // red eye
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#1c1c1c',
      b: '#ff3b30',
      m: '#6a6a6a',
      l: '#828282',
      y: '#a8a8a8', // crown gold
      e: '#434343', // egg sac dark
      g: '#7d7d7d', // egg sac mid
      v: '#9c9c9c', // egg sac highlight
      c: '#989898', // queen eye
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#1c1c1c',
      b: '#ff3b30',
      m: '#6a6a6a',
      l: '#828282',
      y: '#a8a8a8',
      e: '#7d7d7d',
      g: '#828282',
      v: '#bbbbbb',
      c: '#989898',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#363636', // wood dark
      b: '#ff3b30', // wood mid
      m: '#6a6a6a', // wood lit
      g: '#828282', // gold trim
      y: '#a8a8a8', // gold highlight / eye
      r: '#ff3b30', // mimic tongue
      p: '#ff6961', // tongue highlight
      w: '#c7c7c7', // sharp teeth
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
      k: '#000000',
      o: '#ff6961', // flame outer
      f: '#ff6961', // flame mid
      y: '#a8a8a8', // flame core
      d: '#1e1e1e', // volcanic rock dark
      b: '#414141', // rock mid
      l: '#7f7f7f', // skull highlight
      w: '#bfbfbf', // glowing teeth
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
      k: '#000000',
      d: '#161616', // deep scale shadow
      b: '#ff3b30', // crimson scale
      m: '#ff3b30', // bright scale
      l: '#ff6961', // scale rim
      o: '#ff6961', // wing fire / maw
      g: '#828282', // gold horn/claw
      y: '#a8a8a8', // bright gold / eye
      w: '#c7c7c7', // fang / glint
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
      k: '#000000',
      d: '#141414', // abyssal shadow
      b: '#2c2c2c', // deep violet
      m: '#4d4d4d', // royal purple
      l: '#7d7d7d', // lavender rim
      c: '#686868', // cyan glow
      s: '#989898', // bright cyan
      h: '#b4b4b4', // bone horn
      w: '#c7c7c7', // fang / sparkle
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
      k: '#000000',
      d: '#141414', // deep abyss indigo
      b: '#313131', // kraken hide
      m: '#474747', // mid ridge
      l: '#747474', // highlight
      c: '#7a7a7a', // bio-luminescent spots
      s: '#ababab', // bright spot glint
      r: '#ff6961', // angry eye / beak glow
      y: '#a8a8a8', // glowing pupil / phase 2
      w: '#c7c7c7', // fangs / specular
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
      k: '#000000',
      d: '#333333', // ember shadow
      b: '#ff3b30', // deep flame
      m: '#ff6961', // bright orange
      o: '#828282', // amber gold
      y: '#a8a8a8', // solar gold
      w: '#c7c7c7', // white-hot core
      r: '#ff6961', // fierce ruby eye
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
      k: '#000000',
      d: '#333333',
      b: '#ff3b30',
      m: '#ff6961',
      o: '#828282',
      y: '#a8a8a8',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#1b1b1b', // deep void purple
      b: '#1a1a1a', // serpent scale dark
      m: '#373737', // serpent scale mid
      l: '#686868', // scale highlight
      s: '#9b9b9b', // specular
      g: '#434343', // venom dark
      v: '#828282', // venom neon
      y: '#a8a8a8', // reptile eye
      w: '#c7c7c7', // giant fang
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
      k: '#000000',
      d: '#1b1b1b',
      b: '#1a1a1a',
      m: '#373737',
      l: '#686868',
      s: '#9b9b9b',
      v: '#828282',
      y: '#a8a8a8',
      w: '#c7c7c7',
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
      k: '#000000',
      d: '#141414', // outer eldritch flesh
      b: '#2c2c2c', // purple sinew
      m: '#373737', // ridged flesh
      l: '#808080', // highlight
      c: '#ff3b30', // bloodshot veins
      r: '#ff3b30', // crimson iris
      o: '#828282', // fiery inner iris
      y: '#a8a8a8', // golden iris flare
      e: '#bfbfbf', // sclera
      w: '#c7c7c7', // glossy eye glint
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
      k: '#000000',
      b: '#1a1a1a',
      l: '#686868',
      e: '#bfbfbf',
      r: '#ff6961',
      y: '#a8a8a8',
      w: '#c7c7c7',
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
          ? '#000000'
          : '#c7c7c7'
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
              ? '#000000'
              : '#c7c7c7'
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
