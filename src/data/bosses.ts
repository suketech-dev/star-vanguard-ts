export type BossArchetype = 'dreadnought' | 'seraph' | 'hydra' | 'omega_core' | 'chrono_weaver';

export interface BossBlueprint {
  readonly archetype: BossArchetype;
  readonly name: string;
  readonly subtitle: string;
  readonly baseHp: number;
  readonly laserWidth: number;
  readonly armorDark: string;
  readonly armorMid: string;
  readonly armorLit: string;
  readonly trim: string;
  readonly coreColor: string;
  readonly beamOuter: string;
  readonly beamMid: string;
}

export const BOSS_BLUEPRINTS: readonly BossBlueprint[] = [
  {
    archetype: 'dreadnought',
    name: 'ABYSSAL KRAKEN',
    subtitle: 'ABYSSAL KRAKEN',
    baseHp: 360,
    laserWidth: 18,
    armorDark: '#1e293b',
    armorMid: '#475569',
    armorLit: '#94a3b8',
    trim: '#67e8f9',
    coreColor: '#f43f5e',
    beamOuter: '#be123c',
    beamMid: '#fb7185',
  },
  {
    archetype: 'seraph',
    name: 'SOLAR PHOENIX',
    subtitle: 'SOLAR PHOENIX',
    baseHp: 440,
    laserWidth: 12,
    armorDark: '#7c2d12',
    armorMid: '#ea580c',
    armorLit: '#f59e0b',
    trim: '#fef08a',
    coreColor: '#fde047',
    beamOuter: '#b45309',
    beamMid: '#fde047',
  },
  {
    archetype: 'hydra',
    name: 'VOID HYDRA',
    subtitle: 'VOID HYDRA',
    baseHp: 520,
    laserWidth: 14,
    armorDark: '#3b0764',
    armorMid: '#7e22ce',
    armorLit: '#a855f7',
    trim: '#4ade80',
    coreColor: '#4ade80',
    beamOuter: '#15803d',
    beamMid: '#4ade80',
  },
  {
    archetype: 'omega_core',
    name: 'ELDRITCH OVERLORD',
    subtitle: 'ELDRITCH OVERLORD',
    baseHp: 620,
    laserWidth: 16,
    armorDark: '#0f172a',
    armorMid: '#334155',
    armorLit: '#f43f5e',
    trim: '#fde047',
    coreColor: '#fde047',
    beamOuter: '#991b1b',
    beamMid: '#f59e0b',
  },
  {
    archetype: 'chrono_weaver',
    name: 'CHRONO WEAVER',
    subtitle: 'CHRONO WEAVER',
    baseHp: 720,
    laserWidth: 14,
    armorDark: '#134e4a',
    armorMid: '#0f766e',
    armorLit: '#2dd4bf',
    trim: '#fde047',
    coreColor: '#5eead4',
    beamOuter: '#0d9488',
    beamMid: '#99f6e4',
  },
] as const;

export function getBossConfig(waveNum: number): BossBlueprint & { displayName: string; tier: number } {
  const safeWave = Math.max(5, Math.floor(waveNum));
  const bossIndex = Math.max(0, Math.floor((safeWave - 5) / 5));
  const blueprint = BOSS_BLUEPRINTS[bossIndex % BOSS_BLUEPRINTS.length];
  const tier = Math.floor(bossIndex / BOSS_BLUEPRINTS.length) + 1;
  const displayName = tier > 1 ? `${blueprint.name} MK-${tier}` : blueprint.name;
  return {
    ...blueprint,
    displayName,
    tier,
  };
}
