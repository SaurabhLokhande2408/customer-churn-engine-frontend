import apiClient from './axios';

export async function startTraining() {
  const { data } = await apiClient.post('/api/training/start');
  return data;
}

export async function getTrainingStatus() {
  const { data } = await apiClient.get('/api/training/status');
  return data;
}
