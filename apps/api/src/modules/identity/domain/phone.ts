/**
 * Indian mobile numbers only for now (Q-002: launch city). Returns the canonical
 * `+91XXXXXXXXXX` form, or null if the input is not a valid mobile number.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

/** Shows only the last four digits, for lists and logs (BR-050). */
export function maskPhone(phone: string): string {
  return `${'*'.repeat(Math.max(phone.length - 4, 0))}${phone.slice(-4)}`;
}

export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}
