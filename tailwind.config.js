// tailwind.config.js
const { theme } = require('./src/styles/theme');

module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: theme.colors.primary,
        secondary: theme.colors.secondary,
        background: theme.colors.background,
        surface: theme.colors.surface,
        text: theme.colors.text,
        muted: theme.colors.muted,
        danger: theme.colors.danger,
        success: theme.colors.success,
        warning: theme.colors.warning,
        info: theme.colors.info,
        border: theme.colors.border,
      },
      borderRadius: theme.borderRadius,
      boxShadow: theme.shadows,
      spacing: theme.spacing,
      fontSize: theme.fontSize,
      transitionProperty: {
        'hover': 'all',
      },
      transitionDuration: {
        'hover': '200ms',
      },
      transitionTimingFunction: {
        'hover': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      scale: {
        'hover': '1.02',
      },
      animation: {
        'hover-glow': 'hover-glow 0.3s ease-in-out',
      },
      keyframes: {
        'hover-glow': {
          '0%': { boxShadow: '0 0 0 0 rgba(59, 130, 246, 0)' },
          '100%': { boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.3)' },
        },
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.hover-lift': {
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 20px -5px rgba(0, 0, 0, 0.1)',
          },
        },
        '.hover-scale': {
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'scale(1.02)',
          },
        },
        '.hover-glow': {
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
          },
        },
        '.hover-bright': {
          transition: 'all 0.2s ease',
          '&:hover': {
            filter: 'brightness(1.05)',
          },
        },
        '.transition-smooth': {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      }
      addUtilities(newUtilities)
    }
  ],
};