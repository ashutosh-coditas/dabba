import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { LedgerQueryService, LedgerService, type LedgerEvent } from '..';

describe('Ledger reconciliation report (LED-005)', () => {
  let t: TestApp;
  let ledger: LedgerService;
  let queries: LedgerQueryService;

  beforeAll(async () => {
    t = await createTestApp();
    ledger = t.module.get(LedgerService);
    queries = t.module.get(LedgerQueryService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  const advance = (reference: string, occurredAt: string, amountPaise: number): LedgerEvent => ({
    type: 'advance_paid',
    reference,
    occurredAt: new Date(occurredAt),
    customerId: 'c1',
    amountPaise,
  });
  const meal = (reference: string, occurredAt: string, pricePaise: number): LedgerEvent => ({
    type: 'meal_delivered',
    reference,
    occurredAt: new Date(occurredAt),
    customerId: 'c1',
    cookId: 'k1',
    pricePaise,
  });

  async function scenario() {
    await ledger.record(advance('pay-nov', '2026-11-20T06:00:00Z', 50_000)); // before December
    await ledger.record(advance('pay-dec', '2026-12-05T06:00:00Z', 100_000));
    await ledger.record(meal('mo-1', '2026-12-10T06:30:00Z', 4999));
    await ledger.record(meal('mo-2', '2026-12-11T06:30:00Z', 5000));
    await ledger.record({
      type: 'skip_credit',
      reference: 'sk-1',
      occurredAt: new Date('2026-12-19T06:00:00Z'),
      customerId: 'c1',
      amountPaise: 20_000,
    });
    await ledger.record({
      type: 'refund_to_source',
      reference: 'rf-1',
      occurredAt: new Date('2026-12-20T06:00:00Z'),
      customerId: 'c1',
      amountPaise: 20_000,
    });
    await ledger.record({
      type: 'cook_payout',
      reference: 'po-1',
      occurredAt: new Date('2026-12-21T06:00:00Z'),
      cookId: 'k1',
      amountPaise: 8000,
    });
    await ledger.record(meal('mo-jan', '2027-01-03T06:30:00Z', 4000)); // after December
  }

  it('summarises December with totals, closing balances and passing checks', async () => {
    await scenario();
    const report = await queries.reconciliation('2026-12-01', '2026-12-31');

    expect(report.period).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(report.totals).toEqual({
      advancesReceivedPaise: 100_000,
      refundsToSourcePaise: 20_000,
      cookPayoutsPaise: 8000,
      commissionEarnedPaise: 500 + 500, // 4999 -> 500 (half up), 5000 -> 500
      mealsDelivered: 2,
    });
    // Cumulative to 31 December (the January meal is excluded).
    expect(report.closingBalances).toMatchObject({
      gatewayClearingPaise: 150_000 - 20_000 - 8000,
      customerAdvancePaise: 150_000 - 4999 - 5000 - 20_000,
      customerWalletPaise: 0,
      cookPayablePaise: 4499 + 4500 - 8000,
      commissionRevenuePaise: 1000,
    });
    expect(report.checks.every((check) => check.ok)).toBe(true);
    expect(report.movements.map((m) => m.eventType)).toEqual([
      'advance_paid',
      'cook_payout',
      'meal_delivered',
      'refund_to_source',
      'skip_credit',
    ]);
  });

  it('uses Asia/Kolkata business days at the period edges', async () => {
    // 23:59:59 IST on 31 Dec is in December; 00:00:00 IST on 1 Jan is not.
    await ledger.record(advance('last-second', '2026-12-31T18:29:59Z', 1000));
    await ledger.record(advance('first-second', '2026-12-31T18:30:00Z', 2000));
    // 00:00 IST on 1 Dec belongs to December (30 Nov 18:30 UTC); one second earlier does not.
    await ledger.record(advance('dec-start', '2026-11-30T18:30:00Z', 4000));
    await ledger.record(advance('nov-end', '2026-11-30T18:29:59Z', 8000));

    const december = await queries.reconciliation('2026-12-01', '2026-12-31');
    expect(december.totals.advancesReceivedPaise).toBe(1000 + 4000);
    const january = await queries.reconciliation('2027-01-01', '2027-01-31');
    expect(january.totals.advancesReceivedPaise).toBe(2000);
  });

  it('is empty and consistent when nothing happened', async () => {
    const report = await queries.reconciliation('2026-12-01', '2026-12-31');
    expect(report.movements).toEqual([]);
    expect(report.totals.mealsDelivered).toBe(0);
    expect(report.checks.every((check) => check.ok)).toBe(true);
  });

  it('rejects bad periods', async () => {
    await expect(queries.reconciliation('2026-12-31', '2026-12-01')).rejects.toMatchObject({
      code: 'invalid_period',
    });
    await expect(queries.reconciliation('2026-02-30', '2026-03-01')).rejects.toMatchObject({
      code: 'invalid_period',
    });
    await expect(queries.reconciliation('2025-01-01', '2026-12-31')).rejects.toMatchObject({
      code: 'invalid_period',
    });
  });
});
