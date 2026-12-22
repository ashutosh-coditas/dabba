import { Global, Module } from '@nestjs/common';
import { APP_ENV, type AppEnv } from '../../shared/config/env';
import { AuditService } from './application/audit.service';
import { CalendarService } from './application/calendar.service';
import { IdempotencyService } from './application/idempotency.service';
import { SettingsRegistry } from './application/settings-registry';
import { SettingsService } from './application/settings.service';
import { ClockController } from './api/clock.controller';
import { SettingsController } from './api/settings.controller';
import { Clock } from './domain/clock';
import { DemoClock } from './infrastructure/demo-clock';
import { SystemClock } from './infrastructure/system-clock';

@Global()
@Module({
  controllers: [ClockController, SettingsController],
  providers: [
    {
      provide: Clock,
      useFactory: (env: AppEnv): Clock =>
        env.DEMO_CLOCK_ENABLED ? new DemoClock() : new SystemClock(),
      inject: [APP_ENV],
    },
    SettingsRegistry,
    SettingsService,
    AuditService,
    IdempotencyService,
    CalendarService,
  ],
  exports: [
    Clock,
    SettingsRegistry,
    SettingsService,
    AuditService,
    IdempotencyService,
    CalendarService,
  ],
})
export class PlatformModule {}
