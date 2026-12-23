export const APP_VERSION = '2.7.0';

function parseSemver(ver: string): [number, number, number] | null {
  const cleaned = ver.trim().replace(/^v/i, '');
  const parts = cleaned.split('.');
  if (parts.length !== 3) return null;
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return [nums[0], nums[1], nums[2]];
}

/**
 * Returns true if remote semantic version is strictly newer than current.
 */
export function isNewerVersion(remote: string, current: string): boolean {
  const r = parseSemver(remote);
  const c = parseSemver(current);
  if (!r || !c) return false;
  if (r[0] !== c[0]) return r[0] > c[0];
  if (r[1] !== c[1]) return r[1] > c[1];
  return r[2] > c[2];
}

export async function checkForRemoteUpdate(
  currentVersion: string = APP_VERSION,
  fetchFn: typeof fetch = fetch
): Promise<string | null> {
  try {
    const res = await fetchFn(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: unknown };
    if (typeof data?.version !== 'string') return null;
    return isNewerVersion(data.version, currentVersion) ? data.version.trim().replace(/^v/i, '') : null;
  } catch {
    // Offline or restricted WebView: allow playing cached build
    return null;
  }
}

export async function applyHardUpdate(
  waitingWorker: ServiceWorker | null,
  targetVersion?: string
): Promise<void> {
  try {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // Continue to reload even if cache cleanup fails
  }
  const url = new URL(window.location.href);
  if (targetVersion) {
    url.searchParams.set('v', targetVersion);
  }
  url.searchParams.set('_ota', String(Date.now()));
  window.location.replace(url.toString());
}
