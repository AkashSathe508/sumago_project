import { useCallback, useRef, useState } from 'react';
import { Toast } from '../common/Toast';
import { ToastContext } from './useToast';

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    ({ title, description = '', variant = 'info', duration = 3500 }) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ title, description, variant });
      if (duration > 0) {
        timerRef.current = setTimeout(() => setToast(null), duration);
      }
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <Toast toast={toast} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
