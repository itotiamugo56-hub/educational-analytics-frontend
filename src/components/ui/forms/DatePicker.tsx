// src/components/ui/forms/DatePicker.tsx
import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { elevationLight, elevationDark } from '../../../design-tokens/elevation';
import { FormContext } from './FormContext'; // ← added import

type DatePickerProps = {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  loading?: boolean;
  name?: string;
};

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  error,
  loading,
  name = "date" // fallback if name not passed
}) => {
  const { theme } = useTheme();
  const formContext = useContext(FormContext); // ← use context

  const isDark = theme === 'dark';

  const elevation = isDark ? elevationDark.base : elevationLight.base;
  const focusElevation = isDark ? elevationDark.card : elevationLight.card;

  // Prefer context when available
  const fieldValue = (formContext?.values[name] as string | undefined) ?? value ?? '';
  const fieldError = formContext?.errors[name] ?? error;
  const fieldLoading = formContext?.isSubmitting ?? loading;

  const handleChange = (newValue: string) => {
    // Call context setter if available
    formContext?.setValue(name, newValue);
    // Still support manual onChange
    onChange?.(newValue);
  };

  return (
    <div className="space-y-2 relative">
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={name}
          type="date"
          value={fieldValue}
          onChange={(e) => handleChange(e.target.value)}
          className={clsx(
            'w-full p-2 pr-10 border rounded-md transition-all duration-150 ease-in-out focus:outline-none',
            fieldLoading && 'opacity-50 cursor-wait'
          )}
          style={{
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-on-surface)',
            borderColor: fieldError ? 'var(--color-danger)' : 'var(--color-border)',
            boxShadow: elevation,
            WebkitAppearance: 'textfield',
            MozAppearance: 'textfield',
          }}
          onFocus={(e) => {
            if (!fieldLoading) {
              e.currentTarget.style.boxShadow = focusElevation;
              e.currentTarget.style.borderColor = fieldError ? 'var(--color-danger)' : 'var(--color-primary)';
            }
          }}
          onBlur={(e) => {
            if (!fieldLoading) {
              e.currentTarget.style.boxShadow = elevation;
              e.currentTarget.style.borderColor = fieldError ? 'var(--color-danger)' : 'var(--color-border)';
            }
          }}
          aria-invalid={!!fieldError}
          aria-describedby={`${name}-error`}
        />
        {/* Custom calendar icon */}
        <span
          className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--color-on-surface)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        {/* Keep native calendar functional but invisible */}
        <style>{`
          input[type="date"]::-webkit-calendar-picker-indicator {
            opacity: 0;
            position: absolute;
            right: 0;
            width: 100%;
            height: 100%;
            cursor: pointer;
          }
        `}</style>
      </div>
      {fieldError && <p id={`${name}-error`} className="text-xs text-red-500">{fieldError}</p>}
    </div>
  );
};

export default DatePicker;