// src/components/ui/primitives/Icon.tsx
import React, { FC, SVGProps } from "react";
import clsx from "clsx";

interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  className?: string;
  ariaHidden?: boolean;
}

export const Icon: FC<IconProps> = ({
  size = 24,
  color = "currentColor",
  className,
  children,
  ariaHidden = true,
  ...props
}) => (
  <svg
    width={size}
    height={size}
    fill={color}
    className={clsx("inline-block", className)}
    aria-hidden={ariaHidden}
    role="img"
    {...props}
  >
    {children}
  </svg>
);