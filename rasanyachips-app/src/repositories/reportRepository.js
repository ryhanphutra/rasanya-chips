import { storage, STORAGE_KEYS } from '../services/storage';

export const reportRepository = {
  getDashboardMetrics: () => {
    const products = storage.get(STORAGE_KEYS.PRODUCTS, []);
    const categories = storage.get(STORAGE_KEYS.CATEGORIES, []);
    const transactions = storage.get(STORAGE_KEYS.TRANSACTIONS, []);

    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.status === 'active').length;
    const totalCategories = categories.length;

    // Produk stok menipis (<= minStock atau <= 10)
    const lowStockCount = products.filter(
      (p) => p.status === 'active' && p.stock <= (p.minStock ?? 10)
    ).length;

    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, trx) => sum + (Number(trx.totalAmount) || 0), 0);

    // Hitung penjualan hari ini
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayTransactions = transactions.filter(
      (trx) => trx.createdAt && trx.createdAt.slice(0, 10) === todayStr
    );
    const todayRevenue = todayTransactions.reduce((sum, trx) => sum + (Number(trx.totalAmount) || 0), 0);

    return {
      totalProducts,
      activeProducts,
      totalCategories,
      lowStockCount,
      totalTransactions,
      totalRevenue,
      todayRevenue,
      todayTransactionsCount: todayTransactions.length
    };
  },

  getSalesReport: ({ startDate, endDate }) => {
    const transactions = storage.get(STORAGE_KEYS.TRANSACTIONS, []);

    const filtered = transactions.filter((trx) => {
      if (!trx.createdAt) return false;
      const trxDate = trx.createdAt.slice(0, 10);
      if (startDate && trxDate < startDate) return false;
      if (endDate && trxDate > endDate) return false;
      return true;
    });

    const totalRevenue = filtered.reduce((sum, trx) => sum + (Number(trx.totalAmount) || 0), 0);
    const totalTransactions = filtered.length;

    // Hitung produk terlaris pada periode
    const productSalesMap = {};
    for (const trx of filtered) {
      if (Array.isArray(trx.items)) {
        for (const item of trx.items) {
          if (!productSalesMap[item.productId]) {
            productSalesMap[item.productId] = {
              productId: item.productId,
              productName: item.productName,
              totalQuantity: 0,
              totalRevenue: 0
            };
          }
          productSalesMap[item.productId].totalQuantity += Number(item.quantity) || 0;
          productSalesMap[item.productId].totalRevenue += Number(item.subtotal) || 0;
        }
      }
    }

    const topSellingProducts = Object.values(productSalesMap).sort(
      (a, b) => b.totalQuantity - a.totalQuantity
    );

    // Kelompokkan pendapatan berdasarkan tanggal untuk visualisasi grafik
    const dailyMap = {};
    for (const trx of filtered) {
      const dateKey = trx.createdAt.slice(0, 10);
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = { date: dateKey, total: 0, count: 0 };
      }
      dailyMap[dateKey].total += Number(trx.totalAmount) || 0;
      dailyMap[dateKey].count += 1;
    }

    const chartData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

    return {
      transactions: filtered,
      totalRevenue,
      totalTransactions,
      topSellingProducts,
      chartData
    };
  }
};
