// src/components/ui/primitives/Input.tsx
import type { InputHTMLAttributes, FC } from "react";
import clsx from "clsx";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  label: string
}

export const Input: FC<InputProps> = ({ className, error = false, disabled, ...props }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const elevation = isDark ? elevationDark.base : elevationLight.base;
  const focusElevation = isDark ? elevationDark.card : elevationLight.card;

  const borderColor = error
    ? "var(--color-danger)"
    : "var(--color-border)";
  const focusRingColor = error
    ? "var(--color-danger)"
    : "var(--color-primary-focus)";

  return (
    <input
      className={clsx(
        "w-full rounded-md border px-3 py-2 text-sm outline-none transition-all duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
      style={{
        backgroundColor: "var(--color-surface)",
        color: "var(--color-on-surface)",
        borderColor,
        boxShadow: elevation,
      }}
      disabled={disabled}
      onFocus={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = `${focusElevation}, 0 0 0 2px ${focusRingColor}`;
        }
      }}
      onBlur={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = elevation;
        }
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = focusElevation;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = elevation;
        }
      }}
      {...props}
    />
  );
};