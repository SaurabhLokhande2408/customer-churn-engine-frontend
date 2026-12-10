import apiClient from './axios';

export async function getHealth() {
  const { data } = await apiClient.get('/api/health');
  return data;
}
