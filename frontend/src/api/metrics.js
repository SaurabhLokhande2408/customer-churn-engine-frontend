import apiClient from './axios';

export async function getMetrics() {
  const { data } = await apiClient.get('/api/metrics');
  return data;
}
