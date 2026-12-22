import { describe, expect, it } from 'vitest';
import type { AppEnv } from '../../../shared/config/env';
import { DevInboxController } from '../api/dev-inbox.controller';
import { FakeOtpSender } from '../infrastructure/fake-otp-sender';

const clock = { now: () => new Date('2026-12-22T05:30:00.000Z') };

describe('Dev OTP inbox', () => {
  it('shows nothing and looks like a missing route unless it is switched on', async () => {
    const sender = new FakeOtpSender(clock);
    await sender.send({
      phone: '+919876543210',
      code: '123456',
      expiresAt: new Date('2026-12-22T05:35:00.000Z'),
    });
    const off = new DevInboxController(sender, { DEV_INBOX_ENABLED: false } as AppEnv);
    expect(() => off.inbox({ phone: '9876543210' })).toThrow(/not found/i);

    const on = new DevInboxController(sender, { DEV_INBOX_ENABLED: true } as AppEnv);
    expect(on.inbox({ phone: '9876543210' })).toEqual([
      expect.objectContaining({ phone: '+919876543210', code: '123456' }),
    ]);
    expect(on.inbox({ phone: '9123456789' })).toEqual([]);
  });

  it('keeps only the most recent messages', async () => {
    const sender = new FakeOtpSender(clock);
    for (let i = 0; i < 250; i += 1) {
      await sender.send({
        phone: '+919876543210',
        code: String(i).padStart(6, '0'),
        expiresAt: clock.now(),
      });
    }
    const messages = sender.inbox('+919876543210');
    expect(messages).toHaveLength(200);
    expect(messages[0]?.code).toBe('000249');
  });
});
