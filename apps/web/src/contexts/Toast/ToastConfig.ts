import { BadgeCheck, OctagonX, Info, TriangleAlert } from 'lucide-react';

export const ToastConfig = {
  success: {
    title: 'Success',
    bgColor: 'var(--toast-success-color)',
    Icon: BadgeCheck,
  },
  warning: {
    title: 'Warning',
    bgColor: 'var(--toast-warning-color)',
    Icon: TriangleAlert,
  },
  error: {
    title: 'Error',
    bgColor: 'var(--toast-error-color)',
    Icon: OctagonX,
  },
  info: {
    title: 'Info',
    bgColor: 'var(--toast-info-color)',
    Icon: Info,
  },
};
