import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package } from 'lucide-react';
import { formatRupiah } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();
  const [adding, setAdding] = useState(false);

  const isOutOfStock = product.stock <= 0;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    if (!isAuthenticated) {
      toast.info('Silakan login terlebih dahulu untuk menambahkan ke keranjang.');
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, 1);
      toast.success(`"${product.name}" ditambahkan ke keranjang!`);
    } catch (err) {
      toast.error(err.message || 'Gagal menambahkan produk ke keranjang.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link
      to={`/products/${product.id}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-white)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-hover)';
        e.currentTarget.style.borderColor = '#FECDBB';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--color-border)';
      }}
    >
      {/* Product Image */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          backgroundColor: '#FFF7ED',
          overflow: 'hidden',
        }}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)' }}>
            <Package size={36} />
          </div>
        )}

        {/* Mall / Official Badge */}
        <span
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-white)',
            fontSize: '10px',
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: '4px',
            letterSpacing: '0.2px',
          }}
        >
          {product.categoryName || 'RasanyaChips'}
        </span>

        {isOutOfStock && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            Stok Habis
          </div>
        )}
      </div>

      {/* Product Info */}
      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1, gap: '8px' }}>
        <h3
          className="rc-line-clamp-2"
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--color-text)',
            lineHeight: 1.4,
            minHeight: '36px',
          }}
        >
          {product.name}
        </h3>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px' }}>
            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-primary)' }}>
              {formatRupiah(product.price)}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
              {product.soldCount || 0} terjual
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: product.stock <= (product.minStock || 10) ? 'var(--color-warning)' : 'var(--color-success)',
              }}
            >
              Stok: {product.stock}
            </span>

            <button
              type="button"
              disabled={isOutOfStock || adding}
              onClick={handleQuickAdd}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: isOutOfStock ? '#E5E7EB' : 'var(--color-primary-light)',
                color: isOutOfStock ? '#9CA3AF' : 'var(--color-primary)',
                border: isOutOfStock ? '1px solid #E5E7EB' : '1px solid #FECDBB',
                fontSize: '11px',
                fontWeight: 700,
                transition: 'background 0.15s ease',
              }}
              aria-label={`Tambah ${product.name} ke keranjang`}
            >
              <ShoppingCart size={13} />
              <span>{adding ? '...' : '+ Keranjang'}</span>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};
