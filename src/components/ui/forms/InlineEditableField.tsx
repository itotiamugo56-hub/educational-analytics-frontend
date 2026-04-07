// src/components/ui/forms/InlineEditableField.tsx
import React, { useState } from 'react';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { clsx } from 'clsx';

type InlineEditableFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  loading?: boolean;
  name?: string;
};

const InlineEditableField: React.FC<InlineEditableFieldProps> = ({
  label,
  value,
  onChange,
  error,
  loading
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const { theme } = useTheme();

  return (
    <div className="space-y-2">
      <label htmlFor="inline-edit" className="text-sm font-medium">{label}</label>
      {isEditing ? (
        <input
          id="inline-edit"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setIsEditing(false)}
          className={clsx(
            'w-full p-2 border rounded-md focus:outline-none',
            theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black',
            error ? 'border-red-500' : 'border-gray-300',
            loading && 'opacity-50 cursor-wait'
          )}
          aria-invalid={!!error}
          aria-describedby="inline-edit-error"
        />
      ) : (
        <div
          onClick={() => setIsEditing(true)}
          className="text-sm text-blue-600 cursor-pointer"
        >
          {value || 'Click to edit'}
        </div>
      )}
      {error && <p id="inline-edit-error" className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default InlineEditableField;