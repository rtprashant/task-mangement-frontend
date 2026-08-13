import api from './api';

export const userService = {
  list: async (params) => {
    const { data } = await api.get('/auth/users', { params });
    return data.data.users;
  },

  create: async (payload) => {
    const { data } = await api.post('/auth/users', payload);
    return data.data;
  },

  update: async (userId, payload) => {
    const { data } = await api.put(`/auth/users/${userId}`, payload);
    return data.data;
  },

  remove: async (userId) => {
    const { data } = await api.delete(`/auth/users/${userId}`);
    return data.data;
  },
};
