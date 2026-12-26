import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight, PackageOpen, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatRupiah } from '../../utils/format';
import { Button } from '../../components/common/Button';

export const CartPage = () => {
  const { cart, cartLoading, updateCartItem, removeCartItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [selectedIds, setSelectedIds] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const availableIds = (cart.items || []).filter((i) => i.isAvailable).map((i) => i.productId);
    setSelectedIds((prev) => {
      if (prev.length === 0) return availableIds;
      const valid = prev.filter((id) => availableIds.includes(id));
      return valid.length > 0 ? valid : availableIds;
    });
  }, [cart.items]);

  const items = cart.items || [];
  const availableItems = items.filter((i) => i.isAvailable);
  const allSelected = availableItems.length > 0 && availableItems.every((i) => selectedIds.includes(i.productId));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(availableItems.map((i) => i.productId));
    }
  };

  const toggleItem = (productId) => {
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleQtyChange = async (item, nextQty) => {
    if (nextQty > item.stock) {
      toast.warning(`Stok ${item.name} hanya tersisa ${item.stock}.`);
      return;
    }
    setBusyId(item.productId);
    try {
      await updateCartItem(item.productId, nextQty);
    } catch (err) {
      toast.error(err.message || 'Gagal memperbarui jumlah.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (item) => {
    setBusyId(item.productId);
    try {
      await removeCartItem(item.productId);
      toast.success(`"${item.name}" dihapus dari keranjang.`);
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus item.');
    } finally {
      setBusyId(null);
    }
  };

  const selectedItems = items.filter((i) => i.isAvailable && selectedIds.includes(i.productId));
  const selectedSubtotal = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const selectedCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0);
  const freeShippingRemaining = Math.max(0, 100000 - selectedSubtotal);

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      toast.warning('Pilih minimal satu produk untuk checkout.');
      return;
    }
    navigate('/checkout', { state: { selectedProductIds: selectedIds } });
  };

  if (cartLoading) {
    return (
      <div className="rc-container" style={{ paddingTop: '28px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '56px', textAlign: 'center', color: 'var(--color-muted)' }}>
          Memuat keranjang belanja...
        </div>
      </div>
    );
  }

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShoppingCart size={22} color="#EE4D2D" /> Keranjang Belanja
        </h1>
        <Link to="/products" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>
          + Tambah Produk Lain
        </Link>
      </div>

      {items.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '64px 24px', textAlign: 'center' }}>
          <PackageOpen size={46} color="#9CA3AF" style={{ marginBottom: '12px' }} />
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>Keranjang belanja Anda masih kosong</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '18px' }}>
            Yuk jelajahi berbagai keripik lezat khas RasanyaChips sekarang!
          </p>
          <Link
            to="/products"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 20px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontWeight: 700,
            }}
          >
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(290px, 1fr)', gap: '18px', alignItems: 'start' }} className="rc-cart-grid">
          {/* Cart Items List */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#FAFAFA' }}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                aria-label="Pilih semua produk"
                style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary)' }}
              />
              <span style={{ fontWeight: 700, fontSize: '13.5px' }}>Pilih Semua ({availableItems.length} produk tersedia)</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map((item) => {
                const checked = item.isAvailable && selectedIds.includes(item.productId);
                return (
                  <div
                    key={item.productId}
                    style={{
                      padding: '16px 18px',
                      borderBottom: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      flexWrap: 'wrap',
                      opacity: item.isAvailable ? 1 : 0.65,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!item.isAvailable}
                      onChange={() => toggleItem(item.productId)}
                      aria-label={`Pilih ${item.name}`}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary)' }}
                    />

                    <Link to={`/products/${item.productId}`} style={{ width: '72px', height: '72px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-border)', flexShrink: 0 }}>
                      <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Link>

                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                      <Link to={`/products/${item.productId}`} style={{ fontWeight: 700, fontSize: '14px', color: 'var(--color-text)' }}>
                        {item.name}
                      </Link>
                      <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '2px' }}>
                        {item.categoryName} • Stok tersedia: {item.stock}
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
                        {formatRupiah(item.price)}
                      </div>
                      {!item.isAvailable && (
                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-danger)', marginTop: '2px' }}>
                          Produk sedang tidak tersedia / stok habis
                        </div>
                      )}
                    </div>

                    {/* Qty Stepper */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: '6px', overflow: 'hidden' }}>
                      <button
                        type="button"
                        disabled={busyId === item.productId || item.quantity <= 1}
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                        style={{ padding: '6px 10px', backgroundColor: '#FAFAFA', borderRight: '1px solid var(--color-border)' }}
                        aria-label="Kurangi jumlah"
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ padding: '0 12px', fontWeight: 700, fontSize: '13px' }}>{item.quantity}</span>
                      <button
                        type="button"
                        disabled={busyId === item.productId || item.quantity >= item.stock}
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                        style={{ padding: '6px 10px', backgroundColor: '#FAFAFA', borderLeft: '1px solid var(--color-border)' }}
                        aria-label="Tambah jumlah"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div style={{ minWidth: '105px', textAlign: 'right', fontWeight: 800, color: 'var(--color-text)' }}>
                      {formatRupiah(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      disabled={busyId === item.productId}
                      onClick={() => handleRemove(item)}
                      aria-label={`Hapus ${item.name}`}
                      style={{ color: 'var(--color-danger)', padding: '6px' }}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-border)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'sticky', top: '130px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800 }}>Ringkasan Belanja</h2>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: freeShippingRemaining === 0 ? 'var(--color-success-bg)' : 'var(--color-yellow-soft)',
                color: freeShippingRemaining === 0 ? 'var(--color-success)' : 'var(--color-warning)',
                fontSize: '12px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Truck size={16} style={{ flexShrink: 0 }} />
              {freeShippingRemaining === 0 ? (
                <span>Selamat! Anda mendapatkan Gratis Ongkir.</span>
              ) : (
                <span>Tambah belanja {formatRupiah(freeShippingRemaining)} lagi untuk Gratis Ongkir!</span>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'var(--color-text-secondary)' }}>
              <span>Total Item Dipilih</span>
              <strong>{selectedCount} pcs</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', borderTop: '1px solid var(--color-border)', paddingTop: '12px' }}>
              <span style={{ fontWeight: 700 }}>Subtotal Produk</span>
              <strong style={{ fontSize: '18px', color: 'var(--color-primary)' }}>{formatRupiah(selectedSubtotal)}</strong>
            </div>

            <Button
              variant="primary"
              size="lg"
              icon={ArrowRight}
              disabled={selectedItems.length === 0}
              onClick={handleCheckout}
              style={{ width: '100%' }}
            >
              Checkout ({selectedItems.length})
            </Button>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 860px) {
          .rc-cart-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
