import { useRef, useEffect, InputHTMLAttributes } from 'react';
import { useFormField } from './useFormField';

interface RangeSliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'> {
  name: string;
  label: string;
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  error?: string;
  loading?: boolean;
  disabled?: boolean;
}

export const RangeSlider = ({
  name,
  label,
  value: propValue,
  onChange: propOnChange,
  min = 0,
  max = 100,
  step = 1,
  error,
  loading,
  disabled,
  ...props
}: RangeSliderProps) => {
  // Check if used within Form context
  let contextValue;
  let contextOnChange;
  let isInForm = false;

  try {
    // This will throw if not in Form context
    const formField = useFormField<number>(name);
    contextValue = formField.value;
    contextOnChange = formField.onChange;
    isInForm = true;
  } catch {
    // Not in Form context, use props
  }

  const value = isInForm ? (contextValue ?? min) : (propValue ?? min);
  const onChange = isInForm ? contextOnChange : propOnChange;

  const percentage = ((value - min) / (max - min)) * 100;
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    if (onChange) {
      onChange(newValue);
    }
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between mb-2">
        <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {label}
        </label>
        <span className="text-sm font-mono" style={{ color: 'var(--color-primary)' }}>
          {value}
        </span>
      </div>
      <input
        ref={inputRef}
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        disabled={disabled || loading}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${percentage}%, var(--color-surface-2) ${percentage}%, var(--color-surface-2) 100%)`,
        }}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-danger" style={{ color: 'var(--color-danger)' }}>
          {error}
        </p>
      )}
      <div className="flex justify-between mt-1">
        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {min}
        </span>
        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {max}
        </span>
      </div>
    </div>
  );
};