import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Search, Eye, Truck } from 'lucide-react';
import { orderRepository } from '../../repositories/orderRepository';
import { useToast } from '../../context/ToastContext';
import { formatRupiah, formatDateTime } from '../../utils/format';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';

const ORDER_STATUSES = ['Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

export const AdminOrdersPage = () => {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('Diproses');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await orderRepository.getAdminOrders({
        status: statusFilter,
        source: sourceFilter,
        search: search.trim(),
      });
      setOrders(list);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat daftar pesanan.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sourceFilter, search, toast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderDetail = (ord) => {
    setSelectedOrder(ord);
    setEditStatus(ord.status);
    setCourierName(ord.courierName || '');
    setTrackingNumber(ord.trackingNumber || '');
    setPaymentStatus(ord.paymentStatus || 'pending');
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const updated = await orderRepository.updateOrderStatus(selectedOrder.id, {
        status: editStatus,
        courierName,
        trackingNumber,
        paymentStatus,
      });
      toast.success(`Pesanan ${updated.orderNumber} berhasil diperbarui ke "${updated.status}".`);
      setSelectedOrder(updated);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || 'Gagal memperbarui status pesanan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Filters */}
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 260px' }}>
            <Input
              placeholder="Cari nomor pesanan, nama penerima, atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ width: '210px' }}>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Semua Status</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div style={{ width: '170px' }}>
            <Select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option value="all">Semua Sumber</option>
              <option value="marketplace">Marketplace Online</option>
              <option value="pos">Kasir POS</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Orders Table */}
      <Card title="Daftar Pesanan Pelanggan" subtitle={`Menampilkan ${orders.length} pesanan`}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-muted)' }}>Memuat data pesanan...</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-muted)' }}>
            <ClipboardList size={36} style={{ marginBottom: '8px' }} />
            <div>Belum ada pesanan yang cocok dengan filter.</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: '880px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>No. Pesanan</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Pembeli / Penerima</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Item</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Pembayaran</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)' }}>Status</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)', textAlign: 'right' }}>Total</th>
                  <th style={{ padding: '11px 14px', fontSize: '12px', color: 'var(--color-muted)', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 700, fontSize: '13px' }}>{ord.orderNumber}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{formatDateTime(ord.createdAt)}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{ord.recipientName}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--color-muted)' }}>
                        {ord.buyerEmail || ord.recipientPhone}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '12.5px' }}>
                      {ord.items.slice(0, 2).map((it) => (
                        <div key={it.id}>{it.productName} × {it.quantity}</div>
                      ))}
                      {ord.items.length > 2 && <div style={{ color: 'var(--color-muted)' }}>+{ord.items.length - 2} produk lain</div>}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{ord.paymentMethod}</div>
                      <Badge status={ord.paymentStatus} size="sm" />
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <Badge status={ord.status} size="sm" />
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: 'var(--color-primary)' }}>
                      {formatRupiah(ord.totalAmount)}
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <Button variant="secondary" size="sm" icon={Eye} onClick={() => openOrderDetail(ord)}>
                        Kelola
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Order Detail & Status Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Kelola Pesanan ${selectedOrder?.orderNumber || ''}`}
        maxWidth="640px"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '12px', borderRadius: '8px', backgroundColor: '#FAFAFA', border: '1px solid var(--color-border)', fontSize: '13px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-muted)', fontWeight: 700 }}>IDENTITAS PEMBELI</div>
                <div style={{ fontWeight: 700 }}>{selectedOrder.buyerName || selectedOrder.recipientName}</div>
                <div style={{ color: 'var(--color-muted)' }}>{selectedOrder.buyerEmail || 'Pelanggan Toko'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-muted)', fontWeight: 700 }}>ALAMAT PENGIRIMAN</div>
                <div style={{ fontWeight: 700 }}>{selectedOrder.recipientName} ({selectedOrder.recipientPhone})</div>
                <div style={{ color: 'var(--color-text-secondary)' }}>{selectedOrder.shippingAddress}</div>
              </div>
            </div>

            <div style={{ border: '1px solid var(--color-border)', borderRadius: '8px', padding: '12px', fontSize: '13px' }}>
              <div style={{ fontWeight: 700, marginBottom: '8px' }}>Item Pesanan</div>
              {selectedOrder.items.map((it) => (
                <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span>{it.productName} ({it.quantity} × {formatRupiah(it.price)})</span>
                  <strong>{formatRupiah(it.subtotal)}</strong>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--color-border)', marginTop: '8px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: 'var(--color-primary)' }}>
                <span>Total (termasuk ongkir {formatRupiah(selectedOrder.shippingCost)})</span>
                <span>{formatRupiah(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <form onSubmit={handleUpdateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--color-border)', paddingTop: '14px' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Truck size={16} color="#EE4D2D" /> Perbarui Status Pesanan &amp; Pengiriman
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <Select
                  label="Status Pesanan"
                  value={editStatus}
                  disabled={selectedOrder.status === 'Dibatalkan'}
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>

                <Select
                  label="Status Pembayaran"
                  value={paymentStatus}
                  disabled={selectedOrder.status === 'Dibatalkan'}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                >
                  <option value="pending">Pending (Belum Bayar)</option>
                  <option value="paid">Paid (Lunas)</option>
                </Select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <Input
                  label="Nama Kurir"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="Contoh: JNE Reguler / J&T"
                />
                <Input
                  label="Nomor Resi Pengiriman"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Contoh: JNE-8829101"
                />
              </div>

              {editStatus === 'Dibatalkan' && selectedOrder.status !== 'Dibatalkan' && (
                <div style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>
                  Perhatian: Mengubah status ke "Dibatalkan" akan mengembalikan stok seluruh item pada pesanan ini secara otomatis.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <Button type="button" variant="secondary" onClick={() => setSelectedOrder(null)}>Tutup</Button>
                <Button type="submit" variant="primary" isLoading={saving} disabled={selectedOrder.status === 'Dibatalkan'}>
                  Simpan Perubahan
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};
