// src/components/navigation/Stepper.tsx
import React from "react";

interface Step {
  id: string;
  label: string;
}

interface StepperProps {
  steps: Step[];
  current: number;
}

export const Stepper: React.FC<StepperProps> = ({ steps, current }) => {
  return (
    <div className="flex items-center gap-4">
      {steps.map((step, index) => {
        const active = index === current;
        const completed = index < current;

        return (
          <div key={step.id} className="flex items-center gap-2">
            <div
              className="w-6 h-6 flex items-center justify-center rounded-full text-xs"
              style={{
                backgroundColor: completed
                  ? "var(--color-primary)"
                  : active
                  ? "var(--color-primary)"
                  : "var(--color-surface-hover)",
                color: completed || active ? "#fff" : "var(--color-text)",
              }}
            >
              {index + 1}
            </div>
            <span>{step.label}</span>
            {index < steps.length - 1 && <div className="w-6 h-px bg-gray-400" />}
          </div>
        );
      })}
    </div>
  );
};