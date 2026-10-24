import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = login({ username, password });
      toast.success(`Selamat datang, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali username dan kata sandi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (userRole) => {
    if (userRole === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setUsername('kasir1');
      setPassword('kasir123');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-background)',
        padding: '24px'
      }}
    >
      <div
        className="fade-in"
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'var(--color-white)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-modal)',
          padding: '36px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: 'var(--color-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-white)',
              boxShadow: '0 8px 16px rgba(249, 115, 22, 0.3)',
              marginBottom: '16px'
            }}
          >
            <Flame size={32} />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.3px' }}>
            Rasanya<span style={{ color: 'var(--color-primary)' }}>Chips</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginTop: '4px' }}>
            Sistem Informasi Toko Keripik • RAD Prototype
          </p>
        </div>

        {/* Prototype SOT Note */}
        <div
          style={{
            backgroundColor: 'var(--color-yellow-soft)',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-warning-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            color: 'var(--color-warning)'
          }}
        >
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          <span>Gunakan akun demo di bawah untuk login langsung.</span>
        </div>

        {/* Error message if any */}
        {error && (
          <div
            style={{
              backgroundColor: 'var(--color-danger-bg)',
              color: 'var(--color-danger)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              border: '1px solid var(--color-danger-border)'
            }}
          >
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Username Admin / Staf"
            required
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <Input
            label="Kata Sandi"
            type="password"
            required
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            variant="primary"
            size="lg"
            type="submit"
            icon={LogIn}
            isLoading={isLoading}
            style={{ width: '100%', marginTop: '6px' }}
          >
            Masuk ke Sistem
          </Button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '8px', textAlign: 'center' }}>
            PILIHAN AKUN CONTOH:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              style={{
                padding: '8px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FAFAFA',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--color-text)'
              }}
            >
              👑 Raihan (Admin)
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('kasir')}
              style={{
                padding: '8px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FAFAFA',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--color-text)'
              }}
            >
              💼 Siti (Kasir)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
