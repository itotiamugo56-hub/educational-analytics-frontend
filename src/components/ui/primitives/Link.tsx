// src/components/ui/primitives/Link.tsx
import React, { FC, ReactNode, AnchorHTMLAttributes } from "react";
import clsx from "clsx";
import { Link as RouterLink, LinkProps as RouterLinkProps } from "react-router-dom";

type BaseProps = {
  children: ReactNode;
  className?: string;
  external?: boolean;
};

type ExternalOrHrefLink = BaseProps & {
  href: string;
  to?: never;
  asChild?: never;
};

type InternalRouterLink = BaseProps & {
  to: string;
  href?: never;
  external?: never;
  asChild?: never;
};

export type LinkProps = (ExternalOrHrefLink | InternalRouterLink) & AnchorHTMLAttributes<HTMLAnchorElement>;

export const Link: FC<LinkProps> = ({
  href,
  to,
  children,
  className,
  external = false,
  ...anchorProps
}) => {
  const sharedClass = clsx(
    "underline transition-colors duration-300",
    className
  );

  const style = {
    color: "var(--color-link)",
    ":hover": {
      color: "var(--color-link-hover)"
    }
  };

  // Internal navigation (SPA) takes priority when 'to' is provided
  if (to) {
    return (
      <RouterLink
        to={to}
        className={sharedClass}
        style={style as React.CSSProperties}
        {...anchorProps}
      >
        {children}
      </RouterLink>
    );
  }

  // External or regular <a> link
  const target = external ? "_blank" : undefined;
  const rel = external ? "noopener noreferrer" : undefined;

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      className={sharedClass}
      style={style as React.CSSProperties}
      {...anchorProps}
    >
      {children}
    </a>
  );
};