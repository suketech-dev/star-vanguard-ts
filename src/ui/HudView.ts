import { getActiveSynergies, getModuleConfig, getSynergyHintForModule, MODULE_CONFIGS, type ModuleId } from '../data/modules';
import type { HudSnapshot } from '../types';

let lastDraftKey = '';
let lastModKey = '';
let lastMissionKey = '';

export function resetDraftCache(): void {
  lastDraftKey = '';
}

export function renderDraftView(
  s: HudSnapshot,
  container: HTMLElement,
  onSelect: (id: ModuleId) => void
): void {
    const key = `${s.draftChoices.join(',')}|${s.draftRerollsLeft}|${MODULE_CONFIGS.map((m) => s.modules[m.id] ?? 0).join(',')}`;
    if (key === lastDraftKey) return;
    lastDraftKey = key;
    container.innerHTML = '';

    for (const modId of s.draftChoices) {
      const cfg = getModuleConfig(modId);
      const nextLvl = (s.modules[modId] ?? 0) + 1;
      const card = document.createElement('button');
      card.className = cfg.cursed ? 'draft-card cursed' : 'draft-card';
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
      lv.className = cfg.cursed ? 'draft-lv cursed-tag' : 'draft-lv';
      lv.textContent = cfg.cursed ? 'CURSED' : `LV${nextLvl}`;
      head.append(title, lv);

      const desc = document.createElement('div');
      desc.className = 'draft-desc';
      desc.textContent = cfg.desc;
      body.append(head, desc);

      const synHint = getSynergyHintForModule(s.modules, modId);
      if (synHint) {
        const synEl = document.createElement('div');
        synEl.className = synHint.unlocksNow ? 'draft-syn-tag unlock' : 'draft-syn-tag';
        synEl.style.color = synHint.unlocksNow ? '#fde047' : synHint.synergy.color;
        synEl.textContent = synHint.unlocksNow
          ? `* UNLOCKS ${synHint.synergy.label}!`
          : `SYNERGY: ${synHint.synergy.label}`;
        body.appendChild(synEl);
      }

      card.append(badge, body);
      card.addEventListener('click', () => {
        onSelect(modId);
      });
      container.appendChild(card);
    }
}

export function renderModChipsView(s: HudSnapshot, container: HTMLElement): void {
    const feverSec = s.feverTimer > 0 ? Math.ceil(s.feverTimer) : 0;
    const key = `${feverSec}|` + MODULE_CONFIGS.map((m) => s.modules[m.id] ?? 0).join(',');
    if (key === lastModKey) return;
    lastModKey = key;
    container.innerHTML = '';
    if (feverSec > 0) {
      const fChip = document.createElement('span');
      fChip.className = 'mod-chip fever-chip';
      fChip.textContent = `FEVER x2 ${feverSec}S`;
      container.appendChild(fChip);
    }
    for (const syn of getActiveSynergies(s.modules)) {
      const sChip = document.createElement('span');
      sChip.className = 'mod-chip synergy-chip';
      sChip.textContent = syn.badge;
      container.appendChild(sChip);
    }
    for (const cfg of MODULE_CONFIGS) {
      const lvl = s.modules[cfg.id] ?? 0;
      if (lvl <= 0) continue;
      const chip = document.createElement('span');
      chip.className = 'mod-chip';
      chip.style.borderColor = cfg.color;
      chip.style.color = cfg.color;
      chip.textContent = `${cfg.badge}${lvl}`;
      container.appendChild(chip);
    }
}

export function renderMissionsView(
    container: HTMLElement,
    missions: HudSnapshot['runSummary']['missions']
  ) {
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
}
