import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { motion, AnimatePresence, easeInOut } from 'framer-motion';
import { useTheme } from '../../design-tokens/ThemeProvider';
import { motion as motionTokens } from '../../design-tokens/motion';
import { spacing } from '../../design-tokens/spacing';
import { Button } from '../ui/primitives/Button';
import { Tooltip } from '../ui/overlays/Tooltip';

export interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  badge?: number;
}

interface SidebarProps {
  items: NavItem[];
  activeId?: string;
  onNavigate?: (item: NavItem) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  logo?: React.ReactNode;
}

export const Sidebar = ({
  items,
  activeId,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  logo,
}: SidebarProps) => {
  const { theme } = useTheme();
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const navRef = useRef<HTMLElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>, item: NavItem, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onNavigate?.(item);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + items.length) % items.length);
    }
  };

  useEffect(() => {
    if (focusedIndex >= 0 && navRef.current) {
      const focusedElement = navRef.current.querySelector(`[data-nav-index="${focusedIndex}"]`) as HTMLElement;
      focusedElement?.focus();
    }
  }, [focusedIndex]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: motionTokens.duration.normal / 1000, ease: easeInOut }}
      className="fixed left-0 top-0 h-screen bg-surface border-r border-border flex flex-col z-40"
      style={{ boxShadow: 'var(--elevation-sidebar)' }}
    >
      {/* Logo Area */}
      <div className={`h-16 flex items-center ${collapsed ? 'justify-center' : 'px-4'}`}>
        {logo ? (
          <div className={collapsed ? 'scale-75' : ''}>{logo}</div>
        ) : (
          !collapsed && <span className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>EduAnalytics</span>
        )}
      </div>

      {/* Navigation Items */}
      <nav ref={navRef} className="flex-1 py-4" role="navigation" aria-label="Main navigation">
        {items.map((item, index) => {
          const isActive = item.id === activeId;
          const isFocused = focusedIndex === index;

          const navButton = (
            <button
              data-nav-index={index}
              onClick={() => onNavigate?.(item)}
              onKeyDown={(e) => handleKeyDown(e, item, index)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 my-1 mx-2 rounded-lg
                transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-primary
                ${collapsed ? 'justify-center' : ''}
              `}
              style={{
                backgroundColor: isActive ? 'var(--color-primary-container)' : 'transparent',
                color: isActive ? 'var(--color-on-primary-container)' : 'var(--color-text)',
              }}
              aria-current={isActive ? 'page' : undefined}
              aria-label={collapsed ? item.label : undefined}
              tabIndex={isFocused ? 0 : -1}
            >
              {item.icon && <span className="shrink-0 w-5 h-5">{item.icon}</span>}
              {!collapsed && (
                <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
              )}
              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <span
                  className="px-1.5 py-0.5 text-xs font-semibold rounded-full"
                  style={{ backgroundColor: 'var(--color-danger)', color: 'white' }}
                >
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </button>
          );

          return collapsed ? (
            <Tooltip key={item.id} content={item.label}>
              {navButton}
            </Tooltip>
          ) : (
            <div key={item.id}>{navButton}</div>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      {onToggleCollapse && (
        <div className={`p-3 border-t border-border ${collapsed ? 'flex justify-center' : ''}`}>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            leftIcon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {collapsed ? (
                  <path d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                ) : (
                  <path d="M11 19l-7-7 7-7M19 19l-7-7 7-7" />
                )}
              </svg>
            }
          />
        </div>
      )}
    </motion.aside>
  );
};