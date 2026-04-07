// src/components/ui/overlays/Toast.tsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Toast } from "./types";
import { OverlayPortal } from "./OverlayPortal";

interface Props {
  toasts: Toast[];
  onClose: (id: string) => void;
}

export const ToastContainer: React.FC<Props> = ({ toasts, onClose }) => {
  // ✅ Auto-dismiss toasts after 5s
  useEffect(() => {
    const timers = toasts.map((t) =>
      setTimeout(() => onClose(t.id), 5000)
    );
    return () => timers.forEach((t) => clearTimeout(t));
  }, [toasts, onClose]);

  return (
    <OverlayPortal>
      <div
        className="fixed top-4 right-4 z-9999 flex flex-col gap-3 pointer-events-none"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast, index) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onClose={onClose}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
    </OverlayPortal>
  );
};

const variantStyles = {
  success: {
    bg: "var(--color-success-container)",
    text: "var(--color-on-success-container)",
  },
  danger: {
    bg: "var(--color-danger-container)",
    text: "var(--color-on-danger-container)",
  },
  warning: {
    bg: "var(--color-warning-container)",
    text: "var(--color-on-warning-container)",
  },
  neutral: {
    bg: "var(--color-surface-2)",
    text: "var(--color-on-surface)",
  },
};

const ToastItem: React.FC<{
  toast: Toast;
  onClose: (id: string) => void;
  index: number;
}> = ({ toast, onClose, index }) => {
  const variant = toast.variant || "neutral";
  const styles = variantStyles[variant];

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: index * 0.05 } }}
      exit={{ opacity: 0, y: -20, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      style={{
        background: styles.bg,
        color: styles.text,
        boxShadow: "var(--elevation-overlay)",
      }}
      className="min-w-70 max-w-sm rounded-lg p-4 flex justify-between items-start gap-4 pointer-events-auto"
    >
      <div className="flex flex-col gap-1">
        {toast.title && <strong className="text-sm">{toast.title}</strong>}
        {toast.description && (
          <span className="text-sm opacity-90">{toast.description}</span>
        )}
      </div>

      <button
        onClick={() => onClose(toast.id)}
        className="text-xs opacity-70 hover:opacity-100"
        aria-label="Close toast"
      >
        ✕
      </button>
    </motion.div>
  );
};