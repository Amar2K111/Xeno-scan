/**
 * Shared slate “scanner” palette for Home, Me, Collection, Favorites.
 * Keeps one source of truth with {@link scannerAsTheme} for components that expect theme-shaped colors.
 */
export const scannerColors = {
  bg: "#ffffff",
  panel: "#ffffff",
  panel2: "#f8fafc",
  border: "#e5e7eb",
  accent: "#22d3ee",
  danger: "#e11d48",
  dangerSoft: "#be123c33",
  dangerMuted: "#fda4af",
  text: "#111827",
  muted: "#6b7280",
  dimBar: "#d1d5db",
  /** Text on light buttons (e.g. Google sign-in pill) */
  onLight: "#111827",
};

/** Maps scanner colors into the shape used by ThemeContext consumers */
export const scannerAsTheme = {
  background: scannerColors.bg,
  foreground: scannerColors.text,
  primary: scannerColors.accent,
  card: scannerColors.panel,
  border: scannerColors.border,
  mutedForeground: scannerColors.muted,
  muted: scannerColors.dimBar,
  primaryForeground: "#ffffff",
  error: scannerColors.danger,
  destructive: scannerColors.danger,
};
