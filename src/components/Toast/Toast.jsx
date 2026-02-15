import { useEffect } from 'react';
import styles from './Toast.module.css';

export default function Toast({ message, onUndo, onDismiss, duration = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [onDismiss, duration]);

  return (
    <div className={styles.toast}>
      <span className={styles.message}>{message}</span>
      {onUndo && (
        <button className={styles.undoBtn} onClick={onUndo}>
          Undo
        </button>
      )}
      <button className={styles.closeBtn} onClick={onDismiss}>
        ✕
      </button>
    </div>
  );
}
