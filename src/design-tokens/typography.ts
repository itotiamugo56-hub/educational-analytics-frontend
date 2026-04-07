// src/design-tokens/typography.ts
export const typography = {
  fonts: {
    primary: "'Inter', sans-serif",
    secondary: "'Roboto', sans-serif",
  },
  sizes: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
    '5xl': '48px',
  },
  weights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeights: {
    short: 1.2,
    base: 1.5,
    tall: 1.8,
  },
} as const;