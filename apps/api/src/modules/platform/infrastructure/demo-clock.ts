import { Injectable } from '@nestjs/common';
import { Clock } from '../domain/clock';

export type DemoClockMode = 'running' | 'frozen';

export interface DemoClockState {
  mode: DemoClockMode;
  /** True when the demo clock has been moved away from real time. */
  shifted: boolean;
}

/**
 * Controllable clock for the demo "time simulator". It is only wired in when
 * DEMO_CLOCK_ENABLED is true (never in production, see env validation).
 * Running mode keeps ticking from the chosen time; frozen mode stays put.
 */
@Injectable()
export class DemoClock extends Clock {
  private offsetMs = 0;
  private frozenAt: Date | null = null;

  now(): Date {
    return this.frozenAt ? new Date(this.frozenAt) : new Date(Date.now() + this.offsetMs);
  }

  setTo(at: Date, options: { frozen?: boolean } = {}): void {
    if (options.frozen) {
      this.frozenAt = new Date(at);
      this.offsetMs = 0;
    } else {
      this.frozenAt = null;
      this.offsetMs = at.getTime() - Date.now();
    }
  }

  advanceBy(ms: number): void {
    if (this.frozenAt) {
      this.frozenAt = new Date(this.frozenAt.getTime() + ms);
    } else {
      this.offsetMs += ms;
    }
  }

  reset(): void {
    this.frozenAt = null;
    this.offsetMs = 0;
  }

  state(): DemoClockState {
    return {
      mode: this.frozenAt ? 'frozen' : 'running',
      shifted: this.frozenAt !== null || this.offsetMs !== 0,
    };
  }
}
