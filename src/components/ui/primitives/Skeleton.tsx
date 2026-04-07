// src/components/ui/primitives/Skeleton.tsx
import React, { FC } from "react";
import clsx from "clsx";

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  circle?: boolean;
}

export const Skeleton: FC<SkeletonProps> = ({ width = "100%", height = "1rem", circle = false, className }) => (
  <div
    className={clsx(
      "animate-pulse",
      circle && "rounded-full",
      !circle && "rounded-md",
      className
    )}
    style={{
      width,
      height,
      backgroundColor: "var(--color-surface-2)",
      boxShadow: "var(--elevation-base)",
    }}
  />
);