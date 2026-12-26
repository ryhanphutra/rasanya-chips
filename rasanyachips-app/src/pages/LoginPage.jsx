import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Flame, LogIn, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const LoginPage = ({ mode = 'user' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();

  const [identifier, setIdentifier] = useState(mode === 'admin' ? 'admin' : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await login({ identifier, password });
      toast.success(`Selamat datang, ${user.name}!`);

      const isAdminUser = user.role === 'admin' || user.role === 'superadmin';
      const fromPath = location.state?.from;
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (isAdminUser) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali email/username dan password.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (type) => {
    if (type === 'admin') {
      setIdentifier('admin');
      setPassword('admin123');
    } else {
      setIdentifier('pembeli@rasanyachips.com');
      setPassword('user123');
    }
  };

  return (
    <div
      style={{
        minHeight: mode === 'admin' ? '100vh' : 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-background)',
        padding: '24px',
      }}
    >
      <div
        className="fade-in"
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: 'var(--color-white)',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-modal)',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              backgroundColor: 'var(--color-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              marginBottom: '12px',
            }}
          >
            {mode === 'admin' ? <ShieldCheck size={28} /> : <Flame size={28} />}
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text)' }}>
            {mode === 'admin' ? 'Portal Admin RasanyaChips' : 'Masuk ke RasanyaChips'}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginTop: '4px' }}>
            {mode === 'admin'
              ? 'Masuk untuk mengelola produk, stok, pesanan, dan laporan.'
              : 'Masuk untuk berbelanja, kelola keranjang, dan pantau pesanan.'}
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--color-danger-bg)',
              color: 'var(--color-danger)',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              border: '1px solid var(--color-danger-border)',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Email atau Username"
            required
            placeholder="contoh: pembeli@rasanyachips.com atau admin"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" variant="primary" size="lg" icon={LogIn} isLoading={isLoading} style={{ width: '100%', marginTop: '4px' }}>
            Masuk
          </Button>
        </form>

        {/* Quick Demo Fill */}
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '14px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-muted)', textAlign: 'center', marginBottom: '8px' }}>
            AKUN DEMO PENGUJIAN
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => fillDemo('user')}
              style={{
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FAFAFA',
                fontSize: '12px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <User size={14} color="#EE4D2D" /> Akun Pembeli
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              style={{
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FAFAFA',
                fontSize: '12px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <ShieldCheck size={14} color="#EE4D2D" /> Akun Admin
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--color-muted)' }}>
          {mode === 'admin' ? (
            <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
              ← Kembali ke Toko Marketplace
            </Link>
          ) : (
            <>
              Belum punya akun?{' '}
              <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                Daftar Sekarang
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
