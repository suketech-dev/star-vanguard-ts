export const APP_VERSION = '4.19.0';

export interface UpdateCheckResult {
  readonly version: string;
  readonly minVersion: string | null;
  readonly mandatory: boolean;
  readonly notes: string;
  readonly downloadUrl: string | null;
}

function parseSemver(ver: string): [number, number, number] | null {
  const cleaned = ver.trim().replace(/^v/i, '');
  const parts = cleaned.split('.');
  if (parts.length !== 3) return null;
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return [nums[0], nums[1], nums[2]];
}

function cleanSemver(ver: string): string {
  return ver.trim().replace(/^v/i, '');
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

/**
 * Returns true if current semantic version is strictly below minVersion.
 */
export function isBelowVersion(current: string, minVersion: string): boolean {
  return isNewerVersion(minVersion, current);
}

/**
 * Fetches /version.json (cache-busted) and evaluates whether an update is available
 * and whether it is mandatory (forceUpdate !== false OR current < minVersion).
 */
export async function checkForRemoteUpdateDetailed(
  currentVersion: string = APP_VERSION,
  fetchFn: typeof fetch = fetch
): Promise<UpdateCheckResult | null> {
  try {
    const res = await fetchFn(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      version?: unknown;
      minVersion?: unknown;
      forceUpdate?: unknown;
      notes?: unknown;
      downloadUrl?: unknown;
    };
    if (typeof data?.version !== 'string') return null;

    const remoteVer = cleanSemver(data.version);
    const minVer =
      typeof data.minVersion === 'string' && parseSemver(data.minVersion)
        ? cleanSemver(data.minVersion)
        : null;

    const hasNewer = isNewerVersion(remoteVer, currentVersion);
    const belowMin = minVer !== null && isBelowVersion(currentVersion, minVer);
    if (!hasNewer && !belowMin) return null;

    const mandatory = belowMin || data.forceUpdate !== false;
    const notes = typeof data.notes === 'string' ? data.notes.trim() : '';
    const rawUrl = typeof data.downloadUrl === 'string' ? data.downloadUrl.trim() : '';
    const downloadUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : null;

    return {
      version: remoteVer,
      minVersion: minVer,
      mandatory,
      notes,
      downloadUrl,
    };
  } catch {
    // Offline or restricted WebView: allow playing cached build
    return null;
  }
}

/**
 * Backward-compatible helper returning only the remote version string (or null).
 */
export async function checkForRemoteUpdate(
  currentVersion: string = APP_VERSION,
  fetchFn: typeof fetch = fetch
): Promise<string | null> {
  const result = await checkForRemoteUpdateDetailed(currentVersion, fetchFn);
  return result ? result.version : null;
}

/**
 * Promotes waiting ServiceWorker, clears all Cache Storage entries, and hard-reloads
 * into the latest OTA build (or opens downloadUrl if a native APK redirect is configured).
 */
export async function applyHardUpdate(
  waitingWorker: ServiceWorker | null,
  targetVersion?: string,
  downloadUrl?: string | null
): Promise<void> {
  if (downloadUrl && /^https?:\/\//i.test(downloadUrl)) {
    window.location.assign(downloadUrl);
    return;
  }

  try {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      if ('serviceWorker' in navigator) {
        await Promise.race([
          new Promise<void>((resolve) => {
            navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), {
              once: true,
            });
          }),
          new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
        ]);
      }
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // Continue to reload even if cache/SW cleanup fails
  }

  const url = new URL(window.location.href);
  if (targetVersion) {
    url.searchParams.set('v', targetVersion);
  }
  url.searchParams.set('_ota', String(Date.now()));
  window.location.replace(url.toString());
}
