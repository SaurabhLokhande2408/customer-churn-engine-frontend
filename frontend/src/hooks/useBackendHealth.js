import { useCallback, useEffect, useRef, useState } from 'react';
import { getHealth } from '../api/health';
import { extractApiError } from '../api/axios';

/**
 * Monitors FastAPI backend connectivity via GET /api/health.
 */
export function useBackendHealth({ intervalMs = 30000 } = {}) {
  const [state, setState] = useState({
    isHealthy: false,
    status: 'checking', // 'checking' | 'healthy' | 'offline'
    message: 'Checking backend connectivity...',
    lastChecked: null,
    error: null,
    isChecking: true,
  });

  const isMountedRef = useRef(true);

  const checkHealth = useCallback(async () => {
    setState((prev) => ({ ...prev, isChecking: true }));
    try {
      const data = await getHealth();
      if (!isMountedRef.current) return false;
      const healthy = data?.status === 'healthy';
      setState({
        isHealthy: healthy,
        status: healthy ? 'healthy' : 'offline',
        message: data?.message || 'Backend responded.',
        lastChecked: new Date(),
        error: null,
        isChecking: false,
      });
      return healthy;
    } catch (err) {
      if (!isMountedRef.current) return false;
      const parsed = extractApiError(err);
      setState({
        isHealthy: false,
        status: 'offline',
        message: parsed.message,
        lastChecked: new Date(),
        error: parsed.message,
        isChecking: false,
      });
      return false;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    checkHealth();

    if (!intervalMs || intervalMs <= 0) {
      return () => {
        isMountedRef.current = false;
      };
    }

    const timer = setInterval(() => {
      checkHealth();
    }, intervalMs);

    return () => {
      isMountedRef.current = false;
      clearInterval(timer);
    };
  }, [checkHealth, intervalMs]);

  return {
    ...state,
    checkHealth,
  };
}
