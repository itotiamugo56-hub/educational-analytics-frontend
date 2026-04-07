// src/components/ui/primitives/Chip.tsx
import React, { FC } from "react";
import clsx from "clsx";

interface ChipProps {
  label: string;
  onRemove?: () => void;
  className?: string;
}

export const Chip: FC<ChipProps> = ({ label, onRemove, className }) => (
  <div
    className={clsx(
      "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium transition-all duration-300 border",
      className
    )}
    style={{
      backgroundColor: "var(--color-surface)",
      color: "var(--color-on-surface)",
      borderColor: "var(--color-border)",
      boxShadow: "var(--elevation-base)",
    }}
  >
    {label}
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        className={clsx(
          "ml-2 rounded-full focus:outline-none focus:ring transition-colors duration-300",
          "focus:ring-(--color-primary)"
        )}
        aria-label={`Remove ${label}`}
        style={{
          color: "var(--color-on-surface)",
        }}
      >
        ×
      </button>
    )}
  </div>
);