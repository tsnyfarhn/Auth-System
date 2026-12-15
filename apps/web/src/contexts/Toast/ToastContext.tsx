import { createContext, useContext } from 'react';
import type { ToastContextType } from '../../types/Toast/ToastType';

export const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) throw new Error('ToastProvide is not available.');

  return context;
}
