import { forwardRef, ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../../design-tokens/ThemeProvider';
import { spacing } from '../../../design-tokens/spacing';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeStyles: Record<ButtonSize, { padding: string; fontSize: string; gap: string }> = {
  sm: { padding: `${spacing.xs} ${spacing.sm}`, fontSize: '0.875rem', gap: spacing.xs },
  md: { padding: `${spacing.sm} ${spacing.md}`, fontSize: '0.875rem', gap: spacing.sm },
  lg: { padding: `${spacing.md} ${spacing.lg}`, fontSize: '1rem', gap: spacing.sm },
};

const variantStyles = (variant: ButtonVariant, theme: 'light' | 'dark') => {
  const base = {
    primary: {
      background: 'var(--color-primary)',
      hover: 'var(--color-primary-hover)',
      active: 'var(--color-primary-focus)',
      text: 'white',
    },
    secondary: {
      background: 'var(--color-secondary)',
      hover: 'var(--color-secondary-hover)',
      active: 'var(--color-secondary-focus)',
      text: 'white',
    },
    danger: {
      background: 'var(--color-danger)',
      hover: 'var(--color-danger-hover)',
      active: 'var(--color-danger-focus)',
      text: 'white',
    },
    success: {
      background: 'var(--color-success)',
      hover: 'var(--color-success-hover)',
      active: 'var(--color-success-focus)',
      text: 'white',
    },
    ghost: {
      background: 'transparent',
      hover: theme === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)',
      active: theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)',
      text: 'var(--color-text)',
    },
  };
  return base[variant];
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    const { theme } = useTheme();
    const styles = variantStyles(variant, theme);
    const sizeConfig = sizeStyles[size];

    const isDisabled = disabled || loading;

    return (
      <motion.div
        whileTap={!isDisabled ? { scale: 0.98 } : {}}
        transition={{ duration: 0.15 }}
        className={fullWidth ? 'w-full' : 'inline-block'}
      >
        <button
          ref={ref}
          disabled={isDisabled}
          className={`
            relative inline-flex items-center justify-center font-medium rounded-lg
            transition-all duration-150 ease-out focus:outline-none focus:ring-2
            focus:ring-offset-2 focus:ring-opacity-50 disabled:cursor-not-allowed
            w-full
            ${className}
          `}
          style={{
            backgroundColor: styles.background,
            color: styles.text,
            padding: sizeConfig.padding,
            fontSize: sizeConfig.fontSize,
            gap: sizeConfig.gap,
            cursor: isDisabled ? 'not-allowed' : 'pointer',
            opacity: isDisabled ? 0.5 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isDisabled) e.currentTarget.style.backgroundColor = styles.hover;
          }}
          onMouseLeave={(e) => {
            if (!isDisabled) e.currentTarget.style.backgroundColor = styles.background;
          }}
          onMouseDown={(e) => {
            if (!isDisabled) e.currentTarget.style.backgroundColor = styles.active;
          }}
          onMouseUp={(e) => {
            if (!isDisabled) e.currentTarget.style.backgroundColor = styles.hover;
          }}
          {...props}
        >
          {loading && (
            <svg
              className="animate-spin h-4 w-4 absolute left-3"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          )}
          <span className={loading ? 'invisible' : ''}>
            {leftIcon && !loading && <span className="shrink-0 mr-2">{leftIcon}</span>}
            {children}
            {rightIcon && !loading && <span className="shrink-0 ml-2">{rightIcon}</span>}
          </span>
        </button>
      </motion.div>
    );
  }
);

Button.displayName = 'Button';