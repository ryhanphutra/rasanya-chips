import { api } from '../services/api';

export const reportRepository = {
  getAdminDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  getSalesReport: async ({ startDate, endDate } = {}) => {
    const qs = new URLSearchParams();
    if (startDate) qs.set('startDate', startDate);
    if (endDate) qs.set('endDate', endDate);
    const query = qs.toString();
    const res = await api.get(`/admin/reports${query ? `?${query}` : ''}`);
    return res.data;
  },
};
