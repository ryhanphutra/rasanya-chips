import { storage, STORAGE_KEYS } from '../services/storage';

export const stockRepository = {
  getLogs: (productId = null) => {
    const logs = storage.get(STORAGE_KEYS.STOCK_LOGS, []);
    if (productId) {
      return logs.filter((l) => l.productId === productId);
    }
    return logs;
  },

  adjustStock: ({ productId, adjustmentType, quantity, reason, operatorName = 'Admin' }) => {
    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      throw new Error('Jumlah stok harus berupa angka positif.');
    }
    if (!reason || !reason.trim()) {
      throw new Error('Alasan perubahan stok wajib diisi (BR-06).');
    }

    const products = storage.get(STORAGE_KEYS.PRODUCTS, []);
    const productIndex = products.findIndex((p) => p.id === productId);
    if (productIndex === -1) {
      throw new Error('Produk tidak ditemukan.');
    }

    const product = products[productIndex];
    const prevStock = Number(product.stock) || 0;
    let newStock = prevStock;

    if (adjustmentType === 'in') {
      newStock = prevStock + qty;
    } else if (adjustmentType === 'out') {
      if (prevStock - qty < 0) {
        throw new Error(`Stok tidak mencukupi untuk pengurangan. Stok saat ini: ${prevStock}, pengurangan: ${qty} (BR-02).`);
      }
      newStock = prevStock - qty;
    } else {
      throw new Error('Tipe penyesuaian stok tidak valid.');
    }

    // Update product stock
    products[productIndex].stock = newStock;
    storage.set(STORAGE_KEYS.PRODUCTS, products);

    // BR-06: Log movement
    const logs = storage.get(STORAGE_KEYS.STOCK_LOGS, []);
    const newLog = {
      id: `log-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      type: adjustmentType,
      quantity: adjustmentType === 'in' ? qty : -qty,
      previousStock: prevStock,
      currentStock: newStock,
      reason: reason.trim(),
      operatorName: operatorName,
      createdAt: new Date().toISOString()
    };
    logs.unshift(newLog);
    storage.set(STORAGE_KEYS.STOCK_LOGS, logs);

    return { product: products[productIndex], log: newLog };
  },

  getLowStockProducts: () => {
    const products = storage.get(STORAGE_KEYS.PRODUCTS, []);
    return products.filter((p) => p.status === 'active' && p.stock <= (p.minStock ?? 10));
  }
};
