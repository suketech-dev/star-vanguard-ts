import './style.css';
import { getModuleConfig, MODULE_CONFIGS } from './data/modules';
import { SHIP_CONFIGS } from './data/ships';
import { getUpgradeCost, UPGRADE_CONFIGS } from './data/upgrades';
import { GameEngine } from './engine/GameEngine';
import { PixelFont } from './systems/PixelFont';
import {
  LOGICAL_H,
  LOGICAL_W,
  WEAPON_TIERS,
  type HudSnapshot,
  type PilotMood,
} from './types';

function drawPilotPortrait(canvas: HTMLCanvasElement, mood: PilotMood): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  p(0, 0, 24, 24, mood === 'hit' ? '#450a0a' : '#1b1833');
  p(0, 0, 24, 2, mood === 'hit' ? '#7f1d1d' : '#2d2950');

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

function drawShipPreview(canvas: HTMLCanvasElement, shipId: 'vanguard' | 'phantom' | 'titan'): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const p = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  p(0, 0, 28, 28, '#0a0816');
  const cx = 14;
  const cy = 14;
  if (shipId === 'phantom') {
    p(cx - 4, cy + 8, 2, 4, '#67e8f9');
    p(cx + 2, cy + 8, 2, 4, '#67e8f9');
    p(cx - 9, cy, 18, 4, '#312e81');
    p(cx - 8, cy + 1, 16, 2, '#6366f1');
    p(cx - 9, cy - 4, 2, 5, '#67e8f9');
    p(cx + 7, cy - 4, 2, 5, '#67e8f9');
    p(cx - 3, cy - 9, 6, 17, '#1e1b4b');
    p(cx - 2, cy - 8, 4, 14, '#4338ca');
    p(cx - 1, cy - 10, 2, 4, '#67e8f9');
    p(cx - 1, cy - 2, 2, 4, '#67e8f9');
  } else if (shipId === 'titan') {
    p(cx - 5, cy + 8, 3, 4, '#f59e0b');
    p(cx + 2, cy + 8, 3, 4, '#f59e0b');
    p(cx - 11, cy, 22, 6, '#334155');
    p(cx - 10, cy + 1, 20, 4, '#475569');
    p(cx - 11, cy - 3, 3, 8, '#d97706');
    p(cx + 8, cy - 3, 3, 8, '#d97706');
    p(cx - 5, cy - 8, 10, 16, '#64748b');
    p(cx - 4, cy - 7, 8, 13, '#94a3b8');
    p(cx - 3, cy - 8, 6, 2, '#fde047');
    p(cx - 2, cy - 3, 4, 3, '#4ade80');
  } else {
    p(cx - 1, cy + 8, 2, 4, '#fde047');
    p(cx - 10, cy + 1, 20, 4, '#94a3b8');
    p(cx - 9, cy + 2, 18, 2, '#e2e8f0');
    p(cx - 6, cy + 1, 2, 4, '#dc2626');
    p(cx + 4, cy + 1, 2, 4, '#dc2626');
    p(cx - 3, cy - 9, 6, 17, '#e2e8f0');
    p(cx - 2, cy - 8, 4, 14, '#f8fafc');
    p(cx - 1, cy - 10, 2, 3, '#dc2626');
    p(cx - 1, cy - 3, 2, 4, '#67e8f9');
  }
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
  const bombCountEl = document.getElementById('bomb-count') as HTMLElement;
  const bombBtn = document.getElementById('btn-bomb') as HTMLButtonElement;
  const appEl = document.getElementById('app') as HTMLElement;
  const pauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
  const muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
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
  const shipListEl = document.getElementById('ship-list') as HTMLElement;
  const hangarListEl = document.getElementById('hangar-list') as HTMLElement;
  let lastHud: HudSnapshot | null = null;
  let lastDraftKey = '';
  let lastModKey = '';
  let lastHangarKey = '';
  let lastMissionKey = '';
  let hangarTab: 'upgrades' | 'ships' = 'upgrades';
  let hangarOpen = false;

  const menuHigh = document.getElementById('menu-high') as HTMLElement;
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
    const key = `${hangarTab}|${s.totalScrap}|${s.selectedShip}|${s.unlockedShips.join(',')}|${s.upgrades.hull},${s.upgrades.weapon},${s.upgrades.magnet},${s.upgrades.emp}`;
    if (key === lastHangarKey) return;
    lastHangarKey = key;
    tabUpgradesBtn.classList.toggle('active', hangarTab === 'upgrades');
    tabUpgradesBtn.setAttribute('aria-selected', String(hangarTab === 'upgrades'));
    tabShipsBtn.classList.toggle('active', hangarTab === 'ships');
    tabShipsBtn.setAttribute('aria-selected', String(hangarTab === 'ships'));
    hangarListEl.classList.toggle('hidden', hangarTab !== 'upgrades');
    shipListEl.classList.toggle('hidden', hangarTab !== 'ships');

    hangarScrapEl.textContent = String(s.totalScrap);
    shipListEl.innerHTML = '';
    for (const ship of SHIP_CONFIGS) {
      const unlocked = s.unlockedShips.includes(ship.id);
      const equipped = s.selectedShip === ship.id;
      const row = document.createElement('div');
      row.className = equipped ? 'upg-row ship-equipped' : 'upg-row';

      const preview = document.createElement('canvas');
      preview.className = 'ship-preview';
      preview.width = 28;
      preview.height = 28;
      preview.style.borderColor = ship.color;
      drawShipPreview(preview, ship.id);

      const info = document.createElement('div');
      info.className = 'upg-info';
      const name = document.createElement('div');
      name.className = 'upg-name';
      name.style.color = ship.color;
      name.textContent = ship.name;
      const desc = document.createElement('div');
      desc.className = 'upg-desc';
      desc.textContent = ship.desc;
      info.append(name, desc);

      const btn = document.createElement('button');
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

      row.append(preview, info, btn);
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
    const key = MODULE_CONFIGS.map((m) => s.modules[m.id] ?? 0).join(',');
    if (key === lastModKey) return;
    lastModKey = key;
    modChipsEl.innerHTML = '';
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
    waveEl.textContent = `W${s.wave}`;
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

    renderModChips(s);

    bombCountEl.textContent = String(s.bombs);
    bombBtn.disabled = s.mode !== 'PLAYING' || s.bombs <= 0;
    pauseBtn.disabled = s.mode !== 'PLAYING' && s.mode !== 'PAUSED';

    muteBtn.setAttribute('aria-pressed', String(s.muted));
    muteBtn.style.opacity = s.muted ? '0.5' : '1';

    appEl.classList.toggle('crt-off', !s.crtScanlines);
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
    goScore.textContent = String(s.score);
    goHigh.textContent = String(s.highScore);
    goWave.textContent = `W${s.wave}`;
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
    onPilotMood: (mood) => drawPilotPortrait(pilotCanvas, mood),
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
    engine.startGame();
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
  document.getElementById('btn-resume')?.addEventListener('click', () => engine.togglePause());
  document.getElementById('btn-restart')?.addEventListener('click', () => engine.startGame());
  pauseBtn.addEventListener('click', () => engine.togglePause());
  muteBtn.addEventListener('click', () => engine.toggleMute());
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

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const showToast = (worker: ServiceWorker | null) => {
          const btn = document.getElementById('ota-toast');
          if (!btn || !worker) return;
          btn.classList.remove('hidden');
          btn.onclick = () => {
            worker.postMessage({ type: 'SKIP_WAITING' });
            window.location.reload();
          };
        };
        if (reg.waiting) showToast(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const next = reg.installing;
          if (!next) return;
          next.addEventListener('statechange', () => {
            if (next.state === 'installed' && navigator.serviceWorker.controller) {
              showToast(next);
            }
          });
        });
      })
      .catch(() => {
        // Ignore SW registration failure in restricted WebViews
      });
  });
}
