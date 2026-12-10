import apiClient, { API_BASE_URL } from './axios';

export async function getRecentLogs(limit = 200) {
  const { data } = await apiClient.get('/api/logs', {
    params: { limit },
  });
  return data;
}

export function getLogsWebSocketUrl() {
  const wsBase = API_BASE_URL.replace(/^http/i, 'ws');
  return `${wsBase}/ws/logs`;
}
