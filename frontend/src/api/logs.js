import apiClient from './axios';
import { WS_BASE_URL } from '../lib/config';

export async function getRecentLogs(limit = 200) {
  const { data } = await apiClient.get('/api/logs', {
    params: { limit },
  });
  return data;
}

export function getLogsWebSocketUrl() {
  return `${WS_BASE_URL}/ws/logs`;
}
