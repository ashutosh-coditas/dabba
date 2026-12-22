import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { IdempotencyService, hashPayload } from '..';

describe('IdempotencyService (database)', () => {
  let t: TestApp;
  let idempotency: IdempotencyService;

  beforeAll(async () => {
    t = await createTestApp();
    idempotency = t.module.get(IdempotencyService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.clock.set('2026-12-22T05:30:00.000Z');
  });

  it('runs the operation once and replays the stored result on retry', async () => {
    let runs = 0;
    const operation = async () => {
      runs += 1;
      return { charged: 49900 };
    };
    const hash = hashPayload({ amount: 49900 });

    const first = await idempotency.execute('payment', 'key-1', hash, operation);
    const second = await idempotency.execute('payment', 'key-1', hash, operation);

    expect(first).toEqual({ charged: 49900 });
    expect(second).toEqual({ charged: 49900 });
    expect(runs).toBe(1);
  });

  it('runs the operation once even when retries arrive at the same time', async () => {
    let runs = 0;
    const operation = async () => {
      runs += 1;
      await new Promise((resolve) => setTimeout(resolve, 100));
      return 'done';
    };
    const hash = hashPayload({ n: 1 });

    const results = await Promise.allSettled([
      idempotency.execute('payment', 'key-2', hash, operation),
      idempotency.execute('payment', 'key-2', hash, operation),
      idempotency.execute('payment', 'key-2', hash, operation),
    ]);

    expect(runs).toBe(1);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter((r) => r.status === 'rejected');
    expect(rejected).toHaveLength(2);
    for (const r of rejected) {
      expect((r as PromiseRejectedResult).reason).toMatchObject({
        code: 'idempotency_in_progress',
      });
    }
  });

  it('rejects the same key with a different payload', async () => {
    await idempotency.execute('payment', 'key-3', hashPayload({ amount: 1 }), async () => 'a');
    await expect(
      idempotency.execute('payment', 'key-3', hashPayload({ amount: 2 }), async () => 'b'),
    ).rejects.toMatchObject({ code: 'idempotency_key_reused' });
  });

  it('keeps scopes separate', async () => {
    const hash = hashPayload({});
    const a = await idempotency.execute('scope-a', 'same', hash, async () => 'a');
    const b = await idempotency.execute('scope-b', 'same', hash, async () => 'b');
    expect([a, b]).toEqual(['a', 'b']);
  });

  it('lets a failed operation be retried', async () => {
    const hash = hashPayload({ n: 1 });
    await expect(
      idempotency.execute('payment', 'key-4', hash, async () => {
        throw new Error('gateway down');
      }),
    ).rejects.toThrow('gateway down');

    const result = await idempotency.execute('payment', 'key-4', hash, async () => 'ok');
    expect(result).toBe('ok');
  });

  it('takes over an abandoned in-progress record after it goes stale', async () => {
    const hash = hashPayload({ n: 1 });
    await t.prisma.idempotencyRecord.create({
      data: {
        scope: 'payment',
        key: 'key-5',
        requestHash: hash,
        status: 'in_progress',
        createdAt: new Date('2026-12-22T05:00:00.000Z'),
      },
    });
    // 30 minutes later the crashed attempt is considered abandoned.
    t.clock.set('2026-12-22T05:30:00.000Z');
    const result = await idempotency.execute('payment', 'key-5', hash, async () => 'recovered');
    expect(result).toBe('recovered');
  });
});
