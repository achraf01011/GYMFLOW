import axios from 'axios';
import { dataMode } from '@/shared/config/dataMode';
import { clearAuthToken, getAuthToken } from '@/features/auth/services/authTokenStorage';

export const AUTH_UNAUTHORIZED_EVENT = 'gymflow:unauthorized';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = dataMode === 'api' ? getAuthToken() : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const requestPath = error.config?.url?.replace(/\/+$/, '') ?? '';
      const isCurrentUserRequest = requestPath.endsWith('/auth/me');

      if (isCurrentUserRequest || !getAuthToken()) {
        clearAuthToken();
        if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
      } else {
        try {
          await axiosInstance.get('/auth/me');
        } catch {
          // The /auth/me 401 handler clears an actually invalid session.
        }
      }
    }
    return Promise.reject(error);
  }
);
