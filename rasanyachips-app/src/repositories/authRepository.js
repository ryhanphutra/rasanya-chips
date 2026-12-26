import { api, setCsrfToken } from '../services/api';

export const authRepository = {
  fetchMe: async () => {
    const res = await api.get('/auth/me');
    if (res.data?.csrfToken) {
      setCsrfToken(res.data.csrfToken);
    }
    return res.data?.user || null;
  },

  register: async (payload) => {
    const res = await api.post('/auth/register', payload);
    if (res.data?.csrfToken) {
      setCsrfToken(res.data.csrfToken);
    }
    return res.data?.user;
  },

  login: async ({ identifier, username, email, password }) => {
    const res = await api.post('/auth/login', {
      identifier: identifier || email || username || '',
      password,
    });
    if (res.data?.csrfToken) {
      setCsrfToken(res.data.csrfToken);
    }
    return res.data?.user;
  },

  logout: async () => {
    const res = await api.post('/auth/logout');
    if (res.data?.csrfToken) {
      setCsrfToken(res.data.csrfToken);
    }
    return true;
  },

  updateProfile: async (payload) => {
    const res = await api.put('/auth/profile', payload);
    return res.data?.user;
  },

  getAddresses: async () => {
    const res = await api.get('/addresses');
    return res.data || [];
  },

  createAddress: async (payload) => {
    const res = await api.post('/addresses', payload);
    return res.data;
  },

  updateAddress: async (id, payload) => {
    const res = await api.put(`/addresses/${id}`, payload);
    return res.data;
  },

  deleteAddress: async (id) => {
    await api.delete(`/addresses/${id}`);
    return true;
  },

  // Admin User Management
  getUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data || [];
  },

  getUserDetail: async (id) => {
    const res = await api.get(`/admin/users/${id}`);
    return res.data;
  },

  createUser: async (payload) => {
    const res = await api.post('/admin/users', payload);
    return res.data;
  },

  updateUser: async (id, payload) => {
    const res = await api.patch(`/admin/users/${id}`, payload);
    return res.data;
  },

  deleteUser: async (id) => {
    const res = await api.delete(`/admin/users/${id}`);
    return res.data;
  },
};
