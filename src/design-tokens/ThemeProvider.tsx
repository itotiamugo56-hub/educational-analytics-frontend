// src/design-tokens/ThemeProvider.tsx
import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { colors } from './colors';
import { elevationLight, elevationDark } from './elevation';

type Theme = 'light' | 'dark';
type ThemeTransition = 'instant' | 'smooth' | 'none';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  transition: ThemeTransition;
  setTransition: (transition: ThemeTransition) => void;
  isReady: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  theme?: Theme;
  defaultTransition?: ThemeTransition;
  enableSystemPreference?: boolean;
  storageKey?: string;
}

const TRANSITION_DURATIONS = {
  instant: '0ms',
  smooth: '300ms',
  none: '0ms',
};

export const ThemeProvider = ({ 
  children, 
  theme: forcedTheme,
  defaultTransition = 'smooth',
  enableSystemPreference = true,
  storageKey = 'theme'
}: ThemeProviderProps) => {
  const [themeState, setThemeState] = useState<Theme>('light');
  const [transition, setTransition] = useState<ThemeTransition>(defaultTransition);
  const [isReady, setIsReady] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Initialize theme from storage/system
  useEffect(() => {
    const initializeTheme = () => {
      let initialTheme: Theme = 'light';
      
      if (forcedTheme) {
        initialTheme = forcedTheme;
      } else {
        const stored = localStorage.getItem(storageKey) as Theme;
        if (stored && (stored === 'light' || stored === 'dark')) {
          initialTheme = stored;
        } else if (enableSystemPreference) {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          initialTheme = prefersDark ? 'dark' : 'light';
        }
      }
      
      setThemeState(initialTheme);
      setIsReady(true);
    };

    initializeTheme();
  }, [forcedTheme, enableSystemPreference, storageKey]);

  // Apply theme to document with smooth transitions
  useEffect(() => {
    if (!isReady) return;

    const root = document.documentElement;
    const previousTheme = root.dataset.theme;
    
    // Prevent transition during initial load
    if (previousTheme) {
      setIsTransitioning(true);
      root.style.setProperty('--theme-transition-duration', TRANSITION_DURATIONS[transition]);
    }

    // Apply theme attributes
    root.dataset.theme = themeState;
    
    if (themeState === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Apply color variables from colors object
    const themeColors = colors[themeState];
    Object.entries(themeColors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    // Apply elevation variables
    const elevationVars = themeState === 'dark' ? elevationDark : elevationLight;
    Object.entries(elevationVars).forEach(([key, value]) => {
      root.style.setProperty(`--elevation-${key}`, value);
    });

    // Apply semantic color tokens with safe defaults
    const semanticColors = {
      background: (themeColors as any)?.background || (themeState === 'dark' ? '#000000' : '#ffffff'),
      foreground: (themeColors as any)?.foreground || (themeState === 'dark' ? '#ffffff' : '#000000'),
      card: (themeColors as any)?.card || (themeState === 'dark' ? '#111111' : '#ffffff'),
      'card-foreground': (themeColors as any)['card-foreground'] || (themeState === 'dark' ? '#ffffff' : '#111111'),
      popover: (themeColors as any)?.popover || (themeState === 'dark' ? '#111111' : '#ffffff'),
      'popover-foreground': (themeColors as any)['popover-foreground'] || (themeState === 'dark' ? '#ffffff' : '#111111'),
      primary: (themeColors as any)?.primary || '#3b82f6',
      'primary-foreground': (themeColors as any)['primary-foreground'] || '#ffffff',
      secondary: (themeColors as any)?.secondary || '#8b5cf6',
      'secondary-foreground': (themeColors as any)['secondary-foreground'] || '#ffffff',
      muted: (themeColors as any)?.muted || (themeState === 'dark' ? '#1f2937' : '#f3f4f6'),
      'muted-foreground': (themeColors as any)['muted-foreground'] || (themeState === 'dark' ? '#9ca3af' : '#6b7280'),
      accent: (themeColors as any)?.accent || (themeState === 'dark' ? '#1f2937' : '#f3f4f6'),
      'accent-foreground': (themeColors as any)['accent-foreground'] || (themeState === 'dark' ? '#ffffff' : '#111111'),
      destructive: (themeColors as any)?.destructive || '#ef4444',
      'destructive-foreground': (themeColors as any)['destructive-foreground'] || '#ffffff',
      border: (themeColors as any)?.border || (themeState === 'dark' ? '#1f2937' : '#e5e7eb'),
      input: (themeColors as any)?.input || (themeState === 'dark' ? '#1f2937' : '#e5e7eb'),
      ring: (themeColors as any)?.ring || (themeState === 'dark' ? '#3b82f6' : '#3b82f6'),
    };

    Object.entries(semanticColors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    // Store in localStorage
    localStorage.setItem(storageKey, themeState);

    // Clean up transition after animation completes
    const transitionEndHandler = () => {
      setIsTransitioning(false);
      root.style.removeProperty('--theme-transition-duration');
    };

    if (previousTheme && transition !== 'none') {
      root.addEventListener('transitionend', transitionEndHandler, { once: true });
      // Fallback timeout
      setTimeout(transitionEndHandler, 350);
    }

    return () => {
      root.removeEventListener('transitionend', transitionEndHandler);
    };
  }, [themeState, isReady, transition, storageKey]);

  // Listen for system theme changes
  useEffect(() => {
    if (!enableSystemPreference || forcedTheme) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemChange = (e: MediaQueryListEvent) => {
      const storedTheme = localStorage.getItem(storageKey);
      // Only auto-switch if user hasn't manually set a theme
      if (!storedTheme) {
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, [enableSystemPreference, forcedTheme, storageKey]);

  // Add smooth scroll behavior
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(() => ({
    theme: themeState,
    setTheme,
    toggleTheme,
    transition,
    setTransition,
    isReady,
  }), [themeState, setTheme, toggleTheme, transition, isReady]);

  // Always provide context, even before ready
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

// Utility hook for accessing CSS variables
export const useThemeVariable = (variable: string) => {
  const { theme } = useTheme();
  const [value, setValue] = useState<string>('');
  
  useEffect(() => {
    const computedValue = getComputedStyle(document.documentElement)
      .getPropertyValue(variable)
      .trim();
    setValue(computedValue);
  }, [theme, variable]);
  
  return value;
};

// Utility hook for checking if dark mode is active
export const useIsDark = () => {
  const { theme } = useTheme();
  return theme === 'dark';
};

// Utility hook for getting current color scheme
export const useColorScheme = () => {
  const { theme } = useTheme();
  const [systemPreference, setSystemPreference] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPreference(mediaQuery.matches ? 'dark' : 'light');
    
    const handler = (e: MediaQueryListEvent) => {
      setSystemPreference(e.matches ? 'dark' : 'light');
    };
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  
  return {
    theme,
    systemPreference,
    isUsingSystemTheme: !localStorage.getItem('theme'),
  };
};