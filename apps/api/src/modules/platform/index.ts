// Public interface of this module. Other modules import only from here (`@modules/platform`).
export { PlatformModule } from './platform.module';
export { Clock } from './domain/clock';
export {
  BUSINESS_TIME_ZONE,
  addDays,
  businessDateOf,
  fromDbDate,
  instantAt,
  toDbDate,
  isBusinessDate,
  weekdayOf,
  type BusinessDate,
  type Weekday,
} from './domain/business-time';
export { defineSetting, type SettingDefinition } from './domain/setting-definition';
export * from './domain/platform-settings';
export { SettingsRegistry } from './application/settings-registry';
export { SettingsService } from './application/settings.service';
export { AuditService, type AuditEntry } from './application/audit.service';
export { IdempotencyService, hashPayload } from './application/idempotency.service';
export { CalendarService } from './application/calendar.service';
