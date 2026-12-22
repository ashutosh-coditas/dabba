import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer, signInAs, type TestUser } from '../../../../test/auth-helpers';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { LedgerService } from '..';

describe('Ledger API (read-only)', () => {
  let t: TestApp;
  let http: Server;
  let entryId: string;
  let finance: TestUser;
  const get = (url: string) =>
    request(http)
      .get(url)
      .set(...bearer(finance));

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    finance = await signInAs(t, 'finance');
    const posted = await t.module.get(LedgerService).record({
      type: 'advance_paid',
      reference: 'pay-1',
      occurredAt: new Date('2026-12-10T06:30:00Z'),
      customerId: 'c1',
      amountPaise: 12_300,
    });
    entryId = posted.entryId;
  });

  it('GET /v1/ledger/trial-balance', async () => {
    const res = await get('/v1/ledger/trial-balance');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      balanced: true,
      totalDebitsPaise: 12_300,
      totalCreditsPaise: 12_300,
    });
    expect(res.body.accounts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: 'customer_advance:c1', balancePaise: 12_300 }),
      ]),
    );
  });

  it('GET /v1/ledger/entries/:id, and 404 in the standard shape when missing', async () => {
    const found = await get(`/v1/ledger/entries/${entryId}`);
    expect(found.status).toBe(200);
    expect(found.body.lines).toHaveLength(2);

    const missing = await get('/v1/ledger/entries/not-an-id');
    expect(missing.status).toBe(404);
    expect(missing.body.error).toMatchObject({ code: 'entry_not_found' });
  });

  it('GET /v1/ledger/accounts/:code/statement', async () => {
    const res = await get('/v1/ledger/accounts/customer_advance:c1/statement?limit=10');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      expect.objectContaining({
        direction: 'credit',
        amountPaise: 12_300,
        balanceAfterPaise: 12_300,
      }),
    ]);

    const unknown = await get('/v1/ledger/accounts/customer_advance:nobody/statement');
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('account_not_found');

    const badLimit = await get('/v1/ledger/accounts/gateway_clearing/statement?limit=0');
    expect(badLimit.status).toBe(400);
  });

  it('GET /v1/ledger/reconciliation validates the period', async () => {
    const ok = await get('/v1/ledger/reconciliation?from=2026-12-01&to=2026-12-31');
    expect(ok.status).toBe(200);
    expect(ok.body.totals.advancesReceivedPaise).toBe(12_300);
    expect(ok.body.checks.every((c: { ok: boolean }) => c.ok)).toBe(true);

    const missing = await get('/v1/ledger/reconciliation');
    expect(missing.status).toBe(400);
    expect(missing.body.error.code).toBe('validation_failed');

    const backwards = await get('/v1/ledger/reconciliation?from=2026-12-31&to=2026-12-01');
    expect(backwards.status).toBe(400);
    expect(backwards.body.error.code).toBe('invalid_period');
  });

  it('exposes no write endpoints', async () => {
    const res = await request(http)
      .post('/v1/ledger/entries')
      .set(...bearer(finance))
      .send({});
    expect(res.status).toBe(404);
  });

  it('is closed to anonymous callers and to other roles', async () => {
    const anonymous = await request(http).get('/v1/ledger/trial-balance');
    expect(anonymous.status).toBe(401);
    expect(anonymous.body.error.code).toBe('unauthenticated');

    for (const role of ['customer', 'cook', 'rider'] as const) {
      const user = await signInAs(t, role);
      const res = await request(http)
        .get('/v1/ledger/trial-balance')
        .set(...bearer(user));
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('forbidden');
    }

    const ops = await signInAs(t, 'ops');
    const allowed = await request(http)
      .get('/v1/ledger/trial-balance')
      .set(...bearer(ops));
    expect(allowed.status).toBe(200);
  });
});
