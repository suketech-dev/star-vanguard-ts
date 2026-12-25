import { describe, expect, it } from 'vitest';
import { getWaveScript } from '../src/data/waves';

function totalNonChestEnemies(waveNum: number, heatLevel = 0, rng?: () => number): number {
  const s = getWaveScript(waveNum, heatLevel, rng);
  return s.events
    .filter((ev) => ev.type !== 'chest' && ev.type !== 'boss')
    .reduce((sum, ev) => sum + ev.count, 0);
}

describe('v4.6.0: Endless Loop Escalation & Randomized Swarms', () => {
  it('keeps Loop 0 baseline fair and escalates HP/speed continuously across high loops', () => {
    const w1 = getWaveScript(1);
    const w6 = getWaveScript(6);
    const w11 = getWaveScript(11);
    const w26 = getWaveScript(26);
    const w51 = getWaveScript(51);

    expect(w1.hpScale).toBeCloseTo(1.0);
    expect(w6.hpScale).toBeCloseTo(1.69, 2);
    expect(w11.hpScale).toBeCloseTo(2.46, 2);
    expect(w26.hpScale).toBeGreaterThan(w11.hpScale);
    expect(w51.hpScale).toBeGreaterThan(w26.hpScale);
    expect(getWaveScript(51, 5).speedScale).toBeLessThanOrEqual(2.55);
    expect(w26.subtitle).toContain('APEX');
  });

  it('spawns significantly more enemies on higher endless loops', () => {
    const detRng = () => 0.25;
    const c1 = totalNonChestEnemies(1, 0, detRng);
    const c6 = totalNonChestEnemies(6, 0, detRng);
    const c21 = totalNonChestEnemies(21, 0, detRng);
    expect(c6).toBeGreaterThan(c1);
    expect(c21).toBeGreaterThan(c6);
  });

  it('produces varied enemy squads when supplied different RNG sequences', () => {
    let a = 0.05;
    let b = 0.85;
    const sA = getWaveScript(12, 0, () => {
      a = (a + 0.17) % 1;
      return a;
    });
    const sB = getWaveScript(12, 0, () => {
      b = (b + 0.29) % 1;
      return b;
    });
    const sigA = sA.events.map((e) => `${e.type}:${e.pattern}:${e.count}`).join('|');
    const sigB = sB.events.map((e) => `${e.type}:${e.pattern}:${e.count}`).join('|');
    expect(sigA).not.toBe(sigB);
  });

  it('caps randomized minibosses per wave at 1 (plus at most 1 scripted)', () => {
    const s = getWaveScript(33, 5, () => 0.99);
    const minibosses = s.events.filter((e) => e.type === 'miniboss').length;
    expect(minibosses).toBeLessThanOrEqual(2);
  });
});
