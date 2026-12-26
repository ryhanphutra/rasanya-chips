import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Flame,
  Search,
  ShoppingCart,
  User,
  LogOut,
  PackageCheck,
  LayoutDashboard,
  Menu,
  X,
  Home,
  ShoppingBag,
  Grid,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export const MarketplaceLayout = () => {
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Anda telah keluar dari akun.');
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-background)' }}>
      {/* Top Orange Marketplace Header (Shopee-inspired) */}
      <header
        style={{
          background: 'linear-gradient(180deg, #EE4D2D 0%, #F96332 100%)',
          color: '#FFFFFF',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: '0 2px 10px rgba(238, 77, 45, 0.2)',
        }}
      >
        {/* Utility Bar */}
        <div
          className="rc-hide-mobile"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.16)',
            fontSize: '12px',
            padding: '6px 0',
          }}
        >
          <div
            className="rc-container"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', opacity: 0.95 }}>
              <span>Toko Resmi Keripik Renyah &amp; Gurih</span>
              <span>•</span>
              <span>Gratis Ongkir Min. Belanja Rp 100.000</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    padding: '2px 10px',
                    borderRadius: '999px',
                    fontWeight: 600,
                  }}
                >
                  <LayoutDashboard size={12} />
                  <span>Panel Admin</span>
                </Link>
              )}

              {isAuthenticated ? (
                <>
                  <Link to="/orders" style={{ fontWeight: 500 }}>Pesanan Saya</Link>
                  <Link to="/profile" style={{ fontWeight: 600 }}>{currentUser?.name}</Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{ color: '#FFFFFF', fontWeight: 500, opacity: 0.9 }}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link to="/register" style={{ fontWeight: 600 }}>Daftar</Link>
                  <span style={{ opacity: 0.5 }}>|</span>
                  <Link to="/login" style={{ fontWeight: 600 }}>Masuk</Link>
                  <span style={{ opacity: 0.5 }}>|</span>
                  <Link to="/admin/login" style={{ opacity: 0.9 }}>Admin</Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="rc-container" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="rc-show-mobile-only"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu Navigasi"
            style={{ color: '#FFFFFF', padding: '4px' }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Brand Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 3px 8px rgba(0,0,0,0.12)',
              }}
            >
              <Flame size={24} />
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.4px', lineHeight: 1.1 }}>
                RasanyaChips
              </div>
              <div className="rc-hide-mobile" style={{ fontSize: '11px', opacity: 0.9 }}>
                Marketplace Keripik Nusantara
              </div>
            </div>
          </Link>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '3px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              maxWidth: '640px',
            }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari keripik singkong balado, pisang cokelat, tempe..."
              aria-label="Cari produk"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '8px 12px',
                fontSize: '13px',
                color: 'var(--color-text)',
                backgroundColor: 'transparent',
                minWidth: 0,
              }}
            />
            <button
              type="submit"
              aria-label="Cari"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                padding: '8px 18px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Search size={18} />
            </button>
          </form>

          {/* Right Icons (Cart & User) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
            <Link
              to="/cart"
              aria-label="Keranjang Belanja"
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255,255,255,0.14)',
              }}
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-6px',
                    minWidth: '20px',
                    height: '20px',
                    padding: '0 5px',
                    borderRadius: '999px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-primary)',
                    fontSize: '11px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                  }}
                >
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <Link
                to="/profile"
                className="rc-hide-mobile"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  fontWeight: 600,
                  fontSize: '13px',
                }}
              >
                <User size={18} />
                <span>{currentUser?.name?.split(' ')[0]}</span>
              </Link>
            ) : (
              <div className="rc-hide-mobile" style={{ display: 'flex', gap: '8px' }}>
                <Link
                  to="/login"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    fontSize: '13px',
                  }}
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(255,255,255,0.75)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* White Sub-Navigation Bar */}
        <nav
          className="rc-hide-mobile"
          style={{
            backgroundColor: '#FFFFFF',
            color: 'var(--color-text)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div
            className="rc-container"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              height: '42px',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {[
              { to: '/', label: 'Beranda', end: true },
              { to: '/products', label: 'Produk' },
              { to: '/categories', label: 'Kategori' },
              { to: '/cart', label: `Keranjang${cartCount > 0 ? ` (${cartCount})` : ''}` },
              { to: '/orders', label: 'Pesanan Saya' },
              { to: '/profile', label: 'Profil' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                style={({ isActive }) => ({
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
                  height: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  transition: 'color 0.15s ease',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="rc-show-mobile-only"
            style={{
              backgroundColor: '#FFFFFF',
              color: 'var(--color-text)',
              padding: '12px 16px 16px',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Home size={16} /> Beranda
            </Link>
            <Link to="/products" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={16} /> Produk
            </Link>
            <Link to="/categories" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Grid size={16} /> Kategori
            </Link>
            <Link to="/cart" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingCart size={16} /> Keranjang ({cartCount})
            </Link>
            <Link to="/orders" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PackageCheck size={16} /> Pesanan Saya
            </Link>
            <Link to="/profile" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={16} /> Profil
            </Link>

            {isAdmin && (
              <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} style={{ padding: '8px 4px', fontWeight: 700, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <LayoutDashboard size={16} /> Panel Admin
              </Link>
            )}

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '10px', marginTop: '4px', display: 'flex', gap: '8px' }}>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-danger-bg)',
                    color: 'var(--color-danger)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <LogOut size={16} /> Keluar
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: '6px', backgroundColor: 'var(--color-primary)', color: '#FFFFFF', fontWeight: 700 }}>
                    Masuk
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: '6px', border: '1px solid var(--color-primary)', color: 'var(--color-primary)', fontWeight: 700 }}>
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, paddingBottom: '48px' }}>
        <Outlet />
      </main>

      {/* Marketplace Footer */}
      <footer
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '3px solid var(--color-primary)',
          padding: '32px 0 24px',
          color: 'var(--color-text-secondary)',
          fontSize: '13px',
        }}
      >
        <div
          className="rc-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px',
            marginBottom: '24px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Flame size={20} color="#EE4D2D" />
              <strong style={{ fontSize: '16px', color: 'var(--color-text)' }}>RasanyaChips</strong>
            </div>
            <p style={{ lineHeight: 1.6, color: 'var(--color-muted)' }}>
              Platform e-commerce resmi Toko Keripik RasanyaChips. Menyediakan aneka keripik singkong, pisang, tempe, dan umbi pilihan berkualitas.
            </p>
          </div>

          <div>
            <strong style={{ display: 'block', color: 'var(--color-text)', marginBottom: '10px' }}>Belanja</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/products">Semua Produk</Link>
              <Link to="/categories">Kategori Keripik</Link>
              <Link to="/cart">Keranjang Belanja</Link>
              <Link to="/orders">Lacak Pesanan</Link>
            </div>
          </div>

          <div>
            <strong style={{ display: 'block', color: 'var(--color-text)', marginBottom: '10px' }}>Layanan &amp; Akses</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/profile">Akun &amp; Alamat Saya</Link>
              <Link to="/login">Masuk Pembeli</Link>
              <Link to="/register">Daftar Akun Baru</Link>
              <Link to="/admin/login">Portal Admin Toko</Link>
            </div>
          </div>
        </div>

        <div
          className="rc-container"
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--color-muted)',
          }}
        >
          <span>© {new Date().getFullYear()} RasanyaChips Official Store.</span>
          <span>Pembayaran Aman • Stok Real-time Database</span>
        </div>
      </footer>
    </div>
  );
};
