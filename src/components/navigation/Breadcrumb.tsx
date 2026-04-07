// src/components/navigation/Breadcrumb.tsx
import React from "react";

export interface Crumb {
  label: string;
  onClick?: () => void;
}

export const Breadcrumb: React.FC<{ items: Crumb[] }> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-sm">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            <button
              onClick={item.onClick}
              className="hover:underline"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {item.label}
            </button>
            {i < items.length - 1 && <span>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
};