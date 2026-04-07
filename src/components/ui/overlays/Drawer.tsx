// src/components/ui/overlays/Drawer.tsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OverlayPortal } from "./OverlayPortal";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  className: string
  children: React.ReactNode;
  position?: "left" | "right" | "top" | "bottom";
  size?: string;
}

const positions = {
  left: { x: "-100%", y: "0%" },
  right: { x: "100%", y: "0%" },
  top: { x: "0%", y: "-100%" },
  bottom: { x: "0%", y: "100%" },
};

export const Drawer: React.FC<DrawerProps> = ({ open, onClose, children, position = "right", size }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const drawerElevation = isDark ? elevationDark.overlay : elevationLight.overlay;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const motionProps = {
    initial: { x: positions[position].x, y: positions[position].y },
    animate: { x: "0%", y: "0%" },
    exit: { x: positions[position].x, y: positions[position].y },
    transition: { type: "tween", duration: 0.3 },
  };

  const drawerSize = size || (position === "left" || position === "right" ? "w-80" : "h-80");

  return (
    <AnimatePresence>
      {open && (
        <OverlayPortal>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={`fixed z-50 ${drawerSize} ${position}-0 top-0 rounded-md`}
            style={{
              backgroundColor: "var(--color-surface)",
              color: "var(--color-on-surface)",
              boxShadow: drawerElevation,
            }}
            initial={{ x: positions[position].x, y: positions[position].y }}
            animate={{ x: "0%", y: "0%" }}
            exit={{ x: positions[position].x, y: positions[position].y }}
            transition={{ type: "tween" as const, duration: 0.3 }}
          >
            {children}
          </motion.div>
           
        </OverlayPortal>
      )}
    </AnimatePresence>
  );
};