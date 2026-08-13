import api from './api';

export const projectService = {
  list: async (params) => {
    const { data } = await api.get('/projects', { params });
    return data.data;
  },

  get: async (id) => {
    const { data } = await api.get(`/projects/${id}`);
    return data.data.project;
  },

  create: async (payload) => {
    const { data } = await api.post('/projects', payload);
    return data.data.project;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data.data.project;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/projects/${id}`);
    return data.data.project;
  },
};
