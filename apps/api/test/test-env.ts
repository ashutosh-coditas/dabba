import { loadEnvFile } from '../src/shared/config/env';

const DEFAULT_TEST_DB = 'postgresql://dabba:dabba@localhost:5432/dabba_test';

/** Points the process at the test database (never the dev one). */
export function useTestEnvironment(): void {
  loadEnvFile();
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DB;
  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('Refusing to run tests: the test database name must end with _test.');
  }
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = url;
  process.env.REDIS_URL ??= 'redis://localhost:6379';
  process.env.DEMO_CLOCK_ENABLED = 'false';
  // Tests read codes from the dev inbox, so the random-code path is always exercised.
  process.env.DEV_INBOX_ENABLED = 'true';
  delete process.env.FAKE_OTP_CODE;
}
