import { useEffect, useRef } from 'react';

/**
 * Executes an async callback on a fixed interval only while `enabled` is true.
 * Prevents overlapping calls and automatically cleans up on unmount or disable.
 */
export function usePolling(callback, intervalMs = 2500, enabled = false) {
  const savedCallback = useRef(callback);
  const inFlightRef = useRef(false);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled || !intervalMs || intervalMs <= 0) {
      return undefined;
    }

    let cancelled = false;

    const tick = async () => {
      if (inFlightRef.current || cancelled) return;
      inFlightRef.current = true;
      try {
        await savedCallback.current();
      } finally {
        inFlightRef.current = false;
      }
    };

    const timerId = setInterval(tick, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timerId);
    };
  }, [enabled, intervalMs]);
}
