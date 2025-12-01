/**
 * CMA Design System - TypeScript Tokens
 * Version: 1.0.0
 * 
 * Usage:
 *   import { colors, typography, spacing } from '@cma/design-system/js/tokens';
 */

export const colors = {
  primary: {
    hsl: "146 62% 60%",
    hex: "#4ade80",
    rgb: "74, 222, 128",
  },
  primaryDark: {
    hsl: "146 62% 55%",
  },
  secondary: {
    hsl: "227 96% 63%",
    hex: "#5b7cfa",
    rgb: "91, 124, 250",
  },
  secondaryDark: {
    hsl: "227 96% 58%",
  },
  destructive: {
    hsl: "0 72% 51%",
    hex: "#dc2626",
    rgb: "220, 38, 38",
  },
  background: {
    light: "0 0% 100%",
    dark: "0 0% 8%",
  },
  foreground: {
    light: "0 3% 6%",
    dark: "0 0% 95%",
  },
  muted: {
    light: "0 0% 97%",
    dark: "0 0% 18%",
  },
  mutedForeground: {
    light: "0 0% 40%",
    dark: "0 0% 60%",
  },
  border: {
    light: "0 0% 90%",
    dark: "0 0% 20%",
  },
  chart: {
    1: "227 96% 63%",
    2: "146 62% 60%",
    3: "42 93% 56%",
    4: "180 60% 50%",
    5: "300 60% 50%",
  },
  status: {
    online: "#22c55e",
    away: "#f59e0b",
    busy: "#ef4444",
    offline: "#9ca3af",
  },
} as const;

export const typography = {
  fontFamily: {
    sans: "DM Sans, sans-serif",
    serif: "DM Sans, sans-serif",
    mono: "Menlo, monospace",
    heading: "DM Sans, sans-serif",
  },
  fontSize: {
    xs: "0.75rem",     // 12px
    sm: "0.875rem",    // 14px
    base: "1rem",      // 16px
    lg: "1.125rem",    // 18px
    xl: "1.25rem",     // 20px
    "2xl": "1.5rem",   // 24px
    "3xl": "1.875rem", // 30px
    "4xl": "2.25rem",  // 36px
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const spacing = {
  unit: "0.25rem", // 4px
  px: "1px",
  0: "0",
  0.5: "0.125rem",  // 2px
  1: "0.25rem",     // 4px
  1.5: "0.375rem",  // 6px
  2: "0.5rem",      // 8px
  2.5: "0.625rem",  // 10px
  3: "0.75rem",     // 12px
  3.5: "0.875rem",  // 14px
  4: "1rem",        // 16px
  5: "1.25rem",     // 20px
  6: "1.5rem",      // 24px
  7: "1.75rem",     // 28px
  8: "2rem",        // 32px
  9: "2.25rem",     // 36px
  10: "2.5rem",     // 40px
  12: "3rem",       // 48px
  14: "3.5rem",     // 56px
  16: "4rem",       // 64px
  20: "5rem",       // 80px
  24: "6rem",       // 96px
  28: "7rem",       // 112px
  32: "8rem",       // 128px
} as const;

export const borderRadius = {
  none: "0",
  sm: "0.1875rem",   // 3px
  md: "0.375rem",    // 6px
  lg: "0.5625rem",   // 9px
  xl: "0.75rem",     // 12px
  "2xl": "1rem",     // 16px
  full: "9999px",
} as const;

export const shadows = {
  light: {
    "2xs": "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00)",
    xs: "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00)",
    sm: "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00), 0px 1px 2px -1px hsl(9, 75%, 61% / 0.00)",
    md: "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00), 0px 2px 4px -1px hsl(9, 75%, 61% / 0.00)",
    lg: "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00), 0px 4px 6px -1px hsl(9, 75%, 61% / 0.00)",
    xl: "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00), 0px 8px 10px -1px hsl(9, 75%, 61% / 0.00)",
    "2xl": "0px 2px 0px 0px hsl(9, 75%, 61% / 0.00)",
  },
  dark: {
    "2xs": "0px 1px 2px 0px hsl(220 18% 4% / 0.30)",
    xs: "0px 1px 3px 0px hsl(220 18% 4% / 0.40)",
    sm: "0px 2px 4px -1px hsl(220 18% 4% / 0.35), 0px 1px 2px -1px hsl(220 18% 4% / 0.45)",
    md: "0px 6px 12px -2px hsl(220 18% 4% / 0.50), 0px 3px 7px -3px hsl(220 18% 4% / 0.40)",
    lg: "0px 10px 20px -4px hsl(220 18% 4% / 0.60), 0px 4px 10px -4px hsl(220 18% 4% / 0.45)",
    xl: "0px 20px 30px -6px hsl(220 18% 4% / 0.70), 0px 8px 16px -6px hsl(220 18% 4% / 0.55)",
    "2xl": "0px 25px 50px -12px hsl(220 18% 4% / 0.80)",
  },
} as const;

export const elevation = {
  light: {
    1: "rgba(0,0,0, 0.03)",
    2: "rgba(0,0,0, 0.08)",
  },
  dark: {
    1: "rgba(255,255,255, 0.04)",
    2: "rgba(255,255,255, 0.09)",
  },
} as const;

export const animation = {
  duration: {
    fast: "0.1s",
    normal: "0.2s",
    slow: "0.3s",
  },
  easing: {
    easeIn: "ease-in",
    easeOut: "ease-out",
    easeInOut: "ease-in-out",
  },
} as const;

// Re-export everything as a single object
export const tokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  elevation,
  animation,
} as const;

export default tokens;
