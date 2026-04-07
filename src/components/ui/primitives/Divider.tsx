// src/components/ui/primitives/Divider.tsx
import { cn } from '@/lib/utils';
import { forwardRef, HTMLAttributes } from 'react';

interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Divider = forwardRef<HTMLHRElement, DividerProps>(
  ({ orientation = 'horizontal', className, ...props }, ref) => {
    return (
      <hr
        ref={ref}
        className={cn(
          'border-border',
          orientation === 'horizontal' ? 'my-4 w-full' : 'mx-4 h-auto min-h-6 w-px',
          className
        )}
        {...props}
      />
    );
  }
);

Divider.displayName = 'Divider';