import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PackageOpen } from 'lucide-react';
import { productRepository } from '../../repositories/productRepository';
import { categoryRepository } from '../../repositories/categoryRepository';
import { ProductCard } from '../../components/store/ProductCard';

export const StoreProductsPage = ({ defaultMode = 'products' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const activeCategory = searchParams.get('category') || 'all';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeSearch = searchParams.get('search') || '';
  const [localSearch, setLocalSearch] = useState(activeSearch);

  useEffect(() => {
    setLocalSearch(activeSearch);
  }, [activeSearch]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        productRepository.getAll({
          search: activeSearch,
          categoryId: activeCategory,
          sort: activeSort,
        }),
        categoryRepository.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  }, [activeSearch, activeCategory, activeSort]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  return (
    <div className="rc-container" style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Header & Category Chips */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-text)' }}>
              {defaultMode === 'categories' ? 'Jelajahi Kategori Keripik' : 'Katalog Produk RasanyaChips'}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--color-muted)' }}>
              Menampilkan {products.length} produk siap kirim
              {activeSearch ? ` untuk kata kunci "${activeSearch}"` : ''}
            </p>
          </div>

          {/* Sort & Search Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#FAFAFA' }}>
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Cari rasa keripik..."
                style={{ padding: '8px 12px', border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '13px', minWidth: '180px' }}
              />
              <button type="submit" style={{ padding: '8px 12px', color: 'var(--color-primary)' }} aria-label="Cari">
                <Search size={16} />
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <SlidersHorizontal size={15} color="#6B7280" />
              <select
                value={activeSort}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Urutkan produk"
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                <option value="newest">Terbaru</option>
                <option value="bestseller">Terlaris</option>
                <option value="price_asc">Harga: Terendah</option>
                <option value="price_desc">Harga: Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            style={{
              padding: '7px 14px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 600,
              border: '1px solid',
              borderColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-border)',
              backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : '#FFFFFF',
              color: activeCategory === 'all' ? '#FFFFFF' : 'var(--color-text-secondary)',
            }}
          >
            Semua Kategori
          </button>

          {categories.map((cat) => {
            const isSelected = String(activeCategory) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', String(cat.id))}
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  fontSize: '13px',
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                  backgroundColor: isSelected ? 'var(--color-primary)' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
              >
                {cat.name} ({cat.activeProductCount ?? cat.productCount})
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', color: 'var(--color-muted)' }}>
          Memuat katalog produk...
        </div>
      ) : products.length === 0 ? (
        <div
          style={{
            padding: '60px 24px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
          }}
        >
          <PackageOpen size={42} color="#9CA3AF" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>Produk tidak ditemukan</h3>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '16px' }}>
            Coba kata kunci lain atau reset filter kategori.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontWeight: 700,
            }}
          >
            Tampilkan Semua Produk
          </button>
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
    </div>
  );
};
