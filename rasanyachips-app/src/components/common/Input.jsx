import React from 'react';

export const Input = ({
  label,
  error,
  helperText,
  id,
  className = '',
  style = {},
  required = false,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: 'var(--font-size-base)',
            fontWeight: 500,
            color: 'var(--color-text)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          {label}
          {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
        </label>
      )}

      <input
        id={inputId}
        style={{
          height: '42px',
          padding: '0 14px',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          backgroundColor: 'var(--color-white)',
          outline: 'none',
          fontSize: 'var(--font-size-base)',
          color: 'var(--color-text)',
          transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
          width: '100%',
          ...style
        }}
        onFocus={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-primary)';
          e.target.style.boxShadow = error
            ? '0 0 0 3px rgba(220, 38, 38, 0.15)'
            : '0 0 0 3px rgba(249, 115, 22, 0.15)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-border)';
          e.target.style.boxShadow = 'none';
        }}
        {...props}
      />

      {error ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)', marginTop: '2px' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-muted)', marginTop: '2px' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};

export const Select = ({
  label,
  error,
  helperText,
  id,
  children,
  required = false,
  style = {},
  ...props
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={selectId}
          style={{
            fontSize: 'var(--font-size-base)',
            fontWeight: 500,
            color: 'var(--color-text)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          {label}
          {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
        </label>
      )}

      <select
        id={selectId}
        style={{
          height: '42px',
          padding: '0 14px',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          backgroundColor: 'var(--color-white)',
          outline: 'none',
          fontSize: 'var(--font-size-base)',
          color: 'var(--color-text)',
          width: '100%',
          cursor: 'pointer',
          ...style
        }}
        onFocus={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-primary)';
          e.target.style.boxShadow = error
            ? '0 0 0 3px rgba(220, 38, 38, 0.15)'
            : '0 0 0 3px rgba(249, 115, 22, 0.15)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-border)';
          e.target.style.boxShadow = 'none';
        }}
        {...props}
      >
        {children}
      </select>

      {error ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)', marginTop: '2px' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-muted)', marginTop: '2px' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};

export const Textarea = ({
  label,
  error,
  helperText,
  id,
  required = false,
  style = {},
  rows = 3,
  ...props
}) => {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={textareaId}
          style={{
            fontSize: 'var(--font-size-base)',
            fontWeight: 500,
            color: 'var(--color-text)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {label}
          {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          backgroundColor: 'var(--color-white)',
          outline: 'none',
          fontSize: 'var(--font-size-base)',
          color: 'var(--color-text)',
          transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
          width: '100%',
          resize: 'vertical',
          ...style,
        }}
        onFocus={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-primary)';
          e.target.style.boxShadow = error
            ? '0 0 0 3px rgba(220, 38, 38, 0.15)'
            : '0 0 0 3px rgba(249, 115, 22, 0.15)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-border)';
          e.target.style.boxShadow = 'none';
        }}
        {...props}
      />

      {error ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)', marginTop: '2px' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-muted)', marginTop: '2px' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};
