'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const toastIcons = {
  success: <CheckCircle className="text-accent shrink-0" size={20} />,
  error: <XCircle className="text-danger shrink-0" size={20} />,
  warning: <AlertTriangle className="text-warning shrink-0" size={20} />,
  info: <Info className="text-primary shrink-0" size={20} />,
};

const toastBorderClasses = {
  success: 'border-accent/30 bg-bg-card/95',
  error: 'border-danger/30 bg-bg-card/95',
  warning: 'border-warning/30 bg-bg-card/95',
  info: 'border-primary/30 bg-bg-card/95',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastHelpers = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    warning: (msg) => addToast(msg, 'warning'),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toastHelpers}>
      {children}
      {/* Toast container */}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md
              pointer-events-auto animate-slide-in transition-all duration-300
              ${toastBorderClasses[toast.type]}
            `}
          >
            {toastIcons[toast.type]}
            <p className="text-sm font-medium text-text-primary flex-1 mt-0.5 leading-tight">
              {toast.message}
            </p>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-0.5 rounded-lg text-text-secondary hover:bg-bg-input hover:text-text-primary transition-colors focus:outline-none"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
