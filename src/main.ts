import './style.css';
import { getHeatConfig } from './data/ascension';
import { BLACK_MARKET_CONTRACTS, calcArmedContractsCost } from './data/blackMarket';
import { getEvoFormConfig } from './data/evolution';
import { hasClaimableMedal } from './data/medals';
import { getShipConfig } from './data/ships';
import { getUpgradeCost, UPGRADE_CONFIGS } from './data/upgrades';
import { GameEngine } from './engine/GameEngine';
import { PixelFont } from './systems/PixelFont';
import {
  APP_VERSION,
  applyHardUpdate,
  checkForRemoteUpdateDetailed,
  type UpdateCheckResult,
} from './systems/UpdateChecker';
import { LOGICAL_H, LOGICAL_W, WEAPON_TIERS, type HudSnapshot } from './types';
import { renderHangarView, resetHangarCache } from './ui/HangarView';
import { renderDraftView, renderMissionsView, renderModChipsView, resetDraftCache } from './ui/HudView';
import { drawPilotPortrait, drawShipPreview } from './ui/PortraitCanvas';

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
  const dashBtn = document.getElementById('btn-dash') as HTMLButtonElement;
  const focusBtn = document.getElementById('btn-focus') as HTMLButtonElement;
  const dashCdEl = document.getElementById('dash-cd') as HTMLElement;
  const appEl = document.getElementById('app') as HTMLElement;
  const pauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
  const muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  const bgmBtn = document.getElementById('btn-bgm') as HTMLButtonElement;
  const crtBtn = document.getElementById('btn-crt') as HTMLButtonElement;
  const shakeBtn = document.getElementById('btn-shake') as HTMLButtonElement;
  const dimShotsBtn = document.getElementById('btn-dim-shots') as HTMLButtonElement;
  const hitboxBtn = document.getElementById('btn-hitbox') as HTMLButtonElement;
  const exportSaveBtn = document.getElementById('btn-export-save') as HTMLButtonElement;
  const importSaveBtn = document.getElementById('btn-import-save') as HTMLButtonElement;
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
  const draftRerollBtn = document.getElementById('btn-draft-reroll') as HTMLButtonElement;
  const draftSkipBtn = document.getElementById('btn-draft-skip') as HTMLButtonElement;
  const gameoverOverlay = document.getElementById('overlay-gameover') as HTMLElement;
  const hangarOverlay = document.getElementById('overlay-hangar') as HTMLElement;
  const hangarScrapEl = document.getElementById('hangar-scrap') as HTMLElement;
  const tabUpgradesBtn = document.getElementById('tab-upgrades') as HTMLButtonElement;
  const tabShipsBtn = document.getElementById('tab-ships') as HTMLButtonElement;
  const tabGearBtn = document.getElementById('tab-gear') as HTMLButtonElement;
  const tabMedalsBtn = document.getElementById('tab-medals') as HTMLButtonElement;
  const shipListEl = document.getElementById('ship-list') as HTMLElement;
  const gearListEl = document.getElementById('gear-list') as HTMLElement;
  const medalListEl = document.getElementById('medal-list') as HTMLElement;
  const hangarListEl = document.getElementById('hangar-list') as HTMLElement;
  let lastHud: HudSnapshot | null = null;
  let lastPilotKey = '';
  let lastMenuShipKey = '';
  let hangarTab: 'upgrades' | 'ships' | 'gear' | 'medals' = 'upgrades';
  let hangarOpen = false;

  const menuHigh = document.getElementById('menu-high') as HTMLElement;
  const heatDownBtn = document.getElementById('btn-heat-down') as HTMLButtonElement;
  const heatUpBtn = document.getElementById('btn-heat-up') as HTMLButtonElement;
  const heatTitleEl = document.getElementById('heat-title') as HTMLElement;
  const heatSubEl = document.getElementById('heat-sub') as HTMLElement;
  const bmCostEl = document.getElementById('bm-cost') as HTMLElement;
  const bmGridEl = document.getElementById('bm-grid') as HTMLElement;
  let lastBmKey = '';
  const menuShipIcon = document.getElementById('menu-ship-icon') as HTMLCanvasElement;
  const menuShipName = document.getElementById('menu-ship-name') as HTMLElement;
  const menuScrapEl = document.getElementById('menu-scrap') as HTMLElement;
  const hangarBadgeMenu = document.getElementById('hangar-badge-menu') as HTMLElement;
  const rushBadge = document.getElementById('rush-badge') as HTMLElement;
  const dailyBadge = document.getElementById('daily-badge') as HTMLElement;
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


  const renderHangar = (s: HudSnapshot) =>
    renderHangarView(s, {
      engine,
      hangarTab,
      tabShipsBtn,
      tabUpgradesBtn,
      tabGearBtn,
      tabMedalsBtn,
      shipListEl,
      hangarListEl,
      gearListEl,
      medalListEl,
      hangarScrapEl,
    });

  const renderDraft = (s: HudSnapshot) =>
    renderDraftView(s, draftListEl, (id) => engine.selectDraftModule(id));

  const renderModChips = (s: HudSnapshot) => renderModChipsView(s, modChipsEl);

  const renderMissions = (
    container: HTMLElement,
    missions: HudSnapshot['runSummary']['missions']
  ) => renderMissionsView(container, missions);

  const updateHud = (s: HudSnapshot) => {
    lastHud = s;
    scoreEl.textContent = String(s.score).padStart(6, '0');
    waveEl.textContent =
      s.runMode === 'boss_rush'
        ? `BR${s.wave}`
        : s.runMode === 'arcade' && s.activeHeat > 0
          ? `W${s.wave} H${s.activeHeat}`
          : `W${s.wave}`;
    waveEl.classList.toggle('rush', s.runMode === 'boss_rush');
    waveEl.classList.toggle('daily', s.runMode === 'daily');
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
    const pKey = `${s.activeShip}|${s.shipMastery[s.activeShip] ?? 0}`;
    if (pKey !== lastPilotKey) {
      lastPilotKey = pKey;
      const activeMastery = s.shipMastery[s.activeShip] ?? 0;
      drawPilotPortrait(pilotCanvas, 'normal', s.activeShip, activeMastery);
    }
    const menuShipKey = `${s.selectedShip}|${s.shipMastery[s.selectedShip] ?? 0}`;
    if (menuShipKey !== lastMenuShipKey) {
      lastMenuShipKey = menuShipKey;
      const mLv = s.shipMastery[s.selectedShip] ?? 0;
      drawShipPreview(menuShipIcon, s.selectedShip, mLv >= 5);
      const shipCfg = getShipConfig(s.selectedShip);
      menuShipName.textContent = mLv >= 5 ? `${shipCfg.name} [ACE]` : shipCfg.name;
      menuShipName.style.color = shipCfg.color;
    }

    bombCountEl.textContent = String(s.bombs);
    bombBtn.disabled = s.mode !== 'PLAYING' || s.bombs <= 0;
    const dashReady = s.dashCooldown <= 0.05;
    dashBtn.disabled = s.mode !== 'PLAYING' || !dashReady;
    dashBtn.classList.toggle('is-ready', s.mode === 'PLAYING' && dashReady);
    dashCdEl.textContent = dashReady ? 'RDY' : `${s.dashCooldown.toFixed(1)}s`;
    pauseBtn.disabled = s.mode !== 'PLAYING' && s.mode !== 'PAUSED';

    muteBtn.setAttribute('aria-pressed', String(s.muted));
    muteBtn.style.opacity = s.muted ? '0.5' : '1';

    appEl.classList.toggle('crt-off', !s.crtScanlines);
    bgmBtn.textContent = s.bgmEnabled ? 'BGM: ON' : 'BGM: OFF';
    crtBtn.textContent = s.crtScanlines ? 'CRT: ON' : 'CRT: OFF';
    shakeBtn.textContent = s.shakeEnabled ? 'SHAKE: ON' : 'SHAKE: OFF';
    dimShotsBtn.textContent = s.dimPlayerBullets ? 'DIM SHOTS: ON' : 'DIM SHOTS: OFF';
    hitboxBtn.textContent = s.showHitbox ? 'HITBOX: ON' : 'HITBOX: OFF';
    const sensLabel =
      s.touchSensitivity <= 1.0 ? 'LOW' : s.touchSensitivity >= 1.35 ? 'HIGH' : 'MED';
    sensBtn.textContent = `TOUCH: ${sensLabel}`;

    if (updateGateLocked) {
      menuOverlay.classList.remove('show');
      pauseOverlay.classList.remove('show');
      draftOverlay.classList.remove('show');
      gameoverOverlay.classList.remove('show');
      hangarOverlay.classList.remove('show');
    } else {
      menuOverlay.classList.toggle('show', s.mode === 'MENU' && !hangarOpen);
      pauseOverlay.classList.toggle('show', s.mode === 'PAUSED');
      draftOverlay.classList.toggle('show', s.mode === 'DRAFT');
      if (s.mode === 'DRAFT') {
        renderDraft(s);
        draftRerollBtn.textContent = `REROLL (${s.draftRerollsLeft})`;
        draftRerollBtn.disabled = s.draftRerollsLeft <= 0;
        draftSkipBtn.textContent = `SKIP (+${s.draftSkipScrap} SCR)`;
      } else {
        resetDraftCache();
      }
      gameoverOverlay.classList.toggle('show', s.mode === 'GAMEOVER' && !hangarOpen);
      hangarOverlay.classList.toggle('show', hangarOpen);
      if (hangarOpen) {
        renderHangar(s);
      } else {
        resetHangarCache();
      }
    }

    menuHigh.textContent = String(s.highScore);
    menuBestWave.textContent = `W${s.bestWave}`;
    const heatCfg = getHeatConfig(s.selectedHeat);
    heatTitleEl.textContent = `HEAT ${heatCfg.level} · ${heatCfg.name}`;
    heatTitleEl.style.color = heatCfg.color;
    heatSubEl.textContent =
      s.maxUnlockedHeat <= 0
        ? 'ผ่านเวฟ 5 เพื่อปลดล็อก HEAT 1'
        : s.selectedHeat === 0
          ? `ปลดล็อกสูงสุดถึง HEAT ${s.maxUnlockedHeat}`
          : heatCfg.desc;
    heatDownBtn.disabled = s.selectedHeat <= 0;
    heatUpBtn.disabled = s.selectedHeat >= s.maxUnlockedHeat;
    const bmCost = calcArmedContractsCost(s.armedContracts);
    bmCostEl.textContent = bmCost > 0 ? `${bmCost} SCR` : '0 SCR';
    const bmKey = `${s.totalScrap}|${s.armedContracts.join(',')}`;
    if (bmKey !== lastBmKey) {
      lastBmKey = bmKey;
      bmGridEl.innerHTML = '';
      for (const c of BLACK_MARKET_CONTRACTS) {
        const armed = s.armedContracts.includes(c.id);
        const canAfford = armed || s.totalScrap >= c.cost;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `bm-pill${armed ? ' is-armed' : ''}${!canAfford ? ' is-locked' : ''}`;
        btn.style.setProperty('--bm-color', c.color);
        btn.title = c.desc;
        btn.disabled = !armed && s.totalScrap < c.cost;
        const lbl = document.createElement('span');
        lbl.textContent = c.shortLabel;
        const pr = document.createElement('span');
        pr.className = 'bm-price';
        pr.textContent = `${c.cost}`;
        btn.append(lbl, pr);
        btn.addEventListener('click', () => {
          engine.toggleBlackMarketContract(c.id);
        });
        bmGridEl.appendChild(btn);
      }
    }
    menuScrapEl.textContent = String(s.totalScrap);
    const canAffordUpg = UPGRADE_CONFIGS.some((u) => {
      const lv = s.upgrades[u.key] ?? 0;
      const cost = getUpgradeCost(u.key, lv);
      return cost !== null && s.totalScrap >= cost;
    });
    const canClaimMedal = hasClaimableMedal(s);
    const showHangarBadge = canAffordUpg || canClaimMedal;
    hangarBadgeMenu.textContent = canClaimMedal ? 'MEDAL!' : 'UPG!';
    hangarBadgeMenu.classList.toggle('hidden', !showHangarBadge);
    rushBadge.textContent = `BR ${s.bestBossRush}`;
    rushBadge.classList.toggle('hidden', s.bestBossRush <= 0);
    dailyBadge.textContent = s.dailyBestScore > 0 ? `${s.dailyBestScore}` : `${s.dailyFeaturedShip.toUpperCase()} +25%`;
    hangarBadgeGo.textContent = canClaimMedal ? 'MEDAL!' : 'UPG!';
    hangarBadgeGo.classList.toggle('hidden', !showHangarBadge);
    goScore.textContent = String(s.score);
    goHigh.textContent = String(s.highScore);
    goWave.textContent = s.runMode === 'boss_rush' ? `BR ${s.wave}` : s.runMode === 'daily' ? `DL ${s.wave}` : `W${s.wave}`;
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
    onPilotMood: (mood) => drawPilotPortrait(pilotCanvas, mood, lastHud?.activeShip ?? 'vanguard', lastHud ? (lastHud.shipMastery[lastHud.activeShip] ?? 0) : 0),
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
  heatDownBtn?.addEventListener('click', () => engine.adjustHeat(-1));
  heatUpBtn?.addEventListener('click', () => engine.adjustHeat(1));
  document.getElementById('btn-boss-rush')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame('boss_rush');
  });
  document.getElementById('btn-daily')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame('daily');
  });
  document.getElementById('btn-retry')?.addEventListener('click', () => {
    hangarOpen = false;
    engine.startGame();
  });
  document.getElementById('btn-hangar-menu')?.addEventListener('click', openHangar);
  document.getElementById('btn-hangar-go')?.addEventListener('click', openHangar);
  document.getElementById('btn-hangar-close')?.addEventListener('click', closeHangar);
  draftRerollBtn.addEventListener('click', () => engine.rerollDraft());
  draftSkipBtn.addEventListener('click', () => engine.skipDraft());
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
  tabMedalsBtn.addEventListener('click', () => {
    hangarTab = 'medals';
    if (lastHud) renderHangar(lastHud);
  });
  document.getElementById('btn-resume')?.addEventListener('click', () => engine.togglePause());
  document.getElementById('btn-restart')?.addEventListener('click', () => engine.startGame());
  pauseBtn.addEventListener('click', () => engine.togglePause());
  muteBtn.addEventListener('click', () => engine.toggleMute());
  bgmBtn.addEventListener('click', () => engine.toggleBgm());
  crtBtn.addEventListener('click', () => engine.toggleCrtScanlines());
  shakeBtn.addEventListener('click', () => engine.toggleShake());
  dimShotsBtn.addEventListener('click', () => engine.toggleDimPlayerBullets());
  hitboxBtn.addEventListener('click', () => engine.toggleShowHitbox());
  exportSaveBtn.addEventListener('click', () => {
    const code = engine.getSaveBackupCode();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(
        () => {
          exportSaveBtn.textContent = 'COPIED!';
          setTimeout(() => {
            exportSaveBtn.textContent = 'EXPORT SAVE';
          }, 1400);
        },
        () => {
          window.prompt('COPY YOUR SAVE CODE:', code);
        }
      );
    } else {
      window.prompt('COPY YOUR SAVE CODE:', code);
    }
  });
  importSaveBtn.addEventListener('click', () => {
    const raw = window.prompt('PASTE SAVE CODE (SV2:...):');
    if (!raw) return;
    const ok = engine.applySaveBackupCode(raw);
    importSaveBtn.textContent = ok ? 'LOADED!' : 'INVALID!';
    setTimeout(() => {
      importSaveBtn.textContent = 'IMPORT SAVE';
    }, 1500);
  });
  sensBtn.addEventListener('click', () => engine.cycleTouchSensitivity());
  dashBtn.addEventListener('click', () => engine.triggerDash());
  const setFocusUi = (active: boolean) => {
    engine.setFocusHeld(active);
    focusBtn.classList.toggle('is-active', active);
    focusBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
  };
  focusBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    setFocusUi(true);
  });
  focusBtn.addEventListener('pointerup', () => setFocusUi(false));
  focusBtn.addEventListener('pointercancel', () => setFocusUi(false));
  focusBtn.addEventListener('pointerleave', () => setFocusUi(false));
  window.addEventListener('blur', () => setFocusUi(false));
  window.addEventListener('keydown', (e) => {
    if (updateGateLocked) return;
    if (e.key === 'Shift' || e.key === 'x' || e.key === 'X') {
      e.preventDefault();
      engine.triggerDash();
    }
  });
  bombBtn.addEventListener('click', () => engine.triggerBomb());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) engine.pauseIfPlaying();
  });

  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (updateGateLocked) return;
      if (hangarOverlay.classList.contains('show')) {
        closeHangar();
      } else if (lastHud && (lastHud.mode === 'PLAYING' || lastHud.mode === 'PAUSED')) {
        engine.togglePause();
      }
    }
  });

  activeGameEngine = engine;
  try {
    engine.tryRestoreOtaCheckpoint();
  } catch {
    // Ignore corrupted OTA checkpoint
  }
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

