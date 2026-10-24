/**
 * Local Storage Persistence Layer for RasanyaChips Prototype
 * SOT COMPLIANCE:
 * - Mock data is clearly marked as "DATA CONTOH"
 * - Default low stock threshold = 10
 */

const STORAGE_KEYS = {
  CATEGORIES: 'rasanyachips_categories_v1',
  PRODUCTS: 'rasanyachips_products_v1',
  STOCK_LOGS: 'rasanyachips_stock_logs_v1',
  TRANSACTIONS: 'rasanyachips_transactions_v1',
  USERS: 'rasanyachips_users_v1',
  CURRENT_USER: 'rasanyachips_auth_v1',
  SETTINGS: 'rasanyachips_settings_v1',
};

// Initial Seed Data (Contoh Data Prototipe)
const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Keripik Singkong', description: 'Olahan singkong pilihan dengan aneka bumbu gurih & pedas', createdAt: '2026-03-01T08:00:00Z' },
  { id: 'cat-2', name: 'Keripik Pisang', description: 'Keripik pisang renyah manis dan lumer beraneka rasa', createdAt: '2026-03-01T08:15:00Z' },
  { id: 'cat-3', name: 'Keripik Tempe', description: 'Keripik tempe gurih khas dengan bumbu rempah tradisional', createdAt: '2026-03-01T08:30:00Z' },
  { id: 'cat-4', name: 'Keripik Umbi & Buah', description: 'Keripik ubi ungu, talas, dan varian buah segar', createdAt: '2026-03-01T08:45:00Z' }
];

const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Keripik Singkong Balado Merah',
    categoryId: 'cat-1',
    price: 18000,
    stock: 35,
    minStock: 10,
    status: 'active', // 'active' | 'inactive'
    description: 'Rasa pedas manis khas balado Minang dengan daun jeruk segar.',
    imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:00:00Z'
  },
  {
    id: 'prod-2',
    name: 'Keripik Singkong Keju Bakar',
    categoryId: 'cat-1',
    price: 20000,
    stock: 8, // Stok menipis (< 10)
    minStock: 10,
    status: 'active',
    description: 'Gurih creamy dengan taburan keju panggang aromatik.',
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:10:00Z'
  },
  {
    id: 'prod-3',
    name: 'Keripik Pisang Cokelat Lumer',
    categoryId: 'cat-2',
    price: 22000,
    stock: 24,
    minStock: 10,
    status: 'active',
    description: 'Pisang kepok iris tipis berlapis saus dark cokelat lezat.',
    imageUrl: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:20:00Z'
  },
  {
    id: 'prod-4',
    name: 'Keripik Pisang Karamel Wijen',
    categoryId: 'cat-2',
    price: 19000,
    stock: 3, // Sangat menipis (< 10)
    minStock: 10,
    status: 'active',
    description: 'Manis legit gula aren berpadu aroma wijen sangrai.',
    imageUrl: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:30:00Z'
  },
  {
    id: 'prod-5',
    name: 'Keripik Tempe Daun Jeruk',
    categoryId: 'cat-3',
    price: 16000,
    stock: 40,
    minStock: 10,
    status: 'active',
    description: 'Tempe kedelai renyah non-kolesterol gurih wangi daun jeruk.',
    imageUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:40:00Z'
  },
  {
    id: 'prod-6',
    name: 'Keripik Ubi Ungu Crispy',
    categoryId: 'cat-4',
    price: 21000,
    stock: 0, // Stok habis
    minStock: 10,
    status: 'inactive', // Dinonaktifkan sementara
    description: 'Ubi ungu organik renyah kaya antioksidan tanpa pemanis buatan.',
    imageUrl: 'https://images.unsplash.com/photo-1596463059283-da257325bee8?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-03-01T09:50:00Z'
  }
];

