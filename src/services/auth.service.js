import api from './api';
import { setAccessToken, clearAccessToken } from '../context/authTokenStore';

export const authService = {
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.data.accessToken);
    return data.data;
  },

  me: async () => {
    const { data } = await api.get('/auth/me');
    setAccessToken(data.data.accessToken);
    return data.data;
  },

  logout: async () => {
    try {
      await api.delete('/auth/logout');
    } finally {
      clearAccessToken();
    }
  },

  listUsers: async (params) => {
    const { data } = await api.get('/auth/users', { params });
    return data.data.users;
  },

  updateUser: async (userId, payload) => {
    const { data } = await api.put(`/auth/users/${userId}`, payload);
    return data.data;
  },

  deleteUser: async (userId) => {
    const { data } = await api.delete(`/auth/users/${userId}`);
    return data.data;
  },
};
