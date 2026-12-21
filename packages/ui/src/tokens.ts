/**
 * Design tokens for Dabba (warm, homely, trustworthy).
 * Reserve green and red for status and the veg/non-veg dot; do not use them decoratively.
 */
export const colors = {
  primary: '#D97706', // turmeric
  accent: '#C8452B', // terracotta chili
  success: '#2F7D4F', // leaf green
  info: '#1F6F7A', // deep teal
  background: '#FFF8EE', // cream
  surface: '#FFFFFF',
  text: '#2B2118',
  textMuted: '#6B5D50',
} as const;

export type ColorToken = keyof typeof colors;
