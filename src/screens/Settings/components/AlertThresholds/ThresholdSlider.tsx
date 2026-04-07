import { useState } from 'react';

interface ThresholdSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  description: string;
  color: 'success' | 'warning' | 'danger';
  invert?: boolean;
}

export const ThresholdSlider = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  description,
  color,
  invert = false,
}: ThresholdSliderProps) => {
  const [localValue, setLocalValue] = useState(value);

  const handleChange = (newValue: number) => {
    setLocalValue(newValue);
    onChange(newValue);
  };

  const getColorClass = () => {
    if (color === 'success') return 'bg-success';
    if (color === 'warning') return 'bg-warning';
    return 'bg-danger';
  };

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm font-mono font-semibold" style={{ color: `var(--color-${color})` }}>
          {invert ? Math.abs(value) : value}
          {!invert && value > 0 && value < 1 ? '%' : ''}
        </span>
      </div>
      
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => handleChange(parseFloat(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--color-${color}) 0%, var(--color-${color}) ${percentage}%, var(--color-surface-2) ${percentage}%, var(--color-surface-2) 100%)`,
        }}
      />
      
      <p className="text-xs text-text-secondary">{description}</p>
    </div>
  );
};