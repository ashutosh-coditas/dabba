import path from 'node:path';
import { z } from 'zod';

/** The four local web apps (customer, cook, rider, ops). Production must set WEB_ORIGINS. */
const LOCAL_WEB_ORIGINS =
  'http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:3003';

const csv = (fallback: string) =>
  z
    .string()
    .default(fallback)
    .transform((value) =>
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    );

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    APP_TIMEZONE: z.string().min(1).default('Asia/Kolkata'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().min(1),
    WEB_ORIGINS: csv(LOCAL_WEB_ORIGINS),
    DEMO_CLOCK_ENABLED: z.stringbool().default(false),
    /** Only the local fake exists. A real SMS provider is a later adapter (ADR 0005). */
    OTP_PROVIDER: z.enum(['fake']).default('fake'),
    /** Exposes sent codes at GET /v1/dev/otp-inbox. Local and test only. */
    DEV_INBOX_ENABLED: z.stringbool().default(false),
    /** Optional fixed code (six digits) so demos and UI tests are repeatable. Local only. */
    FAKE_OTP_CODE: z
      .string()
      .regex(/^\d{6}$/, 'FAKE_OTP_CODE must be six digits')
      .optional(),
  })
  .refine((env) => !(env.NODE_ENV === 'production' && env.DEMO_CLOCK_ENABLED), {
    message: 'DEMO_CLOCK_ENABLED must be false in production',
    path: ['DEMO_CLOCK_ENABLED'],
  })
  .refine((env) => !(env.NODE_ENV === 'production' && env.DEV_INBOX_ENABLED), {
    message: 'DEV_INBOX_ENABLED must be false in production',
    path: ['DEV_INBOX_ENABLED'],
  })
  .refine((env) => !(env.NODE_ENV === 'production' && env.FAKE_OTP_CODE), {
    message: 'FAKE_OTP_CODE must not be set in production',
    path: ['FAKE_OTP_CODE'],
  });

export type AppEnv = z.infer<typeof envSchema>;

/** Injection token for the validated environment. */
export const APP_ENV = Symbol('APP_ENV');

/** Loads the repo-root .env file if present (real environment variables always win). */
export function loadEnvFile(file = path.resolve(process.cwd(), '../../.env')): void {
  try {
    process.loadEnvFile(file);
  } catch {
    // No .env file: use the process environment only (CI, production).
  }
}

/** Validates the environment and fails fast with a readable message. */
export function parseEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${problems}`);
  }
  return result.data;
}
