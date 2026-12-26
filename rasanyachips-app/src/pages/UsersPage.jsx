import React, { useState, useEffect, useCallback } from 'react';
import { Users, Plus, Trash2, Eye, ShieldCheck, UserCheck, Ban, CheckCircle2 } from 'lucide-react';
import { authRepository } from '../repositories/authRepository';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRupiah, formatDateShort } from '../utils/format';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const UsersPage = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'user',
    email: '',
    phone: '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  const [detailData, setDetailData] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await authRepository.getUsers();
      setUsers(list);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat daftar pengguna.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authRepository.createUser(formData);
      toast.success(`Akun "${formData.name}" berhasil dibuat.`);
      setIsModalOpen(false);
      setFormData({ username: '', name: '', role: 'user', email: '', phone: '', password: '' });
      await loadUsers();
    } catch (err) {
      toast.error(err.message || 'Gagal membuat akun.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDetail = async (u) => {
    try {
      const data = await authRepository.getUserDetail(u.id);
      setDetailData(data);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat detail pengguna.');
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await authRepository.updateUser(u.id, { isActive: !u.isActive });
      toast.success(`Status akun "${u.name}" diperbarui.`);
      await loadUsers();
    } catch (err) {
      toast.error(err.message || 'Gagal mengubah status akun.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      const res = await authRepository.deleteUser(userToDelete.id);
      toast.success(res.deactivated ? `Akun "${userToDelete.name}" dinonaktifkan karena memiliki histori pesanan.` : `Akun "${userToDelete.name}" berhasil dihapus.`);
      setIsConfirmOpen(false);
      setUserToDelete(null);
      await loadUsers();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus akun.');
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.toLowerCase();
    const matchSearch =
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.username && u.username.toLowerCase().includes(q));
    return matchRole && matchSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          <div style={{ flex: '1 1 240px', maxWidth: '340px' }}>
            <Input placeholder="Cari nama, email, atau username..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div style={{ width: '170px' }}>
            <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">Semua Role</option>
              <option value="user">Pembeli (User)</option>
              <option value="admin">Admin / Kasir</option>
              <option value="superadmin">Admin Utama</option>
            </Select>
          </div>
        </div>

        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Tambah Akun
        </Button>
      </div>

      <Card title="Data Pengguna &amp; Pelanggan" subtitle={`Total ${filtered.length} akun terdaftar`}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-muted)' }}>Memuat data pengguna...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: '820px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Pengguna</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Kontak</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Peran</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Transaksi</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Status</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{u.name}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--color-muted)' }}>
                        {u.username ? `@${u.username}` : `ID #${u.id}`} • Gabung {formatDateShort(u.createdAt)}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '12.5px' }}>
                      <div>{u.email}</div>
                      <div style={{ color: 'var(--color-muted)' }}>{u.phone || '-'}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700, color: u.role === 'user' ? '#2563EB' : 'var(--color-primary)' }}>
                        {u.role === 'user' ? <UserCheck size={14} /> : <ShieldCheck size={14} />}
                        {u.adminLevel || u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '12.5px' }}>
                      <div><strong>{u.ordersCount || 0}</strong> pesanan</div>
                      <div style={{ color: 'var(--color-muted)' }}>{formatRupiah(u.totalSpent || 0)}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <Badge status={u.isActive ? 'active' : 'inactive'} label={u.isActive ? 'Aktif' : 'Nonaktif'} size="sm" />
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <Button variant="secondary" size="sm" icon={Eye} onClick={() => handleOpenDetail(u)}>
                          Detail
                        </Button>
                        {u.id !== currentUser?.id && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={u.isActive ? Ban : CheckCircle2}
                              onClick={() => handleToggleActive(u)}
                            >
                              {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              icon={Trash2}
                              onClick={() => {
                                setUserToDelete(u);
                                setIsConfirmOpen(true);
                              }}
                            />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create User Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Tambah Akun Baru">
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Input label="Nama Lengkap" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          <Input label="Email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <Input label="Username (Opsional, disarankan untuk Admin)" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} />
          <Input label="Nomor HP" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          <Select label="Role Akun" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
            <option value="user">Pembeli (User)</option>
            <option value="admin">Admin / Kasir</option>
            <option value="superadmin">Admin Utama</option>
          </Select>
          <Input label="Password (min. 6 karakter)" type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button type="submit" variant="primary" isLoading={saving}>Buat Akun</Button>
          </div>
        </form>
      </Modal>

      {/* User Detail & Transaction History Modal */}
      <Modal isOpen={Boolean(detailData)} onClose={() => setDetailData(null)} title={`Detail Akun: ${detailData?.user?.name || ''}`} maxWidth="640px">
        {detailData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#FAFAFA', border: '1px solid var(--color-border)' }}>
              <div><strong>Email:</strong> {detailData.user.email}</div>
              <div><strong>Nomor HP:</strong> {detailData.user.phone || '-'}</div>
              <div><strong>Peran:</strong> {detailData.user.adminLevel || detailData.user.role}</div>
            </div>

            <div>
              <div style={{ fontWeight: 700, marginBottom: '6px' }}>Alamat Tersimpan ({detailData.addresses.length})</div>
              {detailData.addresses.length === 0 ? (
                <div style={{ color: 'var(--color-muted)' }}>Belum ada alamat pengiriman tersimpan.</div>
              ) : (
                detailData.addresses.map((a) => (
                  <div key={a.id} style={{ padding: '8px 10px', border: '1px solid var(--color-border)', borderRadius: '6px', marginBottom: '6px' }}>
                    <strong>{a.label}</strong> — {a.recipientName} ({a.recipientPhone})
                    <div style={{ color: 'var(--color-muted)' }}>{[a.fullAddress, a.city, a.postalCode].filter(Boolean).join(', ')}</div>
                  </div>
                ))
              )}
            </div>

            <div>
              <div style={{ fontWeight: 700, marginBottom: '6px' }}>Riwayat Pesanan ({detailData.orders.length})</div>
              {detailData.orders.length === 0 ? (
                <div style={{ color: 'var(--color-muted)' }}>Pengguna ini belum memiliki pesanan.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '240px', overflowY: 'auto' }}>
                  {detailData.orders.map((o) => (
                    <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', border: '1px solid var(--color-border)', borderRadius: '6px' }}>
                      <div>
                        <strong>{o.orderNumber}</strong>
                        <div style={{ fontSize: '11.5px', color: 'var(--color-muted)' }}>{formatDateShort(o.createdAt)} • {o.items.length} item</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Badge status={o.status} size="sm" />
                        <strong style={{ color: 'var(--color-primary)' }}>{formatRupiah(o.totalAmount)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus / Nonaktifkan Akun?"
        message={`Anda yakin ingin menghapus akun "${userToDelete?.name}"? Jika akun memiliki histori pesanan, sistem akan menonaktifkannya secara otomatis.`}
        confirmText="Ya, Lanjutkan"
      />
    </div>
  );
};
