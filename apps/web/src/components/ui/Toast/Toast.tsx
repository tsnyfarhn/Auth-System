import { useToast } from '../../../contexts/Toast/ToastContext';
import { ToastConfig } from '../../../contexts/Toast/ToastConfig';
import styles from './Toast.module.css';

export default function Toast() {
  const { toasts } = useToast();

  return (
    <div>
      {toasts.map((toast) => {
        const { title, bgColor, Icon } = ToastConfig[toast.type];

        return (
          <div
            key={toast.id}

            className={`${toast.isShow ? styles.toastIn : styles.toastOut} ${styles.toastWrapper}`}
          >
            <div
              style={{ backgroundColor: bgColor }}
              className={styles.toastContainer}
            >
              <Icon className={styles.icon} />

              <div className={styles.textContainer}>
                <span className={styles.headerText}>{title}</span>
                <span className={styles.descriptionText}>{toast.message}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
