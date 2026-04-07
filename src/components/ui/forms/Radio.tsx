// src/components/ui/forms/Radio.tsx
import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { FormContext } from './FormContext';

type RadioProps = {
  label: string;
  error?: string;
  loading?: boolean;
  name: string;           // ← required now
  value: string;          // ← added: the value this radio represents
};

const Radio: React.FC<RadioProps> = ({
  label,
  error: propError,
  loading,
  name,
  value,
}) => {
  const { theme } = useTheme();
  const context = useContext(FormContext);

  if (!context) {
    throw new Error('Radio must be used inside a Form component');
  }

  const { values, setValue, errors } = context;
  const selected = values[name] === value;
  const fieldError = errors[name] ?? propError;

  return (
    <div className="flex items-center space-x-2">
      <input
        id={`${name}-${value}`}        // unique id per radio
        type="radio"
        name={name}                    // group radios by name
        value={value}
        checked={selected}
        onChange={() => setValue(name, value)}
        className={clsx(
          'w-4 h-4 border rounded-full',
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black',
          fieldError ? 'border-red-500' : 'border-gray-300',
          loading && 'opacity-50 cursor-wait'
        )}
        aria-describedby="radio-error"
        aria-invalid={!!fieldError}
      />
      <label htmlFor={`${name}-${value}`} className="text-sm">{label}</label>
      {fieldError && <p id="radio-error" className="text-xs text-red-500">{fieldError}</p>}
    </div>
  );
};

export default Radio;