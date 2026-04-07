// src/components/tables/KanbanColumn.tsx
import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { useTheme } from '../../design-tokens/ThemeProvider';
import { elevationLight, elevationDark } from '../../design-tokens/elevation';

type KanbanColumnProps = {
  columnId: string;
  items: string[];
  onItemDrop: (item: string, targetColumn: string) => void;
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({ columnId, items, onItemDrop }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const baseElevation = isDark ? elevationDark.card : elevationLight.card;
  const hoverElevation = isDark ? elevationDark.popover : elevationLight.popover;

  const [{ isOver }, drop] = useDrop({
    accept: 'ITEM',
    drop: (item: string) => onItemDrop(item, columnId),
    collect: monitor => ({
      isOver: !!monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      className={`kanban-column ${isOver ? 'hover' : ''}`}
      style={{
        backgroundColor: isOver ? "var(--color-surface-hover)" : "var(--color-surface)",
        color: "var(--color-on-surface)",
        border: "1px solid var(--color-border)",
        boxShadow: isOver ? hoverElevation : baseElevation,
        transition: "all 200ms ease",
        borderRadius: "12px",
        padding: "12px",
      }}
    >
      <h3 style={{ marginBottom: "8px" }}>Column {columnId}</h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {items.map(item => (
          <li
            key={item}
            draggable
            style={{
              backgroundColor: "var(--color-surface)",
              color: "var(--color-on-surface)",
              border: "1px solid var(--color-border)",
              boxShadow: isDark ? elevationDark.base : elevationLight.base,
              borderRadius: "8px",
              padding: "8px 10px",
              marginBottom: "8px",
              transition: "all 150ms ease",
              cursor: "grab",
            }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default KanbanColumn;