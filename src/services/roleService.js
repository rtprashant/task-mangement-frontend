import api from './api';

export const roleService = {
  list: async () => {
    const { data } = await api.get('/rbac/roles');
    return data.data.roles;
  },

  get: async (roleId) => {
    const { data } = await api.get(`/rbac/roles/${roleId}`);
    return data.data.role;
  },

  getPermissions: async (roleId) => {
    const { data } = await api.get(`/rbac/roles/${roleId}/permissions`);
    return data.data.permissions;
  },

  create: async (payload) => {
    const { data } = await api.post('/rbac/roles', payload);
    return data.data;
  },

  update: async (roleId, payload) => {
    const { data } = await api.put(`/rbac/roles/${roleId}`, payload);
    return data.data;
  },

  remove: async (roleId) => {
    const { data } = await api.delete(`/rbac/roles/${roleId}`);
    return data.data;
  },
};
