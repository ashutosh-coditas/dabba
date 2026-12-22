import { describe, expect, it } from 'vitest';
import { maskPhone, normalizeEmail, normalizePhone } from '../domain/phone';
import {
  generateOtpCode,
  generateToken,
  hashOtp,
  hashPassword,
  hashToken,
  safeEqual,
  verifyPassword,
} from '../domain/secrets';

describe('normalizePhone', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['(+91) 98765-43210', '+919876543210'],
  ])('accepts %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    '',
    '12345',
    '5876543210',
    '98765432101',
    'abcdefghij',
    '+1 415 555 2671',
    '98765 4321x',
  ])('rejects %s', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });

  it('masks all but the last four digits', () => {
    expect(maskPhone('+919876543210')).toBe('*********3210');
  });

  it('lower-cases and trims emails', () => {
    expect(normalizeEmail('  Ops@Example.COM ')).toBe('ops@example.com');
  });
});

describe('secrets', () => {
  it('generates long random tokens and stores only their hash', () => {
    const a = generateToken();
    const b = generateToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(a)).not.toContain(a);
  });

  it('generates six digit codes, keeping leading zeros', () => {
    for (let i = 0; i < 200; i += 1) expect(generateOtpCode()).toMatch(/^\d{6}$/);
  });

  it('hashes a code with its salt', () => {
    expect(hashOtp('123456', 's1')).toBe(hashOtp('123456', 's1'));
    expect(hashOtp('123456', 's1')).not.toBe(hashOtp('123456', 's2'));
    expect(hashOtp('123456', 's1')).not.toBe(hashOtp('123457', 's1'));
  });

  it('compares in constant time and handles different lengths', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });

  it('hashes passwords with a random salt and verifies them', async () => {
    const first = await hashPassword('correct horse battery');
    const second = await hashPassword('correct horse battery');
    expect(first).toMatch(/^scrypt\$/);
    expect(first).not.toBe(second);
    expect(first).not.toContain('correct horse');
    expect(await verifyPassword('correct horse battery', first)).toBe(true);
    expect(await verifyPassword('wrong password!', first)).toBe(false);
    expect(await verifyPassword('anything', 'not-a-valid-hash')).toBe(false);
  });
});
