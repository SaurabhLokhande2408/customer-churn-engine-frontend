import apiClient from './axios';

export async function getEnsembleArtifactStatus() {
  const { data } = await apiClient.get('/api/ensemble/artifacts');
  return data;
}

export async function startEnsemble() {
  const { data } = await apiClient.post('/api/ensemble/start');
  return data;
}

export async function getEnsembleStatus() {
  const { data } = await apiClient.get('/api/ensemble/status');
  return data;
}
