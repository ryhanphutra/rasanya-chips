import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, Truck, CreditCard, XCircle, CheckCircle2, ShoppingBag } from 'lucide-react';
import { orderRepository } from '../../repositories/orderRepository';
import { useToast } from '../../context/ToastContext';
import { formatRupiah, formatDateTime } from '../../utils/format';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

const STATUS_TABS = ['all', 'Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

export const MyOrdersPage = () => {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await orderRepository.getMyOrders(activeTab);
      setOrders(list);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat pesanan.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, toast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleConfirmPayment = async (order) => {
    setBusyId(order.id);
    try {
      await orderRepository.confirmPayment(order.id);
      toast.success(`Pembayaran untuk pesanan ${order.orderNumber} berhasil dikonfirmasi!`);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || 'Gagal mengonfirmasi pembayaran.');
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (order) => {
    setBusyId(order.id);
    try {
      await orderRepository.completeOrder(order.id);
      toast.success(`Pesanan ${order.orderNumber} telah ditandai selesai.`);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || 'Gagal menyelesaikan pesanan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (order) => {
    setBusyId(order.id);
    try {
      await orderRepository.cancelMyOrder(order.id);
      toast.success(`Pesanan ${order.orderNumber} dibatalkan dan stok dikembalikan.`);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || 'Gagal membatalkan pesanan.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h1 style={{ fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <PackageCheck size={22} color="#EE4D2D" /> Pesanan Saya
      </h1>

      {/* Status Filter Tabs */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '10px',
          border: '1px solid var(--color-border)',
          display: 'flex',
          overflowX: 'auto',
        }}
      >
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '13px 18px',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 600,
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
                whiteSpace: 'nowrap',
              }}
            >
              {tab === 'all' ? 'Semua Pesanan' : tab}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '56px', textAlign: 'center', color: 'var(--color-muted)' }}>
          Memuat riwayat pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '56px 24px', textAlign: 'center' }}>
          <ShoppingBag size={42} color="#9CA3AF" style={{ marginBottom: '10px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>Belum ada pesanan</h3>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '16px' }}>
            Pesanan yang Anda buat akan tampil di sini lengkap dengan status pengirimannya.
          </p>
          <Link to="/products" style={{ padding: '9px 18px', borderRadius: '8px', backgroundColor: 'var(--color-primary)', color: '#FFFFFF', fontWeight: 700 }}>
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid var(--color-border)',
                overflow: 'hidden',
              }}
            >
              {/* Card Header */}
              <div
                style={{
                  padding: '12px 18px',
                  borderBottom: '1px solid var(--color-border)',
                  backgroundColor: '#FAFAFA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '13.5px', color: 'var(--color-text)' }}>{order.orderNumber}</strong>
                  <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{formatDateTime(order.createdAt)}</span>
                </div>
                <Badge status={order.status} size="sm" />
              </div>

              {/* Items */}
              <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {order.items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {item.productImage && (
                      <img src={item.productImage} alt={item.productName} style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--color-border)' }} />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{item.productName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                        {item.quantity} x {formatRupiah(item.price)}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700 }}>{formatRupiah(item.subtotal)}</div>
                  </div>
                ))}
              </div>

              {/* Card Footer */}
              <div
                style={{
                  padding: '12px 18px',
                  borderTop: '1px solid var(--color-border)',
                  backgroundColor: '#FFFBF9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                  <span>Metode: <strong>{order.paymentMethod}</strong></span>
                  {order.trackingNumber && (
                    <span style={{ marginLeft: '12px' }}>
                      <Truck size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Resi: <strong>{order.trackingNumber}</strong>
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '13px', marginRight: '6px' }}>
                    Total: <strong style={{ fontSize: '16px', color: 'var(--color-primary)' }}>{formatRupiah(order.totalAmount)}</strong>
                  </div>

                  <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(order)}>
                    Detail
                  </Button>

                  {order.status === 'Menunggu Pembayaran' && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={CreditCard}
                        isLoading={busyId === order.id}
                        onClick={() => handleConfirmPayment(order)}
                      >
                        Konfirmasi Pembayaran
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={XCircle}
                        isLoading={busyId === order.id}
                        onClick={() => handleCancel(order)}
                      >
                        Batalkan
                      </Button>
                    </>
                  )}

                  {order.status === 'Dikirim' && (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={CheckCircle2}
                      isLoading={busyId === order.id}
                      onClick={() => handleComplete(order)}
                    >
                      Pesanan Diterima
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Order Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Detail Pesanan ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-muted)' }}>Status Pesanan</span>
              <Badge status={selectedOrder.status} />
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#FAFAFA', border: '1px solid var(--color-border)' }}>
              <div style={{ fontWeight: 700, marginBottom: '4px' }}>Informasi Pengiriman</div>
              <div>Penerima: <strong>{selectedOrder.recipientName}</strong> ({selectedOrder.recipientPhone})</div>
              <div style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>{selectedOrder.shippingAddress}</div>
              {selectedOrder.courierName && (
                <div style={{ marginTop: '6px', fontSize: '12.5px' }}>
                  Kurir: <strong>{selectedOrder.courierName}</strong> {selectedOrder.trackingNumber ? `• Resi: ${selectedOrder.trackingNumber}` : ''}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--color-border)', paddingTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal Produk</span>
                <span>{formatRupiah(selectedOrder.subtotalAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ongkos Kirim</span>
                <span>{selectedOrder.shippingCost === 0 ? 'Gratis' : formatRupiah(selectedOrder.shippingCost)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '15px', color: 'var(--color-primary)' }}>
                <span>Total Pembayaran ({selectedOrder.paymentMethod})</span>
                <span>{formatRupiah(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
