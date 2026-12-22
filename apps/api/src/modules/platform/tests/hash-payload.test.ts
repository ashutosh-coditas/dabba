import { describe, expect, it } from 'vitest';
import { hashPayload } from '../application/idempotency.service';

describe('hashPayload', () => {
  it('ignores key order', () => {
    expect(hashPayload({ a: 1, b: { c: 2, d: [1, 2] } })).toBe(
      hashPayload({ b: { d: [1, 2], c: 2 }, a: 1 }),
    );
  });

  it('ignores undefined values but not null or other values', () => {
    expect(hashPayload({ a: 1, b: undefined })).toBe(hashPayload({ a: 1 }));
    expect(hashPayload({ a: 1, b: null })).not.toBe(hashPayload({ a: 1 }));
    expect(hashPayload({ a: 1 })).not.toBe(hashPayload({ a: 2 }));
  });

  it('keeps array order significant', () => {
    expect(hashPayload([1, 2])).not.toBe(hashPayload([2, 1]));
  });
});
