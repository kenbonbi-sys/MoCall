/**
 * MoMo Design Tokens (PANTONE 234 C)
 * Mirror of momo-base-tokens.css — keep both in sync.
 */
export const momoTokens = {
  font: {
    sans:
      "'MoMo Trust Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    display:
      "'MoMo Trust Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    signature: "'MoMo Signature', cursive",
    mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  },
  color: {
    accent: "#a50064",
    accentHover: "#8a0054",
    accentLight: "#f95396",
    accentSubtle: "#ffeff4",
    accentRing: "rgba(165,0,100,.18)",
    accentRingSm: "rgba(165,0,100,.12)",

    pink50: "#ffeff4",
    pink100: "#fec8dc",
    pink200: "#ff9dbe",
    pink400: "#f95396",
    pink600: "#a50064",

    green: "#5ea12a",
    red: "#e5303f",
    amber: "#f6c315",
    purple: "#7759d2",
    teal: "#19ac9a",
    blue: "#1c66bb",

    bgApp: "#fdfafc",
    bgCard: "#ffffff",
    bgInset: "#f1f5f9",
    bgHover: "#f8fafc",
    bgHeader: "rgba(255,255,255,.88)",

    border: "#e2e8f0",
    borderLight: "#f1f5f9",

    textPrimary: "#0f172a",
    textSecondary: "#475569",
    textTertiary: "#94a3b8",

    successBg: "#f0fdf4",
    successText: "#166534",
    errorBg: "#fff0f0",
    errorText: "#991b1b",
    warningBg: "#fffbea",
    warningText: "#854d0e",
    infoBg: "#eff6ff",
    infoText: "#1e40af",
  },
  shadow: {
    sm: "0 1px 2px rgba(15,23,42,.04)",
    md: "0 2px 8px rgba(15,23,42,.05)",
    lg: "0 8px 24px rgba(15,23,42,.08)",
    xl: "0 16px 40px rgba(15,23,42,.10)",
    card: "0 1px 2px rgba(15,23,42,.04)",
    glow: "0 0 0 3px rgba(165,0,100,.18)",
    neo: "0 1px 2px rgba(15,23,42,.04)",
    neoHover: "0 6px 20px rgba(15,23,42,.08)",
  },
  radius: {
    xs: "4px",
    sm: "8px",
    base: "10px",
    md: "12px",
    lg: "16px",
    xl: "20px",
  },
  spacing: {
    1: "4px",
    2: "8px",
    3: "12px",
    4: "16px",
    5: "20px",
    6: "24px",
    8: "32px",
    10: "40px",
    12: "48px",
  },
  text: {
    xs: "11px",
    sm: "12px",
    base: "13px",
    md: "14px",
    lg: "15px",
    xl: "18px",
    "2xl": "22px",
    "3xl": "28px",
    hero: "52px",
  },
  motion: {
    easeOut: "cubic-bezier(.16,1,.3,1)",
    easeSpring: "cubic-bezier(.34,1.56,.64,1)",
    durFaster: ".1s",
    durFast: ".15s",
    durNormal: ".25s",
    durMedium: ".3s",
    durSlow: ".4s",
    durXl: ".6s",
  },
  zIndex: {
    base: 1,
    content: 10,
    nav: 50,
    modal: 200,
    toast: 300,
    system: 9999,
  },
  navHeight: "58px",
} as const;

export type MomoTokens = typeof momoTokens;
