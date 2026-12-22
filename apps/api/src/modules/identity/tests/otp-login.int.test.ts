import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer, testPhone } from '../../../../test/auth-helpers';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { AuthService } from '../application/auth.service';
import { OtpService } from '../application/otp.service';
import { SessionService } from '../application/session.service';
import { FakeOtpSender } from '../infrastructure/fake-otp-sender';

const START = '2026-12-22T05:30:00.000Z';

describe('Phone and OTP sign-in (IDN-001)', () => {
  let t: TestApp;
  let http: Server;
  let sender: FakeOtpSender;
  let otp: OtpService;
  let auth: AuthService;
  let sessions: SessionService;

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
    sender = t.module.get(FakeOtpSender);
    otp = t.module.get(OtpService);
    auth = t.module.get(AuthService);
    sessions = t.module.get(SessionService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    sender.clear();
    t.clock.set(START);
  });

  const lastCode = (phone: string): string => {
    const message = sender.inbox(phone)[0];
    if (!message) throw new Error('No code was sent');
    return message.code;
  };

  it('signs in end to end over HTTP: request a code, read it from the dev inbox, verify, call /me', async () => {
    const phone = testPhone();
    const requested = await request(http).post('/v1/auth/otp/request').send({ phone });
    expect(requested.status).toBe(200);
    expect(requested.body).toEqual({ expiresInSeconds: 300 });

    const inbox = await request(http).get('/v1/dev/otp-inbox').query({ phone });
    expect(inbox.status).toBe(200);
    expect(inbox.body[0].code).toMatch(/^\d{6}$/);

    const verified = await request(http)
      .post('/v1/auth/otp/verify')
      .send({ phone, code: inbox.body[0].code });
    expect(verified.status).toBe(200);
    expect(verified.body.user).toMatchObject({ role: 'customer', phone, status: 'active' });
    expect(verified.body.accessToken.length).toBeGreaterThan(40);
    expect(verified.body.expiresAt).toBe('2026-12-29T05:30:00.000Z');

    const me = await request(http)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${verified.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.id).toBe(verified.body.user.id);
  });

  it('never stores the code, the token or any plain secret', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    const login = await auth.loginWithOtp(phone, code);

    const challenge = await t.prisma.otpChallenge.findFirstOrThrow();
    expect(JSON.stringify(challenge)).not.toContain(code);
    const session = await t.prisma.session.findFirstOrThrow();
    expect(JSON.stringify(session)).not.toContain(login.accessToken);
    expect(session.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('keeps an existing role: a cook who signs in is still a cook', async () => {
    const phone = testPhone();
    const cook = await t.prisma.appUser.create({ data: { phone, role: 'cook' } });
    await otp.request(phone);
    const login = await auth.loginWithOtp(phone, lastCode(phone));
    expect(login.user.id).toBe(cook.id);
    expect(login.user.role).toBe('cook');
  });

  it('accepts the number in different forms and rejects bad ones', async () => {
    const phone = testPhone();
    await otp.request(phone.replace('+91', ''));
    expect(sender.inbox(phone)).toHaveLength(1);

    const bad = await request(http).post('/v1/auth/otp/request').send({ phone: '12345' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('invalid_phone');

    const malformed = await request(http).post('/v1/auth/otp/verify').send({ phone, code: 'abc' });
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe('validation_failed');
  });

  it('rejects a wrong code, and the same error is returned when no code was requested', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    const wrong = code === '000000' ? '000001' : '000000';
    await expect(auth.loginWithOtp(phone, wrong)).rejects.toMatchObject({
      code: 'invalid_code',
      status: 401,
    });
    await expect(auth.loginWithOtp(testPhone(), '123456')).rejects.toMatchObject({
      code: 'invalid_code',
      status: 401,
    });
    // The right code still works after one wrong guess.
    await expect(auth.loginWithOtp(phone, code)).resolves.toBeDefined();
  });

  it('a code works once', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    await auth.loginWithOtp(phone, code);
    await expect(auth.loginWithOtp(phone, code)).rejects.toMatchObject({ code: 'invalid_code' });
  });

  it('a code expires after the configured time (boundary: one second before and at the end)', async () => {
    const phone = testPhone();
    await otp.request(phone); // issued 05:30:00, valid until 05:35:00
    const code = lastCode(phone);
    t.clock.set('2026-12-22T05:34:59.000Z');
    await expect(otp.verify(phone, code)).resolves.toBe(phone);

    t.clock.set(START);
    await otp.request(phone);
    const late = lastCode(phone);
    t.clock.set('2026-12-22T05:35:00.000Z');
    await expect(otp.verify(phone, late)).rejects.toMatchObject({ code: 'invalid_code' });
  });

  it('a new code cancels the previous one', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const first = lastCode(phone);
    await otp.request(phone);
    const second = lastCode(phone);
    if (first !== second) {
      await expect(auth.loginWithOtp(phone, first)).rejects.toMatchObject({ code: 'invalid_code' });
    }
    await expect(auth.loginWithOtp(phone, second)).resolves.toBeDefined();
  });

  it('locks a code after too many wrong guesses, even for the right code', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    const wrong = code === '000000' ? '000001' : '000000';
    for (let i = 0; i < 5; i += 1) {
      await expect(otp.verify(phone, wrong)).rejects.toMatchObject({ code: 'invalid_code' });
    }
    await expect(otp.verify(phone, code)).rejects.toMatchObject({ code: 'invalid_code' });
  });

  it('parallel guesses cannot beat the attempt limit', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    const wrong = code === '000000' ? '000001' : '000000';
    await Promise.allSettled(Array.from({ length: 20 }, () => otp.verify(phone, wrong)));
    const challenge = await t.prisma.otpChallenge.findFirstOrThrow({ where: { phone } });
    expect(challenge.attempts).toBe(5);
    await expect(otp.verify(phone, code)).rejects.toMatchObject({ code: 'invalid_code' });
  });

  it('two simultaneous correct verifications create exactly one session', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const code = lastCode(phone);
    const results = await Promise.allSettled([
      auth.loginWithOtp(phone, code),
      auth.loginWithOtp(phone, code),
      auth.loginWithOtp(phone, code),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(await t.prisma.session.count()).toBe(1);
    expect(await t.prisma.appUser.count()).toBe(1);
  });

  it('limits how many codes can be requested per hour', async () => {
    const phone = testPhone();
    for (let i = 0; i < 5; i += 1) await otp.request(phone);
    await expect(otp.request(phone)).rejects.toMatchObject({
      code: 'otp_rate_limited',
      status: 429,
    });
    // Other numbers are not affected.
    await expect(otp.request(testPhone())).resolves.toBeDefined();
    // The window moves on.
    t.clock.advanceMinutes(61);
    await expect(otp.request(phone)).resolves.toBeDefined();
  });

  it('refuses a suspended user even with a valid code', async () => {
    const phone = testPhone();
    await t.prisma.appUser.create({ data: { phone, role: 'rider', status: 'suspended' } });
    await otp.request(phone);
    await expect(auth.loginWithOtp(phone, lastCode(phone))).rejects.toMatchObject({
      code: 'account_suspended',
      status: 403,
    });
    expect(await t.prisma.session.count()).toBe(0);
  });

  describe('sessions', () => {
    async function signedIn() {
      const phone = testPhone();
      await otp.request(phone);
      return auth.loginWithOtp(phone, lastCode(phone));
    }

    it('expire after the configured time', async () => {
      const login = await signedIn();
      expect(await sessions.authenticate(login.accessToken)).toMatchObject({ role: 'customer' });
      t.clock.set('2026-12-29T05:29:59.000Z'); // one second before 7 days
      expect(await sessions.authenticate(login.accessToken)).not.toBeNull();
      t.clock.set('2026-12-29T05:30:00.000Z');
      expect(await sessions.authenticate(login.accessToken)).toBeNull();
    });

    it('end at logout', async () => {
      const login = await signedIn();
      const out = await request(http)
        .post('/v1/auth/logout')
        .set('Authorization', `Bearer ${login.accessToken}`);
      expect(out.status).toBe(204);
      const after = await request(http)
        .get('/v1/auth/me')
        .set('Authorization', `Bearer ${login.accessToken}`);
      expect(after.status).toBe(401);
    });

    it('are refused when the token is unknown, malformed or sent with the wrong scheme', async () => {
      const login = await signedIn();
      for (const header of [
        'Bearer not-a-real-token',
        'Bearer',
        `Basic ${login.accessToken}`,
        login.accessToken,
      ]) {
        const res = await request(http).get('/v1/auth/me').set('Authorization', header);
        expect(res.status).toBe(401);
        expect(res.body.error.code).toBe('unauthenticated');
      }
      const none = await request(http).get('/v1/auth/me');
      expect(none.status).toBe(401);
    });

    it('stop working as soon as the user is suspended', async () => {
      const login = await signedIn();
      await t.prisma.appUser.update({
        where: { id: login.user.id },
        data: { status: 'suspended' },
      });
      expect(await sessions.authenticate(login.accessToken)).toBeNull();
    });
  });

  it('stores a language preference (IDN-004)', async () => {
    const phone = testPhone();
    await otp.request(phone);
    const login = await auth.loginWithOtp(phone, lastCode(phone));
    const user = { userId: login.user.id, role: 'customer' as const, token: login.accessToken };

    const changed = await request(http)
      .patch('/v1/auth/me')
      .set(...bearer(user))
      .send({ locale: 'hi' });
    expect(changed.status).toBe(200);
    expect(changed.body.locale).toBe('hi');

    const invalid = await request(http)
      .patch('/v1/auth/me')
      .set(...bearer(user))
      .send({ locale: 'fr' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('invalid_locale');
  });
});
