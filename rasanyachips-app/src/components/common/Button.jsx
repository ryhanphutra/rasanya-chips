import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size = 'md',        // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  icon: Icon,
  className = '',
  style = {},
  ...props
}) => {
  let baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: 600,
    borderRadius: 'var(--radius-md)',
    transition: 'all var(--transition-fast)',
    whiteSpace: 'nowrap',
    outline: 'none',
    cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
    opacity: disabled || isLoading ? 0.6 : 1,
    height: size === 'sm' ? '34px' : size === 'lg' ? '48px' : '42px',
    padding: size === 'sm' ? '0 12px' : size === 'lg' ? '0 24px' : '0 18px',
    fontSize: size === 'sm' ? 'var(--font-size-xs)' : size === 'lg' ? 'var(--font-size-md)' : 'var(--font-size-base)',
    ...style
  };

  if (variant === 'primary') {
    baseStyles = {
      ...baseStyles,
      backgroundColor: 'var(--color-primary)',
      color: 'var(--color-white)',
      border: '1px solid transparent',
      boxShadow: '0 2px 4px rgba(249, 115, 22, 0.25)',
    };
  } else if (variant === 'secondary') {
    baseStyles = {
      ...baseStyles,
      backgroundColor: 'var(--color-white)',
      color: 'var(--color-text)',
      border: '1px solid var(--color-border)',
      boxShadow: 'var(--shadow-subtle)',
    };
  } else if (variant === 'danger') {
    baseStyles = {
      ...baseStyles,
      backgroundColor: 'var(--color-danger)',
      color: 'var(--color-white)',
      border: '1px solid transparent',
    };
  } else if (variant === 'ghost') {
    baseStyles = {
      ...baseStyles,
      backgroundColor: 'transparent',
      color: 'var(--color-muted)',
      border: '1px solid transparent',
    };
  } else if (variant === 'outline') {
    baseStyles = {
      ...baseStyles,
      backgroundColor: 'transparent',
      color: 'var(--color-primary)',
      border: '1px solid var(--color-primary)',
    };
  }

  return (
    <button
      disabled={disabled || isLoading}
      style={baseStyles}
      className={`btn-custom ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : Icon ? (
        <Icon size={18} />
      ) : null}
      {children}
    </button>
  );
};
