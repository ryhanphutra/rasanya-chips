import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Layers,
  Boxes,
  ShoppingCart,
  ClipboardList,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  Flame,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DashboardLayout = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Data Produk', path: '/admin/products', icon: Package, exact: true },
    { name: 'Tambah Produk', path: '/admin/products/new', icon: PlusCircle },
    { name: 'Kategori Produk', path: '/admin/categories', icon: Layers },
    { name: 'Manajemen Stok', path: '/admin/stock', icon: Boxes },
    { name: 'Transaksi POS', path: '/admin/pos', icon: ShoppingCart },
    { name: 'Data Pesanan', path: '/admin/orders', icon: ClipboardList },
    { name: 'Data Pengguna', path: '/admin/users', icon: Users },
    { name: 'Laporan Penjualan', path: '/admin/reports', icon: BarChart3 },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const getPageTitle = () => {
    const exactMatch = menuItems.find((m) => location.pathname === m.path);
    if (exactMatch) return exactMatch.name;
    const prefixMatch = menuItems.find((m) => !m.exact && location.pathname.startsWith(m.path));
    return prefixMatch ? prefixMatch.name : 'RasanyaChips Admin';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-background-warm)' }}>
      {isMobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            zIndex: 40,
            backdropFilter: 'blur(2px)',
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: 'var(--sidebar-width)',
          backgroundColor: 'var(--color-white)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 50,
          transition: 'transform var(--transition-normal)',
          transform: isMobileMenuOpen ? 'translateX(0)' : undefined,
        }}
        className="sidebar-desktop"
      >
        <div
          style={{
            height: 'var(--header-height)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Flame size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--color-text)' }}>
                Rasanya<span style={{ color: 'var(--color-primary)' }}>Chips</span>
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-muted)', fontWeight: 600 }}>
                Admin Marketplace
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="mobile-close-btn"
            style={{ display: 'none', padding: '6px', color: 'var(--color-muted)' }}
            aria-label="Tutup Menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '14px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '4px 12px 6px' }}>
            Menu Admin
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                onClick={() => setIsMobileMenuOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '11px',
                  padding: '9px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13.5px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  backgroundColor: isActive ? 'var(--color-primary-light)' : 'transparent',
                  position: 'relative',
                })}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          <div style={{ borderTop: '1px solid var(--color-border)', margin: '10px 8px 4px', paddingTop: '10px' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-text-secondary)',
                backgroundColor: '#F9FAFB',
              }}
            >
              <Store size={17} color="#EE4D2D" />
              <span>Lihat Toko Pembeli</span>
            </Link>
          </div>
        </nav>

        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--color-border)', backgroundColor: '#FCFCFD' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '13px',
              }}
            >
              {currentUser?.name?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser?.name || 'Administrator'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                {currentUser?.adminLevel || currentUser?.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-white)',
              color: 'var(--color-danger)',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div
        style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          minHeight: '100vh',
        }}
        className="main-viewport"
      >
        <header
          style={{
            height: 'var(--header-height)',
            backgroundColor: 'var(--color-white)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="mobile-hamburger-btn"
              style={{ display: 'none', padding: '8px' }}
              aria-label="Buka Menu"
            >
              <Menu size={22} />
            </button>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)' }}>
              {getPageTitle()}
            </h1>
          </div>

          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <Store size={14} />
            <span>Buka Marketplace</span>
          </Link>
        </header>

        <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .sidebar-desktop {
            transform: translateX(-100%);
          }
          .main-viewport {
            margin-left: 0 !important;
          }
          .mobile-hamburger-btn, .mobile-close-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
