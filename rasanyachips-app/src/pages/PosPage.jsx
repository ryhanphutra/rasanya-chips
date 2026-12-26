import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Search,
  CheckCircle2,
  Printer,
  RotateCcw,
  Receipt,
  CreditCard,
  Banknote,
  QrCode,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { productRepository } from '../repositories/productRepository';
import { categoryRepository } from '../repositories/categoryRepository';
import { transactionRepository } from '../repositories/transactionRepository';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const PosPage = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Cart State: [{ product, quantity }]
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashReceived, setCashReceived] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Receipt Modal State
  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productRepository.getAll({ includeInactive: true }),
        categoryRepository.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      toast.error(err.message || 'Gagal memuat katalog POS.');
    }
  };

  // Add product to cart
  const handleAddToCart = (product) => {
    // BR-03: Produk nonaktif atau stok 0 tidak dapat dibeli
    if (product.status !== 'active') {
      toast.warning(`Produk "${product.name}" sedang nonaktif dan tidak dapat dijual (BR-03).`);
      return;
    }
    if (product.stock <= 0) {
      toast.error(`Stok "${product.name}" habis (0 unit) (BR-03).`);
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const currentQty = prevCart[existingIndex].quantity;
        if (currentQty + 1 > product.stock) {
          toast.warning(`Maksimal stok tersedia untuk "${product.name}" adalah ${product.stock} unit.`);
          return prevCart;
        }
        const updated = [...prevCart];
        updated[existingIndex] = { ...updated[existingIndex], quantity: currentQty + 1 };
        return updated;
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });
  };

  const handleUpdateQty = (productId, delta) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.product.stock) {
              toast.warning(`Stok tidak mencukupi (Tersedia: ${item.product.stock} unit).`);
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setCashReceived('');
  };

  // Calculations (BR-08)
  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const numericCash = Number(cashReceived) || (paymentMethod === 'Tunai' ? 0 : totalAmount);
  const changeAmount = paymentMethod === 'Tunai' && numericCash >= totalAmount ? numericCash - totalAmount : 0;

  // Process Transaction (BR-04, BR-05)
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.warning('Keranjang transaksi masih kosong.');
      return;
    }

    if (paymentMethod === 'Tunai' && numericCash < totalAmount) {
      toast.error('Uang tunai yang diterima kurang dari total pembayaran.');
      return;
    }

    // BR-05: Cegah klik ganda / double submit
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      const transactionItems = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity
      }));

      const newTrx = await transactionRepository.createPosTransaction({
        items: transactionItems,
        paymentMethod: paymentMethod,
        cashReceived: paymentMethod === 'Tunai' ? numericCash : totalAmount,
      });

      // Sukses!
      toast.success(`Transaksi ${newTrx.orderNumber} berhasil diproses.`);
      setReceiptData(newTrx);
      setIsReceiptOpen(true);
      handleClearCart();
      await loadData(); // Segera sinkronkan stok produk yang berkurang (BR-04)
    } catch (err) {
      toast.error(err.message || 'Gagal memproses transaksi.');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'all' || String(p.categoryId) === String(selectedCategory);
    return matchSearch && matchCategory;
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.8fr) minmax(320px, 1.2fr)',
        gap: '20px',
        alignItems: 'start'
      }}
      className="pos-container"
    >
      {/* Kolom Kiri: Katalog & Pemilihan Produk */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Search & Kategori Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: 'var(--color-surface)',
            padding: '14px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <div style={{ flex: 1, minWidth: '180px' }}>
            <Input
              placeholder="Cari keripik yang dipesan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ width: '180px' }}>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {/* Grid Kartu Produk */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '14px'
          }}
        >
          {filteredProducts.map((p) => {
            const isOutOfStock = p.stock <= 0;
            const isInactive = p.status !== 'active';
            const disabled = isOutOfStock || isInactive;
            const cartItem = cart.find((item) => item.product.id === p.id);

            return (
              <div
                key={p.id}
                onClick={() => !disabled && handleAddToCart(p)}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 'var(--radius-lg)',
                  border: cartItem
                    ? '2px solid var(--color-primary)'
                    : '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.6 : 1,
                  transition: 'all var(--transition-fast)',
                  position: 'relative'
                }}
              >
                {/* Gambar Produk */}
                <div style={{ height: '120px', width: '100%', backgroundColor: '#F3F4F6', position: 'relative' }}>
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  {cartItem && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-white)',
                        borderRadius: 'var(--radius-full)',
                        padding: '2px 8px',
                        fontSize: '11px',
                        fontWeight: 700,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }}
                    >
                      {cartItem.quantity} di keranjang
                    </div>
                  )}
                </div>

                {/* Konten Produk */}
                <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.3, marginBottom: '4px' }}>
                      {p.name}
                    </h4>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      Rp {p.price.toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                      Stok: <strong>{p.stock}</strong> unit
                    </span>
                    {isInactive ? (
                      <Badge status="inactive" label="Nonaktif" size="sm" />
                    ) : isOutOfStock ? (
                      <Badge status="out_of_stock" label="Habis" size="sm" />
                    ) : p.stock <= (p.minStock ?? 10) ? (
                      <Badge status="low_stock" label="Menipis" size="sm" />
                    ) : (
                      <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 600 }}>Tersedia</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kolom Kanan: Keranjang Kasir & Pembayaran */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: '80px',
          overflow: 'hidden'
        }}
      >
        {/* Cart Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FCFCFD'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingCart size={18} color="var(--color-primary)" />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text)' }}>
              Keranjang Transaksi
            </h3>
          </div>
          {cart.length > 0 && (
            <button
              onClick={handleClearCart}
              style={{
                fontSize: '12px',
                color: 'var(--color-danger)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RotateCcw size={13} />
              <span>Kosongkan</span>
            </button>
          )}
        </div>

        {/* Item List */}
        <div style={{ padding: '16px 20px', maxHeight: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--color-muted)' }}>
              <ShoppingCart size={32} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
              <p style={{ fontSize: '13px' }}>Pilih produk keripik dari daftar di samping untuk menambahkan ke transaksi.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  paddingBottom: '10px',
                  borderBottom: '1px solid #F3F4F6'
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.product.name}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                    @ Rp {item.product.price.toLocaleString('id-ID')}
                  </div>
                </div>

                {/* Counter Qty */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleUpdateQty(item.product.id, -1)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'var(--color-white)'
                    }}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontSize: '13px', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQty(item.product.id, 1)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'var(--color-white)'
                    }}
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div style={{ textAlign: 'right', minWidth: '70px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text)' }}>
                    Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveFromCart(item.product.id)}
                  style={{ color: 'var(--color-muted)', padding: '4px' }}
                  title="Hapus dari keranjang"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Payment & Checkout Section */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#FAFAFA',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          {/* Total Calculation (BR-08) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Total Belanja:</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              Rp {totalAmount.toLocaleString('id-ID')}
            </span>
          </div>

          {/* Payment Method Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>
              Metode Pembayaran
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {[
                { name: 'Tunai', icon: Banknote },
                { name: 'QRIS', icon: QrCode },
                { name: 'Transfer', icon: CreditCard }
              ].map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setPaymentMethod(m.name)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '8px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${paymentMethod === m.name ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    backgroundColor: paymentMethod === m.name ? 'var(--color-primary-light)' : 'var(--color-white)',
                    color: paymentMethod === m.name ? 'var(--color-primary)' : 'var(--color-text)',
                    fontSize: '12px',
                    fontWeight: 600,
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <m.icon size={16} />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tunai Details: Nominal Diterima & Kembalian */}
          {paymentMethod === 'Tunai' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Input
                label="Uang Tunai Diterima (Rp)"
                type="number"
                placeholder={String(totalAmount)}
                value={cashReceived}
                onChange={(e) => setCashReceived(e.target.value)}
                helperText="Masukkan nominal uang tunai dari pembeli"
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-white)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Uang Kembalian:</span>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-success)' }}>
                  Rp {changeAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          {/* BR-05: Cegah klik berulang dengan tombol proses */}
          <Button
            variant="primary"
            size="lg"
            onClick={handleCheckout}
            disabled={cart.length === 0 || isProcessing}
            isLoading={isProcessing}
            style={{ width: '100%', height: '46px', fontSize: '15px' }}
          >
            {isProcessing ? 'Menyimpan & Mengurangi Stok...' : 'Selesaikan Transaksi & Cetak'}
          </Button>
        </div>
      </div>

      {/* Modal Bukti Transaksi / Nota Struk */}
      <Modal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        title="Bukti Transaksi Penjualan"
        maxWidth="420px"
      >
        {receiptData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Header Nota */}
            <div style={{ textAlign: 'center', borderBottom: '1px dashed var(--color-border)', paddingBottom: '14px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.2rem' }}>
                <Flame size={20} />
                <span>RasanyaChips</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '2px' }}>
                Sistem Penjualan Toko Keripik
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: '6px' }}>
                No: <strong>{receiptData.orderNumber || receiptData.id}</strong> | {new Date(receiptData.createdAt).toLocaleString('id-ID')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                Kasir: {receiptData.handledBy || currentUser?.name || 'Admin'}
              </div>
            </div>

            {/* Item list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {receiptData.items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.productName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                      {item.quantity} x Rp {item.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>

            {/* Total & Payment details */}
            <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '15px' }}>
                <span>Total:</span>
                <span style={{ color: 'var(--color-primary)' }}>Rp {receiptData.totalAmount.toLocaleString('id-ID')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-muted)' }}>
                <span>Metode Pembayaran:</span>
                <span>{receiptData.paymentMethod}</span>
              </div>
              {receiptData.paymentMethod === 'Tunai' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-muted)' }}>
                    <span>Tunai Diterima:</span>
                    <span>Rp {receiptData.cashReceived.toLocaleString('id-ID')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                    <span>Kembalian:</span>
                    <span style={{ color: 'var(--color-success)' }}>Rp {receiptData.cashChange.toLocaleString('id-ID')}</span>
                  </div>
                </>
              )}
            </div>

            <div style={{ backgroundColor: 'var(--color-yellow-soft)', padding: '10px', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '11px', color: 'var(--color-warning)' }}>
              Stok produk telah otomatis diperbarui & dicatat ke riwayat mutasi (BR-04).
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <Button
                variant="secondary"
                icon={Printer}
                onClick={() => window.print()}
                style={{ flex: 1 }}
              >
                Cetak Struk
              </Button>
              <Button
                variant="primary"
                onClick={() => setIsReceiptOpen(false)}
                style={{ flex: 1 }}
              >
                Selesai / Transaksi Baru
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        @media (max-width: 900px) {
          .pos-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
