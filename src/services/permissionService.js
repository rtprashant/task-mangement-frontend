import api from './api';

export const permissionService = {
  list: async () => {
    const { data } = await api.get('/rbac/permissions');
    return data.data.permissions;
  },
};
