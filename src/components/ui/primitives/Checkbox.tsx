import React, { useContext } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';
import { FormContext } from '../forms/FormContext';

type CheckboxProps = {
  label: string;
  error?: string;
  loading?: boolean;
  name?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
};

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  error: propError,
  loading,
  name,
  checked: propChecked,
  onChange: propOnChange,
}) => {
  const { theme } = useTheme();
  const context = useContext(FormContext);

  let checked: boolean = false;
  let handleChange: (checked: boolean) => void = () => {};
  let fieldError: string | undefined = propError;

  if (context && name) {
    // Form context mode (preferred)
    checked = !!context.values[name];
    handleChange = (newChecked) => context.setValue(name, newChecked);
    fieldError = context.errors[name] ?? propError;
  } else if (propChecked !== undefined && propOnChange) {
    // Controlled fallback mode
    checked = propChecked;
    handleChange = propOnChange;
  } else if (name && !context) {
    // Name provided but no FormContext - use internal state fallback
    const [internalChecked, setInternalChecked] = React.useState(false);
    checked = internalChecked;
    handleChange = setInternalChecked;
  } else if (propChecked === undefined && propOnChange === undefined && !name) {
    // No props at all - use internal state fallback
    const [internalChecked, setInternalChecked] = React.useState(false);
    checked = internalChecked;
    handleChange = setInternalChecked;
  } else {
    // Should not happen - just warn
    console.warn(
      'Checkbox: Invalid props. Provide either (name + FormContext) or (checked + onChange).'
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <input
        id={name || 'checkbox'}
        type="checkbox"
        checked={checked}
        onChange={(e) => handleChange(e.target.checked)}
        className={clsx(
          'w-4 h-4 border rounded-sm',
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black',
          fieldError ? 'border-red-500' : 'border-gray-300',
          loading && 'opacity-50 cursor-wait'
        )}
        aria-describedby={fieldError ? `${name}-error` : undefined}
        aria-invalid={!!fieldError}
        disabled={loading}
      />
      <label htmlFor={name || 'checkbox'} className="text-sm cursor-pointer" style={{ color: 'var(--color-text)' }}>
        {label}
      </label>
      {fieldError && (
        <p id={`${name}-error`} className="text-xs text-red-500">
          {fieldError}
        </p>
      )}
    </div>
  );
};

export default Checkbox;