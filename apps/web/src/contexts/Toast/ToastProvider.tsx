import { useState, type ReactNode } from 'react';
import { ToastContext } from './ToastContext';
import type { Toast } from '../../types/Toast/ToastType';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  function showToast(message: string, type: Toast['type'] = 'info') {
    const id = Date.now();

    setToasts([{ id, message, type, isShow: true }]);

    setTimeout(() => closeToast(id), 3000);
  }

  function closeToast(id: number) {
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, isShow: false } : toast,
      ),
    );

    setTimeout(() => removeToast(id), 300);
  }

  function removeToast(id: number) {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }

  return (
    <ToastContext.Provider value={{ showToast, toasts, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}
