import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DemoClock } from '../infrastructure/demo-clock';

describe('DemoClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T05:30:00.000Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('follows real time until it is moved', () => {
    const clock = new DemoClock();
    expect(clock.now().toISOString()).toBe('2026-12-22T05:30:00.000Z');
    expect(clock.state()).toEqual({ mode: 'running', shifted: false });
  });

  it('keeps ticking from the chosen time when running', () => {
    const clock = new DemoClock();
    clock.setTo(new Date('2026-12-23T01:00:00.000Z'));
    vi.advanceTimersByTime(60_000);
    expect(clock.now().toISOString()).toBe('2026-12-23T01:01:00.000Z');
    expect(clock.state()).toEqual({ mode: 'running', shifted: true });
  });

  it('stays put when frozen, and can be advanced by hand', () => {
    const clock = new DemoClock();
    clock.setTo(new Date('2026-12-23T01:00:00.000Z'), { frozen: true });
    vi.advanceTimersByTime(3_600_000);
    expect(clock.now().toISOString()).toBe('2026-12-23T01:00:00.000Z');
    clock.advanceBy(30 * 60_000);
    expect(clock.now().toISOString()).toBe('2026-12-23T01:30:00.000Z');
    expect(clock.state().mode).toBe('frozen');
  });

  it('returns to real time on reset', () => {
    const clock = new DemoClock();
    clock.setTo(new Date('2030-01-01T00:00:00.000Z'), { frozen: true });
    clock.reset();
    expect(clock.now().toISOString()).toBe('2026-12-22T05:30:00.000Z');
    expect(clock.state().shifted).toBe(false);
  });
});
