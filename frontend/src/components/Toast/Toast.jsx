import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import styles from './Toast.module.css';

export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 size={18} className={styles.iconSuccess} />,
    error: <AlertCircle size={18} className={styles.iconError} />,
    info: <Info size={18} className={styles.iconInfo} />
  };

  return (
    <div className={`${styles.toastContainer} ${styles[toast.type || 'info']}`}>
      <div className={styles.iconWrapper}>
        {icons[toast.type] || icons.info}
      </div>
      <div className={styles.messageWrapper}>
        <span className={styles.messageText}>{toast.message}</span>
      </div>
      <button className={styles.closeBtn} onClick={onClose} aria-label="Dismiss Notification">
        <X size={14} />
      </button>
    </div>
  );
};
