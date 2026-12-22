import { describe, expect, it } from 'vitest';
import {
  addDays,
  businessDateOf,
  instantAt,
  isBusinessDate,
  toDbDate,
  weekdayOf,
} from '../domain/business-time';

describe('businessDateOf (Asia/Kolkata)', () => {
  it('stays on the previous day one second before IST midnight', () => {
    expect(businessDateOf(new Date('2026-12-21T18:29:59.000Z'))).toBe('2026-12-21');
  });

  it('moves to the next day exactly at IST midnight (18:30 UTC)', () => {
    expect(businessDateOf(new Date('2026-12-21T18:30:00.000Z'))).toBe('2026-12-22');
  });

  it('handles the year boundary', () => {
    expect(businessDateOf(new Date('2026-12-31T18:30:00.000Z'))).toBe('2027-01-01');
  });
});

describe('instantAt', () => {
  it('converts an IST wall-clock time to the UTC instant', () => {
    expect(instantAt('2026-12-22', '12:00').toISOString()).toBe('2026-12-22T06:30:00.000Z');
  });

  it('handles times before 05:30 IST, which fall on the previous UTC day', () => {
    expect(instantAt('2026-12-22', '00:00').toISOString()).toBe('2026-12-21T18:30:00.000Z');
  });

  it('works for other zones too (UTC)', () => {
    expect(instantAt('2026-12-22', '12:00', 'UTC').toISOString()).toBe('2026-12-22T12:00:00.000Z');
  });

  it('is the inverse of businessDateOf', () => {
    const instant = instantAt('2027-03-01', '23:59');
    expect(businessDateOf(instant)).toBe('2027-03-01');
    expect(businessDateOf(new Date(instant.getTime() + 60_000))).toBe('2027-03-02');
  });

  it('rejects an invalid time of day', () => {
    expect(() => instantAt('2026-12-22', '24:00')).toThrow(RangeError);
  });
});

describe('addDays and weekdayOf', () => {
  it('adds across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('knows the weekday of a business date', () => {
    expect(weekdayOf('2026-12-22')).toBe('tue');
    expect(weekdayOf('2026-12-27')).toBe('sun');
  });
});

describe('isBusinessDate', () => {
  it('accepts real dates and rejects impossible ones', () => {
    expect(isBusinessDate('2028-02-29')).toBe(true);
    expect(isBusinessDate('2027-02-29')).toBe(false);
    expect(isBusinessDate('2026-13-01')).toBe(false);
    expect(isBusinessDate('22-12-2026')).toBe(false);
  });
});

describe('toDbDate', () => {
  it('maps to UTC midnight of that calendar date', () => {
    expect(toDbDate('2026-12-22').toISOString()).toBe('2026-12-22T00:00:00.000Z');
  });
});
