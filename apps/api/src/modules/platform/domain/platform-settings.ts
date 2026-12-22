import { z } from 'zod';
import { defineSetting } from './setting-definition';

const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm');
const percent = z.number().int().min(0).max(100);

/**
 * Settings needed by the platform and the earliest modules. Each module registers its own
 * settings with the SettingsRegistry as it is built (keys follow business-rules.md).
 */
export const WorkingDays = defineSetting({
  key: 'calendar.working_days',
  schema: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])).min(1),
  defaultValue: ['mon', 'tue', 'wed', 'thu', 'fri'],
  description: 'Weekdays on which meals are delivered (BR-002).',
});

export const DeliveryWindowStart = defineSetting({
  key: 'delivery.window_start',
  schema: timeOfDay,
  defaultValue: '12:00',
  description: 'Start of the delivery window, business time (BR-001).',
});

export const DeliveryWindowEnd = defineSetting({
  key: 'delivery.window_end',
  schema: timeOfDay,
  defaultValue: '13:00',
  description: 'End of the delivery window, business time (BR-001).',
});

export const CutoffHoursBeforeWindow = defineSetting({
  key: 'order.cutoff_hours_before_window',
  schema: z.number().int().min(0).max(72),
  defaultValue: 12,
  description:
    'Hours before the window start after which a customer can no longer change a meal (BR-003).',
});

export const SkipCreditPercentBeforeCutoff = defineSetting({
  key: 'skip.credit_percent_before_cutoff',
  schema: percent,
  defaultValue: 100,
  description: 'Share of the meal price credited when skipped before the cutoff (BR-005).',
});

export const SkipCreditPercentAfterCutoff = defineSetting({
  key: 'skip.credit_percent_after_cutoff',
  schema: percent,
  defaultValue: 0,
  description: 'Share of the meal price credited when skipped after the cutoff (BR-006).',
});

export const SicknessExceptionsPerMonth = defineSetting({
  key: 'skip.sickness_exceptions_per_month',
  schema: z.number().int().min(0).max(31),
  defaultValue: 2,
  description: 'Late skips per month that still earn a partial credit (BR-007).',
});

export const SicknessCreditPercent = defineSetting({
  key: 'skip.sickness_credit_percent',
  schema: percent,
  defaultValue: 50,
  description: 'Share of the meal price credited for a sickness exception (BR-008).',
});

export const platformSettings = [
  WorkingDays,
  DeliveryWindowStart,
  DeliveryWindowEnd,
  CutoffHoursBeforeWindow,
  SkipCreditPercentBeforeCutoff,
  SkipCreditPercentAfterCutoff,
  SicknessExceptionsPerMonth,
  SicknessCreditPercent,
];
