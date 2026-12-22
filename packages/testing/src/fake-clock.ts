/**
 * A clock tests can set and advance. It has the same shape as the API's `Clock`
 * (`now(): Date`), so it can be provided wherever a Clock is injected.
 */
export class FakeClock {
  private current: Date;

  constructor(start: Date | string = '2026-12-22T00:00:00.000Z') {
    this.current = new Date(start);
  }

  now(): Date {
    return new Date(this.current);
  }

  set(at: Date | string): void {
    this.current = new Date(at);
  }

  advanceMinutes(minutes: number): void {
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }

  advanceDays(days: number): void {
    this.advanceMinutes(days * 24 * 60);
  }
}
