// src/design-tokens/motion.ts
export const motion = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  easing: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4,0,1,1)',
    easeOut: 'cubic-bezier(0,0,0.2,1)',
    easeInOut: 'cubic-bezier(0.4,0,0.2,1)',
  },
  spring: {
    stiffness: 260,
    damping: 20,
  },
} as const;