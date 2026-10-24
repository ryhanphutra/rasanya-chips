import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Layers,
  AlertTriangle,
  ShoppingCart,
  TrendingUp,
  ArrowRight,
  Boxes,
  PlusCircle,
  FileSpreadsheet
} from 'lucide-react';
import { reportRepository } from '../repositories/reportRepository';
import { stockRepository } from '../repositories/stockRepository';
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
  CartesianGrid
} from 'recharts';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [lowStockList, setLowStockList] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = reportRepository.getDashboardMetrics();
    const lowStock = stockRepository.getLowStockProducts();
    const salesData = reportRepository.getSalesReport({});

    setMetrics(data);
    setLowStockList(lowStock);
    setChartData(salesData.chartData);
  };

  if (!metrics) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-muted)' }}>
        Memuat metrik dashboard...
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Produk',
      value: metrics.totalProducts,
      subtitle: `${metrics.activeProducts} produk aktif`,
      icon: Package,
      color: '#3B82F6',
      bg: '#EFF6FF',
      link: '/products'
    },
    {
      title: 'Kategori Rasa',
      value: metrics.totalCategories,
      subtitle: 'Klasifikasi olahan',
      icon: Layers,
      color: '#8B5CF6',
      bg: '#F5F3FF',
      link: '/categories'
    },
    {
      title: 'Stok Menipis',
      value: metrics.lowStockCount,
      subtitle: 'Perlu restock segera',
      icon: AlertTriangle,
      color: metrics.lowStockCount > 0 ? 'var(--color-warning)' : 'var(--color-success)',
      bg: metrics.lowStockCount > 0 ? 'var(--color-warning-bg)' : 'var(--color-success-bg)',
      link: '/stock'
    },
    {
      title: 'Total Transaksi',
      value: metrics.totalTransactions,
      subtitle: `${metrics.todayTransactionsCount} transaksi hari ini`,
      icon: ShoppingCart,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-50)',
      link: '/reports'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Banner Ringkasan Penjualan Hari Ini */}
      <div
        style={{
          background: 'linear-gradient(135deg, #EA580C 0%, #F97316 50%, #FB923C 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
          color: 'var(--color-white)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          boxShadow: 'var(--shadow-hover)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}
            >
              IKHTISAR OPERASIONAL
            </span>
            <span style={{ fontSize: '12px', opacity: 0.9 }}>
              Per {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}
            </span>
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '4px 0 6px' }}>
            Rp {metrics.totalRevenue.toLocaleString('id-ID')}
          </h2>
          <p style={{ fontSize: '13px', opacity: 0.9 }}>
            Total Pendapatan Terkumpul (Penjualan Hari Ini: <strong>Rp {metrics.todayRevenue.toLocaleString('id-ID')}</strong>)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button
            variant="secondary"
            onClick={() => navigate('/pos')}
            icon={ShoppingCart}
            style={{ backgroundColor: 'var(--color-white)', color: 'var(--color-primary)', border: 'none' }}
          >
            Buka Kasir POS
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/reports')}
            icon={FileSpreadsheet}
            style={{ color: 'var(--color-white)', borderColor: 'rgba(255,255,255,0.6)' }}
          >
            Lihat Laporan
          </Button>
        </div>
      </div>

      {/* Grid 4 Kartu Metrik Utama */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px'
        }}
      >
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              onClick={() => navigate(card.link)}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-subtle)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-muted)' }}>
                  {card.title}
                </span>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: card.bg,
                    color: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Icon size={20} />
                </div>
              </div>

              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-text)', lineHeight: 1.2 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{card.subtitle}</span>
                  <ArrowRight size={14} color="var(--color-muted)" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Baris Kedua: Grafik Tren Penjualan & Daftar Stok Menipis */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '20px'
        }}
      >
        {/* Visualisasi Grafik Tren Penjualan */}
        <Card
          title="Tren Penjualan Harian"
          subtitle="Aktivitas omzet dari transaksi tercatat"
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
              Laporan Lengkap
            </Button>
          }
        >
          {chartData.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
              Belum ada riwayat transaksi penjualan.
            </div>
          ) : (
            <div style={{ height: '260px', width: '100%', marginTop: '10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6B7280' }}
                    tickFormatter={(val) => `Rp ${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(value) => [`Rp ${Number(value).toLocaleString('id-ID')}`, 'Pendapatan']}
                    labelFormatter={(label) => `Tanggal: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#F97316"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Daftar Perhatian Stok Menipis */}
        <Card
          title="Perhatian Stok Menipis"
          subtitle="Produk yang berada pada atau di bawah batas minimum (10)"
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate('/stock')}>
              Kelola Stok
            </Button>
          }
        >
          {lowStockList.length === 0 ? (
            <div style={{ padding: '36px 0', textAlign: 'center', color: 'var(--color-success)' }}>
              Semua persediaan produk aman di atas ambang batas minimum.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {lowStockList.slice(0, 5).map((prod) => (
                <div
                  key={prod.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: '#FFFBEB'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '13px' }}>
                      {prod.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                      Batas min: {prod.minStock ?? 10} unit | Harga: Rp {prod.price.toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Badge
                      status={prod.stock === 0 ? 'out_of_stock' : 'low_stock'}
                      label={`Sisa: ${prod.stock} unit`}
                      size="sm"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/stock')}
                      style={{ padding: '0 8px', height: '28px', fontSize: '11px' }}
                    >
                      Restock
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
