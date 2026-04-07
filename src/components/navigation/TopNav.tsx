import { ReactNode } from 'react';
import { useTheme } from '../../design-tokens/ThemeProvider';
import { spacing } from '../../design-tokens/spacing';
import { Breadcrumb, Crumb } from './Breadcrumb';

interface TopNavProps {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  breadcrumbs?: Crumb[];
  className?: string;
}

export const TopNav = ({ left, center, right, breadcrumbs, className = '' }: TopNavProps) => {
  const { theme } = useTheme();

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-30 bg-background border-b border-border ${className}`}
      style={{ height: 64, paddingLeft: spacing.md, paddingRight: spacing.md }}
    >
      <div className="h-full flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-4 min-w-50">
          {left}
          {breadcrumbs && <Breadcrumb items={breadcrumbs} />}
        </div>

        {/* Center Section */}
        {center && <div className="flex-1 flex justify-center">{center}</div>}

        {/* Right Section */}
        <div className="flex items-center gap-3 min-w-50 justify-end">{right}</div>
      </div>
    </header>
  );
};