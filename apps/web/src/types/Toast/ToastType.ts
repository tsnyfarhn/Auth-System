export type ToastType = 'error' | 'warning' | 'success' | 'info';

export type Toast = {
  id: number;
  message: string;
  type: ToastType;
  isShow: boolean;
};

export interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  toasts: Toast[];
  removeToast: (id: number) => void;
}
