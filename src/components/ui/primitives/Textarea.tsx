// src/components/ui/primitives/Textarea.tsx
import type { TextareaHTMLAttributes, FC } from "react";
import clsx from "clsx";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

export const Textarea: FC<TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className,
  disabled,
  ...props
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const elevation = isDark ? elevationDark.base : elevationLight.base;
  const focusElevation = isDark ? elevationDark.card : elevationLight.card;

  return (
    <textarea
      className={clsx(
        "w-full rounded-md px-3 py-2 text-sm outline-none transition-all duration-300",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      style={{
        backgroundColor: disabled ? "var(--color-surface-2)" : "var(--color-surface)",
        color: "var(--color-on-surface)",
        borderColor: "var(--color-border)",
        boxShadow: elevation,
      }}
      onFocus={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = focusElevation;
        }
      }}
      onBlur={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = elevation;
        }
      }}
      {...props}
    />
  );
};