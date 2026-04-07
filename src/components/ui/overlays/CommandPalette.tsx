// src/components/ui/overlays/CommandPalette.tsx
import React, { useState, useEffect, useRef } from "react";
import { Modal } from "./Modal";
import { motion } from "framer-motion";
import { useTheme } from "../../../design-tokens/ThemeProvider";
import { elevationLight, elevationDark } from "../../../design-tokens/elevation";

interface CommandPaletteProps {
  commands: { name: string;
  action: () => void }[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ commands }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const inputRef = useRef<HTMLInputElement>(null);
  const inputElevation = isDark ? elevationDark.card : elevationLight.card;
  const itemElevation = isDark ? elevationDark.base : elevationLight.base;

  // ---------------- GLOBAL SHORTCUT ----------------
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        setQuery("");
        setHighlightedIndex(0);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  // ---------------- KEYBOARD NAV ----------------
  useEffect(() => {
    const handleNav = (e: KeyboardEvent) => {
      if (!open) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && filtered[highlightedIndex]) {
        filtered[highlightedIndex].action();
        setOpen(false);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleNav);
    return () => document.removeEventListener("keydown", handleNav);
  }, [open, highlightedIndex, commands]);

  const filtered = commands.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  // ---------------- UI ----------------
  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Command Palette">
      <input
        ref={inputRef}
        autoFocus
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlightedIndex(0);
        }}
        className="w-full p-2 mb-2 rounded transition-all duration-150 outline-none"
        placeholder="Type a command..."
        style={{
          backgroundColor: isDark ? "var(--color-surface-2)" : "var(--color-surface)",
          color: "var(--color-on-surface)",
          border: `1px solid var(--color-border)`,
          boxShadow: inputElevation,
        }}
      />
      <ul className="max-h-80 overflow-auto">
        {filtered.length > 0
          ? filtered.map((c, idx) => {
              const isHighlighted = idx === highlightedIndex;
              return (
                <motion.li
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  className={`p-2 rounded cursor-pointer transition-all duration-150`}
                  style={{
                    backgroundColor: isHighlighted
                      ? isDark
                        ? "var(--color-surface-1)"
                        : "var(--color-surface-2)"
                      : isDark
                      ? "var(--color-surface-2)"
                      : "var(--color-surface-1)",
                    color: "var(--color-on-surface)",
                    boxShadow: itemElevation,
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    c.action();
                    setOpen(false);
                  }}
                >
                  {c.name}
                </motion.li>
              );
            })
          : (
            <li
              className="p-2 text-gray-500"
              style={{
                color: isDark
                  ? "var(--color-on-surface-disabled)"
                  : "var(--color-neutral-disabled)",
              }}
            >
              No commands
            </li>
          )}
      </ul>
    </Modal>
  );
};