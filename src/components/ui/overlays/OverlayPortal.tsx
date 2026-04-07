// src/components/ui/overlays/OverlayPortal.tsx
import React from "react";
import { createPortal } from "react-dom";

interface OverlayPortalProps {
  children: React.ReactNode;
}

export const OverlayPortal: React.FC<OverlayPortalProps> = ({ children }) => {
  const el = React.useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const container = document.createElement("div");
    el.current = container;
    document.body.appendChild(container);
    setMounted(true);
    return () => {
      if (el.current) document.body.removeChild(el.current);
    };
  }, []);

  if (!mounted || !el.current) return null;

  return createPortal(children, el.current);
};