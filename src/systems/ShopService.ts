import {
  getGearConfig,
  getGearUpgradeCost,
  isValidCharmGearId,
  isValidCoreGearId,
  type GearId,
} from '../data/gear';
import { getMasteryCost, getShipConfig, type ShipId } from '../data/ships';
import { getUpgradeCost, type UpgradeKey } from '../data/upgrades';
import type { SaveData } from '../storage/SaveManager';

export type ShopSfx = 'none' | 'powerUp' | 'select';

export interface ShopResult {
  readonly ok: boolean;
  readonly sfx: ShopSfx;
}

const FAIL: ShopResult = { ok: false, sfx: 'none' };

export function purchaseUpgrade(save: SaveData, key: UpgradeKey): ShopResult {
  const current = save.upgrades[key];
  const cost = getUpgradeCost(key, current);
  if (cost === null || save.totalScrap < cost) return FAIL;
  save.totalScrap -= cost;
  save.upgrades[key] = current + 1;
  return { ok: true, sfx: 'powerUp' };
}

export function selectOrPurchaseShip(save: SaveData, shipId: ShipId): ShopResult {
  if (save.unlockedShips.includes(shipId)) {
    if (save.selectedShip === shipId) return FAIL;
    save.selectedShip = shipId;
    return { ok: true, sfx: 'select' };
  }
  const cfg = getShipConfig(shipId);
  if (save.totalScrap < cfg.cost) return FAIL;
  save.totalScrap -= cfg.cost;
  save.unlockedShips = [...save.unlockedShips, shipId];
  save.selectedShip = shipId;
  return { ok: true, sfx: 'powerUp' };
}

export function purchaseShipMastery(save: SaveData, shipId: ShipId): ShopResult {
  if (!save.unlockedShips.includes(shipId)) return FAIL;
  const current = save.shipMastery[shipId] ?? 0;
  const cost = getMasteryCost(current);
  if (cost === null || save.totalScrap < cost) return FAIL;
  save.totalScrap -= cost;
  save.shipMastery[shipId] = current + 1;
  return { ok: true, sfx: 'powerUp' };
}

export function purchaseOrEquipGear(save: SaveData, id: GearId): ShopResult {
  const cfg = getGearConfig(id);
  const rank = save.gear.ranks[id] ?? 0;
  if (rank <= 0) {
    const cost = getGearUpgradeCost(0);
    if (cost === null || save.totalScrap < cost) return FAIL;
    save.totalScrap -= cost;
    save.gear.ranks[id] = 1;
    if (cfg.slot === 'core' && isValidCoreGearId(id)) save.gear.equippedCore = id;
    if (cfg.slot === 'charm' && isValidCharmGearId(id)) save.gear.equippedCharm = id;
    return { ok: true, sfx: 'powerUp' };
  }
  if (cfg.slot === 'core' && isValidCoreGearId(id)) {
    save.gear.equippedCore = save.gear.equippedCore === id ? null : id;
  } else if (cfg.slot === 'charm' && isValidCharmGearId(id)) {
    save.gear.equippedCharm = save.gear.equippedCharm === id ? null : id;
  }
  return { ok: true, sfx: 'select' };
}

export function purchaseGearUpgrade(save: SaveData, id: GearId): ShopResult {
  const rank = save.gear.ranks[id] ?? 0;
  if (rank <= 0) return purchaseOrEquipGear(save, id);
  const cost = getGearUpgradeCost(rank);
  if (cost === null || save.totalScrap < cost) return FAIL;
  save.totalScrap -= cost;
  save.gear.ranks[id] = rank + 1;
  return { ok: true, sfx: 'powerUp' };
}
