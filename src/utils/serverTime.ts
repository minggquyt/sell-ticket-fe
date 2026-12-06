const OFFSET_STORAGE_KEY = 'nhip_server_time_offset_ms';

let serverOffsetMs = (() => {
  try {
    const raw = localStorage.getItem(OFFSET_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
})();

/**
 * Syncs client-to-server clock offset from an ISO serverTime string.
 * offset = serverMs - clientMs
 */
export function syncServerTime(serverTime?: string | null): number {
  if (!serverTime) return serverOffsetMs;
  const serverMs = Date.parse(serverTime);
  if (!Number.isFinite(serverMs)) return serverOffsetMs;

  serverOffsetMs = serverMs - Date.now();
  try {
    localStorage.setItem(OFFSET_STORAGE_KEY, String(serverOffsetMs));
  } catch {
    // Ignore storage errors
  }
  return serverOffsetMs;
}

export function getServerOffsetMs(): number {
  return serverOffsetMs;
}

/**
 * Returns current epoch timestamp in ms adjusted by the synced server offset.
 */
export function getServerNowMs(): number {
  return Date.now() + serverOffsetMs;
}

export function clearServerTimeOffset(): void {
  serverOffsetMs = 0;
  try {
    localStorage.removeItem(OFFSET_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Decodes JWT `exp` claim (in milliseconds) without external dependencies.
 */
export function getJwtExpirationMs(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload) as { exp?: number };
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return null;
    }
    return payload.exp * 1000;
  } catch {
    return null;
  }
}

/**
 * Returns remaining milliseconds before token expiration relative to server clock.
 */
export function getTokenRemainingMs(token: string): number | null {
  const expMs = getJwtExpirationMs(token);
  if (expMs === null) return null;
  return expMs - getServerNowMs();
}
