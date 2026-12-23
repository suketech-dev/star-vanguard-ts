export type BlackMarketContractId =
  | 'extra_reroll'
  | 'start_module'
  | 'start_shield'
  | 'double_scrap';

export interface BlackMarketContract {
  readonly id: BlackMarketContractId;
  readonly shortLabel: string;
  readonly label: string;
  readonly desc: string;
  readonly cost: number;
  readonly color: string;
  readonly risky?: boolean;
}

export const BLACK_MARKET_CONTRACTS: readonly BlackMarketContract[] = [
  {
    id: 'extra_reroll',
    shortLabel: '+2 RRL',
    label: 'SUPPLY REQUISITION',
    desc: '+2 REROLL · เพิ่มสิทธิ์รีโรลดราฟต์ +2 ครั้ง',
    cost: 60,
    color: '#67e8f9',
  },
  {
    id: 'start_shield',
    shortLabel: 'SHLD+EMP',
    label: 'AEGIS CONTRACT',
    desc: 'SHIELD +1 EMP · เริ่มพร้อมเกราะและ EMP +1',
    cost: 90,
    color: '#4ade80',
  },
  {
    id: 'start_module',
    shortLabel: 'RND MOD',
    label: 'CONTRABAND POD',
    desc: 'RANDOM MOD Lv1 · สุ่มโมดูลฟรี 1 ชิ้นตอนเริ่ม',
    cost: 120,
    color: '#c084fc',
  },
  {
    id: 'double_scrap',
    shortLabel: '2x SCR',
    label: 'BLOOD BOUNTY',
    desc: '2x SCR / +25% HP · เศษเหล็ก x2 แต่ศัตรูอึดขึ้น 25%',
    cost: 150,
    color: '#f43f5e',
    risky: true,
  },
] as const;

const VALID_CONTRACT_IDS = new Set<string>(BLACK_MARKET_CONTRACTS.map((c) => c.id));

export function isValidContractId(value: unknown): value is BlackMarketContractId {
  return typeof value === 'string' && VALID_CONTRACT_IDS.has(value);
}

export function normalizeArmedContracts(raw: unknown): BlackMarketContractId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<BlackMarketContractId>();
  for (const item of raw) {
    if (isValidContractId(item)) seen.add(item);
  }
  return Array.from(seen);
}

export function getContractConfig(id: BlackMarketContractId): BlackMarketContract {
  return BLACK_MARKET_CONTRACTS.find((c) => c.id === id) ?? BLACK_MARKET_CONTRACTS[0];
}

export function calcArmedContractsCost(ids: readonly BlackMarketContractId[]): number {
  let sum = 0;
  for (const id of ids) {
    sum += getContractConfig(id).cost;
  }
  return sum;
}

export function getContractEnemyHpMult(ids: readonly BlackMarketContractId[]): number {
  return ids.includes('double_scrap') ? 1.25 : 1.0;
}

export function getContractScrapMult(ids: readonly BlackMarketContractId[]): number {
  return ids.includes('double_scrap') ? 2.0 : 1.0;
}
