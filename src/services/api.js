import axios from 'axios';
import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
  notifyUnauthorized,
} from '../context/authTokenStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (
      originalRequest.url?.includes('/auth/refresh-token') ||
      originalRequest.url?.includes('/auth/login')
    ) {
      clearAccessToken();
      notifyUnauthorized();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = api
          .post('/auth/refresh-token', {})
          .then((res) => {
            const data = res.data.data;
            setAccessToken(data.accessToken);
            return data;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${getAccessToken()}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      notifyUnauthorized();
      return Promise.reject(refreshError);
    }
  }
);

export default api;
