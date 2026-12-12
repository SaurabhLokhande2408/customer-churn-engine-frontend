const rawEnvUrl =
  import.meta.env.NEXT_PUBLIC_API_URL ||
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '';

const DEFAULT_LOCAL_API_URL = 'http://127.0.0.1:8000';

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}

function resolveApiBaseUrl() {
  const candidate = (rawEnvUrl || DEFAULT_LOCAL_API_URL).trim().replace(/\/+$/, '');

  // Guard against a stale localhost fallback when running on a deployed non-localhost origin
  if (
    typeof window !== 'undefined' &&
    window.location?.hostname &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    isLocalhostUrl(candidate)
  ) {
    console.warn(
      `[config] API_BASE_URL resolved to "${candidate}" on non-localhost origin "${window.location.hostname}". Set NEXT_PUBLIC_API_URL or VITE_API_URL in your deployment environment.`
    );
  }

  return candidate;
}

export const API_BASE_URL = resolveApiBaseUrl();

export const WS_BASE_URL = API_BASE_URL
  .replace(/^https:/i, 'wss:')
  .replace(/^http:/i, 'ws:');
