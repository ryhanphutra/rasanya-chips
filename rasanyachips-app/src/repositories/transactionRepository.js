import { storage, STORAGE_KEYS } from '../services/storage';

export const transactionRepository = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.TRANSACTIONS, []);
  },

  getById: (id) => {
    const list = transactionRepository.getAll();
    return list.find((t) => t.id === id) || null;
  },

  create: ({ items, paymentMethod, cashReceived = 0, cashierName = 'Kasir' }) => {
    if (!items || items.length === 0) {
      throw new Error('Keranjang transaksi tidak boleh kosong.');
    }

    const products = storage.get(STORAGE_KEYS.PRODUCTS, []);
    const verifiedItems = [];
    let calculatedTotal = 0;

    // BR-03 & BR-08: Validasi ketersediaan stok & hitung total
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
      }

      if (product.status !== 'active') {
        throw new Error(`Produk "${product.name}" sedang nonaktif dan tidak dapat dijual (BR-03).`);
      }

      const qty = Number(item.quantity);
      if (isNaN(qty) || qty <= 0) {
        throw new Error(`Jumlah pembelian untuk "${product.name}" tidak valid.`);
      }

      if (product.stock < qty) {
        throw new Error(`Stok produk "${product.name}" tidak mencukupi (Tersedia: ${product.stock}, Diminta: ${qty}) (BR-03).`);
      }

      const subtotal = product.price * qty;
      calculatedTotal += subtotal;

      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: qty,
        subtotal: subtotal
      });
    }

    const numericCashReceived = Number(cashReceived) || calculatedTotal;
    if (paymentMethod === 'Tunai' && numericCashReceived < calculatedTotal) {
      throw new Error(`Uang tunai yang diterima (Rp ${numericCashReceived.toLocaleString('id-ID')}) kurang dari total belanja (Rp ${calculatedTotal.toLocaleString('id-ID')}).`);
    }

    const cashChange = paymentMethod === 'Tunai' ? numericCashReceived - calculatedTotal : 0;

    // Generate unique transaction ID
    const now = new Date();
    const dateCode = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const trxId = `TRX-${dateCode}-${randomSuffix}`;

    // BR-04: Kurangi stok dan simpan log perubahan stok
    const stockLogs = storage.get(STORAGE_KEYS.STOCK_LOGS, []);
    for (const item of verifiedItems) {
      const pIndex = products.findIndex((p) => p.id === item.productId);
      const prevStock = products[pIndex].stock;
      const newStock = prevStock - item.quantity;
      products[pIndex].stock = newStock;

      // BR-06: Catat riwayat pengurangan stok karena penjualan
      stockLogs.unshift({
        id: `log-${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.productName,
        type: 'sale',
        quantity: -item.quantity,
        previousStock: prevStock,
        currentStock: newStock,
        reason: `Penjualan pada transaksi ${trxId}`,
        operatorName: cashierName,
        createdAt: now.toISOString()
      });
    }

    // Simpan pembaruan produk dan log stok
    storage.set(STORAGE_KEYS.PRODUCTS, products);
    storage.set(STORAGE_KEYS.STOCK_LOGS, stockLogs);

    // Simpan transaksi
    const newTransaction = {
      id: trxId,
      createdAt: now.toISOString(),
      items: verifiedItems,
      totalAmount: calculatedTotal,
      paymentMethod: paymentMethod || 'Tunai',
      cashReceived: numericCashReceived,
      cashChange: cashChange,
      cashierName: cashierName,
      status: 'success'
    };

    const transactions = transactionRepository.getAll();
    transactions.unshift(newTransaction);
    storage.set(STORAGE_KEYS.TRANSACTIONS, transactions);

    return newTransaction;
  }
};