let activeGameEngine: GameEngine | null = null;
let pendingUpdateWorker: ServiceWorker | null = null;
let updateGateLocked = false;
let pendingRemoteVersion: string | undefined;

// Clean up one-time OTA cache-busting query params from address bar
try {
  const cleanUrl = new URL(window.location.href);
  if (cleanUrl.searchParams.has('_ota') || cleanUrl.searchParams.has('v')) {
    cleanUrl.searchParams.delete('_ota');
    cleanUrl.searchParams.delete('v');
    const nextPath = cleanUrl.pathname + (cleanUrl.search || '') + (cleanUrl.hash || '');
    window.history.replaceState({}, '', nextPath);
  }
} catch {
  // Ignore history restrictions in WebViews
}

bootstrap();
fitCanvasToSlot();
runLoadScreen();

let pendingUpdateInfo: UpdateCheckResult | null = null;
let dismissedOptionalVersion: string | null = null;
let patchCheckInFlight = false;
const PATCH_POLL_INTERVAL_MS = 180_000;

function showForceUpdateGate(
  nextWorker: ServiceWorker | null,
  info: UpdateCheckResult
): void {
  if (!info.mandatory && dismissedOptionalVersion === info.version) return;
  if (nextWorker) pendingUpdateWorker = nextWorker;
  pendingRemoteVersion = info.version;
  pendingUpdateInfo = info;

  const overlay = document.getElementById('overlay-update');
  const panelEl = document.getElementById('update-panel');
  const badgeEl = document.getElementById('update-badge');
  const titleEl = document.getElementById('update-title');
  const curEl = document.getElementById('update-cur-ver');
  const newEl = document.getElementById('update-new-ver');
  const notesEl = document.getElementById('update-notes');
  const descEl = document.getElementById('update-desc');
  const btn = document.getElementById('btn-force-update') as HTMLButtonElement | null;
  const laterBtn = document.getElementById('btn-update-later') as HTMLButtonElement | null;
  if (!overlay || !btn) return;

  if (panelEl) panelEl.classList.toggle('is-mandatory', info.mandatory);
  if (badgeEl) {
    badgeEl.textContent = info.mandatory ? 'REQUIRED' : 'OPTIONAL';
    badgeEl.classList.toggle('is-optional', !info.mandatory);
  }
  if (titleEl) {
    titleEl.textContent = info.mandatory ? 'FORCE UPDATE' : 'PATCH AVAILABLE';
  }
  if (curEl) curEl.textContent = `v${APP_VERSION}`;
  if (newEl) newEl.textContent = `v${info.version}`;
  if (notesEl) {
    if (info.notes) {
      notesEl.textContent = info.notes;
      notesEl.hidden = false;
    } else {
      notesEl.hidden = true;
    }
  }

  // Pause active run immediately so player stays safe & update copy if mid-run
  const inRun = Boolean(activeGameEngine?.hasActiveRun());
  if (inRun) {
    activeGameEngine?.pauseIfPlaying();
  }
  if (descEl) {
    if (inRun) {
      descEl.innerHTML = 'บันทึกความคืบหน้ารอบปัจจุบันไว้แล้ว<br />แตะอัปเดตเพื่อกลับมาเล่นต่อได้ทันที';
    } else if (info.mandatory) {
      descEl.innerHTML = 'พบแพตช์เวอร์ชันใหม่<br />จำเป็นต้องอัปเดตก่อนเล่นต่อ<br />แตะปุ่มด้านล่างเพื่อติดตั้ง';
    } else {
      descEl.innerHTML = 'มีอัปเดตใหม่พร้อมใช้งาน<br />อัปเดตตอนนี้เพื่อรับฟีเจอร์และแก้บั๊กล่าสุด';
    }
  }

  // Hide any underlying overlays so modals never stack/overlap visually
  document.querySelectorAll('.overlay.show').forEach((el) => {
    if (el.id !== 'overlay-update') el.classList.remove('show');
  });

  // Lock game entry when mandatory (or while update dialog is open)
  if (!updateGateLocked) {
    updateGateLocked = true;
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
    const rushBtn = document.getElementById('btn-boss-rush') as HTMLButtonElement | null;
    const dailyBtn = document.getElementById('btn-daily') as HTMLButtonElement | null;
    if (startBtn) startBtn.disabled = true;
    if (rushBtn) rushBtn.disabled = true;
    if (dailyBtn) dailyBtn.disabled = true;
    if (info.mandatory) {
      try {
        window.history.pushState({ forceUpdateLock: true }, '');
      } catch {
        // Ignore history restrictions in WebViews
      }
    }
  }
  overlay.classList.add('show');

  btn.disabled = false;
  btn.textContent = 'UPDATE NOW';
  btn.onclick = () => {
    btn.disabled = true;
    btn.textContent = 'UPDATING...';
    activeGameEngine?.saveOtaCheckpoint();
    void applyHardUpdate(
      pendingUpdateWorker,
      pendingRemoteVersion,
      pendingUpdateInfo?.downloadUrl ?? null
    );
  };

  if (laterBtn) {
    laterBtn.hidden = info.mandatory;
    laterBtn.onclick = () => {
      if (pendingUpdateInfo?.mandatory) return;
      dismissedOptionalVersion = info.version;
      updateGateLocked = false;
      overlay.classList.remove('show');
      const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
      const rushBtn = document.getElementById('btn-boss-rush') as HTMLButtonElement | null;
      const dailyBtn = document.getElementById('btn-daily') as HTMLButtonElement | null;
      if (startBtn) startBtn.disabled = false;
      if (rushBtn) rushBtn.disabled = false;
      if (dailyBtn) dailyBtn.disabled = false;
      const menuOverlay = document.getElementById('overlay-menu');
      const pauseOverlay = document.getElementById('overlay-pause');
      if (activeGameEngine?.hasActiveRun()) {
        pauseOverlay?.classList.add('show');
      } else {
        menuOverlay?.classList.add('show');
      }
    };
  }
}

