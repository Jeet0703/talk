import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('metralens_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('metralens_token');
      localStorage.removeItem('metralens_user');
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error, fallback = 'Unable to connect to METRALENS backend service.') {
  if (!error) return fallback;
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return 'Backend API is currently unreachable. Start the Spring Boot server on port 8080 to load live data.';
  }
  const data = error.response.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(', ');
  }
  return fallback;
}

export default apiClient;
