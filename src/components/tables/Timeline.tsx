// src/components/tables/Timeline.tsx
import React from 'react';
import { useTheme } from '../../design-tokens/ThemeProvider';
import { elevationLight, elevationDark } from '../../design-tokens/elevation';

type TimelineItem = {
  time: string;
  activity: string;
};

type TimelineProps = {
  items: TimelineItem[];
};

const Timeline: React.FC<TimelineProps> = ({ items }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const cardElevation = isDark ? elevationDark.card : elevationLight.card;

  return (
    <div
      className="timeline"
      style={{
        backgroundColor: "var(--color-surface)",
        color: "var(--color-on-surface)",
      }}
    >
      {items.map((item, index) => (
        <div
          key={index}
          className="timeline-item"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
            boxShadow: cardElevation,
            borderWidth: "1px",
            borderStyle: "solid",
            borderRadius: "0.5rem",
            padding: "0.75rem",
            marginBottom: "0.5rem",
            transition: "all 200ms ease",
          }}
        >
          <span
            style={{
              color: "var(--color-on-surface)",
              fontSize: "0.75rem",
              opacity: 0.7,
            }}
          >
            {item.time}
          </span>
          <p
            style={{
              color: "var(--color-on-surface)",
              marginTop: "0.25rem",
            }}
          >
            {item.activity}
          </p>
        </div>
      ))}
    </div>
  );
};

export default Timeline;