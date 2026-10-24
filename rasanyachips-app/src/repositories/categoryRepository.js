import { storage, STORAGE_KEYS } from '../services/storage';

export const categoryRepository = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.CATEGORIES, []);
  },

  getById: (id) => {
    const list = categoryRepository.getAll();
    return list.find((cat) => cat.id === id) || null;
  },

  create: (data) => {
    if (!data.name || !data.name.trim()) {
      throw new Error('Nama kategori tidak boleh kosong.');
    }
    const list = categoryRepository.getAll();
    const newCategory = {
      id: `cat-${Date.now()}`,
      name: data.name.trim(),
      description: data.description ? data.description.trim() : '',
      createdAt: new Date().toISOString()
    };
    list.unshift(newCategory);
    storage.set(STORAGE_KEYS.CATEGORIES, list);
    return newCategory;
  },

  update: (id, data) => {
    if (!data.name || !data.name.trim()) {
      throw new Error('Nama kategori tidak boleh kosong.');
    }
    const list = categoryRepository.getAll();
    const index = list.findIndex((cat) => cat.id === id);
    if (index === -1) {
      throw new Error('Kategori tidak ditemukan.');
    }
    list[index] = {
      ...list[index],
      name: data.name.trim(),
      description: data.description ? data.description.trim() : list[index].description,
      updatedAt: new Date().toISOString()
    };
    storage.set(STORAGE_KEYS.CATEGORIES, list);
    return list[index];
  },

  delete: (id) => {
    // SOT Check: Cegah relasi rusak jika masih ada produk dalam kategori ini
    const products = storage.get(STORAGE_KEYS.PRODUCTS, []);
    const linkedProducts = products.filter((p) => p.categoryId === id);
    if (linkedProducts.length > 0) {
      throw new Error(`Kategori tidak dapat dihapus karena masih digunakan oleh ${linkedProducts.length} produk.`);
    }

    const list = categoryRepository.getAll();
    const filtered = list.filter((cat) => cat.id !== id);
    if (filtered.length === list.length) {
      throw new Error('Kategori tidak ditemukan.');
    }
    storage.set(STORAGE_KEYS.CATEGORIES, filtered);
    return true;
  }
};
