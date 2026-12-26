import { api } from '../services/api';

export const cartRepository = {
  getCart: async () => {
    const res = await api.get('/cart');
    return res.data;
  },

  addItem: async (productId, quantity = 1) => {
    const res = await api.post('/cart/items', { productId, quantity });
    return res.data;
  },

  updateItem: async (productId, quantity) => {
    const res = await api.put(`/cart/items/${productId}`, { quantity });
    return res.data;
  },

  removeItem: async (productId) => {
    const res = await api.delete(`/cart/items/${productId}`);
    return res.data;
  },

  clearCart: async () => {
    const res = await api.delete('/cart');
    return res.data;
  },
};
