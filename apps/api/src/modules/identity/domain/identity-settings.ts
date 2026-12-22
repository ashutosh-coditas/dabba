import { z } from 'zod';
import { defineSetting } from '@modules/platform';

const positiveInt = (max: number) => z.number().int().min(1).max(max);

/** Placeholders until the client confirms the policy (see docs/requirements/open-questions.md). */
export const OtpTtlSeconds = defineSetting({
  key: 'auth.otp_ttl_seconds',
  schema: positiveInt(3600),
  defaultValue: 300,
  description: 'How long a one-time code stays valid, in seconds.',
});

export const OtpMaxAttempts = defineSetting({
  key: 'auth.otp_max_attempts',
  schema: positiveInt(20),
  defaultValue: 5,
  description: 'Wrong codes allowed before a code is locked.',
});

export const OtpRequestsPerHour = defineSetting({
  key: 'auth.otp_requests_per_hour',
  schema: positiveInt(100),
  defaultValue: 5,
  description: 'One-time codes that can be requested per phone number per hour.',
});

export const SessionTtlHours = defineSetting({
  key: 'auth.session_ttl_hours',
  schema: positiveInt(24 * 90),
  defaultValue: 24 * 7,
  description: 'How long a sign-in lasts before the person must sign in again, in hours.',
});

export const StaffMaxFailedLogins = defineSetting({
  key: 'auth.staff_max_failed_logins',
  schema: positiveInt(50),
  defaultValue: 5,
  description: 'Wrong passwords allowed before a staff account is locked for a while.',
});

export const StaffLockoutMinutes = defineSetting({
  key: 'auth.staff_lockout_minutes',
  schema: positiveInt(24 * 60),
  defaultValue: 15,
  description: 'How long a staff account stays locked after too many wrong passwords, in minutes.',
});

export const identitySettings = [
  OtpTtlSeconds,
  OtpMaxAttempts,
  OtpRequestsPerHour,
  SessionTtlHours,
  StaffMaxFailedLogins,
  StaffLockoutMinutes,
] as const;
