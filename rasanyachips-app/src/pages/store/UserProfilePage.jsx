import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, PackageCheck, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authRepository } from '../../repositories/authRepository';
import { orderRepository } from '../../repositories/orderRepository';
import { formatRupiah, formatDateShort } from '../../utils/format';
import { Input, Textarea } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const UserProfilePage = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState({
    label: 'Rumah',
    recipientName: currentUser?.name || '',
    recipientPhone: currentUser?.phone || '',
    fullAddress: '',
    city: '',
    postalCode: '',
    isDefault: true,
  });
  const [savingAddr, setSavingAddr] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);

  const loadAccountData = useCallback(async () => {
    try {
      const [addrList, orderList] = await Promise.all([
        authRepository.getAddresses(),
        orderRepository.getMyOrders('all'),
      ]);
      setAddresses(addrList);
      setRecentOrders(orderList);
    } catch {
      // handled silently
    }
  }, []);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await authRepository.updateProfile(profileForm);
      setCurrentUser(updated);
      setProfileForm((p) => ({ ...p, currentPassword: '', newPassword: '' }));
      toast.success('Informasi profil berhasil disimpan!');
    } catch (err) {
      toast.error(err.message || 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await authRepository.createAddress(addrForm);
      toast.success('Alamat pengiriman berhasil ditambahkan!');
      setAddrForm({
        label: 'Rumah',
        recipientName: currentUser?.name || '',
        recipientPhone: currentUser?.phone || '',
        fullAddress: '',
        city: '',
        postalCode: '',
        isDefault: true,
      });
      await loadAccountData();
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan alamat.');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleSetDefaultAddr = async (addr) => {
    try {
      await authRepository.updateAddress(addr.id, { ...addr, isDefault: true });
      toast.success(`Alamat "${addr.label}" dijadikan alamat utama.`);
      await loadAccountData();
    } catch (err) {
      toast.error(err.message || 'Gagal mengatur alamat utama.');
    }
  };

  const handleDeleteAddr = async (id) => {
    try {
      await authRepository.deleteAddress(id);
      toast.success('Alamat berhasil dihapus.');
      await loadAccountData();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus alamat.');
    }
  };

  const completedOrdersCount = recentOrders.filter((o) => o.status === 'Selesai').length;
  const totalSpent = recentOrders
    .filter((o) => o.status !== 'Dibatalkan')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Summary Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #EE4D2D 0%, #F97316 100%)',
          color: '#FFFFFF',
          borderRadius: '14px',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '20px' }}>
            {currentUser?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800 }}>{currentUser?.name}</h1>
            <div style={{ fontSize: '13px', opacity: 0.92 }}>
              {currentUser?.email} {currentUser?.phone ? `• ${currentUser.phone}` : ''}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.85 }}>Total Pesanan</div>
            <div style={{ fontSize: '18px', fontWeight: 800 }}>{recentOrders.length} ({completedOrdersCount} selesai)</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.85 }}>Total Belanja</div>
            <div style={{ fontSize: '18px', fontWeight: 800 }}>{formatRupiah(totalSpent)}</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[
          { key: 'profile', label: 'Informasi Akun', icon: User },
          { key: 'address', label: 'Alamat Pengiriman', icon: MapPin },
          { key: 'orders', label: 'Riwayat Transaksi', icon: PackageCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '13.5px',
                backgroundColor: active ? 'var(--color-primary)' : '#FFFFFF',
                color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
                border: '1px solid',
                borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
              }}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '24px', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Edit Informasi Akun</h2>
          <Input label="Nama Lengkap" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
          <Input label="Email" type="email" required value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
          <Input label="Nomor HP" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '4px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px' }}>Ubah Password (Opsional)</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Input label="Password Saat Ini" type="password" value={profileForm.currentPassword} onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })} placeholder="Isi hanya jika ingin ganti password" />
              <Input label="Password Baru (min. 6 karakter)" type="password" value={profileForm.newPassword} onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })} />
            </div>
          </div>
          <Button type="submit" variant="primary" isLoading={savingProfile} style={{ alignSelf: 'flex-start' }}>
            Simpan Perubahan
          </Button>
        </form>
      )}

      {tab === 'address' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '18px', alignItems: 'start' }} className="rc-addr-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {addresses.length === 0 ? (
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '32px', textAlign: 'center', color: 'var(--color-muted)' }}>
                Belum ada alamat tersimpan. Tambahkan alamat pengiriman di formulir sebelah.
              </div>
            ) : (
              addresses.map((addr) => (
                <div key={addr.id} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: addr.isDefault ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)', padding: '16px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <strong>{addr.label}</strong>
                      {addr.isDefault && <Badge status="active" label="Utama" size="sm" />}
                    </div>
                    <div style={{ fontWeight: 600 }}>{addr.recipientName} • {addr.recipientPhone}</div>
                    <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      {[addr.fullAddress, addr.city, addr.postalCode].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                    {!addr.isDefault && (
                      <button type="button" onClick={() => handleSetDefaultAddr(addr)} style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={13} /> Jadikan Utama
                      </button>
                    )}
                    <button type="button" onClick={() => handleDeleteAddr(addr.id)} style={{ fontSize: '12px', color: 'var(--color-danger)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Trash2 size={13} /> Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddAddress} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={16} /> Tambah Alamat Baru
            </h3>
            <Input label="Label Alamat" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} placeholder="Rumah / Kantor" />
            <Input label="Nama Penerima" required value={addrForm.recipientName} onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })} />
            <Input label="Nomor HP" required value={addrForm.recipientPhone} onChange={(e) => setAddrForm({ ...addrForm, recipientPhone: e.target.value })} />
            <Textarea label="Alamat Lengkap" required rows={2} value={addrForm.fullAddress} onChange={(e) => setAddrForm({ ...addrForm, fullAddress: e.target.value })} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '10px' }}>
              <Input label="Kota/Kabupaten" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
              <Input label="Kode Pos" value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} />
            </div>
            <Button type="submit" variant="primary" isLoading={savingAddr}>
              Simpan Alamat
            </Button>
          </form>
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Riwayat Transaksi Terbaru</h2>
            <Link to="/orders" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)' }}>Lihat Halaman Pesanan →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada transaksi.</div>
          ) : (
            recentOrders.map((o) => (
              <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', border: '1px solid var(--color-border)', borderRadius: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <strong>{o.orderNumber}</strong>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{formatDateShort(o.createdAt)} • {o.items.length} item</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Badge status={o.status} size="sm" />
                  <strong style={{ color: 'var(--color-primary)' }}>{formatRupiah(o.totalAmount)}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 860px) {
          .rc-addr-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
