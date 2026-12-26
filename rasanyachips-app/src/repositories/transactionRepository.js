import { api } from '../services/api';

export const transactionRepository = {
  createPosTransaction: async ({ items, paymentMethod, cashReceived = 0 }) => {
    const res = await api.post('/admin/pos/transactions', {
      items,
      paymentMethod,
      cashReceived,
    });
    return res.data;
  },
};
