// src/components/ui/overlays/Popover.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OverlayPortal } from "./OverlayPortal";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
}

export const Popover: React.FC<PopoverProps> = ({ trigger, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const elevation = isDark ? elevationDark.popover : elevationLight.popover;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block" ref={ref}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      <AnimatePresence>
        {open && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="absolute z-50 mt-2 rounded p-2 min-w-37.5"
              style={{
                backgroundColor: isDark
                  ? "var(--color-surface-2)"
                  : "var(--color-surface)",
                color: isDark ? "var(--color-on-surface)" : "var(--color-on-surface)",
                boxShadow: elevation,
              }}
            >
              {children}
            </motion.div>
          </OverlayPortal>
        )}
      </AnimatePresence>
    </div>
  );
};