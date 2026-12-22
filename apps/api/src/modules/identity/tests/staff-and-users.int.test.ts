import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer, signInAs, testPhone, type TestUser } from '../../../../test/auth-helpers';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { SettingsService } from '@modules/platform';
import { AuthService } from '../application/auth.service';
import { OtpService } from '../application/otp.service';
import { SessionService } from '../application/session.service';
import { UserService } from '../application/user.service';
import { FakeOtpSender } from '../infrastructure/fake-otp-sender';
import { StaffMaxFailedLogins } from '../domain/identity-settings';

const START = '2026-12-22T05:30:00.000Z';
const PASSWORD = 'a long enough password';

describe('Staff sign-in (IDN-003) and user administration', () => {
  let t: TestApp;
  let http: Server;
  let users: UserService;
  let auth: AuthService;
  let sessions: SessionService;

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
    users = t.module.get(UserService);
    auth = t.module.get(AuthService);
    sessions = t.module.get(SessionService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.clock.set(START);
  });

  describe('staff login', () => {
    it('signs in with email and password over HTTP (email is case-insensitive)', async () => {
      await users.createStaff(
        { email: 'Ops@Example.test', password: PASSWORD, role: 'ops' },
        'script',
      );
      const res = await request(http)
        .post('/v1/auth/staff/login')
        .send({ email: ' ops@example.TEST ', password: PASSWORD });
      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({ role: 'ops', email: 'ops@example.test' });

      const me = await request(http)
        .get('/v1/auth/me')
        .set('Authorization', `Bearer ${res.body.accessToken}`);
      expect(me.status).toBe(200);
    });

    it('stores only a salted hash of the password', async () => {
      const user = await users.createStaff(
        { email: 'fin@example.test', password: PASSWORD, role: 'finance' },
        'script',
      );
      const credential = await t.prisma.staffCredential.findUniqueOrThrow({
        where: { userId: user.id },
      });
      expect(credential.passwordHash).toMatch(/^scrypt\$/);
      expect(credential.passwordHash).not.toContain(PASSWORD);
    });

    it('gives the same answer for a wrong password and an unknown email', async () => {
      await users.createStaff({ email: 'ops@example.test', password: PASSWORD, role: 'ops' }, 's');
      await expect(auth.loginStaff('ops@example.test', 'wrong password!!')).rejects.toMatchObject({
        code: 'invalid_credentials',
        status: 401,
      });
      await expect(auth.loginStaff('nobody@example.test', PASSWORD)).rejects.toMatchObject({
        code: 'invalid_credentials',
        status: 401,
      });
    });

    it('locks the account after too many wrong passwords, then lets it back in later', async () => {
      await users.createStaff({ email: 'ops@example.test', password: PASSWORD, role: 'ops' }, 's');
      for (let i = 0; i < 5; i += 1) {
        await expect(auth.loginStaff('ops@example.test', 'wrong password!!')).rejects.toMatchObject(
          {
            code: 'invalid_credentials',
          },
        );
      }
      // Locked: even the right password is refused.
      await expect(auth.loginStaff('ops@example.test', PASSWORD)).rejects.toMatchObject({
        code: 'account_locked',
        status: 429,
      });
      t.clock.set('2026-12-22T05:44:59.000Z'); // 14m59s later
      await expect(auth.loginStaff('ops@example.test', PASSWORD)).rejects.toMatchObject({
        code: 'account_locked',
      });
      t.clock.set('2026-12-22T05:45:00.000Z'); // 15 minutes
      await expect(auth.loginStaff('ops@example.test', PASSWORD)).resolves.toBeDefined();
    });

    it('a successful login clears the failure count', async () => {
      const settings = t.module.get(SettingsService);
      await settings.set(StaffMaxFailedLogins, 3, { reason: 'test', actor: 'test' });
      await users.createStaff({ email: 'ops@example.test', password: PASSWORD, role: 'ops' }, 's');
      for (let round = 0; round < 3; round += 1) {
        await expect(auth.loginStaff('ops@example.test', 'wrong password!!')).rejects.toBeDefined();
        await expect(auth.loginStaff('ops@example.test', 'wrong password!!')).rejects.toBeDefined();
        await expect(auth.loginStaff('ops@example.test', PASSWORD)).resolves.toBeDefined();
      }
    });

    it('refuses a suspended staff member', async () => {
      const user = await users.createStaff(
        { email: 'ops@example.test', password: PASSWORD, role: 'ops' },
        's',
      );
      await t.prisma.appUser.update({ where: { id: user.id }, data: { status: 'suspended' } });
      await expect(auth.loginStaff('ops@example.test', PASSWORD)).rejects.toMatchObject({
        code: 'account_suspended',
      });
    });

    it('validates staff creation (weak password, bad email, duplicate)', async () => {
      await expect(
        users.createStaff({ email: 'ops@example.test', password: 'short', role: 'ops' }, 's'),
      ).rejects.toMatchObject({ code: 'weak_password' });
      await expect(
        users.createStaff({ email: 'not-an-email', password: PASSWORD, role: 'ops' }, 's'),
      ).rejects.toMatchObject({ code: 'invalid_email' });
      await users.createStaff({ email: 'ops@example.test', password: PASSWORD, role: 'ops' }, 's');
      await expect(
        users.createStaff({ email: 'OPS@example.test', password: PASSWORD, role: 'finance' }, 's'),
      ).rejects.toMatchObject({ code: 'user_exists', status: 409 });
    });

    it('the database refuses a password for a non-staff user and a user with no way to sign in', async () => {
      const cook = await t.prisma.appUser.create({ data: { phone: testPhone(), role: 'cook' } });
      await expect(
        t.prisma.staffCredential.create({ data: { userId: cook.id, passwordHash: 'x' } }),
      ).rejects.toThrow(/staff/i);
      await expect(t.prisma.appUser.create({ data: { role: 'cook' } })).rejects.toThrow();
      await expect(
        t.prisma.appUser.create({ data: { role: 'ops', phone: testPhone() } }),
      ).rejects.toThrow();
    });
  });

  describe('user administration (ops only)', () => {
    let ops: TestUser;
    beforeEach(async () => {
      ops = await signInAs(t, 'ops');
    });

    it('ops creates a cook who then signs in with a code and is a cook', async () => {
      const phone = testPhone();
      const created = await request(http)
        .post('/v1/users')
        .set(...bearer(ops))
        .send({ phone, role: 'cook' });
      expect(created.status).toBe(201);
      expect(created.body).toMatchObject({ role: 'cook', status: 'active' });
      expect(created.body.phone).toMatch(/^\*+\d{4}$/); // masked in ops responses

      await t.module.get(OtpService).request(phone);
      const code = t.module.get(FakeOtpSender).inbox(phone)[0]!.code;
      const login = await request(http).post('/v1/auth/otp/verify').send({ phone, code });
      expect(login.body.user.role).toBe('cook');
    });

    it('rejects duplicates and invalid roles', async () => {
      const phone = testPhone();
      await request(http)
        .post('/v1/users')
        .set(...bearer(ops))
        .send({ phone, role: 'rider' });
      const dup = await request(http)
        .post('/v1/users')
        .set(...bearer(ops))
        .send({ phone, role: 'cook' });
      expect(dup.status).toBe(409);
      expect(dup.body.error.code).toBe('user_exists');

      const staff = await request(http)
        .post('/v1/users')
        .set(...bearer(ops))
        .send({ phone: testPhone(), role: 'finance' });
      expect(staff.status).toBe(400);
      expect(staff.body.error.code).toBe('validation_failed');
    });

    it('lists users with phone numbers masked', async () => {
      await signInAs(t, 'cook');
      await signInAs(t, 'rider');
      const res = await request(http)
        .get('/v1/users')
        .query({ role: 'cook' })
        .set(...bearer(ops));
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].role).toBe('cook');
      expect(res.body[0].phone).toMatch(/^\*+\d{4}$/);
    });

    it('is closed to every other role and to anonymous callers', async () => {
      const anonymous = await request(http).get('/v1/users');
      expect(anonymous.status).toBe(401);
      for (const role of ['customer', 'cook', 'rider', 'finance'] as const) {
        const user = await signInAs(t, role);
        const get = await request(http)
          .get('/v1/users')
          .set(...bearer(user));
        expect(get.status).toBe(403);
        const post = await request(http)
          .post('/v1/users')
          .set(...bearer(user))
          .send({ phone: testPhone(), role: 'cook' });
        expect(post.status).toBe(403);
        expect(post.body.error.code).toBe('forbidden');
      }
    });

    it('suspending needs a reason, signs the person out everywhere and is audited', async () => {
      const rider = await signInAs(t, 'rider');
      const second = await sessions.issue(rider.userId, 'otp');

      const noReason = await request(http)
        .post(`/v1/users/${rider.userId}/suspend`)
        .set(...bearer(ops))
        .send({});
      expect(noReason.status).toBe(400);

      const res = await request(http)
        .post(`/v1/users/${rider.userId}/suspend`)
        .set(...bearer(ops))
        .send({ reason: 'Handed over cash incorrectly' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('suspended');

      expect(await sessions.authenticate(rider.token)).toBeNull();
      expect(await sessions.authenticate(second.accessToken)).toBeNull();

      const audit = await t.prisma.auditLog.findMany({ where: { action: 'user.suspended' } });
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({
        actor: ops.userId,
        entityId: rider.userId,
        reason: 'Handed over cash incorrectly',
      });

      const back = await request(http)
        .post(`/v1/users/${rider.userId}/reactivate`)
        .set(...bearer(ops))
        .send({ reason: 'Resolved' });
      expect(back.body.status).toBe('active');
      expect(await t.prisma.auditLog.count({ where: { action: 'user.reactivated' } })).toBe(1);
    });

    it('cannot suspend yourself, and unknown users are 404', async () => {
      const self = await request(http)
        .post(`/v1/users/${ops.userId}/suspend`)
        .set(...bearer(ops))
        .send({ reason: 'oops' });
      expect(self.status).toBe(400);
      expect(self.body.error.code).toBe('cannot_suspend_self');

      const missing = await request(http)
        .post('/v1/users/00000000-0000-4000-8000-000000000000/suspend')
        .set(...bearer(ops))
        .send({ reason: 'x' });
      expect(missing.status).toBe(404);
    });
  });

  describe('settings API with roles', () => {
    it('ops and finance can change a setting; it is audited, validated and never retroactive', async () => {
      const finance = await signInAs(t, 'finance');
      const ok = await request(http)
        .put('/v1/platform/settings/commission.rate_bps')
        .set(...bearer(finance))
        .send({ value: 1200, reason: 'Agreed with cooks' });
      expect(ok.status).toBe(200);
      expect(ok.body).toMatchObject({
        key: 'commission.rate_bps',
        value: 1200,
        source: 'recorded',
      });

      const audit = await t.prisma.auditLog.findMany({ where: { action: 'setting.changed' } });
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({ actor: finance.userId, reason: 'Agreed with cooks' });

      const invalid = await request(http)
        .put('/v1/platform/settings/commission.rate_bps')
        .set(...bearer(finance))
        .send({ value: 99_999, reason: 'Too high' });
      expect(invalid.status).toBe(400);

      const noReason = await request(http)
        .put('/v1/platform/settings/commission.rate_bps')
        .set(...bearer(finance))
        .send({ value: 1100 });
      expect(noReason.status).toBe(400);

      const past = await request(http)
        .put('/v1/platform/settings/commission.rate_bps')
        .set(...bearer(finance))
        .send({ value: 1100, reason: 'Backdate', effectiveFrom: '2026-12-01T00:00:00.000Z' });
      expect(past.status).toBe(400);
      expect(past.body.error.code).toBe('invalid_effective_time');

      const unknown = await request(http)
        .put('/v1/platform/settings/no.such.key')
        .set(...bearer(finance))
        .send({ value: 1, reason: 'x' });
      expect(unknown.status).toBe(404);
    });

    it('customers, cooks, riders and anonymous callers cannot read or change settings', async () => {
      const anonymous = await request(http).get('/v1/platform/settings');
      expect(anonymous.status).toBe(401);
      for (const role of ['customer', 'cook', 'rider'] as const) {
        const user = await signInAs(t, role);
        const read = await request(http)
          .get('/v1/platform/settings')
          .set(...bearer(user));
        expect(read.status).toBe(403);
        const write = await request(http)
          .put('/v1/platform/settings/commission.rate_bps')
          .set(...bearer(user))
          .send({ value: 0, reason: 'free meals' });
        expect(write.status).toBe(403);
      }
    });
  });
});
