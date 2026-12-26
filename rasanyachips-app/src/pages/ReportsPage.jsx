import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  FileText,
  ShoppingBag,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { reportRepository } from '../repositories/reportRepository';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const ReportsPage = () => {
  const [periodPreset, setPeriodPreset] = useState('30days'); // 'today' | '7days' | '30days' | 'all' | 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    applyPreset(periodPreset);
  }, [periodPreset]);

  const applyPreset = (preset) => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    let start = '';
    let end = todayStr;

    if (preset === 'today') {
      start = todayStr;
    } else if (preset === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().slice(0, 10);
    } else if (preset === '30days') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      start = d.toISOString().slice(0, 10);
    } else if (preset === 'all') {
      start = '';
      end = '';
    }

    if (preset !== 'custom') {
      setStartDate(start);
      setEndDate(end);
      loadReport(start, end);
    }
  };

  const loadReport = async (start, end) => {
    try {
      const data = await reportRepository.getSalesReport({ startDate: start, endDate: end });
      setReportData(data);
    } catch (err) {
      console.error('Gagal memuat laporan:', err);
    }
  };

  const handleCustomFilter = (e) => {
    e.preventDefault();
    loadReport(startDate, endDate);
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (!reportData || reportData.transactions.length === 0) return;

    const headers = ['No Transaksi', 'Waktu', 'Item Terjual', 'Total Nominal', 'Metode Bayar', 'Operator / Pembeli'];
    const rows = reportData.transactions.map((trx) => [
      trx.orderNumber || trx.id,
      trx.createdAt,
      `"${trx.items.map((i) => `${i.productName} (${i.quantity})`).join(', ')}"`,
      trx.totalAmount,
      trx.paymentMethod,
      trx.handledBy || trx.buyerName || '-'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Penjualan_RasanyaChips_${startDate || 'Awal'}_${endDate || 'Akhir'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!reportData) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-muted)' }}>
        Memuat laporan penjualan...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Filter Period & Action Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          backgroundColor: 'var(--color-surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-subtle)'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '160px' }}>
            <Select
              value={periodPreset}
              onChange={(e) => setPeriodPreset(e.target.value)}
            >
              <option value="today">Hari Ini</option>
              <option value="7days">7 Hari Terakhir</option>
              <option value="30days">30 Hari Terakhir</option>
              <option value="all">Semua Riwayat</option>
              <option value="custom">Kustom Rentang</option>
            </Select>
          </div>

          {periodPreset === 'custom' && (
            <form onSubmit={handleCustomFilter} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ height: '38px' }}
              />
              <span style={{ color: 'var(--color-muted)', fontSize: '13px' }}>s/d</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{ height: '38px' }}
              />
              <Button variant="secondary" size="sm" type="submit">
                Terapkan
              </Button>
            </form>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            variant="secondary"
            icon={Printer}
            size="sm"
            onClick={() => window.print()}
          >
            Cetak Laporan
          </Button>
          <Button
            variant="primary"
            icon={Download}
            size="sm"
            onClick={handleExportCSV}
            disabled={reportData.transactions.length === 0}
          >
            Ekspor CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px'
        }}
      >
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--color-muted)', fontWeight: 600 }}>
                Total Pendapatan Terkumpul
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: '4px' }}>
                Rp {reportData.totalRevenue.toLocaleString('id-ID')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px' }}>
                Definisi konsisten (BR-09)
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: 'var(--color-primary-50)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <TrendingUp size={22} />
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--color-muted)', fontWeight: 600 }}>
                Jumlah Transaksi Selesai
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-text)', marginTop: '4px' }}>
                {reportData.totalTransactions} Transaksi
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px' }}>
                Tercatat pada periode terpilih
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#EFF6FF',
                color: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShoppingBag size={22} />
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--color-muted)', fontWeight: 600 }}>
                Rata-rata Nilai Transaksi
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-text)', marginTop: '4px' }}>
                Rp {reportData.totalTransactions > 0
                  ? Math.round(reportData.totalRevenue / reportData.totalTransactions).toLocaleString('id-ID')
                  : 0}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '4px' }}>
                Per struk transaksi
              </div>
            </div>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#F5F3FF',
                color: '#8B5CF6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <BarChart3 size={22} />
            </div>
          </div>
        </Card>
      </div>

      {/* Grid: Produk Terlaris & Grafik Pendapatan */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px'
        }}
      >
        {/* Produk Terlaris */}
        <Card
          title="Produk Terlaris (Top Selling)"
          subtitle="Berdasarkan kuantitas yang terjual pada periode ini"
        >
          {reportData.topSellingProducts.length === 0 ? (
            <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
              Belum ada penjualan pada periode ini.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reportData.topSellingProducts.slice(0, 5).map((item, idx) => (
                <div
                  key={item.productId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: idx === 0 ? 'var(--color-primary-50)' : '#FFF'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: idx === 0 ? 'var(--color-primary)' : '#E5E7EB',
                        color: idx === 0 ? '#FFF' : '#4B5563',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 700
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)' }}>
                        {item.productName}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                        Total Nilai: Rp {item.totalRevenue.toLocaleString('id-ID')}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {item.totalQuantity}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--color-muted)', marginLeft: '4px' }}>unit</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Visualisasi Grafik Batang Omzet Harian */}
        <Card
          title="Grafik Penjualan Periode"
          subtitle="Distribusi nominal pendapatan berdasarkan tanggal"
        >
          {reportData.chartData.length === 0 ? (
            <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
              Tidak ada data grafik untuk periode ini.
            </div>
          ) : (
            <div style={{ height: '240px', width: '100%', marginTop: '10px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData.chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                  <Bar dataKey="total" fill="#F97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Tabel Riwayat Transaksi */}
      <Card
        title="Riwayat Detail Transaksi Penjualan"
        subtitle={`Menampilkan ${reportData.transactions.length} transaksi pada filter aktif`}
      >
        {reportData.transactions.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Tidak ada transaksi penjualan"
            description="Belum ada transaksi yang tercatat pada rentang tanggal yang dipilih."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ textAlign: 'left', minWidth: '760px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>No. Transaksi</th>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Waktu & Tanggal</th>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Item Pembelian</th>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Metode</th>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Kasir</th>
                  <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textAlign: 'right' }}>Total (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {reportData.transactions.map((trx) => (
                  <tr
                    key={trx.id}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                  >
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: '13px', color: 'var(--color-text)' }}>
                      {trx.orderNumber || trx.id}
                    </td>

                    <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(trx.createdAt).toLocaleString('id-ID')}
                    </td>

                    <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--color-text)' }}>
                      {trx.items.map((it, idx) => (
                        <div key={idx} style={{ fontSize: '12px' }}>
                          • {it.productName} <strong>x{it.quantity}</strong>
                        </div>
                      ))}
                    </td>

                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, padding: '2px 8px', borderRadius: '4px', backgroundColor: '#F3F4F6' }}>
                        {trx.paymentMethod}
                      </span>
                    </td>

                    <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--color-muted)' }}>
                      {trx.handledBy || trx.buyerName || '-'}
                    </td>

                    <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, fontSize: '14px', color: 'var(--color-primary)' }}>
                      Rp {trx.totalAmount.toLocaleString('id-ID')}
                    </td>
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
