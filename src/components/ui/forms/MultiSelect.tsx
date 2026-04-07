// src/components/ui/forms/MultiSelect.tsx
import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { FormContext } from './FormContext';

type MultiSelectProps = {
  label: string;
  options: string[];
  error?: string;
  loading?: boolean;
  name: string;           // ← required now
};

const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  options,
  error: propError,       // renamed to avoid name conflict
  loading,
  name,
}) => {
  const { theme } = useTheme();
  const context = useContext(FormContext);

  if (!context) {
    throw new Error('MultiSelect must be used inside a Form component');
  }

  const { values, setValue, errors } = context;
  const selectedValues = (values[name] as string[]) ?? [];
  const fieldError = errors[name] ?? propError;

  const handleChange = (value: string) => {
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value];
    setValue(name, newSelectedValues);
  };

  return (
    <div className="space-y-2">
      <label htmlFor="multiSelect" className="text-sm font-medium">{label}</label>
      <div className="space-y-1">
        {options.map((option) => (
          <div key={option} className="flex items-center space-x-2">
            <input
              id={option}
              type="checkbox"
              checked={selectedValues.includes(option)}
              onChange={() => handleChange(option)}
              className={clsx(
                'w-4 h-4 border rounded-sm',
                theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black',
                fieldError ? 'border-red-500' : 'border-gray-300',
                loading && 'opacity-50 cursor-wait'
              )}
              aria-describedby="multi-select-error"
              aria-invalid={!!fieldError}
            />
            <label htmlFor={option} className="text-sm">{option}</label>
          </div>
        ))}
      </div>
      {fieldError && <p id="multi-select-error" className="text-xs text-red-500">{fieldError}</p>}
    </div>
  );
};

export default MultiSelect;