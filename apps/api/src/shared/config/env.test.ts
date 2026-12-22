import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
};

describe('parseEnv', () => {
  it('applies defaults', () => {
    const env = parseEnv(valid);
    expect(env.API_PORT).toBe(4000);
    expect(env.APP_TIMEZONE).toBe('Asia/Kolkata');
    expect(env.DEMO_CLOCK_ENABLED).toBe(false);
    expect(env.WEB_ORIGINS).toContain('http://localhost:3000');
    expect(env.WEB_ORIGINS).toHaveLength(4);
  });

  it('parses origins and booleans', () => {
    const env = parseEnv({
      ...valid,
      WEB_ORIGINS: 'http://a.test, http://b.test',
      DEMO_CLOCK_ENABLED: 'true',
    });
    expect(env.WEB_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
    expect(env.DEMO_CLOCK_ENABLED).toBe(true);
  });

  it('fails fast with a readable message when something is missing', () => {
    expect(() => parseEnv({ REDIS_URL: valid.REDIS_URL })).toThrow(/DATABASE_URL/);
  });

  it('refuses the demo clock in production', () => {
    expect(() =>
      parseEnv({ ...valid, NODE_ENV: 'production', DEMO_CLOCK_ENABLED: 'true' }),
    ).toThrow(/DEMO_CLOCK_ENABLED/);
  });

  it('keeps the fake OTP helpers off by default and out of production', () => {
    const env = parseEnv(valid);
    expect(env.DEV_INBOX_ENABLED).toBe(false);
    expect(env.FAKE_OTP_CODE).toBeUndefined();
    expect(parseEnv({ ...valid, FAKE_OTP_CODE: '123456' }).FAKE_OTP_CODE).toBe('123456');
    expect(() => parseEnv({ ...valid, FAKE_OTP_CODE: '12' })).toThrow(/six digits/);
    expect(() => parseEnv({ ...valid, NODE_ENV: 'production', DEV_INBOX_ENABLED: 'true' })).toThrow(
      /DEV_INBOX_ENABLED/,
    );
    expect(() => parseEnv({ ...valid, NODE_ENV: 'production', FAKE_OTP_CODE: '123456' })).toThrow(
      /FAKE_OTP_CODE/,
    );
  });
});
