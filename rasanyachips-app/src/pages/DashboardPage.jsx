import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Users,
  Wallet,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  PlusCircle,
} from 'lucide-react';
import { reportRepository } from '../repositories/reportRepository';
import { formatRupiah, formatDateTime } from '../utils/format';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    reportRepository
      .getAdminDashboard()
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !data) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-muted)' }}>
        Memuat metrik dashboard...
      </div>
    );
  }

  const { metrics, lowStockProducts = [], recentOrders = [], chartData = [] } = data;

  const statCards = [
    {
      title: 'Total Produk',
      value: metrics.totalProducts,
      subtitle: `${metrics.activeProducts} produk aktif (${metrics.lowStockCount} stok menipis)`,
      icon: Package,
      color: '#2563EB',
      bg: '#EFF6FF',
      link: '/admin/products',
    },
    {
      title: 'Total Pesanan',
      value: metrics.totalOrders,
      subtitle: `${metrics.pendingPaymentCount} tunggu bayar • ${metrics.processingCount} diproses`,
      icon: ClipboardList,
      color: '#EE4D2D',
      bg: '#FFF0EC',
      link: '/admin/orders',
    },
    {
      title: 'Total Pengguna',
      value: metrics.totalUsers,
      subtitle: `${metrics.totalCustomers} akun pembeli terdaftar`,
      icon: Users,
      color: '#7C3AED',
      bg: '#F5F3FF',
      link: '/admin/users',
    },
    {
      title: 'Total Pendapatan',
      value: formatRupiah(metrics.totalRevenue),
      subtitle: `Hari ini: ${formatRupiah(metrics.todayRevenue)}`,
      icon: Wallet,
      color: '#16A34A',
      bg: '#DCFCE7',
      link: '/admin/reports',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Hero Banner */}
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
        <div>
          <div style={{ fontSize: '12px', opacity: 0.9, fontWeight: 600 }}>Ringkasan Toko RasanyaChips</div>
          <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '4px' }}>
            {formatRupiah(metrics.todayRevenue)}
          </div>
          <div style={{ fontSize: '13px', opacity: 0.92 }}>
            Pendapatan hari ini dari {metrics.todayTransactionsCount} pesanan/transaksi baru.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            icon={PlusCircle}
            onClick={() => navigate('/admin/products/new')}
          >
            Tambah Produk
          </Button>
          <Button
            variant="secondary"
            icon={ShoppingCart}
            onClick={() => navigate('/admin/pos')}
          >
            Kasir POS
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              onClick={() => navigate(c.link)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid var(--color-border)',
                padding: '18px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-muted)' }}>{c.title}</span>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={18} />
                </div>
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text)' }}>{c.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{c.subtitle}</div>
            </div>
          );
        })}
      </div>

      {/* Chart + Low Stock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <Card title="Tren Penjualan 30 Hari Terakhir" subtitle="Total pendapatan harian (tidak termasuk pesanan dibatalkan)">
          {chartData.length === 0 ? (
            <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
              Belum ada data penjualan.
            </div>
          ) : (
            <div style={{ height: '250px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={(v) => `Rp ${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(val) => [formatRupiah(val), 'Pendapatan']} />
                  <Area type="monotone" dataKey="total" stroke="#EE4D2D" fill="#FFF0EC" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Perhatian Stok Menipis"
          subtitle={`Terdapat ${lowStockProducts.length} produk di bawah atau sama dengan ambang batas`}
          headerAction={
            <button type="button" onClick={() => navigate('/admin/stock')} style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              Kelola Stok <ArrowRight size={14} />
            </button>
          }
        >
          {lowStockProducts.length === 0 ? (
            <div style={{ padding: '36px 0', textAlign: 'center', color: 'var(--color-success)', fontWeight: 600 }}>
              Semua stok produk berada pada level aman.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {lowStockProducts.map((p) => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={16} color="#D97706" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{p.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Min. stok: {p.minStock}</div>
                    </div>
                  </div>
                  <Badge status={p.stock === 0 ? 'out_of_stock' : 'low_stock'} label={`Sisa ${p.stock}`} size="sm" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Orders */}
      <Card
        title="Pesanan & Transaksi Terbaru"
        subtitle="Daftar pesanan marketplace dan kasir POS terbaru"
        headerAction={
          <button type="button" onClick={() => navigate('/admin/orders')} style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            Kelola Semua Pesanan <ArrowRight size={14} />
          </button>
        }
      >
        {recentOrders.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada pesanan.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: '700px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>No. Pesanan</th>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>Pembeli</th>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>Sumber</th>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>Tanggal</th>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>Status</th>
                  <th style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 700, fontSize: '13px' }}>{ord.orderNumber}</td>
                    <td style={{ padding: '10px 12px', fontSize: '13px' }}>{ord.recipientName}</td>
                    <td style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>{ord.orderSource === 'pos' ? 'Kasir POS' : 'Marketplace'}</td>
                    <td style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--color-muted)' }}>{formatDateTime(ord.createdAt)}</td>
                    <td style={{ padding: '10px 12px' }}><Badge status={ord.status} size="sm" /></td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>{formatRupiah(ord.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
