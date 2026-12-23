import { describe, expect, it } from 'vitest';
import { getBossPhaseTwoThreshold, hasRevengeShotModifier } from '../src/data/ascension';
import { BOSS_BLUEPRINTS, getBossConfig } from '../src/data/bosses';
import { getShipConfig, getShipMasteryBonus, isValidShipId, SHIP_CONFIGS } from '../src/data/ships';
import { getWaveScript } from '../src/data/waves';
import { Player } from '../src/entities/Player';

describe('v4.4.0 Wave B: 5th Boss, 5th Ship, Supply Convoy & Heat 3+ Modifiers', () => {
  it('registers CHRONO WEAVER as the 5th boss at Wave 25', () => {
    expect(BOSS_BLUEPRINTS).toHaveLength(5);
    const w25 = getBossConfig(25);
    expect(w25.archetype).toBe('chrono_weaver');
    expect(w25.name).toBe('CHRONO WEAVER');
    expect(w25.tier).toBe(1);
  });

  it('registers SPECTRE as the 5th playable ship with faster Phase Dash cooldown', () => {
    expect(SHIP_CONFIGS).toHaveLength(5);
    expect(isValidShipId('spectre')).toBe(true);
    const cfg = getShipConfig('spectre');
    expect(cfg.name).toBe('SPECTRE');
    expect(getShipMasteryBonus('spectre', 5).skinUnlocked).toBe(true);

    const player = new Player();
    player.reset(undefined, 'spectre');
    expect(player.triggerDash(false)).toBe(true);
    expect(player.dashCooldown).toBeCloseTo(3.3, 2);
  });

  it('injects Mid-Wave Supply Convoy chests on Wave 3 cycle', () => {
    const w3 = getWaveScript(3, 0);
    const chests = w3.events.filter((ev) => ev.type === 'chest');
    expect(chests.length).toBeGreaterThanOrEqual(3);
  });

  it('activates revenge shots at Heat 3+ and early boss Phase 2 at Heat 4+', () => {
    expect(hasRevengeShotModifier(2)).toBe(false);
    expect(hasRevengeShotModifier(3)).toBe(true);
    expect(getBossPhaseTwoThreshold(3)).toBe(0.5);
    expect(getBossPhaseTwoThreshold(4)).toBe(0.6);
  });
});
