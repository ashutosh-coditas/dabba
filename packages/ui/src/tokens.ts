/**
 * Design tokens for Dabba (warm, homely, trustworthy). Source of truth for colour and shape.
 * `src/theme.css` is generated from this file (`pnpm --filter @dabba/ui generate`).
 * Reserve green and red for status and the veg/non-veg dot; do not use them decoratively.
 * Contrast for every text pairing is documented in docs/ux/design-tokens.md.
 */
export const colors = {
  primary: '#D97706', // turmeric: fills and highlights, always with on-primary text
  primaryStrong: '#B45309', // buttons with white text, links
  onPrimary: '#2B2118',
  accent: '#C8452B', // terracotta chili: attention, destructive
  success: '#2F7D4F', // leaf green: delivered, confirmed, veg dot
  info: '#1F6F7A', // deep teal
  background: '#FFF8EE', // cream
  surface: '#FFFFFF',
  text: '#2B2118',
  textMuted: '#6B5D50',
  primaryTint: '#FDECCB',
  accentTint: '#F8DDD6',
  successTint: '#DDF0E4',
  infoTint: '#D8ECEF',
} as const;

export const radii = {
  control: '0.5rem',
  card: '1rem',
} as const;

export const fonts = {
  sans: '"Noto Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
} as const;

/** Base text sizes. Cook and rider apps use the larger size. */
export const textBase = {
  default: '1rem',
  large: '1.125rem',
} as const;

export type ColorToken = keyof typeof colors;
