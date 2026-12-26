import { api } from '../services/api';

export const orderRepository = {
  checkout: async (payload) => {
    const res = await api.post('/orders/checkout', payload);
    return res.data;
  },

  getMyOrders: async (status = 'all') => {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/orders${query}`);
    return res.data || [];
  },

  getById: async (id) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  confirmPayment: async (id) => {
    const res = await api.post(`/orders/${id}/confirm-payment`);
    return res.data;
  },

  completeOrder: async (id) => {
    const res = await api.post(`/orders/${id}/complete`);
    return res.data;
  },

  cancelMyOrder: async (id) => {
    const res = await api.post(`/orders/${id}/cancel`);
    return res.data;
  },

  // Admin Order Management
  getAdminOrders: async (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.source && params.source !== 'all') qs.set('source', params.source);
    if (params.search) qs.set('search', params.search);
    const query = qs.toString();
    const res = await api.get(`/admin/orders${query ? `?${query}` : ''}`);
    return res.data || [];
  },

  updateOrderStatus: async (id, payload) => {
    const res = await api.patch(`/admin/orders/${id}/status`, payload);
    return res.data;
  },
};
