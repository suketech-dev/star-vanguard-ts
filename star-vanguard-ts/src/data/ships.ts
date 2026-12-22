export type ShipId = 'vanguard' | 'phantom' | 'titan';

export interface ShipConfig {
  readonly id: ShipId;
  readonly name: string;
  readonly cost: number;
  readonly color: string;
  readonly desc: string;
  readonly hpBonus: number;
  readonly empBonus: number;
  readonly hitboxR: number;
  readonly grazeBonus: number;
  readonly overdriveRate: number;
}

export const SHIP_CONFIGS: readonly ShipConfig[] = [
  {
    id: 'vanguard',
    name: 'VANGUARD',
    cost: 0,
    color: '#e2e8f0',
    desc: 'BALANCED FIGHTER',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 3.5,
    grazeBonus: 0,
    overdriveRate: 1.0,
  },
  {
    id: 'phantom',
    name: 'PHANTOM',
    cost: 250,
    color: '#67e8f9',
    desc: 'SMALL CORE + WIDE GRAZE + LASER',
    hpBonus: 0,
    empBonus: 0,
    hitboxR: 2.5,
    grazeBonus: 7,
    overdriveRate: 1.28,
  },
  {
    id: 'titan',
    name: 'TITAN',
    cost: 400,
    color: '#fde047',
    desc: '+2 HP +1 EMP + HEAVY ROCKETS',
    hpBonus: 2,
    empBonus: 1,
    hitboxR: 4.0,
    grazeBonus: 0,
    overdriveRate: 1.0,
  },
] as const;

export function isValidShipId(value: unknown): value is ShipId {
  return value === 'vanguard' || value === 'phantom' || value === 'titan';
}

export function getShipConfig(id: ShipId): ShipConfig {
  return SHIP_CONFIGS.find((s) => s.id === id) ?? SHIP_CONFIGS[0];
}