const INITIAL_STOCK_LOGS = [
  {
    id: 'log-1',
    productId: 'prod-1',
    productName: 'Keripik Singkong Balado Merah',
    type: 'in', // 'in' | 'out' | 'initial' | 'sale'
    quantity: 40,
    previousStock: 0,
    currentStock: 40,
    reason: 'Stok awal produksi toko',
    operatorName: 'Raihan (Admin)',
    createdAt: '2026-03-01T09:00:00Z'
  },
  {
    id: 'log-2',
    productId: 'prod-1',
    productName: 'Keripik Singkong Balado Merah',
    type: 'sale',
    quantity: -5,
    previousStock: 40,
    currentStock: 35,
    reason: 'Penjualan TRX-20260302-001',
    operatorName: 'Sistem POS',
    createdAt: '2026-03-02T10:15:00Z'
  },
  {
    id: 'log-3',
    productId: 'prod-2',
    productName: 'Keripik Singkong Keju Bakar',
    type: 'initial',
    quantity: 15,
    previousStock: 0,
    currentStock: 15,
    reason: 'Stok awal produksi',
    operatorName: 'Raihan (Admin)',
    createdAt: '2026-03-01T09:10:00Z'
  },
  {
    id: 'log-4',
    productId: 'prod-2',
    productName: 'Keripik Singkong Keju Bakar',
    type: 'sale',
    quantity: -7,
    previousStock: 15,
    currentStock: 8,
    reason: 'Penjualan TRX-20260302-002',
    operatorName: 'Sistem POS',
    createdAt: '2026-03-02T11:45:00Z'
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: 'TRX-20260302-001',
    createdAt: '2026-03-02T10:15:00Z',
    items: [
      {
        productId: 'prod-1',
        productName: 'Keripik Singkong Balado Merah',
        price: 18000,
        quantity: 5,
        subtotal: 90000
      }
    ],
    totalAmount: 90000,
    paymentMethod: 'Tunai', // 'Tunai' | 'Transfer Bank' | 'QRIS'
    cashReceived: 100000,
    cashChange: 10000,
    cashierName: 'Raihan (Admin)',
    status: 'success'
  },
  {
    id: 'TRX-20260302-002',
    createdAt: '2026-03-02T11:45:00Z',
    items: [
      {
        productId: 'prod-2',
        productName: 'Keripik Singkong Keju Bakar',
        price: 20000,
        quantity: 7,
        subtotal: 140000
      }
    ],
    totalAmount: 140000,
    paymentMethod: 'QRIS',
    cashReceived: 140000,
    cashChange: 0,
    cashierName: 'Raihan (Admin)',
    status: 'success'
  }
];

const INITIAL_USERS = [
  {
    id: 'usr-1',
    username: 'admin',
    name: 'Raihan Admin',
    role: 'Admin Utama',
    email: 'admin@rasanyachips.com',
    createdAt: '2026-03-01T00:00:00Z'
  },
  {
    id: 'usr-2',
    username: 'kasir1',
    name: 'Siti Kasir',
    role: 'Kasir',
    email: 'kasir@rasanyachips.com',
    createdAt: '2026-03-01T00:00:00Z'
  }
];

const INITIAL_SETTINGS = {
  storeName: 'Toko Keripik RasanyaChips',
  address: 'Jl. Raya Cipanas No. 45, Cianjur, Jawa Barat',
  phone: '0812-3456-7890',
  defaultLowStockThreshold: 10,
  currency: 'IDR'
};

// Safe Storage Helper
export const storage = {
  get: (key, defaultValue) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error(`Error reading ${key} from localStorage:`, e);
      return defaultValue;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error saving ${key} to localStorage:`, e);
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`Error removing ${key} from localStorage:`, e);
    }
  }
};

// Initialize Storage with sample mock data if empty
export const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    storage.set(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    storage.set(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.STOCK_LOGS)) {
    storage.set(STORAGE_KEYS.STOCK_LOGS, INITIAL_STOCK_LOGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    storage.set(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    storage.set(STORAGE_KEYS.USERS, INITIAL_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    storage.set(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }
  // Default login session if none exists
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
    storage.set(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
  }
};

export { STORAGE_KEYS };
