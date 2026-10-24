import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ message, type = 'info', duration = 3500 }) => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((message) => addToast({ message, type: 'success' }), [addToast]);
  const error = useCallback((message) => addToast({ message, type: 'error', duration: 4500 }), [addToast]);
  const warning = useCallback((message) => addToast({ message, type: 'warning' }), [addToast]);
  const info = useCallback((message) => addToast({ message, type: 'info' }), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, success, error, warning, info }}>
      {children}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '420px',
        width: 'calc(100% - 48px)',
        pointerEvents: 'none'
      }}>
        {toasts.map((toast) => {
          let bgColor = 'var(--color-surface)';
          let borderColor = 'var(--color-border)';
          let icon = <Info size={20} color="var(--color-info)" />;

          if (toast.type === 'success') {
            borderColor = 'var(--color-success)';
            icon = <CheckCircle2 size={20} color="var(--color-success)" />;
          } else if (toast.type === 'error') {
            borderColor = 'var(--color-danger)';
            icon = <XCircle size={20} color="var(--color-danger)" />;
          } else if (toast.type === 'warning') {
            borderColor = 'var(--color-warning)';
            icon = <AlertTriangle size={20} color="var(--color-warning)" />;
          }

          return (
            <div
              key={toast.id}
              className="fade-in"
              style={{
                pointerEvents: 'auto',
                backgroundColor: bgColor,
                border: `1px solid ${borderColor}`,
                borderRadius: 'var(--radius-lg)',
                padding: '12px 16px',
                boxShadow: 'var(--shadow-dropdown)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: 'var(--font-size-base)',
                color: 'var(--color-text)'
              }}
            >
              <div style={{ flexShrink: 0 }}>{icon}</div>
              <div style={{ flex: 1, wordBreak: 'break-word' }}>{toast.message}</div>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  color: 'var(--color-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px',
                  borderRadius: 'var(--radius-sm)'
                }}
                aria-label="Tutup notifikasi"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
