import { useCallback, useEffect, useRef, useState } from 'react';
import { getLogsWebSocketUrl, getRecentLogs } from '../api/logs';
import { extractApiError } from '../api/axios';

const MAX_RECONNECT_DELAY_MS = 10000;

/**
 * Finds how many leading lines of `incoming` already appear as a trailing suffix of `existing`
 * so the initial WebSocket snapshot does not duplicate lines loaded via REST.
 */
function mergeWithoutOverlap(existing, incoming) {
  if (existing.length === 0) return incoming;
  if (incoming.length === 0) return existing;

  const maxCheck = Math.min(existing.length, incoming.length);
  let overlap = 0;

  for (let k = maxCheck; k >= 1; k -= 1) {
    let matches = true;
    for (let i = 0; i < k; i += 1) {
      if (existing[existing.length - k + i] !== incoming[i]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      overlap = k;
      break;
    }
  }

  return existing.concat(incoming.slice(overlap));
}

function splitLogPayload(rawText) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/**
 * Combines REST initial log fetch (GET /api/logs) and real-time WebSocket streaming (/ws/logs)
 * with automatic reconnection and clean unmount teardown.
 */
export function useLogStream({ initialLimit = 200 } = {}) {
  const [logs, setLogs] = useState([]);
  const [available, setAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [restError, setRestError] = useState(null);
  const [wsStatus, setWsStatus] = useState('connecting'); // 'connecting' | 'connected' | 'reconnecting' | 'disconnected'

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const unmountedRef = useRef(false);
  const isFirstWsMessageRef = useRef(true);
  const connectWebSocketRef = useRef(null);

  const loadRecentLogs = useCallback(async (limit = initialLimit) => {
    setIsLoading(true);
    setRestError(null);
    try {
      const data = await getRecentLogs(limit);
      if (unmountedRef.current) return;
      setAvailable(Boolean(data?.available));
      const fetchedLogs = Array.isArray(data?.logs) ? data.logs : [];
      setLogs(fetchedLogs);
    } catch (err) {
      if (unmountedRef.current) return;
      const parsed = extractApiError(err);
      setRestError(parsed.message);
    } finally {
      if (!unmountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [initialLimit]);

  const cleanupSocket = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onerror = null;
      wsRef.current.onclose = null;
      if (
        wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING
      ) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }
  }, []);

  const connectWebSocket = useCallback(() => {
    if (unmountedRef.current) return;
    cleanupSocket();

    setWsStatus(reconnectAttemptsRef.current > 0 ? 'reconnecting' : 'connecting');
    isFirstWsMessageRef.current = true;

    try {
      const ws = new WebSocket(getLogsWebSocketUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmountedRef.current) return;
        reconnectAttemptsRef.current = 0;
        setWsStatus('connected');
      };

      ws.onmessage = (event) => {
        if (unmountedRef.current || typeof event.data !== 'string') return;
        const incomingLines = splitLogPayload(event.data);
        if (incomingLines.length === 0) return;

        setAvailable(true);
        const isInitialSnapshot = isFirstWsMessageRef.current;
        isFirstWsMessageRef.current = false;

        setLogs((prev) => {
          if (isInitialSnapshot) {
            return mergeWithoutOverlap(prev, incomingLines);
          }
          return prev.concat(incomingLines);
        });
      };

      ws.onerror = () => {
        // onclose handles reconnection scheduling cleanly
      };

      ws.onclose = () => {
        if (unmountedRef.current) return;
        const attempt = reconnectAttemptsRef.current;
        reconnectAttemptsRef.current += 1;
        const delay = Math.min(1000 * Math.pow(1.6, attempt), MAX_RECONNECT_DELAY_MS);
        setWsStatus('reconnecting');
        reconnectTimerRef.current = setTimeout(() => {
          if (!unmountedRef.current) {
            connectWebSocketRef.current?.();
          }
        }, delay);
      };
    } catch {
      setWsStatus('disconnected');
    }
  }, [cleanupSocket]);

  useEffect(() => {
    connectWebSocketRef.current = connectWebSocket;
  }, [connectWebSocket]);

  const reconnect = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    connectWebSocket();
  }, [connectWebSocket]);

  useEffect(() => {
    unmountedRef.current = false;
    loadRecentLogs(initialLimit);
    connectWebSocket();

    return () => {
      unmountedRef.current = true;
      cleanupSocket();
    };
  }, [loadRecentLogs, connectWebSocket, cleanupSocket, initialLimit]);

  const clearDisplay = useCallback(() => {
    setLogs([]);
  }, []);

  return {
    logs,
    available,
    isLoading,
    restError,
    wsStatus,
    loadRecentLogs,
    reconnect,
    clearDisplay,
  };
}
