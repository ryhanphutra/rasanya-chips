import { storage, STORAGE_KEYS } from '../services/storage';

export const authRepository = {
  getCurrentUser: () => {
    return storage.get(STORAGE_KEYS.CURRENT_USER, null);
  },

  login: ({ username, password }) => {
    const trimmedUsername = username ? username.trim() : '';
    if (!trimmedUsername) {
      throw new Error('Username wajib diisi.');
    }
    if (!password) {
      throw new Error('Kata sandi wajib diisi.');
    }

    const users = storage.get(STORAGE_KEYS.USERS, []);
    // Untuk prototipe lokal, cek kecocokan username
    const found = users.find((u) => u.username.toLowerCase() === trimmedUsername.toLowerCase());

    if (!found) {
      throw new Error('Username atau kata sandi tidak sesuai.');
    }

    storage.set(STORAGE_KEYS.CURRENT_USER, found);
    return found;
  },

  logout: () => {
    storage.remove(STORAGE_KEYS.CURRENT_USER);
  },

  getUsers: () => {
    return storage.get(STORAGE_KEYS.USERS, []);
  },

  createUser: (data) => {
    if (!data.username || !data.username.trim()) {
      throw new Error('Username tidak boleh kosong.');
    }
    if (!data.name || !data.name.trim()) {
      throw new Error('Nama lengkap tidak boleh kosong.');
    }

    const users = storage.get(STORAGE_KEYS.USERS, []);
    const exists = users.some(
      (u) => u.username.toLowerCase() === data.username.trim().toLowerCase()
    );
    if (exists) {
      throw new Error('Username sudah digunakan.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      username: data.username.trim(),
      name: data.name.trim(),
      role: data.role || 'Admin',
      email: data.email ? data.email.trim() : '',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    storage.set(STORAGE_KEYS.USERS, users);
    return newUser;
  },

  deleteUser: (id) => {
    const currentUser = authRepository.getCurrentUser();
    if (currentUser && currentUser.id === id) {
      throw new Error('Tidak dapat menghapus akun yang sedang aktif digunakan.');
    }

    const users = storage.get(STORAGE_KEYS.USERS, []);
    if (users.length <= 1) {
      throw new Error('Minimal harus ada 1 akun pengguna di dalam sistem.');
    }

    const filtered = users.filter((u) => u.id !== id);
    storage.set(STORAGE_KEYS.USERS, filtered);
    return true;
  }
};
