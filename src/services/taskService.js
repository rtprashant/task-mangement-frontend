import api from './api';

export const taskService = {
  list: async (params) => {
    const { data } = await api.get('/tasks', { params });
    return data.data;
  },

  get: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data.task;
  },

  create: async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data.task;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data.data.task;
  },
};
