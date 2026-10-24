import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Slash, Clock } from 'lucide-react';

export const Badge = ({ status, label, size = 'md' }) => {
  let config = {
    bg: 'var(--color-border)',
    color: 'var(--color-text)',
    border: 'var(--color-border-hover)',
    icon: null,
    text: label || status
  };

  switch (status) {
    case 'available':
    case 'active':
      config = {
        bg: 'var(--color-success-bg)',
        color: 'var(--color-success)',
        border: 'var(--color-success-border)',
        icon: <CheckCircle2 size={13} />,
        text: label || (status === 'active' ? 'Aktif' : 'Tersedia')
      };
      break;

    case 'low_stock':
    case 'warning':
      config = {
        bg: 'var(--color-warning-bg)',
        color: 'var(--color-warning)',
        border: 'var(--color-warning-border)',
        icon: <AlertTriangle size={13} />,
        text: label || 'Stok Menipis'
      };
      break;

    case 'out_of_stock':
    case 'danger':
      config = {
        bg: 'var(--color-danger-bg)',
        color: 'var(--color-danger)',
        border: 'var(--color-danger-border)',
        icon: <XCircle size={13} />,
        text: label || 'Stok Habis'
      };
      break;

    case 'inactive':
      config = {
        bg: '#F3F4F6',
        color: '#6B7280',
        border: '#E5E7EB',
        icon: <Slash size={13} />,
        text: label || 'Nonaktif'
      };
      break;

    case 'success':
      config = {
        bg: 'var(--color-success-bg)',
        color: 'var(--color-success)',
        border: 'var(--color-success-border)',
        icon: <CheckCircle2 size={13} />,
        text: label || 'Sukses'
      };
      break;

    case 'pending':
      config = {
        bg: 'var(--color-yellow-soft)',
        color: 'var(--color-warning)',
        border: 'var(--color-warning-border)',
        icon: <Clock size={13} />,
        text: label || 'Menunggu'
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
        whiteSpace: 'nowrap'
      }}
    >
      {config.icon}
      <span>{config.text}</span>
    </span>
  );
};
