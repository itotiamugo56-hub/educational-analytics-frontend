import { ReactNode } from 'react';
import { spacing } from '../../../design-tokens/spacing';

type BadgeColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
  size?: BadgeSize;
  className?: string;
}

const colorStyles: Record<BadgeColor, { bg: string; text: string; border?: string }> = {
  primary: { bg: 'var(--color-primary-container)', text: 'var(--color-on-primary-container)' },
  secondary: { bg: 'var(--color-secondary-container)', text: 'var(--color-on-secondary-container)' },
  success: { bg: 'var(--color-success-container)', text: 'var(--color-on-success-container)' },
  warning: { bg: 'var(--color-warning-container)', text: 'var(--color-on-warning-container)' },
  danger: { bg: 'var(--color-danger-container)', text: 'var(--color-on-danger-container)' },
  neutral: { bg: 'var(--color-surface-2)', text: 'var(--color-on-surface)' },
};

const sizeStyles: Record<BadgeSize, { padding: string; fontSize: string; borderRadius: string }> = {
  sm: { padding: `${spacing.xs} ${spacing.sm}`, fontSize: '0.75rem', borderRadius: '12px' },
  md: { padding: `${spacing.xs} ${spacing.md}`, fontSize: '0.875rem', borderRadius: '16px' },
};

export const Badge = ({ children, color = 'primary', size = 'md', className = '' }: BadgeProps) => {
  const colors = colorStyles[color];
  const sizes = sizeStyles[size];

  return (
    <span
      className={`inline-flex items-center font-medium ${className}`}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        padding: sizes.padding,
        fontSize: sizes.fontSize,
        borderRadius: sizes.borderRadius,
        lineHeight: 1,
      }}
    >
      {children}
    </span>
  );
};