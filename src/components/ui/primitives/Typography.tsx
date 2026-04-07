// src/components/ui/primitives/Typography.tsx
import React, { FC, ReactNode } from "react";
import clsx from "clsx";
import { typography } from "../../../design-tokens";

type Variant = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "body" | "caption" | "label";

interface TypographyProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const variantMap = {
  h1: "text-4xl font-bold",
  h2: "text-3xl font-bold",
  h3: "text-2xl font-semibold",
  h4: "text-xl font-semibold",
  h5: "text-lg font-medium",
  h6: "text-base font-medium",
  body: "text-base",
  caption: "text-sm",
  label: "text-sm font-medium uppercase",
};

export const Typography: FC<TypographyProps> = ({ variant = "body", children, className }) => {
  const Tag = variant.startsWith("h") ? variant : "p";
  const isCaption = variant === "caption";

  return (
    <Tag
      className={clsx(variantMap[variant], className)}
      style={{
        color: isCaption
          ? "var(--color-text-muted)" 
          : "var(--color-text-primary)", 
      }}
    >
      {children}
    </Tag>
  );
};