import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Trash2,
  Shield,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { authRepository } from '../repositories/authRepository';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Card } from '../components/common/Card';

export const UsersPage = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'Admin',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setUsers(authRepository.getUsers());
  };

  const handleOpenCreate = () => {
    setFormData({
      username: '',
      name: '',
      role: 'Admin',
      email: '',
      password: ''
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.username.trim()) newErrors.username = 'Username wajib diisi.';
    if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      authRepository.createUser(formData);
      toast.success(`Akun "${formData.name}" (${formData.username}) berhasil dibuat.`);
      setIsModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Gagal membuat akun.');
    }
  };

  const handleRequestDelete = (user) => {
    if (user.id === currentUser?.id) {
      toast.warning('Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.');
      return;
    }
    setUserToDelete(user);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    try {
      authRepository.deleteUser(userToDelete.id);
      toast.success(`Akun "${userToDelete.name}" berhasil dihapus.`);
      setIsConfirmOpen(false);
      setUserToDelete(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus akun.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* SOT Architecture Notice Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          padding: '14px 18px',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--color-yellow-soft)',
          border: '1px solid var(--color-warning-border)',
          color: 'var(--color-warning)'
        }}
      >
        <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '13px', lineHeight: 1.5 }}>
          <strong>Catatan Kontrak Arsitektur SOT:</strong> Pada prototipe ini, akun dikelola melalui repositori data lokal.
          Sebelum rilis produksi, otorisasi peran (Role-Based Access Control) dan enkripsi hash password harus ditegakkan di backend server.
        </div>
      </div>

      {/* Header & Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>
            Daftar Akun Administrator & Staf
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginTop: '2px' }}>
            Pengelolaan hak akses pengguna sistem toko RasanyaChips
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Tambah Pengguna Baru
        </Button>
      </div>

      {/* Grid Kartu Pengguna */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '16px'
        }}
      >
        {users.map((u) => {
          const isCurrent = u.id === currentUser?.id;
          const isAdmin = u.role.includes('Admin');

          return (
            <Card key={u.id} style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: isAdmin ? 'var(--color-primary-light)' : '#EFF6FF',
                      color: isAdmin ? 'var(--color-primary)' : '#3B82F6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '15px'
                    }}
                  >
                    {u.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text)' }}>
                        {u.name}
                      </h4>
                      {isCurrent && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            backgroundColor: 'var(--color-success-bg)',
                            color: 'var(--color-success)',
                            padding: '1px 6px',
                            borderRadius: 'var(--radius-full)'
                          }}
                        >
                          Akun Anda
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                      @{u.username}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: isAdmin ? 'var(--color-primary-50)' : '#F3F4F6',
                    color: isAdmin ? 'var(--color-primary)' : '#4B5563',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <ShieldCheck size={12} />
                  <span>{u.role}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: 'var(--color-muted)'
                }}
              >
                <span>{u.email || 'Tanpa email'}</span>
                {!isCurrent && users.length > 1 && (
                  <button
                    onClick={() => handleRequestDelete(u)}
                    style={{
                      color: 'var(--color-danger)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      fontWeight: 600
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal Tambah Pengguna */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah Akun Pengguna Baru"
        maxWidth="460px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Nama Lengkap"
            required
            placeholder="Contoh: Muhammad Raihan"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Username"
              required
              placeholder="Contoh: raihan2026"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              error={errors.username}
            />

            <Select
              label="Peran Akun"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="Admin">Admin</option>
              <option value="Admin Utama">Admin Utama</option>
              <option value="Kasir">Kasir</option>
            </Select>
          </div>

          <Input
            label="Alamat Email (Opsional)"
            type="email"
            placeholder="admin@rasanyachips.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />

          <Input
            label="Kata Sandi Awal"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            helperText="Untuk prototipe lokal, kata sandi disimpan di mock storage"
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit">
              Simpan Akun
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus Akun Pengguna"
        message={`Apakah Anda yakin ingin menghapus akun "${userToDelete?.name}" (@${userToDelete?.username})? Pengguna tidak akan dapat masuk ke sistem lagi.`}
        confirmText="Hapus Akun"
      />
    </div>
  );
};
