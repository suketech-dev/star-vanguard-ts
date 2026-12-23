import './style.css';
import { getEvoFormConfig } from './data/evolution';
import {
  GEAR_CONFIGS,
  getGearRankColor,
  getGearRankLabel,
  getGearUpgradeCost,
  MAX_GEAR_RANK,
} from './data/gear';
import { getActiveSynergies, getModuleConfig, MODULE_CONFIGS } from './data/modules';
import { getMasteryCost, getShipConfig, MAX_MASTERY_LEVEL, SHIP_CONFIGS, type ShipId } from './data/ships';
import { getUpgradeCost, UPGRADE_CONFIGS } from './data/upgrades';
import { GameEngine } from './engine/GameEngine';
import { APP_VERSION, applyHardUpdate, checkForRemoteUpdate } from './systems/UpdateChecker';
import { PixelFont } from './systems/PixelFont';
import { drawPlayerShipSprite } from './systems/ShipSprites';
import {
  LOGICAL_H,
  LOGICAL_W,
  WEAPON_TIERS,
  type HudSnapshot,
  type PilotMood,
} from './types';

function drawPilotPortrait(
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

  if (shipId === 'nova') {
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

function drawShipPreview(canvas: HTMLCanvasElement, shipId: ShipId, skin = false): void {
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

function bootstrap(): void {
  const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
  const pilotCanvas = document.getElementById('pilot') as HTMLCanvasElement;

  gameCanvas.width = LOGICAL_W;
  gameCanvas.height = LOGICAL_H;
  pilotCanvas.width = 24;
  pilotCanvas.height = 24;
  drawPilotPortrait(pilotCanvas, 'normal');

  PixelFont.drawToCanvas(
    document.getElementById('title-menu') as HTMLCanvasElement,
    ['STAR', 'VANGUARD'],
    '#fde047',
    5,
    '#b45309',
    '#0a0816'
  );
  PixelFont.drawToCanvas(
    document.getElementById('title-pause') as HTMLCanvasElement,
    ['PAUSED'],
    '#fde047',
    4,
    '#b45309',
    '#0a0816'
  );
  PixelFont.drawToCanvas(
    document.getElementById('title-draft') as HTMLCanvasElement,
    ['SELECT MODULE'],
    '#4ade80',
    3,
    '#15803d',
    '#0a0816'
  );
  PixelFont.drawToCanvas(
    document.getElementById('title-gameover') as HTMLCanvasElement,
    ['GAME OVER'],
    '#f43f5e',
    4,
    '#881337',
    '#0a0816'
  );
  PixelFont.drawToCanvas(
    document.getElementById('title-hangar') as HTMLCanvasElement,
    ['HANGAR SHOP'],
    '#67e8f9',
    3,
    '#0369a1',
    '#0a0816'
  );

  const hpWrapEl = document.getElementById('hp-wrap') as HTMLElement;
  const hpBar = document.getElementById('hp-bar') as HTMLElement;
  const scoreEl = document.getElementById('score-val') as HTMLElement;
  const waveEl = document.getElementById('stat-wave') as HTMLElement;
  const killsEl = document.getElementById('stat-kills') as HTMLElement;
  const scrapEl = document.getElementById('stat-scrap') as HTMLElement;
  const comboEl = document.getElementById('stat-combo') as HTMLElement;
  const comboTrackEl = document.getElementById('combo-track') as HTMLElement;
  const comboFillEl = document.getElementById('combo-fill') as HTMLElement;
  const odWrapEl = document.getElementById('od-wrap') as HTMLElement;
  const odLabelEl = document.getElementById('od-label') as HTMLElement;
  const odFillEl = document.getElementById('od-fill') as HTMLElement;
  const modChipsEl = document.getElementById('mod-chips') as HTMLElement;
  const tierEl = document.getElementById('tier-chip') as HTMLElement;
  const evoBadgeEl = document.getElementById('evo-badge') as HTMLElement;
  const expWrapEl = document.getElementById('exp-wrap') as HTMLElement;
  const expFillEl = document.getElementById('exp-fill') as HTMLElement;
  const bombCountEl = document.getElementById('bomb-count') as HTMLElement;
  const bombBtn = document.getElementById('btn-bomb') as HTMLButtonElement;
  const appEl = document.getElementById('app') as HTMLElement;
  const pauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
  const muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  const bgmBtn = document.getElementById('btn-bgm') as HTMLButtonElement;
  const crtBtn = document.getElementById('btn-crt') as HTMLButtonElement;
  const sensBtn = document.getElementById('btn-sens') as HTMLButtonElement;

  const orbEls = [1, 2, 3, 4].map((i) => document.getElementById(`orb-${i}`) as HTMLElement);

  const bannerEl = document.getElementById('banner') as HTMLElement;
  const bannerTitle = document.getElementById('banner-title') as HTMLCanvasElement;
  const bannerSub = document.getElementById('banner-sub') as HTMLElement;
  let bannerTimeout = 0;

  const menuOverlay = document.getElementById('overlay-menu') as HTMLElement;
  const pauseOverlay = document.getElementById('overlay-pause') as HTMLElement;
  const draftOverlay = document.getElementById('overlay-draft') as HTMLElement;
  const draftListEl = document.getElementById('draft-list') as HTMLElement;
  const gameoverOverlay = document.getElementById('overlay-gameover') as HTMLElement;
  const hangarOverlay = document.getElementById('overlay-hangar') as HTMLElement;
  const hangarScrapEl = document.getElementById('hangar-scrap') as HTMLElement;
  const tabUpgradesBtn = document.getElementById('tab-upgrades') as HTMLButtonElement;
  const tabShipsBtn = document.getElementById('tab-ships') as HTMLButtonElement;
  const tabGearBtn = document.getElementById('tab-gear') as HTMLButtonElement;
  const shipListEl = document.getElementById('ship-list') as HTMLElement;
  const gearListEl = document.getElementById('gear-list') as HTMLElement;
  const hangarListEl = document.getElementById('hangar-list') as HTMLElement;
  let lastHud: HudSnapshot | null = null;
  let lastDraftKey = '';
  let lastModKey = '';
  let lastHangarKey = '';
  let lastPilotKey = '';
  let lastMissionKey = '';
  let hangarTab: 'upgrades' | 'ships' | 'gear' = 'upgrades';
  let hangarOpen = false;

  const menuHigh = document.getElementById('menu-high') as HTMLElement;
  const menuShipIcon = document.getElementById('menu-ship-icon') as HTMLCanvasElement;
  const menuShipName = document.getElementById('menu-ship-name') as HTMLElement;
  const menuScrapEl = document.getElementById('menu-scrap') as HTMLElement;
  const hangarBadgeMenu = document.getElementById('hangar-badge-menu') as HTMLElement;
  const rushBadge = document.getElementById('rush-badge') as HTMLElement;
  const hangarBadgeGo = document.getElementById('hangar-badge-go') as HTMLElement;
  const menuBestWave = document.getElementById('menu-best-wave') as HTMLElement;
  const goScore = document.getElementById('go-score') as HTMLElement;
  const goHigh = document.getElementById('go-high') as HTMLElement;
  const goWave = document.getElementById('go-wave') as HTMLElement;
  const goKills = document.getElementById('go-kills') as HTMLElement;
  const goGraze = document.getElementById('go-graze') as HTMLElement;
  const goMaxCombo = document.getElementById('go-max-combo') as HTMLElement;
  const goNewBest = document.getElementById('go-new-best') as HTMLElement;
  const goRankGrade = document.getElementById('go-rank-grade') as HTMLElement;
  const goRankLabel = document.getElementById('go-rank-label') as HTMLElement;
  const goBonusScrap = document.getElementById('go-bonus-scrap') as HTMLElement;
  const goMissionsEl = document.getElementById('go-missions') as HTMLElement;
  const pauseMissionsEl = document.getElementById('pause-missions') as HTMLElement;

  const renderHangar = (s: HudSnapshot) => {
    const gearKey = `${s.gear.equippedCore ?? '-'},${s.gear.equippedCharm ?? '-'}|${GEAR_CONFIGS.map((g) => s.gear.ranks[g.id] ?? 0).join(',')}`;
    const key = `${hangarTab}|${s.totalScrap}|${s.selectedShip}|${s.unlockedShips.join(',')}|${s.shipMastery.vanguard},${s.shipMastery.phantom},${s.shipMastery.titan},${s.shipMastery.nova}|${s.upgrades.hull},${s.upgrades.weapon},${s.upgrades.magnet},${s.upgrades.emp},${s.upgrades.greed}|${gearKey}`;
    if (key === lastHangarKey) return;
    lastHangarKey = key;
    tabUpgradesBtn.classList.toggle('active', hangarTab === 'upgrades');
    tabUpgradesBtn.setAttribute('aria-selected', String(hangarTab === 'upgrades'));
    tabShipsBtn.classList.toggle('active', hangarTab === 'ships');
    tabShipsBtn.setAttribute('aria-selected', String(hangarTab === 'ships'));
    tabGearBtn.classList.toggle('active', hangarTab === 'gear');
    tabGearBtn.setAttribute('aria-selected', String(hangarTab === 'gear'));
    hangarListEl.classList.toggle('hidden', hangarTab !== 'upgrades');
    shipListEl.classList.toggle('hidden', hangarTab !== 'ships');
    gearListEl.classList.toggle('hidden', hangarTab !== 'gear');

    hangarScrapEl.textContent = String(s.totalScrap);
    shipListEl.innerHTML = '';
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
      preview.width = 28;
      preview.height = 28;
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
          engine.selectOrBuyShip(ship.id);
        });
      } else {
        btn.textContent = `${ship.cost} SCR`;
        btn.disabled = s.totalScrap < ship.cost;
        btn.addEventListener('click', () => {
          engine.selectOrBuyShip(ship.id);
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
            engine.upgradeShipMastery(ship.id);
          });
        }
        mRow.append(pips, mBtn);
        row.appendChild(mRow);
      }

      shipListEl.appendChild(row);
    }

    hangarListEl.innerHTML = '';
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
          engine.buyUpgrade(cfg.key);
        });
      }

      row.append(info, btn);
      hangarListEl.appendChild(row);
    }

    gearListEl.innerHTML = '';
    for (const slot of ['core', 'charm'] as const) {
      const heading = document.createElement('div');
      heading.className = 'gear-section-title';
      heading.textContent = slot === 'core' ? 'CORE SLOT (1 ACTIVE)' : 'CHARM SLOT (1 ACTIVE)';
      gearListEl.appendChild(heading);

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
            engine.buyOrEquipGear(cfg.id);
          });
        } else if (equipped) {
          eqBtn.textContent = 'EQUIPPED';
          eqBtn.style.borderColor = '#fde047';
          eqBtn.style.color = '#fde047';
          eqBtn.addEventListener('click', () => {
            engine.buyOrEquipGear(cfg.id);
          });
        } else {
          eqBtn.textContent = 'EQUIP';
          eqBtn.style.borderColor = '#4ade80';
          eqBtn.style.color = '#4ade80';
          eqBtn.addEventListener('click', () => {
            engine.buyOrEquipGear(cfg.id);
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
              engine.upgradeGear(cfg.id);
            });
          }
          mRow.append(pips, upBtn);
          row.appendChild(mRow);
        }

        gearListEl.appendChild(row);
      }
    }
  };

  const renderDraft = (s: HudSnapshot) => {
    const key = s.draftChoices.join(',');
    if (key === lastDraftKey) return;
    lastDraftKey = key;
    draftListEl.innerHTML = '';

    for (const modId of s.draftChoices) {
      const cfg = getModuleConfig(modId);
      const nextLvl = (s.modules[modId] ?? 0) + 1;
      const card = document.createElement('button');
      card.className = 'draft-card';
      card.style.borderColor = cfg.color;

      const badge = document.createElement('span');
      badge.className = 'draft-badge';
      badge.style.background = cfg.color;
      badge.textContent = cfg.badge;

      const body = document.createElement('div');
      body.className = 'draft-body';
      const head = document.createElement('div');
      head.className = 'draft-head';
      const title = document.createElement('span');
      title.className = 'draft-name';
      title.style.color = cfg.color;
      title.textContent = cfg.label;
      const lv = document.createElement('span');
      lv.className = 'draft-lv';
      lv.textContent = `LV${nextLvl}`;
      head.append(title, lv);

      const desc = document.createElement('div');
      desc.className = 'draft-desc';
      desc.textContent = cfg.desc;
      body.append(head, desc);

      card.append(badge, body);
      card.addEventListener('click', () => {
        engine.selectDraftModule(modId);
      });
      draftListEl.appendChild(card);
    }
  };

  const renderModChips = (s: HudSnapshot) => {
    const feverSec = s.feverTimer > 0 ? Math.ceil(s.feverTimer) : 0;
    const key = `${feverSec}|` + MODULE_CONFIGS.map((m) => s.modules[m.id] ?? 0).join(',');
    if (key === lastModKey) return;
    lastModKey = key;
    modChipsEl.innerHTML = '';
    if (feverSec > 0) {
      const fChip = document.createElement('span');
      fChip.className = 'mod-chip fever-chip';
      fChip.textContent = `FEVER x2 ${feverSec}S`;
      modChipsEl.appendChild(fChip);
    }
    for (const syn of getActiveSynergies(s.modules)) {
      const sChip = document.createElement('span');
      sChip.className = 'mod-chip synergy-chip';
      sChip.textContent = syn.badge;
      modChipsEl.appendChild(sChip);
    }
    for (const cfg of MODULE_CONFIGS) {
      const lvl = s.modules[cfg.id] ?? 0;
      if (lvl <= 0) continue;
      const chip = document.createElement('span');
      chip.className = 'mod-chip';
      chip.style.borderColor = cfg.color;
      chip.style.color = cfg.color;
      chip.textContent = `${cfg.badge}${lvl}`;
      modChipsEl.appendChild(chip);
    }
  };

  const renderMissions = (
    container: HTMLElement,
    missions: HudSnapshot['runSummary']['missions']
  ) => {
    const key = `${container.id}|${missions.map((m) => `${m.id}:${m.progress}:${m.completed ? 1 : 0}`).join(',')}`;
    if (key === lastMissionKey) return;
    lastMissionKey = key;
    container.innerHTML = '';
    for (const m of missions) {
      const row = document.createElement('div');
      row.className = m.completed ? 'mission-row done' : 'mission-row';
      const left = document.createElement('span');
      left.className = 'mission-name';
      left.textContent = `${m.completed ? '[OK]' : `[${m.progress}/${m.target}]`} ${m.label}`;
      const right = document.createElement('span');
      right.className = 'mission-rew';
      right.textContent = `+${m.reward}`;
      row.append(left, right);
      container.appendChild(row);
    }
  };

  const updateHud = (s: HudSnapshot) => {
    lastHud = s;
    scoreEl.textContent = String(s.score).padStart(6, '0');
    waveEl.textContent = s.runMode === 'boss_rush' ? `BR${s.wave}` : `W${s.wave}`;
    waveEl.classList.toggle('rush', s.runMode === 'boss_rush');
    killsEl.textContent = String(s.kills);
    scrapEl.textContent = String(s.scrapCount);
    comboEl.textContent = s.overdriveActive ? `x${s.combo * 2}` : `x${s.combo}`;
    comboEl.style.color = s.overdriveActive ? '#fde047' : '#67e8f9';

    const comboActive = s.combo > 1 && s.comboTimer > 0;
    comboTrackEl.classList.toggle('active', comboActive);
    comboFillEl.style.width = `${Math.max(0, Math.min(100, (s.comboTimer / 2.6) * 100))}%`;

    odWrapEl.classList.toggle('active', s.overdriveActive);
    odLabelEl.textContent = s.overdriveActive ? 'OD x2' : 'OD';
    odFillEl.style.width = `${Math.max(0, Math.min(100, s.overdrive))}%`;

    const hpPct = Math.max(0, Math.min(100, (s.hp / s.maxHp) * 100));
    hpBar.style.width = `${hpPct}%`;
    hpWrapEl.setAttribute('aria-valuenow', String(Math.max(0, Math.round(s.hp))));
    hpWrapEl.setAttribute('aria-valuemax', String(Math.max(1, Math.round(s.maxHp))));

    const tier = WEAPON_TIERS[Math.min(3, Math.max(0, s.weaponLevel - 1))];
    const overclockOn = s.weaponLevel >= 4 && s.overclockTimer > 0;
    const baseLabel = overclockOn
      ? `T5* OVERCLOCK ${Math.ceil(s.overclockTimer)}S`
      : tier.name;
    tierEl.textContent = s.shield ? `${baseLabel} +SHD` : baseLabel;
    tierEl.style.color = overclockOn ? '#fde047' : tier.hudColor;
    tierEl.classList.toggle('overclock', overclockOn);

    orbEls.forEach((orb, idx) => {
      orb.className = idx < s.weaponLevel ? `orb on-${idx + 1}` : 'orb';
    });

    const evoCfg = getEvoFormConfig(s.evoForm);
    evoBadgeEl.textContent =
      s.shipExpNext <= 0 ? `MAX ${evoCfg.shortTag}` : `LV${s.shipLevel} ${evoCfg.shortTag}`;
    evoBadgeEl.className = `evo-badge evo-${s.evoForm}`;
    const expPct =
      s.shipExpNext <= 0
        ? 100
        : Math.max(0, Math.min(100, Math.round((s.shipExp / s.shipExpNext) * 100)));
    expFillEl.style.width = `${expPct}%`;
    expFillEl.className = `exp-fill evo-${s.evoForm}`;
    expWrapEl.setAttribute('aria-valuenow', String(expPct));

    renderModChips(s);
    const pKey = `${s.selectedShip}|${s.shipMastery[s.selectedShip] ?? 0}`;
    if (pKey !== lastPilotKey) {
      lastPilotKey = pKey;
      const mLv = s.shipMastery[s.selectedShip] ?? 0;
      drawPilotPortrait(pilotCanvas, 'normal', s.selectedShip, mLv);
      drawShipPreview(menuShipIcon, s.selectedShip, mLv >= 5);
      const shipCfg = getShipConfig(s.selectedShip);
      menuShipName.textContent = mLv >= 5 ? `${shipCfg.name} [ACE]` : shipCfg.name;
      menuShipName.style.color = shipCfg.color;
    }

    bombCountEl.textContent = String(s.bombs);
    bombBtn.disabled = s.mode !== 'PLAYING' || s.bombs <= 0;
    pauseBtn.disabled = s.mode !== 'PLAYING' && s.mode !== 'PAUSED';

    muteBtn.setAttribute('aria-pressed', String(s.muted));
    muteBtn.style.opacity = s.muted ? '0.5' : '1';

    appEl.classList.toggle('crt-off', !s.crtScanlines);
    bgmBtn.textContent = s.bgmEnabled ? 'BGM: ON' : 'BGM: OFF';
    crtBtn.textContent = s.crtScanlines ? 'CRT: ON' : 'CRT: OFF';
    const sensLabel =
      s.touchSensitivity <= 1.0 ? 'LOW' : s.touchSensitivity >= 1.35 ? 'HIGH' : 'MED';
    sensBtn.textContent = `TOUCH: ${sensLabel}`;

    menuOverlay.classList.toggle('show', s.mode === 'MENU' && !hangarOpen);
    pauseOverlay.classList.toggle('show', s.mode === 'PAUSED');
    draftOverlay.classList.toggle('show', s.mode === 'DRAFT');
    if (s.mode === 'DRAFT') {
      renderDraft(s);
    } else {
      lastDraftKey = '';
    }
    gameoverOverlay.classList.toggle('show', s.mode === 'GAMEOVER' && !hangarOpen);
    hangarOverlay.classList.toggle('show', hangarOpen);
    if (hangarOpen) {
      renderHangar(s);
    } else {
      lastHangarKey = '';
    }

    menuHigh.textContent = String(s.highScore);
    menuBestWave.textContent = `W${s.bestWave}`;
    menuScrapEl.textContent = String(s.totalScrap);
    const canAffordUpg = UPGRADE_CONFIGS.some((u) => {
      const lv = s.upgrades[u.key] ?? 0;
      const cost = getUpgradeCost(u.key, lv);
      return cost !== null && s.totalScrap >= cost;
    });
    hangarBadgeMenu.classList.toggle('hidden', !canAffordUpg);
    rushBadge.textContent = `BR ${s.bestBossRush}`;
    rushBadge.classList.toggle('hidden', s.bestBossRush <= 0);
    hangarBadgeGo.classList.toggle('hidden', !canAffordUpg);
    goScore.textContent = String(s.score);
    goHigh.textContent = String(s.highScore);
    goWave.textContent = s.runMode === 'boss_rush' ? `BR ${s.wave}` : `W${s.wave}`;
    goKills.textContent = String(s.kills);
    goGraze.textContent = String(s.grazeCount);
    goMaxCombo.textContent = `x${s.runSummary.maxCombo}`;
    goNewBest.classList.toggle('hidden', !s.runSummary.isNewBest);
    goRankGrade.textContent = s.runSummary.rank.grade;
    goRankGrade.style.color = s.runSummary.rank.color;
    goRankGrade.style.borderColor = s.runSummary.rank.color;
    goRankLabel.textContent = s.runSummary.rank.label;
    goRankLabel.style.color = s.runSummary.rank.color;
    goBonusScrap.textContent = `+${s.runSummary.bonusScrap} BONUS SCRAP`;
    if (s.mode === 'GAMEOVER') {
      renderMissions(goMissionsEl, s.runSummary.missions);
    } else if (s.mode === 'PAUSED') {
      renderMissions(pauseMissionsEl, s.runSummary.missions);
    }
  };

  const showBanner = (title: string, subtitle: string) => {
    window.clearTimeout(bannerTimeout);
    PixelFont.drawToCanvas(bannerTitle, [title], '#fde047', 4, '#b45309', '#0a0816');
    bannerSub.textContent = subtitle;
    bannerEl.classList.add('show');
    bannerTimeout = window.setTimeout(() => bannerEl.classList.remove('show'), 1800);
  };

  const engine = new GameEngine(gameCanvas, {
    onHudUpdate: updateHud,
    onBanner: showBanner,
    onPilotMood: (mood) => drawPilotPortrait(pilotCanvas, mood, lastHud?.selectedShip ?? 'vanguard', lastHud ? (lastHud.shipMastery[lastHud.selectedShip] ?? 0) : 0),
  });

  const openHangar = () => {
    hangarOpen = true;
    if (lastHud) updateHud(lastHud);
  };
  const closeHangar = () => {
    hangarOpen = false;
    if (lastHud) updateHud(lastHud);
  };

  document.getElementById('btn-start')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame('arcade');
  });
  document.getElementById('btn-boss-rush')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame('boss_rush');
  });
  document.getElementById('btn-retry')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame();
  });
  document.getElementById('btn-hangar-menu')?.addEventListener('click', openHangar);
  document.getElementById('btn-hangar-go')?.addEventListener('click', openHangar);
  document.getElementById('btn-hangar-close')?.addEventListener('click', closeHangar);
  tabUpgradesBtn.addEventListener('click', () => {
    hangarTab = 'upgrades';
    if (lastHud) renderHangar(lastHud);
  });
  tabShipsBtn.addEventListener('click', () => {
    hangarTab = 'ships';
    if (lastHud) renderHangar(lastHud);
  });
  tabGearBtn.addEventListener('click', () => {
    hangarTab = 'gear';
    if (lastHud) renderHangar(lastHud);
  });
  document.getElementById('btn-resume')?.addEventListener('click', () => engine.togglePause());
  document.getElementById('btn-restart')?.addEventListener('click', () => engine.startGame());
  pauseBtn.addEventListener('click', () => engine.togglePause());
  muteBtn.addEventListener('click', () => engine.toggleMute());
  bgmBtn.addEventListener('click', () => engine.toggleBgm());
  crtBtn.addEventListener('click', () => engine.toggleCrtScanlines());
  sensBtn.addEventListener('click', () => engine.cycleTouchSensitivity());
  bombBtn.addEventListener('click', () => engine.triggerBomb());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) engine.pauseIfPlaying();
  });

  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (hangarOverlay.classList.contains('show')) {
        closeHangar();
      } else if (lastHud && (lastHud.mode === 'PLAYING' || lastHud.mode === 'PAUSED')) {
        engine.togglePause();
      }
    }
  });

  engine.startLoop();
}


