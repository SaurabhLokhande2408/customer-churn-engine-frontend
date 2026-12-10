import axios from 'axios';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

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
        message: `Cannot reach backend server at ${API_BASE_URL}. Ensure FastAPI is running.`,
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
