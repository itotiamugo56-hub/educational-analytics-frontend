import { InputHTMLAttributes, forwardRef } from 'react';
import { useFormField } from './useFormField';
import { spacing } from '../../../design-tokens/spacing';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  error?: string;
  loading?: boolean;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ name, label, error, loading, className = '', ...props }, ref) => {
    const { value, onChange, error: fieldError } = useFormField<string>(name);
    const displayError = error || fieldError;

    return (
      <div className={`mb-4 ${className}`}>
        <label
          htmlFor={name}
          className="block text-sm font-medium mb-1"
          style={{ color: 'var(--color-text)' }}
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={name}
            name={name}
            type="text"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={loading || props.disabled}
            className={`
              w-full px-3 py-2 rounded-lg border transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50
              disabled:opacity-50 disabled:cursor-not-allowed
              ${displayError ? 'border-danger' : 'border-border'}
            `}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
            }}
            {...props}
          />
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
            </div>
          )}
        </div>
        {displayError && (
          <p className="mt-1 text-xs text-danger" style={{ color: 'var(--color-danger)' }}>
            {displayError}
          </p>
        )}
      </div>
    );
  }
);

TextField.displayName = 'TextField';