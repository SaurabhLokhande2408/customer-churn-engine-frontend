import apiClient, { API_BASE_URL } from './axios';

/**
 * Explicitly closes the active backend session, stopping any running jobs
 * and resetting server-side artifacts and logs to idle.
 */
export async function closeBackendSession() {
  const { data } = await apiClient.post('/api/session/close');
  return data;
}

/**
 * Sends a fire-and-forget session close beacon during browser tab/window unload.
 * Uses a text/plain Blob so the browser does not trigger a CORS preflight
 * that would be cancelled on page teardown, with a keepalive fetch fallback.
 */
export function sendCloseSessionBeacon() {
  const url = `${API_BASE_URL}/api/session/close`;

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const payload = new Blob([], { type: 'text/plain' });
      const queued = navigator.sendBeacon(url, payload);
      if (queued) return true;
    } catch {
      // Fall through to keepalive fetch fallback
    }
  }

  if (typeof fetch === 'function') {
    try {
      fetch(url, {
        method: 'POST',
        keepalive: true,
      }).catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  return false;
}
