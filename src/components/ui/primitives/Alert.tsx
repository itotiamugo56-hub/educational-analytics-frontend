// src/components/ui/primitives/Alert.tsx 
import { FC, ReactNode } from "react";
import clsx from "clsx";
import { useTheme } from "../../../design-tokens/ThemeProvider";

type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  type?:string;
  children: ReactNode;
  variant?: AlertVariant;
  className?: string;   
      
}

const variants = {
  info: {
    bg: "var(--color-neutral-container)",
    border: "var(--color-neutral-border)",
    text: "var(--color-neutral-on-container)",
  },
  success: {
    bg: "var(--color-success-container)",
    border: "var(--color-success-border)",
    text: "var(--color-success-on-container)",
  },
  warning: {
    bg: "var(--color-warning-container)",
    border: "var(--color-warning-border)",
    text: "var(--color-warning-on-container)",
  },
  danger: {
    bg: "var(--color-danger-container)",
    border: "var(--color-danger-border)",
    text: "var(--color-danger-on-container)",
  },
};

export const Alert: FC<AlertProps> = ({ children, variant = "info", className }) => {
  const { theme } = useTheme();
  const v = variants[variant];

  return (
    <div
      className={clsx(
        "border px-4 py-3 rounded-md text-sm transition-colors duration-300",
        className                    
      )}
      style={{
        backgroundColor: v.bg,
        borderColor: v.border,
        color: v.text,
      }}
    >
      {children}
    </div>
  );
};