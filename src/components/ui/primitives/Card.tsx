import { forwardRef, HTMLAttributes } from 'react';
import { motion, TargetAndTransition, Transition } from 'framer-motion';
import { spacing } from '../../../design-tokens/spacing';
import { motion as motionTokens } from '../../../design-tokens/motion';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  hoverable?: boolean;
  padding?: keyof typeof spacing;
  variant?: 'default' | 'elevated' | 'outlined';
  className?: string;
  // Custom motion props
  hoverAnimation?: TargetAndTransition;
  motionTransition?: Transition;
}

const variantStyles = {
  default: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    boxShadow: 'none',
  },
  elevated: {
    background: 'var(--color-surface)',
    border: 'none',
    boxShadow: 'var(--elevation-card)',
  },
  outlined: {
    background: 'transparent',
    border: '1px solid var(--color-border)',
    boxShadow: 'none',
  },
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ 
    children, 
    hoverable = false, 
    padding = 'md', 
    variant = 'default', 
    className = '',
    hoverAnimation,
    motionTransition,
    ...props 
  }, ref) => {
    const style = variantStyles[variant];
    const paddingValue = spacing[padding];

    const defaultHover = { y: -2, boxShadow: 'var(--elevation-popover)' };
    const finalHoverAnimation = hoverable ? (hoverAnimation || defaultHover) : undefined;

    const cardContent = (
      <div
        ref={ref}
        className={`rounded-lg ${className}`}
        style={{
          ...style,
          padding: paddingValue,
        }}
        {...props}
      >
        {children}
      </div>
    );

    if (finalHoverAnimation) {
      return (
        <motion.div
          whileHover={finalHoverAnimation}
          transition={motionTransition || { duration: motionTokens.duration.fast / 1000 }}
          className="inline-block w-full"
        >
          {cardContent}
        </motion.div>
      );
    }

    return cardContent;
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`mb-4 ${className}`} {...props}>
      {children}
    </div>
  )
);
CardHeader.displayName = 'CardHeader';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`mt-4 pt-4 border-t border-border ${className}`} {...props}>
      {children}
    </div>
  )
);
CardFooter.displayName = 'CardFooter';