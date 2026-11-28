import axios, { AxiosInstance } from 'axios';

/**
 * Determine API Base URL dynamically:
 * 1. import.meta.env.VITE_API_URL if configured (e.g. http://localhost:5000/api or https://api.domain.com/api)
 * 2. Fallback to '/api' for relative proxying in development or same-origin Nginx production
 */
const getBaseApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return '/api';
};

export const API_BASE_URL = getBaseApiUrl();

/**
 * Centralized Axios instance for all frontend-to-backend communication
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// Request Interceptor: Attach JWT bearer token if present
apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('stylestore_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // localStorage may be restricted in private browsing
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardized error parsing
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      // localStorage.removeItem('stylestore_token');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
