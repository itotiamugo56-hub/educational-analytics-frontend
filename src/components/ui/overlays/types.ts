// src/components/ui/overlays/types.ts
export type ToastVariant = "success" | "danger" | "warning" | "neutral";

export interface Toast {
  id: string;
  title?: string;
  type?: string;
  message?: string; 
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}