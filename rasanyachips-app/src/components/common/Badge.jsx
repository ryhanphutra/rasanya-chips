import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Slash,
  Clock,
  Truck,
  PackageCheck,
  Info,
} from 'lucide-react';

export const Badge = ({ status, label, size = 'md' }) => {
  let config = {
    bg: '#F3F4F6',
    color: 'var(--color-text)',
    border: 'var(--color-border-hover)',
    icon: null,
    text: label || status,
  };

  switch (status) {
    case 'available':
    case 'active':
    case 'success':
    case 'Selesai':
    case 'paid':
      config = {
        bg: 'var(--color-success-bg)',
        color: 'var(--color-success)',
        border: 'var(--color-success-border)',
        icon: <CheckCircle2 size={13} />,
        text:
          label ||
          (status === 'active'
            ? 'Aktif'
            : status === 'available'
              ? 'Tersedia'
              : status === 'paid'
                ? 'Lunas'
                : status === 'Selesai'
                  ? 'Selesai'
                  : 'Sukses'),
      };
      break;

    case 'low_stock':
    case 'warning':
    case 'pending':
    case 'Menunggu Pembayaran':
      config = {
        bg: 'var(--color-warning-bg)',
        color: 'var(--color-warning)',
        border: 'var(--color-warning-border)',
        icon: status === 'low_stock' || status === 'warning' ? <AlertTriangle size={13} /> : <Clock size={13} />,
        text:
          label ||
          (status === 'low_stock'
            ? 'Stok Menipis'
            : status === 'Menunggu Pembayaran'
              ? 'Menunggu Pembayaran'
              : 'Menunggu'),
      };
      break;

    case 'info':
    case 'Diproses':
      config = {
        bg: 'var(--color-info-bg)',
        color: 'var(--color-info)',
        border: 'var(--color-info-border)',
        icon: status === 'Diproses' ? <PackageCheck size={13} /> : <Info size={13} />,
        text: label || (status === 'Diproses' ? 'Diproses' : 'Info'),
      };
      break;

    case 'primary':
    case 'Dikirim':
      config = {
        bg: 'var(--color-primary-light)',
        color: 'var(--color-primary)',
        border: '#FECDBB',
        icon: <Truck size={13} />,
        text: label || (status === 'Dikirim' ? 'Dikirim' : status),
      };
      break;

    case 'out_of_stock':
    case 'danger':
    case 'Dibatalkan':
    case 'failed':
      config = {
        bg: 'var(--color-danger-bg)',
        color: 'var(--color-danger)',
        border: 'var(--color-danger-border)',
        icon: <XCircle size={13} />,
        text:
          label ||
          (status === 'Dibatalkan'
            ? 'Dibatalkan'
            : status === 'failed'
              ? 'Gagal'
              : 'Stok Habis'),
      };
      break;

    case 'inactive':
    case 'refunded':
      config = {
        bg: '#F3F4F6',
        color: '#6B7280',
        border: '#E5E7EB',
        icon: <Slash size={13} />,
        text: label || (status === 'refunded' ? 'Dikembalikan' : 'Nonaktif'),
      };
      break;

    default:
      config.text = label || status;
      break;
  }

  const isSmall = size === 'sm';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: isSmall ? '2px 8px' : '4px 10px',
        fontSize: isSmall ? 'var(--font-size-xs)' : 'var(--font-size-sm)',
        fontWeight: 600,
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        borderRadius: 'var(--radius-full)',
        whiteSpace: 'nowrap',
      }}
    >
      {config.icon}
      <span>{config.text}</span>
    </span>
  );
};
