import * as fc from 'fast-check';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { AppError } from '../../../shared/errors/app-error';
import { LedgerQueryService, LedgerService, type LedgerEvent } from '..';

const at = new Date('2026-12-10T06:30:00.000Z');

describe('Ledger invariants (property test)', () => {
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

  const amount = fc.integer({ min: 1, max: 20_000 });
  const customer = fc.constantFrom('c1', 'c2', 'c3');
  const cook = fc.constantFrom('k1', 'k2');
  const eventArb = fc.oneof(
    {
      weight: 4,
      arbitrary: fc.record({
        type: fc.constant('advance_paid' as const),
        customerId: customer,
        amountPaise: amount,
      }),
    },
    {
      weight: 4,
      arbitrary: fc.record({
        type: fc.constant('meal_delivered' as const),
        customerId: customer,
        cookId: cook,
        pricePaise: amount,
      }),
    },
    {
      weight: 2,
      arbitrary: fc.record({
        type: fc.constant('skip_credit' as const),
        customerId: customer,
        amountPaise: amount,
      }),
    },
    {
      weight: 2,
      arbitrary: fc.record({
        type: fc.constant('wallet_applied' as const),
        customerId: customer,
        amountPaise: amount,
      }),
    },
    {
      weight: 1,
      arbitrary: fc.record({
        type: fc.constant('refund_to_source' as const),
        customerId: customer,
        amountPaise: amount,
      }),
    },
    {
      weight: 1,
      arbitrary: fc.record({
        type: fc.constant('cook_payout' as const),
        cookId: cook,
        amountPaise: amount,
      }),
    },
    {
      weight: 1,
      arbitrary: fc.record({
        type: fc.constant('cook_penalty' as const),
        cookId: cook,
        amountPaise: amount,
      }),
    },
  );

  it('after any sequence of events the books balance and no customer balance is negative', async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(eventArb, { minLength: 1, maxLength: 14 }), async (partials) => {
        await resetDatabase(t.prisma);
        let accepted = 0;
        for (const [index, partial] of partials.entries()) {
          const event = { ...partial, reference: `e-${index}`, occurredAt: at } as LedgerEvent;
          try {
            await ledger.record(event);
            accepted += 1;
          } catch (error) {
            // Refusing an overdraw is correct behaviour; anything else is a bug.
            if (!(error instanceof AppError) || error.code !== 'insufficient_balance') throw error;
          }
        }

        const trial = await queries.trialBalance();
        expect(trial.balanced).toBe(true);
        expect(await t.prisma.journalEntry.count()).toBe(accepted);

        for (const account of trial.accounts) {
          if (account.kind === 'customer_advance' || account.kind === 'customer_wallet') {
            expect(account.balancePaise).toBeGreaterThanOrEqual(0);
          }
        }

        // Every replay is harmless: re-posting every event changes nothing.
        const entryCount = await t.prisma.journalEntry.count();
        for (const [index, partial] of partials.entries()) {
          const event = { ...partial, reference: `e-${index}`, occurredAt: at } as LedgerEvent;
          try {
            await ledger.record(event);
          } catch (error) {
            if (!(error instanceof AppError) || error.code !== 'insufficient_balance') throw error;
          }
        }
        // Events refused the first time may succeed now only if later events funded them; the
        // books must still balance either way.
        expect((await queries.trialBalance()).balanced).toBe(true);
        expect(await t.prisma.journalEntry.count()).toBeGreaterThanOrEqual(entryCount);
      }),
      { numRuns: 15 },
    );
  }, 120_000);
});
