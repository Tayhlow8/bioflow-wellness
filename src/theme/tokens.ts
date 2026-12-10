/* eslint-disable */
// ───────────────────────────────────────────────────────────────
// ARQUIVO GERADO — não edite à mão.
// Fonte: design/figma-tokens.json (Figma 26vKmcwMdrLsqfRZDWOsfi, exportado em 2026-11-03)
// Regerar: node scripts/generate-tokens.mjs
// ───────────────────────────────────────────────────────────────

export const colors = {
  background: {
    canvas: "#0b0b0e",
    surface1: "#111117",
    surface2: "#18181f",
    surface3: "#21212b",
    overlay: "#0000008c",
  },
  accent: {
    default: "#c8ff57",
    pressed: "#a8e83a",
    subtle: "#c8ff571f",
  },
  text: {
    primary: "#f2f2f5",
    secondary: "#b2b2d0",
    disabled: "#4a4a60",
    onAccent: "#0b0b0e",
  },
  border: {
    subtle: "#ffffff12",
    default: "#ffffff1f",
  },
  feedback: {
    success: "#3ecf8e",
    danger: "#ff6363",
    warning: "#ffb347",
    neutral: "#9090a8",
    dangerSubtle: "#ff63631f",
    successSubtle: "#3ecf8e1f",
    warningSubtle: "#ffb3471f",
  },
} as const;

export const spacing = {
  "2": 2,
  "4": 4,
  "8": 8,
  "12": 12,
  "16": 16,
  "20": 20,
  "24": 24,
  "28": 28,
  "32": 32,
  "36": 36,
  "40": 40,
  "44": 44,
  "48": 48,
  "52": 52,
  "56": 56,
  "60": 60,
  "64": 64,
  none: 0,
} as const;

export const radius = {
  "4": 4,
  "6": 6,
  "8": 8,
  "12": 12,
  "16": 16,
  "20": 20,
  "24": 24,
  "28": 28,
  "32": 32,
  "36": 36,
  "40": 40,
  none: 0,
  full: 999,
} as const;

export const grid = {
  mobile: {
    screenWidth: 375,
    columns: 4,
    gutter: 16,
    columnWidth: 74,
  },
  tablet: {
    screenWidth: 768,
    columns: 8,
    gutter: 24,
    columnWidth: 69,
  },
  desktop: {
    screenWidth: 1440,
    columns: 12,
    gutter: 24,
    columnWidth: 84.67,
  },
} as const;

export const typography = {
  display: {
    "4xl": {
      fontFamily: "BarlowCondensed_900Black",
      fontSize: 96,
      lineHeight: 84,
      letterSpacing: -0.96,
    },
    "3xl": {
      fontFamily: "BarlowCondensed_800ExtraBold",
      fontSize: 72,
      lineHeight: 65,
      letterSpacing: -0.36,
    },
    "2xl": {
      fontFamily: "BarlowCondensed_800ExtraBold",
      fontSize: 56,
      lineHeight: 52,
    },
    xl: {
      fontFamily: "BarlowCondensed_800ExtraBold",
      fontSize: 48,
      lineHeight: 45,
    },
    lg: {
      fontFamily: "BarlowCondensed_800ExtraBold",
      fontSize: 40,
      lineHeight: 38,
    },
  },
  heading: {
    xl: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 32,
      lineHeight: 32,
    },
    lg: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 28,
      lineHeight: 28,
    },
    md: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 22,
      lineHeight: 23,
    },
    sm: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 18,
      lineHeight: 20,
    },
  },
  body: {
    lg: {
      fontFamily: "DMSans_400Regular",
      fontSize: 16,
      lineHeight: 26,
    },
    md: {
      fontFamily: "DMSans_400Regular",
      fontSize: 14,
      lineHeight: 22,
    },
    sm: {
      fontFamily: "DMSans_400Regular",
      fontSize: 12,
      lineHeight: 18,
    },
  },
  label: {
    lg: {
      fontFamily: "DMSans_600SemiBold",
      fontSize: 13,
      lineHeight: 17,
      letterSpacing: 1.04,
    },
    md: {
      fontFamily: "DMSans_600SemiBold",
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 1.1,
    },
    sm: {
      fontFamily: "DMSans_600SemiBold",
      fontSize: 10,
      lineHeight: 13,
      letterSpacing: 1.2,
    },
    xs: {
      fontFamily: "DMSans_600SemiBold",
      fontSize: 9,
      lineHeight: 12,
      letterSpacing: 1.08,
    },
  },
  button: {
    lg: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 16,
      letterSpacing: 0.64,
    },
    md: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 15,
      letterSpacing: 0.6,
    },
    sm: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 13,
      letterSpacing: 0.52,
    },
  },
  numeric: {
    xl: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 40,
    },
    lg: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 28,
    },
    md: {
      fontFamily: "BarlowCondensed_700Bold",
      fontSize: 20,
    },
  },
  title: {
    md: {
      fontFamily: "DMSans_600SemiBold",
      fontSize: 14,
      lineHeight: 22,
    },
  },
} as const;

export const effects = {
  glow: {
    accent: {
      color: "#c8ff57",
      opacity: 0.6,
      x: 0,
      y: 0,
      blur: 8,
      spread: 0,
    },
  },
} as const;

export const tokens = { colors, spacing, radius, grid, typography, effects } as const;

export type Tokens = typeof tokens;
export type EffectToken = {
  readonly color: string;
  readonly opacity: number;
  readonly x: number;
  readonly y: number;
  readonly blur: number;
  readonly spread: number;
};
export type TextStyleToken = {
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly lineHeight?: number;
  readonly letterSpacing?: number;
};
