import { api } from '../services/api';

export const stockRepository = {
  getLogs: async (productId = null) => {
    const query = productId ? `?product_id=${encodeURIComponent(productId)}` : '';
    const res = await api.get(`/admin/stock/logs${query}`);
    return res.data || [];
  },

  adjustStock: async ({ productId, adjustmentType, quantity, reason }) => {
    const res = await api.post('/admin/stock/adjust', {
      productId,
      adjustmentType,
      quantity,
      reason,
    });
    return res.data;
  },
};
