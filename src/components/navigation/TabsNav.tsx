// src/components/navigation/TabsNav.tsx
import React, { useState, useEffect, useRef } from "react";

export interface TabItem {
  id: string;
  label: string;
  variant: string
}

interface TabsNavProps {
  tabs: TabItem[];
  defaultActive?: string;
  active?: string; // ✅ controlled mode
  onChange?: (id: string) => void;
}

export const TabsNav: React.FC<TabsNavProps> = ({
  tabs,
  defaultActive,
  active: controlledActive,
  onChange,
}) => {
  // ✅ Support controlled + uncontrolled
  const [internalActive, setInternalActive] = useState(
    defaultActive || tabs[0]?.id
  );

  const active = controlledActive ?? internalActive;

  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
  });

  const handleChange = (id: string) => {
    if (!controlledActive) {
      setInternalActive(id);
    }
    onChange?.(id);
  };

  // ✅ Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const currentIndex = tabs.findIndex((t) => t.id === active);

    if (e.key === "ArrowRight") {
      const next = tabs[Math.min(currentIndex + 1, tabs.length - 1)];
      handleChange(next.id);
      tabRefs.current[next.id]?.focus();
    }

    if (e.key === "ArrowLeft") {
      const prev = tabs[Math.max(currentIndex - 1, 0)];
      handleChange(prev.id);
      tabRefs.current[prev.id]?.focus();
    }
  };

  // ✅ Animated indicator (Stripe-style)
  useEffect(() => {
    const el = tabRefs.current[active];
    const container = containerRef.current;

    if (el && container) {
      const elRect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      setIndicatorStyle({
        left: elRect.left - containerRect.left,
        width: elRect.width,
      });
    }
  }, [active, tabs]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      className="relative flex border-b border-border"
      onKeyDown={handleKeyDown}
    >
      {/* ✅ Animated underline */}
      <span
        className="absolute bottom-0 h-0.5 bg-(--color-primary) transition-all duration-300"
        style={{
          left: indicatorStyle.left,
          width: indicatorStyle.width,
        }}
      />

      {tabs.map((tab) => {
        const isActive = tab.id === active;

        return (
          <button
            key={tab.id}
            ref={(el) => (tabRefs.current[tab.id] = el)}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleChange(tab.id)}
            className="px-4 py-2 text-sm transition-all duration-200 focus:outline-none"
            style={{
              color: isActive
                ? "var(--color-primary)"
                : "var(--color-text-secondary)",
            }}
          >
            {/* ✅ Subtle label animation */}
            <span
              className="inline-block transition-all duration-200"
              style={{
                transform: isActive
                  ? "translateY(-1px)"
                  : "translateY(0px)",
                fontWeight: isActive ? 500 : 400,
              }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};