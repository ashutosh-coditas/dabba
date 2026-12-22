import { Body, Controller, Get, HttpStatus, Inject, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Public, Roles } from '../../../shared/auth/auth';
import { APP_ENV, type AppEnv } from '../../../shared/config/env';
import { AppError } from '../../../shared/errors/app-error';
import { businessDateOf } from '../domain/business-time';
import { Clock } from '../domain/clock';
import { DemoClock } from '../infrastructure/demo-clock';

export class ClockView {
  @ApiProperty({ example: '2026-12-22T05:30:00.000Z', description: 'Current instant (UTC).' })
  now!: string;

  @ApiProperty({ example: '2026-12-22', description: 'Business date (Asia/Kolkata).' })
  businessDate!: string;

  @ApiProperty({ enum: ['system', 'demo'] })
  source!: 'system' | 'demo';

  @ApiProperty({ enum: ['running', 'frozen'] })
  mode!: 'running' | 'frozen';

  @ApiProperty({ description: 'True when the demo clock differs from real time.' })
  shifted!: boolean;
}

const setBody = z.object({ at: z.iso.datetime(), frozen: z.boolean().optional() });
const advanceBody = z.object({ minutes: z.number().int().min(-525_600).max(525_600) });

/** Time simulator for the demo. Reading is open; changing needs the ops role and DEMO_CLOCK_ENABLED=true. */
@ApiTags('platform')
@Controller('platform/clock')
export class ClockController {
  constructor(
    private readonly clock: Clock,
    @Inject(APP_ENV) private readonly env: AppEnv,
  ) {}

  @Public()
  @Get()
  @ApiOkResponse({ type: ClockView })
  read(): ClockView {
    return this.view();
  }

  @Roles('ops')
  @ApiBearerAuth()
  @Post('set')
  @ApiOkResponse({ type: ClockView })
  set(@Body() body: unknown): ClockView {
    const { at, frozen } = setBody.parse(body);
    this.demoClock().setTo(new Date(at), { frozen });
    return this.view();
  }

  @Roles('ops')
  @ApiBearerAuth()
  @Post('advance')
  @ApiOkResponse({ type: ClockView })
  advance(@Body() body: unknown): ClockView {
    const { minutes } = advanceBody.parse(body);
    this.demoClock().advanceBy(minutes * 60_000);
    return this.view();
  }

  @Roles('ops')
  @ApiBearerAuth()
  @Post('reset')
  @ApiOkResponse({ type: ClockView })
  reset(): ClockView {
    this.demoClock().reset();
    return this.view();
  }

  private demoClock(): DemoClock {
    if (!this.env.DEMO_CLOCK_ENABLED || !(this.clock instanceof DemoClock)) {
      throw new AppError(
        'demo_clock_disabled',
        'The demo clock is disabled. Set DEMO_CLOCK_ENABLED=true (never in production).',
        HttpStatus.FORBIDDEN,
      );
    }
    return this.clock;
  }

  private view(): ClockView {
    const now = this.clock.now();
    const state = this.clock instanceof DemoClock ? this.clock.state() : undefined;
    return {
      now: now.toISOString(),
      businessDate: businessDateOf(now),
      source: state ? 'demo' : 'system',
      mode: state?.mode ?? 'running',
      shifted: state?.shifted ?? false,
    };
  }
}
