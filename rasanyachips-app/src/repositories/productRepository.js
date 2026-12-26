import { api } from '../services/api';

export const productRepository = {
  getAll: async (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.categoryId && params.categoryId !== 'all') qs.set('category_id', String(params.categoryId));
    if (params.sort) qs.set('sort', params.sort);
    if (params.includeInactive) qs.set('include_inactive', '1');
    const query = qs.toString();
    const res = await api.get(`/products${query ? `?${query}` : ''}`);
    return res.data || [];
  },

  getById: async (idOrSlug) => {
    const res = await api.get(`/products/${encodeURIComponent(idOrSlug)}`);
    return res.data;
  },

  create: async (data) => {
    const res = await api.post('/products', data);
    return res.data;
  },

  update: async (id, data) => {
    const res = await api.put(`/products/${id}`, data);
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(`/products/${id}`);
    return {
      success: true,
      archived: Boolean(res.data?.archived),
      message: res.message,
    };
  },

  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await api.upload('/upload/product-image', formData);
    return res.data?.imageUrl;
  },
};
