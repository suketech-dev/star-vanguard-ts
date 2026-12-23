import { describe, expect, it } from 'vitest';
import {
  checkForRemoteUpdateDetailed,
  isBelowVersion,
  isNewerVersion,
} from '../src/systems/UpdateChecker';

function mockFetchJson(payload: unknown, ok = true): typeof fetch {
  return (async () =>
    ({
      ok,
      json: async () => payload,
    }) as Response) as typeof fetch;
}

describe('v4.2.0: Force Update System', () => {
  it('compares semantic versions accurately for newer and minVersion checks', () => {
    expect(isNewerVersion('4.2.0', '4.1.0')).toBe(true);
    expect(isNewerVersion('4.1.0', '4.1.0')).toBe(false);
    expect(isBelowVersion('4.0.9', '4.1.0')).toBe(true);
    expect(isBelowVersion('4.1.0', '4.1.0')).toBe(false);
  });

  it('enforces mandatory force update when current < minVersion even if forceUpdate is false', async () => {
    const res = await checkForRemoteUpdateDetailed(
      '4.0.0',
      mockFetchJson({
        version: '4.2.0',
        minVersion: '4.1.0',
        forceUpdate: false,
        notes: 'Critical security & balance patch',
      })
    );
    expect(res).toEqual({
      version: '4.2.0',
      minVersion: '4.1.0',
      mandatory: true,
      notes: 'Critical security & balance patch',
      downloadUrl: null,
    });
  });

  it('allows optional update when current >= minVersion and forceUpdate is false', async () => {
    const res = await checkForRemoteUpdateDetailed(
      '4.1.0',
      mockFetchJson({
        version: '4.2.0',
        minVersion: '4.1.0',
        forceUpdate: false,
        notes: 'Optional polish update',
        downloadUrl: 'https://star-vanguard-ts.vercel.app',
      })
    );
    expect(res).toEqual({
      version: '4.2.0',
      minVersion: '4.1.0',
      mandatory: false,
      notes: 'Optional polish update',
      downloadUrl: 'https://star-vanguard-ts.vercel.app',
    });
  });

  it('returns null when client is up to date or offline', async () => {
    const upToDate = await checkForRemoteUpdateDetailed(
      '4.2.0',
      mockFetchJson({ version: '4.2.0', minVersion: '4.1.0', forceUpdate: true })
    );
    expect(upToDate).toBeNull();

    const failed = await checkForRemoteUpdateDetailed('4.1.0', mockFetchJson({}, false));
    expect(failed).toBeNull();
  });
});
