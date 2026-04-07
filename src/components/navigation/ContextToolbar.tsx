// src/components/navigation/ContextToolbar.tsx
import React from "react";

interface ContextToolbarProps {
  visible: boolean;
  actions: React.ReactNode;
}

const ContextToolbarComponent: React.FC<ContextToolbarProps> = ({
  visible,
  actions,
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2"
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
      }}
      role="toolbar"
    >
      {actions}
    </div>
  );
};

export default ContextToolbarComponent;