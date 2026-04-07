// src/components/ui/forms/Select.tsx
import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { FormContext } from './FormContext';

type SelectProps = {
  label?: string;
  options: Array<{ value: string; label: string }>;
  error?: string;
  loading?: boolean;
  name?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  className?: string;
  placeholder?: string;
};

const Select: React.FC<SelectProps> = ({
  label,
  options,
  error: propError,
  loading,
  name,
  value: propValue,
  onChange: propOnChange,
  className = '',
  placeholder,
}) => {
  const { theme } = useTheme();
  const context = useContext(FormContext);
  
  // Determine if we're using FormContext or standalone mode
  const isControlled = !context || !name || (name && !context.values?.[name]);
  const actualValue: string = isControlled 
    ? (propValue || '')
    : (name ? (context?.values[name] as string || '') : '');
  const actualOnChange = isControlled
    ? propOnChange
    : name ? (e: React.ChangeEvent<HTMLSelectElement>) => context?.setValue(name, e.target.value) : propOnChange;
  
  const fieldError = name ? (context?.errors?.[name] ?? propError) : propError;

  return (
    <div className={clsx('space-y-2', className)}>
      {label && (
        <label className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <select
        value={actualValue}
        onChange={actualOnChange}
        disabled={loading}
        className={clsx(
          'w-full px-3 py-2 rounded-lg border transition-colors',
          theme === 'dark' 
            ? 'bg-gray-800 text-white border-gray-700 hover:border-gray-600' 
            : 'bg-white text-black border-gray-300 hover:border-gray-400',
          fieldError ? 'border-red-500' : '',
          loading && 'opacity-50 cursor-wait',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
        )}
        aria-describedby={fieldError && name ? `${name}-error` : undefined}
        aria-invalid={!!fieldError}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {fieldError && name && (
        <p id={`${name}-error`} className="text-xs text-red-500">
          {fieldError}
        </p>
      )}
    </div>
  );
};

export default Select;