// src/components/ui/overlays/ContextMenu.tsx
import React, { useState, useEffect, useRef } from "react";
import { OverlayPortal } from "./OverlayPortal";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

interface ContextMenuProps {
  items: { label: string; onClick: () => void }[];
  children: React.ReactNode;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ items, children }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLUListElement>(null);

  const { theme } = useTheme();
  const isDark = theme === "dark";
  const shadow = isDark ? elevationDark.popover : elevationLight.popover;
  const bgColor = "var(--color-surface)";
  const hoverBg = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)";
  const textColor = "var(--color-on-surface)";

  const handleContext = (e: React.MouseEvent) => {
    e.preventDefault();
    setPos({ x: e.clientX, y: e.clientY });
    setOpen(true);
  };

  // Close menu on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  // Prevent scroll behind menu
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div onContextMenu={handleContext} className="inline-block relative">
      {children}
      <AnimatePresence>
        {open && (
          <OverlayPortal>
            <motion.ul
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                top: pos.y,
                left: pos.x,
                backgroundColor: bgColor,
                boxShadow: shadow,
                color: textColor,
              }}
              className="fixed z-50 rounded py-1 min-w-37.5 outline-none"
              role="menu"
              tabIndex={-1}
            >
              {items.map((item, idx) => (
                <li
                  key={idx}
                  role="menuitem"
                  onClick={() => {
                    item.onClick();
                    setOpen(false); // close after click
                  }}
                  style={{
                    transition: "background-color 150ms ease-in-out, color 150ms ease-in-out",
                    borderRadius: "0.375rem",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  className="px-3 py-2 cursor-pointer"
                >
                  {item.label}
                </li>
              ))}
            </motion.ul>
          </OverlayPortal>
        )}
      </AnimatePresence>
    </div>
  );
};