import {
  GEAR_CONFIGS,
  getGearRankColor,
  getGearRankLabel,
  getGearUpgradeCost,
  MAX_GEAR_RANK,
} from '../data/gear';
import { getMasteryCost, MAX_MASTERY_LEVEL, SHIP_CONFIGS } from '../data/ships';
import { evaluateMedals } from '../data/medals';
import { getUpgradeCost, UPGRADE_CONFIGS } from '../data/upgrades';
import type { GameEngine } from '../engine/GameEngine';
import type { HudSnapshot } from '../types';
import { drawShipPreview } from './PortraitCanvas';

export type HangarTab = 'ships' | 'upgrades' | 'gear' | 'medals';

export interface HangarViewDeps {
  readonly engine: GameEngine;
  readonly hangarTab: HangarTab;
  readonly tabShipsBtn: HTMLButtonElement;
  readonly tabUpgradesBtn: HTMLButtonElement;
  readonly tabGearBtn: HTMLButtonElement;
  readonly tabMedalsBtn: HTMLButtonElement;
  readonly shipListEl: HTMLElement;
  readonly hangarListEl: HTMLElement;
  readonly gearListEl: HTMLElement;
  readonly medalListEl: HTMLElement;
  readonly hangarScrapEl: HTMLElement;
}

let lastHangarKey = '';

export function resetHangarCache(): void {
  lastHangarKey = '';
}

