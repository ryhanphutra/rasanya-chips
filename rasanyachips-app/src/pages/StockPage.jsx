import React, { useState, useEffect } from 'react';
import {
  Boxes,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  AlertTriangle,
  Search,
  PlusCircle,
  MinusCircle,
  Clock,
  User,
  Filter
} from 'lucide-react';
import { productRepository } from '../repositories/productRepository';
import { stockRepository } from '../repositories/stockRepository';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';

export const StockPage = () => {
  const { currentUser } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'history'
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStockStatus, setFilterStockStatus] = useState('all'); // 'all' | 'low' | 'out' | 'safe'

  // Adjustment Modal State
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustType, setAdjustType] = useState('in'); // 'in' | 'out'
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustError, setAdjustError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prods, logList] = await Promise.all([
        productRepository.getAll({ includeInactive: true }),
        stockRepository.getLogs(),
      ]);
      setProducts(prods);
      setLogs(logList);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat data stok.');
    }
  };

  const handleOpenAdjust = (product, type = 'in') => {
    setSelectedProduct(product);
    setAdjustType(type);
    setAdjustQty('');
    setAdjustReason(type === 'in' ? 'Restock dari produksi dapur' : 'Kerusakan kemasan / kadaluarsa');
    setAdjustError('');
    setIsAdjustModalOpen(true);
  };

  const handleSaveAdjustment = async (e) => {
    e.preventDefault();
    const qty = Number(adjustQty);
    if (isNaN(qty) || qty <= 0) {
      setAdjustError('Jumlah harus lebih dari 0.');
      return;
    }

    if (!adjustReason.trim()) {
      setAdjustError('Alasan penyesuaian stok wajib diisi (BR-06).');
      return;
    }

    try {
      await stockRepository.adjustStock({
        productId: selectedProduct.id,
        adjustmentType: adjustType,
        quantity: qty,
        reason: adjustReason.trim(),
      });

      toast.success(
        `Stok "${selectedProduct.name}" berhasil di${adjustType === 'in' ? 'tambah' : 'kurang'} sebanyak ${qty} unit.`
      );
      setIsAdjustModalOpen(false);
      await loadData();
    } catch (err) {
      setAdjustError(err.message || 'Gagal memperbarui stok.');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const isLow = p.stock <= (p.minStock ?? 10) && p.stock > 0;
    const isOut = p.stock === 0;

    if (filterStockStatus === 'low') return matchSearch && isLow;
    if (filterStockStatus === 'out') return matchSearch && isOut;
    if (filterStockStatus === 'safe') return matchSearch && !isLow && !isOut;
    return matchSearch;
  });

  const filteredLogs = logs.filter((log) =>
    log.productName.toLowerCase().includes(search.toLowerCase()) ||
    log.reason.toLowerCase().includes(search.toLowerCase()) ||
    (log.operatorName && log.operatorName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Tab Switcher & Action Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            backgroundColor: 'var(--color-white)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <button
            onClick={() => setActiveTab('inventory')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 600,
              color: activeTab === 'inventory' ? 'var(--color-primary)' : 'var(--color-muted)',
              backgroundColor: activeTab === 'inventory' ? 'var(--color-primary-light)' : 'transparent',
              transition: 'all var(--transition-fast)'
            }}
          >
            <Boxes size={16} />
            <span>Ketersediaan Stok</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontWeight: 600,
              color: activeTab === 'history' ? 'var(--color-primary)' : 'var(--color-muted)',
              backgroundColor: activeTab === 'history' ? 'var(--color-primary-light)' : 'transparent',
              transition: 'all var(--transition-fast)'
            }}
          >
            <History size={16} />
            <span>Riwayat Mutasi Stok (BR-06)</span>
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '220px' }}>
            <Input
              placeholder="Cari produk atau alasan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {activeTab === 'inventory' && (
            <div style={{ width: '160px' }}>
              <Select
                value={filterStockStatus}
                onChange={(e) => setFilterStockStatus(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="safe">Stok Aman</option>
                <option value="low">Stok Menipis</option>
                <option value="out">Stok Habis</option>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* Tab 1: Ketersediaan Stok */}
      {activeTab === 'inventory' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            overflowX: 'auto'
          }}
        >
          <table style={{ textAlign: 'left', minWidth: '760px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Nama Produk</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Status Ketersediaan</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Batas Minimum</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Stok Saat Ini</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Indikator</th>
                <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', textAlign: 'right' }}>Penyesuaian</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const isLow = p.stock <= (p.minStock ?? 10) && p.stock > 0;
                const isOut = p.stock === 0;

                return (
                  <tr
                    key={p.id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      transition: 'background var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFFBF7')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '14px' }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                        Harga Jual: Rp {p.price.toLocaleString('id-ID')}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <Badge
                        status={p.status === 'active' ? 'active' : 'inactive'}
                        label={p.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        size="sm"
                      />
                    </td>

                    <td style={{ padding: '14px 18px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      {p.minStock ?? 10} unit
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: isOut ? 'var(--color-danger)' : isLow ? 'var(--color-warning)' : 'var(--color-text)'
                        }}
                      >
                        {p.stock}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--color-muted)', marginLeft: '4px' }}>unit</span>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {isOut ? (
                        <Badge status="out_of_stock" label="Habis (0 unit)" size="sm" />
                      ) : isLow ? (
                        <Badge status="low_stock" label={`Menipis (≤ ${p.minStock ?? 10})`} size="sm" />
                      ) : (
                        <Badge status="available" label="Stok Aman" size="sm" />
                      )}
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={PlusCircle}
                          onClick={() => handleOpenAdjust(p, 'in')}
                          style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
                        >
                          Masuk
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={MinusCircle}
                          onClick={() => handleOpenAdjust(p, 'out')}
                          disabled={p.stock <= 0}
                          style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                        >
                          Keluar
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Riwayat Mutasi Stok (BR-06) */}
      {activeTab === 'history' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            overflowX: 'auto'
          }}
        >
          {filteredLogs.length === 0 ? (
            <EmptyState
              icon={History}
              title="Belum ada riwayat mutasi stok"
              description="Aktivitas masuk, keluar, dan transaksi produk akan tercatat otomatis di sini."
            />
          ) : (
            <table style={{ textAlign: 'left', minWidth: '760px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: '#FAFAFA' }}>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Waktu & Tanggal</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Nama Produk</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Tipe Mutasi</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Perubahan</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Stok (Sebelum ➔ Sesudah)</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Alasan Perubahan</th>
                  <th style={{ padding: '14px 18px', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)' }}>Operator</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const isPositive = log.quantity > 0;
                  return (
                    <tr
                      key={log.id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        transition: 'background var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFFBF7')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '12px 18px', fontSize: '12px', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} />
                          <span>{new Date(log.createdAt).toLocaleString('id-ID')}</span>
                        </div>
                      </td>

                      <td style={{ padding: '12px 18px', fontWeight: 600, fontSize: '13px', color: 'var(--color-text)' }}>
                        {log.productName}
                      </td>

                      <td style={{ padding: '12px 18px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor:
                              log.type === 'in' || log.type === 'initial'
                                ? 'var(--color-success-bg)'
                                : log.type === 'sale'
                                ? 'var(--color-primary-light)'
                                : 'var(--color-danger-bg)',
                            color:
                              log.type === 'in' || log.type === 'initial'
                                ? 'var(--color-success)'
                                : log.type === 'sale'
                                ? 'var(--color-primary)'
                                : 'var(--color-danger)'
                          }}
                        >
                          {log.type === 'in' ? (
                            <ArrowUpRight size={12} />
                          ) : log.type === 'initial' ? (
                            <Boxes size={12} />
                          ) : (
                            <ArrowDownLeft size={12} />
                          )}
                          {log.type === 'in'
                            ? 'Stok Masuk'
                            : log.type === 'initial'
                            ? 'Stok Awal'
                            : log.type === 'sale'
                            ? 'Penjualan'
                            : 'Stok Keluar'}
                        </span>
                      </td>

                      <td style={{ padding: '12px 18px', fontWeight: 700, fontSize: '14px', color: isPositive ? 'var(--color-success)' : 'var(--color-danger)' }}>
                        {isPositive ? `+${log.quantity}` : log.quantity}
                      </td>

                      <td style={{ padding: '12px 18px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        {log.previousStock} ➔ <strong style={{ color: 'var(--color-text)' }}>{log.currentStock}</strong>
                      </td>

                      <td style={{ padding: '12px 18px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        {log.reason}
                      </td>

                      <td style={{ padding: '12px 18px', fontSize: '12px', color: 'var(--color-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <User size={12} />
                          <span>{log.operatorName || 'Admin'}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal Penyesuaian Stok (Masuk / Keluar) */}
      <Modal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        title={adjustType === 'in' ? 'Tambah Stok Masuk' : 'Catat Stok Keluar / Penyesuaian'}
        maxWidth="480px"
      >
        <form onSubmit={handleSaveAdjustment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-50)',
              border: '1px solid var(--color-primary-light)'
            }}
          >
            <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Produk yang Disesuaikan:</div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text)', marginTop: '2px' }}>
              {selectedProduct?.name}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Stok Tersedia Saat Ini: <strong>{selectedProduct?.stock} unit</strong> (Batas min: {selectedProduct?.minStock ?? 10})
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              type="button"
              variant={adjustType === 'in' ? 'primary' : 'secondary'}
              onClick={() => setAdjustType('in')}
              style={{ flex: 1 }}
              icon={ArrowUpRight}
            >
              Stok Masuk
            </Button>
            <Button
              type="button"
              variant={adjustType === 'out' ? 'danger' : 'secondary'}
              onClick={() => setAdjustType('out')}
              style={{ flex: 1 }}
              icon={ArrowDownLeft}
            >
              Stok Keluar
            </Button>
          </div>

          <Input
            label={`Jumlah Unit yang di${adjustType === 'in' ? 'tambahkan' : 'keluarkan'}`}
            type="number"
            min="1"
            max={adjustType === 'out' ? selectedProduct?.stock : undefined}
            required
            placeholder="Contoh: 15"
            value={adjustQty}
            onChange={(e) => setAdjustQty(e.target.value)}
            helperText={
              adjustType === 'out'
                ? `Maksimal pengurangan: ${selectedProduct?.stock} unit (BR-02: stok tidak boleh negatif).`
                : 'Unit akan langsung diakumulasikan ke stok aktif.'
            }
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: 'var(--font-size-base)', fontWeight: 500, color: 'var(--color-text)' }}>
              Alasan Penyesuaian (Wajib BR-06) <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="Contoh: Pasokan baru dari pemasok bahan, retur kemasan bocor..."
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: 'var(--font-size-base)',
                resize: 'vertical'
              }}
            />
          </div>

          {adjustError && (
            <div style={{ fontSize: '13px', color: 'var(--color-danger)', backgroundColor: 'var(--color-danger-bg)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
              {adjustError}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsAdjustModalOpen(false)}>
              Batal
            </Button>
            <Button variant={adjustType === 'in' ? 'primary' : 'danger'} type="submit">
              Konfirmasi Perubahan Stok
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
