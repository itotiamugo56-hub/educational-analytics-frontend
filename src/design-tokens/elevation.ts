// src/design-tokens/elevation.ts

export const elevationLight = {
  base: '0 1px 2px rgba(0,0,0,0.05)',
  card: '0 2px 4px rgba(0,0,0,0.1)',
  popover: '0 4px 8px rgba(0,0,0,0.15)',
  modal: '0 8px 16px rgba(0,0,0,0.2)',
  overlay: '0 16px 32px rgba(0,0,0,0.25)',
  sidebar: '0 2px 8px rgba(0,0,0,0.08)',
} as const;

export const elevationDark = {
  base: '0 1px 2px rgba(255,255,255,0.05)',
  card: '0 2px 4px rgba(255,255,255,0.08)',
  popover: '0 4px 8px rgba(255,255,255,0.12)',
  modal: '0 8px 16px rgba(255,255,255,0.16)',
  overlay: '0 16px 32px rgba(255,255,255,0.2)',
  sidebar: '0 2px 8px rgba(255,255,255,0.08)',
} as const;