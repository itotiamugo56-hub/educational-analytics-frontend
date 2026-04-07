import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { motion as motionTokens } from '../../../design-tokens/motion';
import { Button } from '../primitives/Button';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  showToast: (toast: Omit<Toast, 'id'>) => void;
  add: (toast: Omit<Toast, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

interface ToastProviderProps {
  children: ReactNode;
}

const variantStyles: Record<ToastVariant, { bg: string; text: string; icon: string }> = {
  success: { bg: 'var(--color-success-container)', text: 'var(--color-on-success-container)', icon: '✓' },
  error: { bg: 'var(--color-danger-container)', text: 'var(--color-on-danger-container)', icon: '✕' },
  warning: { bg: 'var(--color-warning-container)', text: 'var(--color-on-warning-container)', icon: '⚠' },
  info: { bg: 'var(--color-primary-container)', text: 'var(--color-on-primary-container)', icon: 'ℹ' },
};

export const ToastProvider = ({ children }: ToastProviderProps) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id, duration: toast.duration || 5000 };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, newToast.duration);
  }, []);

  const add = showToast;

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast, add }}>
      {children}
      {createPortal(
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          <AnimatePresence>
            {toasts.map((toast) => {
              const styles = variantStyles[toast.variant];
              return (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  transition={{ duration: motionTokens.duration.fast / 1000 }}
                  className="min-w-[320px] max-w-md rounded-lg shadow-lg overflow-hidden"
                  style={{ backgroundColor: styles.bg, color: styles.text }}
                >
                  <div className="p-3 flex items-start gap-3">
                    <span className="text-lg">{styles.icon}</span>
                    <div className="flex-1">
                      {toast.title && <p className="font-semibold text-sm">{toast.title}</p>}
                      <p className="text-sm">{toast.message}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeToast(toast.id)}
                      leftIcon={
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      }
                    />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};