function runLoadScreen(): void {
  const screen = document.getElementById('load-screen');
  const fill = document.getElementById('load-bar-fill');
  const status = document.getElementById('load-status');
  if (!screen) return;

  let finished = false;
  const setProgress = (pct: number, text: string) => {
    if (fill) fill.style.width = `${pct}%`;
    if (status) status.textContent = text;
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    setProgress(100, 'READY!');
    window.setTimeout(() => {
      screen.classList.add('is-leaving');
      window.setTimeout(() => screen.classList.add('is-done'), 200);
    }, 120);
  };

  setProgress(38, 'LOADING ASSETS...');
  const minDelay = new Promise<void>((resolve) => window.setTimeout(resolve, 650));
  const fontsReady =
    'fonts' in document
      ? document.fonts.ready.catch(() => undefined)
      : Promise.resolve();
  const nextFrame = new Promise<void>((resolve) =>
    window.requestAnimationFrame(() => resolve())
  );

  Promise.all([minDelay, fontsReady, nextFrame]).then(() => {
    setProgress(86, 'BOOTING ENGINE...');
    window.setTimeout(finish, 140);
  });

  // Fail-safe so restricted WebViews never stall on splash
  window.setTimeout(finish, 2200);
}


function fitCanvasToSlot(): void {
  const slot = document.querySelector('.canvas-slot') as HTMLElement | null;
  const canvas = document.getElementById('game') as HTMLCanvasElement | null;
  if (!slot || !canvas) return;

  const update = () => {
    const sw = slot.clientWidth;
    const sh = slot.clientHeight;
    if (sw <= 0 || sh <= 0) return;
    const targetRatio = LOGICAL_W / LOGICAL_H;
    let w = sw;
    let h = w / targetRatio;
    if (h > sh) {
      h = sh;
      w = h * targetRatio;
    }
    canvas.style.width = `${Math.floor(w)}px`;
    canvas.style.height = `${Math.floor(h)}px`;
  };

  update();
  if ('ResizeObserver' in window) {
    new ResizeObserver(update).observe(slot);
  }
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);
}

