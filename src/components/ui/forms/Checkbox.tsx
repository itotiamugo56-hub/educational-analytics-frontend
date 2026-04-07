// src/components/ui/forms/Checkbox.tsx
import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { FormContext } from './FormContext';

type CheckboxProps = {
  label: string;
  error?: string;
  loading?: boolean;
  name: string;   
  checked: boolean;
  onChange: (val: any) => void;
};

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  error: propError,
  loading,
  name,
}) => {
  const { theme } = useTheme();
  const context = useContext(FormContext);

  if (!context) {
    throw new Error('Checkbox must be used inside a Form component');
  }

  const { values, setValue, errors } = context;
  const checked = !!values[name];
  const fieldError = errors[name] ?? propError;

  return (
    <div className="flex items-center space-x-2">
      <input
        id={name}                     // ← use name for id consistency
        type="checkbox"
        checked={checked}
        onChange={() => setValue(name, !checked)}
        className={clsx(
          'w-4 h-4 border rounded-sm',
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black',
          fieldError ? 'border-red-500' : 'border-gray-300',
          loading && 'opacity-50 cursor-wait'
        )}
        aria-describedby="checkbox-error"
        aria-invalid={!!fieldError}
      />
      <label htmlFor={name} className="text-sm">{label}</label>
      {fieldError && <p id="checkbox-error" className="text-xs text-red-500">{fieldError}</p>}
    </div>
  );
};

export default Checkbox;