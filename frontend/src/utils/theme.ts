/**
 * Theme mode and dynamic gym brand/preferred accent color helpers.
 * Preserves per-gym preferred color selection across both Light and Dark modes
 * while enforcing accessible button foreground contrast.
 */

export const THEME_MODE_STORAGE_KEY = "fitgate_theme_mode";
export const ACCENT_COLOR_STORAGE_KEY = "fitgate_accent_color";

export type ThemeMode = "light" | "dark";

export interface AccentPreset {
  name: string;
  hex: string;
}

export const DASHBOARD_ACCENT_PRESETS: AccentPreset[] = [
  { name: "Royal Indigo", hex: "#4F46E5" },
  { name: "FitGate Blue", hex: "#2563EB" },
  { name: "Electric Cyan", hex: "#06B6D4" },
  { name: "Emerald Green", hex: "#10B981" },
  { name: "Electric Lime", hex: "#A3E635" },
  { name: "Sunset Amber", hex: "#F59E0B" },
  { name: "Crimson Rose", hex: "#E11D48" },
];

export function isValidHexColor(hex?: string | null): hex is string {
  return Boolean(hex && /^#[0-9a-fA-F]{6}$/.test(hex.trim()));
}

export function getSafeAccentColor(
  hex?: string | null,
  fallback = "#4F46E5"
): string {
  if (!isValidHexColor(hex)) {
    return fallback;
  }
  return hex.trim().toUpperCase();
}

/**
 * Returns relative luminance in [0, 1] for sRGB hex color.
 */
function getRelativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const linearize = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Picks crisp foreground text (#0F172A or #FFFFFF) for buttons and badges
 * filled with the chosen preferred accent color.
 */
export function getContrastForeground(hex: string): string {
  if (!isValidHexColor(hex)) return "#FFFFFF";
  const lum = getRelativeLuminance(hex);
  return lum > 0.42 ? "#0F172A" : "#FFFFFF";
}

/**
 * Darkens a hex color slightly for hover states.
 */
export function darkenHexColor(hex: string, amount = 0.14): string {
  if (!isValidHexColor(hex)) return "#4338CA";
  const clean = hex.replace("#", "");
  const channel = (start: number) =>
    Math.max(
      0,
      Math.round(parseInt(clean.slice(start, start + 2), 16) * (1 - amount))
    )
      .toString(16)
      .padStart(2, "0");
  return `#${channel(0)}${channel(2)}${channel(4)}`.toUpperCase();
}

export function getStoredThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_MODE_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage unavailable
  }
  return "light";
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
  } catch {
    // Storage unavailable
  }
}