async function runPatchCheck(): Promise<void> {
  if (!import.meta.env.PROD || patchCheckInFlight) return;
  patchCheckInFlight = true;
  try {
    const info = await checkForRemoteUpdateDetailed(APP_VERSION);
    if (info) {
      showForceUpdateGate(pendingUpdateWorker, info);
    }
  } finally {
    patchCheckInFlight = false;
  }
}

if (import.meta.env.PROD) {
  window.addEventListener('popstate', () => {
    if (updateGateLocked && pendingUpdateInfo?.mandatory) {
      try {
        window.history.pushState({ forceUpdateLock: true }, '');
      } catch {
        // Ignore history restrictions
      }
    }
  });

  window.addEventListener('load', () => {
    void runPatchCheck();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          void reg.update().catch(() => undefined);
          const verifyOrActivateWorker = async (worker: ServiceWorker) => {
            pendingUpdateWorker = worker;
            const info = await checkForRemoteUpdateDetailed(APP_VERSION);
            if (info) {
              showForceUpdateGate(worker, info);
            } else {
              // Already running latest APP_VERSION: silently promote SW without false-positive popup
              worker.postMessage({ type: 'SKIP_WAITING' });
            }
          };
          if (reg.waiting) void verifyOrActivateWorker(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const next = reg.installing;
            if (!next) return;
            next.addEventListener('statechange', () => {
              if (next.state === 'installed' && navigator.serviceWorker.controller) {
                void verifyOrActivateWorker(next);
              }
            });
          });
        })
        .catch(() => {
          // Ignore SW registration failure in restricted WebViews
        });
    }

    window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void runPatchCheck();
      }
    }, PATCH_POLL_INTERVAL_MS);
  });

  window.addEventListener('online', () => {
    void runPatchCheck();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void runPatchCheck();
    }
  });
}
