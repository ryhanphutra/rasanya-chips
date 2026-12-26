import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Layers,
  Tag,
} from 'lucide-react';
import { productRepository } from '../../repositories/productRepository';
import { categoryRepository } from '../../repositories/categoryRepository';
import { ProductCard } from '../../components/store/ProductCard';

const BANNERS = [
  {
    badge: 'PROMO SPESIAL RASANYACHIPS',
    title: 'Keripik Renyah Fresh Setiap Hari!',
    subtitle: 'Nikmati keripik singkong balado, pisang cokelat lumer, hingga tempe daun jeruk dengan harga spesial langsung dari produsen.',
    ctaText: 'Belanja Sekarang',
    ctaLink: '/products',
    gradient: 'linear-gradient(135deg, #EE4D2D 0%, #FF7337 60%, #F59E0B 100%)',
  },
  {
    badge: 'GRATIS ONGKIR',
    title: 'Gratis Ongkir Belanja Min. Rp 100.000',
    subtitle: 'Berlaku otomatis saat checkout untuk semua varian keripik favoritmu. Packing aman dengan bubble wrap.',
    ctaText: 'Lihat Produk Terlaris',
    ctaLink: '/products?sort=bestseller',
    gradient: 'linear-gradient(135deg, #EA580C 0%, #F97316 65%, #FB923C 100%)',
  },
];

export const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBanner, setActiveBanner] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [prods, cats] = await Promise.all([
          productRepository.getAll({ sort: 'bestseller' }),
          categoryRepository.getAll(),
        ]);
        if (mounted) {
          setProducts(prods);
          setCategories(cats);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % BANNERS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const banner = BANNERS[activeBanner];

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hero Banner & Side Highlights */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
          gap: '14px',
        }}
        className="rc-hero-grid"
      >
        {/* Main Promo Banner */}
        <div
          style={{
            background: banner.gradient,
            borderRadius: 'var(--radius-lg)',
            padding: '32px 28px',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '240px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                marginBottom: '12px',
              }}
            >
              <Sparkles size={13} />
              {banner.badge}
            </span>
            <h1 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px' }}>
              {banner.title}
            </h1>
            <p style={{ fontSize: '13.5px', opacity: 0.94, maxWidth: '520px', lineHeight: 1.55 }}>
              {banner.subtitle}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px' }}>
            <Link
              to={banner.ctaLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-primary)',
                padding: '10px 18px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '13px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              }}
            >
              <span>{banner.ctaText}</span>
              <ArrowRight size={15} />
            </Link>

            <div style={{ display: 'flex', gap: '6px' }}>
              {BANNERS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveBanner(idx)}
                  aria-label={`Banner ${idx + 1}`}
                  style={{
                    width: idx === activeBanner ? '22px' : '8px',
                    height: '8px',
                    borderRadius: '999px',
                    backgroundColor: idx === activeBanner ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
                    transition: 'width 0.2s ease',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Two Promo Side Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              padding: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Truck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--color-text)' }}>Gratis Ongkir</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Otomatis untuk belanja minimal Rp 100.000</div>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              padding: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--color-yellow-soft)', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--color-text)' }}>100% Jaminan Segar</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Kemasan higienis zip-lock &amp; tanpa pengawet</div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Pilihan */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="#EE4D2D" />
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text)' }}>KATEGORI PILIHAN</h2>
          </div>
          <Link to="/categories" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            Lihat Semua <ArrowRight size={14} />
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: '12px',
          }}
        >
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FFFBF9',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'border-color 0.15s ease, transform 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-primary)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-primary-light)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Tag size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {cat.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                  {cat.activeProductCount ?? cat.productCount} produk
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rekomendasi Produk Terlaris */}
      <section>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            borderBottom: '3px solid var(--color-primary)',
            padding: '14px 20px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={20} color="#EE4D2D" />
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-primary)' }}>
              REKOMENDASI KERIPIK TERLARIS
            </h2>
          </div>
          <Link to="/products" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            Semua Produk <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-muted)', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
            Memuat produk RasanyaChips...
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '14px',
            }}
          >
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <style>{`
        @media (max-width: 820px) {
          .rc-hero-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
