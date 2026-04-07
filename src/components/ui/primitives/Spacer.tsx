// src/components/ui/primitives/Spacer.tsx
import React, { FC } from "react";

interface SpacerProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  vertical?: boolean;
}

const sizeMap = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
};

export const Spacer: FC<SpacerProps> = ({ size = "md", vertical = true }) => (
  <div style={vertical ? { height: sizeMap[size] } : { width: sizeMap[size] }} />
);