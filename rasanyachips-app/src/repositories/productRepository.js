import { storage, STORAGE_KEYS } from '../services/storage';

export const productRepository = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.PRODUCTS, []);
  },

  getById: (id) => {
    const list = productRepository.getAll();
    return list.find((p) => p.id === id) || null;
  },

  create: (data, operatorName = 'Admin') => {
    // Validasi
    if (!data.name || !data.name.trim()) {
      throw new Error('Nama produk tidak boleh kosong.');
    }
    if (!data.categoryId) {
      throw new Error('Kategori produk harus dipilih.');
    }
    const price = Number(data.price);
    if (isNaN(price) || price < 0) {
      throw new Error('Harga produk tidak boleh bernilai negatif (BR-01).');
    }
    const initialStock = Number(data.stock || 0);
    if (isNaN(initialStock) || initialStock < 0) {
      throw new Error('Jumlah stok tidak boleh bernilai negatif (BR-02).');
    }
    const minStock = Number(data.minStock || 10);
    if (isNaN(minStock) || minStock < 0) {
      throw new Error('Ambang batas stok tidak boleh negatif.');
    }

    const list = productRepository.getAll();
    const newProduct = {
      id: `prod-${Date.now()}`,
      name: data.name.trim(),
      categoryId: data.categoryId,
      price: price,
      stock: initialStock,
      minStock: minStock,
      status: data.status || 'active', // 'active' | 'inactive'
      description: data.description ? data.description.trim() : '',
      imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
      createdAt: new Date().toISOString()
    };

    list.unshift(newProduct);
    storage.set(STORAGE_KEYS.PRODUCTS, list);

    // BR-06: Catat riwayat stok awal bila ada
    if (initialStock > 0) {
      const logs = storage.get(STORAGE_KEYS.STOCK_LOGS, []);
      logs.unshift({
        id: `log-${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        type: 'initial',
        quantity: initialStock,
        previousStock: 0,
        currentStock: initialStock,
        reason: 'Pencatatan stok awal saat produk dibuat',
        operatorName: operatorName,
        createdAt: new Date().toISOString()
      });
      storage.set(STORAGE_KEYS.STOCK_LOGS, logs);
    }

    return newProduct;
  },

  update: (id, data) => {
    if (!data.name || !data.name.trim()) {
      throw new Error('Nama produk tidak boleh kosong.');
    }
    if (!data.categoryId) {
      throw new Error('Kategori produk harus dipilih.');
    }
    const price = Number(data.price);
    if (isNaN(price) || price < 0) {
      throw new Error('Harga produk tidak boleh bernilai negatif (BR-01).');
    }
    const minStock = Number(data.minStock || 10);
    if (isNaN(minStock) || minStock < 0) {
      throw new Error('Ambang batas stok tidak boleh negatif.');
    }

    const list = productRepository.getAll();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error('Produk tidak ditemukan.');
    }

    list[index] = {
      ...list[index],
      name: data.name.trim(),
      categoryId: data.categoryId,
      price: price,
      minStock: minStock,
      status: data.status || list[index].status,
      description: data.description ? data.description.trim() : list[index].description,
      imageUrl: data.imageUrl || list[index].imageUrl,
      updatedAt: new Date().toISOString()
    };

    storage.set(STORAGE_KEYS.PRODUCTS, list);
    return list[index];
  },

  delete: (id) => {
    // BR-07: Periksa apakah produk memiliki riwayat transaksi
    const transactions = storage.get(STORAGE_KEYS.TRANSACTIONS, []);
    const hasTransactions = transactions.some((trx) =>
      trx.items.some((item) => item.productId === id)
    );

    if (hasTransactions) {
      // Tidak boleh hapus permanen agar integritas historis laporan terjaga
      // Alihkan menjadi status 'inactive' (diarsipkan)
      const list = productRepository.getAll();
      const index = list.findIndex((p) => p.id === id);
      if (index !== -1) {
        list[index].status = 'inactive';
        list[index].isArchived = true;
        storage.set(STORAGE_KEYS.PRODUCTS, list);
      }
      return {
        success: true,
        archived: true,
        message: 'Produk memiliki riwayat transaksi, sehingga dinonaktifkan (diarsipkan) untuk menjaga integritas laporan historis.'
      };
    }

    const list = productRepository.getAll();
    const filtered = list.filter((p) => p.id !== id);
    storage.set(STORAGE_KEYS.PRODUCTS, filtered);
    return {
      success: true,
      archived: false,
      message: 'Produk berhasil dihapus.'
    };
  }
};
