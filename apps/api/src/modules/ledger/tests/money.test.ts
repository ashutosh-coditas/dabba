import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { assertPositivePaise, percentageOf, splitMealPrice, toPaise } from '../domain/money';

describe('percentageOf (round half up, basis points)', () => {
  it('rounds .5 up and below .5 down', () => {
    expect(percentageOf(4999, 1000)).toBe(500); // 499.9
    expect(percentageOf(4995, 1000)).toBe(500); // 499.5 rounds up
    expect(percentageOf(4994, 1000)).toBe(499); // 499.4
    expect(percentageOf(5, 1000)).toBe(1); // 0.5 rounds up
    expect(percentageOf(4, 1000)).toBe(0); // 0.4
  });

  it('handles the extremes', () => {
    expect(percentageOf(12345, 0)).toBe(0);
    expect(percentageOf(12345, 10_000)).toBe(12345);
    expect(percentageOf(0, 1000)).toBe(0);
  });

  it('stays exact for very large amounts', () => {
    // 9e13 paise at 33.33% would lose precision with floating point.
    expect(percentageOf(90_000_000_000_001, 3333)).toBe(
      Number((90_000_000_000_001n * 3333n + 5000n) / 10_000n),
    );
  });

  it('rejects values that are not whole paise or valid rates', () => {
    expect(() => percentageOf(10.5, 1000)).toThrow(/whole number/);
    expect(() => percentageOf(-1, 1000)).toThrow(/non-negative/);
    expect(() => percentageOf(100, 10_001)).toThrow(/basis points/);
    expect(() => percentageOf(100, 12.5)).toThrow(/basis points/);
  });
});

describe('splitMealPrice', () => {
  it('splits 4999 paise at 10%: commission 500, cook 4499', () => {
    expect(splitMealPrice(4999, 1000)).toEqual({ commissionPaise: 500, cookSharePaise: 4499 });
  });

  it('never loses or invents a paisa (property)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.integer({ min: 0, max: 10_000 }),
        (price, rate) => {
          const { commissionPaise, cookSharePaise } = splitMealPrice(price, rate);
          expect(commissionPaise + cookSharePaise).toBe(price);
          expect(commissionPaise).toBeGreaterThanOrEqual(0);
          expect(cookSharePaise).toBeGreaterThanOrEqual(0);
          // The commission is within half a paisa of the exact share.
          expect(Math.abs(commissionPaise * 10_000 - price * rate)).toBeLessThanOrEqual(5000);
        },
      ),
    );
  });
});

describe('amount guards', () => {
  it('accepts only positive safe integers', () => {
    expect(() => assertPositivePaise(1)).not.toThrow();
    for (const bad of [0, -5, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 2, '10', null]) {
      expect(() => assertPositivePaise(bad)).toThrow(/positive whole number/);
    }
  });

  it('refuses a database value that would lose precision', () => {
    expect(toPaise(123n)).toBe(123);
    expect(() => toPaise(2n ** 60n)).toThrow(RangeError);
  });
});