export function renderHangarView(s: HudSnapshot, deps: HangarViewDeps): void {
  const renderHangar = (s: HudSnapshot) => {
    const gearKey = `${s.gear.equippedCore ?? '-'},${s.gear.equippedCharm ?? '-'}|${GEAR_CONFIGS.map((g) => s.gear.ranks[g.id] ?? 0).join(',')}`;
    const medalKey = `${s.bestWave},${s.bestBossRush},${s.bestHeatCleared},${s.highScore}|${s.claimedMedals.join(',')}`;
    const key = `${deps.hangarTab}|${medalKey}|${s.totalScrap}|${s.selectedShip}|${s.unlockedShips.join(',')}|${s.shipMastery.vanguard},${s.shipMastery.phantom},${s.shipMastery.titan},${s.shipMastery.nova},${s.shipMastery.spectre}|${s.upgrades.hull},${s.upgrades.weapon},${s.upgrades.magnet},${s.upgrades.emp},${s.upgrades.greed}|${gearKey}`;
    if (key === lastHangarKey) return;
    lastHangarKey = key;
    deps.tabUpgradesBtn.classList.toggle('active', deps.hangarTab === 'upgrades');
    deps.tabUpgradesBtn.setAttribute('aria-selected', String(deps.hangarTab === 'upgrades'));
    deps.tabShipsBtn.classList.toggle('active', deps.hangarTab === 'ships');
    deps.tabShipsBtn.setAttribute('aria-selected', String(deps.hangarTab === 'ships'));
    deps.tabGearBtn.classList.toggle('active', deps.hangarTab === 'gear');
    deps.tabGearBtn.setAttribute('aria-selected', String(deps.hangarTab === 'gear'));
    deps.tabMedalsBtn.classList.toggle('active', deps.hangarTab === 'medals');
    deps.tabMedalsBtn.setAttribute('aria-selected', String(deps.hangarTab === 'medals'));
    deps.hangarListEl.classList.toggle('hidden', deps.hangarTab !== 'upgrades');
    deps.shipListEl.classList.toggle('hidden', deps.hangarTab !== 'ships');
    deps.gearListEl.classList.toggle('hidden', deps.hangarTab !== 'gear');
    deps.medalListEl.classList.toggle('hidden', deps.hangarTab !== 'medals');

    deps.hangarScrapEl.textContent = String(s.totalScrap);
    if (deps.hangarTab === 'medals') {
    deps.medalListEl.innerHTML = '';
    const medalEvals = evaluateMedals(s);
    const unlockedMedals = medalEvals.filter((ev) => ev.unlocked).length;
    const medalHdr = document.createElement('div');
    medalHdr.className = 'gear-section-title';
    medalHdr.textContent = `PILOT MEDALS: ${unlockedMedals}/${medalEvals.length}`;
    deps.medalListEl.appendChild(medalHdr);
    for (const ev of medalEvals) {
      const row = document.createElement('div');
      row.className = ev.claimed
        ? 'upg-row medal-done'
        : ev.unlocked
          ? 'upg-row medal-ready'
          : 'upg-row medal-locked';
      const info = document.createElement('div');
      info.className = 'upg-info';
      const name = document.createElement('div');
      name.className = 'upg-name';
      name.style.color = ev.unlocked ? ev.config.color : '#64748b';
      name.textContent = ev.config.name;
      const desc = document.createElement('div');
      desc.className = 'upg-desc';
      desc.textContent = `${ev.config.desc} (+${ev.config.reward})`;
      info.append(name, desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-buy medal-btn';
      if (ev.claimed) {
        btn.textContent = 'CLAIMED';
        btn.classList.add('medal-claimed-btn');
        btn.disabled = true;
      } else if (ev.unlocked) {
        btn.textContent = `CLAIM +${ev.config.reward}`;
        btn.classList.add('medal-claim-ready');
        btn.addEventListener('click', () => {
          deps.engine.claimMedal(ev.config.id);
        });
      } else {
        btn.textContent = 'LOCKED';
        btn.disabled = true;
      }
      row.append(info, btn);
      deps.medalListEl.appendChild(row);
    }
    } else if (deps.hangarTab === 'ships') {
    deps.shipListEl.innerHTML = '';
    for (const ship of SHIP_CONFIGS) {
      const unlocked = s.unlockedShips.includes(ship.id);
      const equipped = s.selectedShip === ship.id;
      const mLvl = s.shipMastery[ship.id] ?? 0;
      const mCost = getMasteryCost(mLvl);
      const skinOn = mLvl >= MAX_MASTERY_LEVEL;

      const row = document.createElement('div');
      row.className = equipped ? 'upg-row ship-card ship-equipped' : 'upg-row ship-card';

      const topRow = document.createElement('div');
      topRow.className = 'ship-card-top';

      const preview = document.createElement('canvas');
      preview.className = 'ship-preview';
      preview.width = 32;
      preview.height = 32;
      preview.style.borderColor = skinOn ? '#fde047' : ship.color;
      drawShipPreview(preview, ship.id, skinOn);

      const info = document.createElement('div');
      info.className = 'upg-info';
      const name = document.createElement('div');
      name.className = 'upg-name';
      name.style.color = ship.color;
      name.textContent = skinOn ? `${ship.name} [ACE]` : `${ship.name} M${mLvl}`;
      const desc = document.createElement('div');
      desc.className = 'upg-desc';
      desc.textContent = unlocked ? ship.masteryDesc : ship.desc;
      info.append(name, desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-buy';
      if (equipped) {
        btn.textContent = 'ACTIVE';
        btn.disabled = true;
      } else if (unlocked) {
        btn.textContent = 'SELECT';
        btn.style.borderColor = '#4ade80';
        btn.style.color = '#4ade80';
        btn.addEventListener('click', () => {
          deps.engine.selectOrBuyShip(ship.id);
        });
      } else {
        btn.textContent = `${ship.cost} SCR`;
        btn.disabled = s.totalScrap < ship.cost;
        btn.addEventListener('click', () => {
          deps.engine.selectOrBuyShip(ship.id);
        });
      }

      topRow.append(preview, info, btn);
      row.appendChild(topRow);

      if (unlocked) {
        const mRow = document.createElement('div');
        mRow.className = 'mastery-row';
        const pips = document.createElement('div');
        pips.className = 'upg-pips';
        for (let i = 0; i < MAX_MASTERY_LEVEL; i++) {
          const pip = document.createElement('span');
          pip.className = 'upg-pip';
          if (i < mLvl) pip.style.background = i === MAX_MASTERY_LEVEL - 1 ? '#fde047' : ship.color;
          pips.appendChild(pip);
        }
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.className = 'mastery-btn';
        if (mCost === null) {
          mBtn.textContent = `ACE SKIN: ${ship.skinName}`;
          mBtn.classList.add('is-max');
          mBtn.disabled = true;
        } else {
          mBtn.textContent = `MASTERY +1 (${mCost})`;
          mBtn.disabled = s.totalScrap < mCost;
          mBtn.addEventListener('click', () => {
            deps.engine.upgradeShipMastery(ship.id);
          });
        }
        mRow.append(pips, mBtn);
        row.appendChild(mRow);
      }

      deps.shipListEl.appendChild(row);
    }
    } else if (deps.hangarTab === 'upgrades') {
    deps.hangarListEl.innerHTML = '';
    for (const cfg of UPGRADE_CONFIGS) {
      const lvl = s.upgrades[cfg.key];
      const cost = getUpgradeCost(cfg.key, lvl);
      const row = document.createElement('div');
      row.className = 'upg-row';

      const info = document.createElement('div');
      info.className = 'upg-info';
      const name = document.createElement('div');
      name.className = 'upg-name';
      name.style.color = cfg.color;
      name.textContent = cfg.label;
      const desc = document.createElement('div');
      desc.className = 'upg-desc';
      desc.textContent = cfg.desc;
      const pips = document.createElement('div');
      pips.className = 'upg-pips';
      for (let i = 0; i < cfg.maxLevel; i++) {
        const pip = document.createElement('span');
        pip.className = 'upg-pip';
        if (i < lvl) pip.style.background = cfg.color;
        pips.appendChild(pip);
      }
      info.append(name, desc, pips);

      const btn = document.createElement('button');
      btn.className = 'upg-buy';
      if (cost === null) {
        btn.textContent = 'MAX';
        btn.disabled = true;
      } else {
        btn.textContent = `${cost} SCR`;
        btn.disabled = s.totalScrap < cost;
        btn.addEventListener('click', () => {
          deps.engine.buyUpgrade(cfg.key);
        });
      }

      row.append(info, btn);
      deps.hangarListEl.appendChild(row);
    }
    } else if (deps.hangarTab === 'gear') {
    deps.gearListEl.innerHTML = '';
    for (const slot of ['core', 'charm'] as const) {
      const heading = document.createElement('div');
      heading.className = 'gear-section-title';
      heading.textContent = slot === 'core' ? 'CORE SLOT (1 ACTIVE)' : 'CHARM SLOT (1 ACTIVE)';
      deps.gearListEl.appendChild(heading);

      for (const cfg of GEAR_CONFIGS.filter((g) => g.slot === slot)) {
        const rank = s.gear.ranks[cfg.id] ?? 0;
        const equipped =
          slot === 'core' ? s.gear.equippedCore === cfg.id : s.gear.equippedCharm === cfg.id;
        const nextCost = getGearUpgradeCost(rank);

        const row = document.createElement('div');
        row.className = equipped ? 'upg-row ship-card ship-equipped' : 'upg-row ship-card';

        const topRow = document.createElement('div');
        topRow.className = 'ship-card-top';

        const info = document.createElement('div');
        info.className = 'upg-info';
        const headRow = document.createElement('div');
        headRow.className = 'gear-head-row';
        const name = document.createElement('span');
        name.className = 'upg-name';
        name.style.color = cfg.color;
        name.textContent = cfg.name;
        const rankTag = document.createElement('span');
        rankTag.className = 'gear-rank-badge';
        rankTag.style.borderColor = getGearRankColor(rank);
        rankTag.style.color = getGearRankColor(rank);
        rankTag.textContent = rank > 0 ? `RANK ${getGearRankLabel(rank)}` : 'LOCKED';
        headRow.append(name, rankTag);

        const desc = document.createElement('div');
        desc.className = 'upg-desc';
        desc.textContent = cfg.desc;
        info.append(headRow, desc);

        const eqBtn = document.createElement('button');
        eqBtn.type = 'button';
        eqBtn.className = 'upg-buy';
        if (rank <= 0) {
          eqBtn.textContent = `${nextCost} SCR`;
          eqBtn.disabled = nextCost === null || s.totalScrap < nextCost;
          eqBtn.addEventListener('click', () => {
            deps.engine.buyOrEquipGear(cfg.id);
          });
        } else if (equipped) {
          eqBtn.textContent = 'EQUIPPED';
          eqBtn.style.borderColor = '#4ade80';
          eqBtn.style.color = '#4ade80';
          eqBtn.style.background = '#0f291e';
          eqBtn.addEventListener('click', () => {
            deps.engine.buyOrEquipGear(cfg.id);
          });
        } else {
          eqBtn.textContent = 'EQUIP';
          eqBtn.style.borderColor = '#4ade80';
          eqBtn.style.color = '#4ade80';
          eqBtn.addEventListener('click', () => {
            deps.engine.buyOrEquipGear(cfg.id);
          });
        }

        topRow.append(info, eqBtn);
        row.appendChild(topRow);

        if (rank > 0) {
          const mRow = document.createElement('div');
          mRow.className = 'mastery-row';
          const pips = document.createElement('div');
          pips.className = 'upg-pips';
          for (let i = 0; i < MAX_GEAR_RANK; i++) {
            const pip = document.createElement('span');
            pip.className = 'upg-pip';
            if (i < rank) pip.style.background = getGearRankColor(rank);
            pips.appendChild(pip);
          }
          const upBtn = document.createElement('button');
          upBtn.type = 'button';
          upBtn.className = 'mastery-btn';
          if (nextCost === null) {
            upBtn.textContent = 'RANK S MAX';
            upBtn.classList.add('is-max');
            upBtn.disabled = true;
          } else {
            upBtn.textContent = `RANK ${getGearRankLabel(rank + 1)} (${nextCost})`;
            upBtn.disabled = s.totalScrap < nextCost;
            upBtn.addEventListener('click', () => {
              deps.engine.upgradeGear(cfg.id);
            });
          }
          mRow.append(pips, upBtn);
          row.appendChild(mRow);
        }

        deps.gearListEl.appendChild(row);
      }
    }
    }
  };
  renderHangar(s);
}
