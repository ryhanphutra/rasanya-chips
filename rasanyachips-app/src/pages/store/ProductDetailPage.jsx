import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Minus,
  Plus,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Package,
} from 'lucide-react';
import { productRepository } from '../../repositories/productRepository';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatRupiah } from '../../utils/format';
import { Badge } from '../../components/common/Badge';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await productRepository.getById(id);
        if (mounted) {
          setProduct(data);
          setQuantity(data.stock > 0 ? 1 : 0);
        }
      } catch {
        if (mounted) setProduct(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="rc-container" style={{ paddingTop: '32px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '60px', textAlign: 'center', color: 'var(--color-muted)' }}>
          Memuat detail produk...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rc-container" style={{ paddingTop: '32px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '60px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Produk tidak ditemukan</h2>
          <Link to="/products" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
            Kembali ke katalog produk
          </Link>
        </div>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Silakan login terlebih dahulu untuk berbelanja.');
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    setSubmitting(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(`${quantity}x ${product.name} berhasil masuk ke keranjang!`);
    } catch (err) {
      toast.error(err.message || 'Gagal menambahkan produk ke keranjang.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.info('Silakan login terlebih dahulu untuk melanjutkan checkout.');
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    navigate('/checkout', {
      state: {
        directItems: [{ product, quantity }],
      },
    });
  };

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--color-text-secondary)' }}
        >
          <ArrowLeft size={16} /> Kembali
        </button>
      </div>

      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '24px',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.35fr)',
          gap: '32px',
        }}
        className="rc-detail-grid"
      >
        {/* Product Photo */}
        <div
          style={{
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            backgroundColor: '#FFF7ED',
            border: '1px solid var(--color-border)',
            aspectRatio: '1 / 1',
          }}
        >
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={48} color="#9CA3AF" />
            </div>
          )}
        </div>

        {/* Product Details & Purchase Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Badge status="primary" label={product.categoryName || 'Keripik'} size="sm" />
            <Badge
              status={outOfStock ? 'out_of_stock' : product.stock <= product.minStock ? 'low_stock' : 'available'}
              label={outOfStock ? 'Stok Habis' : `Stok Tersedia: ${product.stock}`}
              size="sm"
            />
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-text)', lineHeight: 1.3 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: 'var(--color-muted)' }}>
            <span>Terjual <strong style={{ color: 'var(--color-text)' }}>{product.soldCount || 0}</strong></span>
            <span>•</span>
            <span>Berat <strong style={{ color: 'var(--color-text)' }}>{product.weightGram || 250}g</strong></span>
          </div>

          <div
            style={{
              backgroundColor: '#FFF5F1',
              borderRadius: '10px',
              padding: '16px 20px',
              border: '1px solid #FFE2D9',
            }}
          >
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-primary)' }}>
              {formatRupiah(product.price)}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
              Deskripsi Produk
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
              {product.description || 'Keripik pilihan renyah dengan bumbu khas RasanyaChips.'}
            </p>
          </div>

          {/* Quantity Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '6px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Kuantitas</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: '8px', overflow: 'hidden' }}>
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                style={{ padding: '8px 12px', backgroundColor: '#FAFAFA', borderRight: '1px solid var(--color-border)' }}
                aria-label="Kurangi jumlah"
              >
                <Minus size={15} />
              </button>
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                disabled={outOfStock}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!Number.isNaN(v)) {
                    setQuantity(Math.min(product.stock, Math.max(1, v)));
                  }
                }}
                style={{ width: '56px', textAlign: 'center', border: 'none', outline: 'none', fontWeight: 700 }}
              />
              <button
                type="button"
                disabled={outOfStock || quantity >= product.stock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                style={{ padding: '8px 12px', backgroundColor: '#FAFAFA', borderLeft: '1px solid var(--color-border)' }}
                aria-label="Tambah jumlah"
              >
                <Plus size={15} />
              </button>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
              Tersisa {product.stock} pcs
            </span>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '8px' }}>
            <button
              type="button"
              disabled={outOfStock || submitting}
              onClick={handleAddToCart}
              style={{
                flex: '1 1 180px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '13px 20px',
                borderRadius: '8px',
                border: '1.5px solid var(--color-primary)',
                backgroundColor: outOfStock ? '#F3F4F6' : 'var(--color-primary-light)',
                color: outOfStock ? '#9CA3AF' : 'var(--color-primary)',
                fontWeight: 700,
                fontSize: '14px',
              }}
            >
              <ShoppingCart size={18} />
              <span>{submitting ? 'Menambahkan...' : 'Masukkan Keranjang'}</span>
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              style={{
                flex: '1 1 180px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '13px 20px',
                borderRadius: '8px',
                backgroundColor: outOfStock ? '#D1D5DB' : 'var(--color-primary)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '14px',
                boxShadow: outOfStock ? 'none' : '0 4px 12px rgba(238, 77, 45, 0.28)',
              }}
            >
              <Zap size={18} />
              <span>{outOfStock ? 'Stok Habis' : 'Beli Sekarang'}</span>
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Truck size={16} color="#EE4D2D" /> Gratis Ongkir min. Rp 100.000
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} color="#16A34A" /> Garansi Produk Segar &amp; Original
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .rc-detail-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </div>
  );
};
