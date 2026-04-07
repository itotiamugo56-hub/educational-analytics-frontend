// src/design-tokens/colors.ts
export const colors = {
  light: {
    primary: '#4F46E5',
    'primary-hover': '#4338CA',
    'primary-focus': '#3730A3',
    'primary-disabled': '#A5B4FC',
    'primary-container': '#EEF2FF',
    'on-primary-container': '#1E1B4B',

    secondary: '#6366F1',
    'secondary-hover': '#4F46E5',
    'secondary-focus': '#4338CA',
    'secondary-disabled': '#C7D2FE',
    'secondary-container': '#EEF2FF',
    'on-secondary-container': '#1E1B4B',

    success: '#16A34A',
    'success-hover': '#15803D',
    'success-focus': '#166534',
    'success-disabled': '#A7F3D0',
    'success-container': '#DCFCE7',
    'on-success-container': '#052E16',

    warning: '#F59E0B',
    'warning-hover': '#D97706',
    'warning-focus': '#B45309',
    'warning-disabled': '#FDE68A',
    'warning-container': '#FEF3C7',
    'on-warning-container': '#78350F',

    danger: '#DC2626',
    'danger-hover': '#B91C1C',
    'danger-focus': '#991B1B',
    'danger-disabled': '#FCA5A5',
    'danger-container': '#FEE2E2',
    'on-danger-container': '#7F1D1D',

    neutral: '#6B7280',
    'neutral-hover': '#4B5563',
    'neutral-focus': '#374151',
    'neutral-disabled': '#D1D5DB',

    background: '#FFFFFF',

    surface: '#F9FAFB',
    'surface-1': '#F3F4F6',
    'surface-2': '#E5E7EB',
    'surface-3': '#D1D5DB',

    border: '#E5E7EB',

    text: '#111827',
    'on-surface': '#111827',
    'on-surface-disabled': '#9CA3AF',
  },

  dark: {
    primary: '#8B5CF6',
    'primary-hover': '#7C3AED',
    'primary-focus': '#6D28D9',
    'primary-disabled': '#C4B5FD',
    'primary-container': '#2E1065',
    'on-primary-container': '#EDE9FE',

    secondary: '#A78BFA',
    'secondary-hover': '#8B5CF6',
    'secondary-focus': '#7C3AED',
    'secondary-disabled': '#D8B4FE',
    'secondary-container': '#2E1065',
    'on-secondary-container': '#EDE9FE',

    success: '#4ADE80',
    'success-hover': '#22C55E',
    'success-focus': '#16A34A',
    'success-disabled': '#86EFAC',
    'success-container': '#052E16',
    'on-success-container': '#DCFCE7',

    warning: '#FBBF24',
    'warning-hover': '#F59E0B',
    'warning-focus': '#D97706',
    'warning-disabled': '#FDE68A',
    'warning-container': '#78350F',
    'on-warning-container': '#FEF3C7',

    danger: '#F87171',
    'danger-hover': '#EF4444',
    'danger-focus': '#DC2626',
    'danger-disabled': '#FCA5A5',
    'danger-container': '#7F1D1D',
    'on-danger-container': '#FEE2E2',

    neutral: '#9CA3AF',
    'neutral-hover': '#6B7280',
    'neutral-focus': '#4B5563',
    'neutral-disabled': '#D1D5DB',

    background: '#111827',

    surface: '#1F2937',
    'surface-1': '#273449',
    'surface-2': '#374151',
    'surface-3': '#4B5563',

    border: '#374151',

    text: '#F9FAFB',
    'on-surface': '#F9FAFB',
    'on-surface-disabled': '#6B7280',
  },
} as const;

export type ColorToken = keyof typeof colors.light;