bootstrap();
fitCanvasToSlot();
runLoadScreen();

let pendingUpdateWorker: ServiceWorker | null = null;
let updateGateLocked = false;
let pendingRemoteVersion: string | undefined;

function showForceUpdateGate(nextWorker: ServiceWorker | null, remoteVersion?: string): void {
  if (nextWorker) pendingUpdateWorker = nextWorker;
  if (remoteVersion) pendingRemoteVersion = remoteVersion;

  const overlay = document.getElementById('overlay-update');
  const curEl = document.getElementById('update-cur-ver');
  const newEl = document.getElementById('update-new-ver');
  const btn = document.getElementById('btn-force-update') as HTMLButtonElement | null;
  if (!overlay || !btn) return;

  if (curEl) curEl.textContent = `v${APP_VERSION}`;
  if (newEl) newEl.textContent = remoteVersion ? `v${remoteVersion}` : 'NEW VER';

  // Block game entry & pause if a run was active
  if (!updateGateLocked) {
    updateGateLocked = true;
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
    const rushBtn = document.getElementById('btn-boss-rush') as HTMLButtonElement | null;
    if (startBtn) startBtn.disabled = true;
    if (rushBtn) rushBtn.disabled = true;
  }
  overlay.classList.add('show');

  btn.onclick = () => {
    btn.disabled = true;
    btn.textContent = 'UPDATING...';
    void applyHardUpdate(pendingUpdateWorker, pendingRemoteVersion);
  };
}

async function runPatchCheck(): Promise<void> {
  if (!import.meta.env.PROD) return;
  const remoteVer = await checkForRemoteUpdate(APP_VERSION);
  if (remoteVer) {
    showForceUpdateGate(pendingUpdateWorker, remoteVer);
  }
}

if (import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void runPatchCheck();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          void reg.update().catch(() => undefined);
          if (reg.waiting) showForceUpdateGate(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const next = reg.installing;
            if (!next) return;
            next.addEventListener('statechange', () => {
              if (next.state === 'installed' && navigator.serviceWorker.controller) {
                showForceUpdateGate(next);
              }
            });
          });
        })
        .catch(() => {
          // Ignore SW registration failure in restricted WebViews
        });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void runPatchCheck();
    }
  });
}
