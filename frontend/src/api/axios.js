import axios from 'axios';
import { API_BASE_URL, WS_BASE_URL } from '../lib/config';

export { API_BASE_URL, WS_BASE_URL };

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a clean, user-facing error object from an Axios error or generic exception.
 */
export function extractApiError(error) {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response;
      const detail =
        (typeof data?.detail === 'string' && data.detail) ||
        (typeof data?.message === 'string' && data.message) ||
        `Request failed with status ${status}`;
      return {
        status,
        message: detail,
        isNetworkError: false,
      };
    }

    if (error.request) {
      return {
        status: null,
        message: `Cannot reach backend server at ${API_BASE_URL}.`,
        isNetworkError: true,
      };
    }
  }

  return {
    status: null,
    message: error?.message || 'An unexpected error occurred.',
    isNetworkError: false,
  };
}

export default apiClient;
