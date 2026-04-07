import { useState, FC, ReactNode } from "react";
import clsx from "clsx";

interface Tab {
  label: string;
  content: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
}

export const Tabs: FC<TabsProps> = ({ tabs }) => {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div
        className="flex border-b transition-colors duration-300"
        style={{ borderColor: "var(--color-border)" }}
      >
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={clsx(
              "px-4 py-2 text-sm font-medium transition-colors duration-300",
              active === i
                ? "border-b-2"
                : "border-b-2 border-transparent"
            )}
            style={{
              borderColor: active === i ? "var(--color-primary)" : "transparent",
              color: active === i ? "var(--color-primary)" : "var(--color-on-surface-variant)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="py-4 text-on-surface transition-colors duration-300" style={{ color: "var(--color-on-surface)" }}>
        {tabs[active].content}
      </div>
    </div>
  );
};