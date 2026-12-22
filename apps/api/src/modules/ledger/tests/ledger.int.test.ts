import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { SettingsService } from '@modules/platform';
import { LedgerQueryService, LedgerService, CommissionRateBps, type LedgerEvent } from '..';

const at = new Date('2026-12-22T06:30:00.000Z');

const advance = (customerId: string, amountPaise: number, reference: string): LedgerEvent => ({
  type: 'advance_paid',
  reference,
  occurredAt: at,
  customerId,
  amountPaise,
});

describe('Ledger (database)', () => {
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

  describe('posting (LED-001, LED-003, LED-004)', () => {
    it('records an advance and shows it on both accounts', async () => {
      const posted = await ledger.record(advance('c1', 99_900, 'pay-1'));
      expect(posted.replayed).toBe(false);

      expect(await queries.balance({ kind: 'gateway_clearing' })).toBe(99_900);
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(99_900);

      const view = await queries.entry(posted.entryId);
      expect(view).toMatchObject({
        eventType: 'advance_paid',
        idempotencyKey: 'advance_paid:pay-1',
        reference: { type: 'advance_paid', id: 'pay-1' },
        actor: 'system',
      });
      expect(view.lines).toHaveLength(2);
    });

    it('splits a delivered meal into cook payable and commission (10%, half up)', async () => {
      await ledger.record(advance('c1', 10_000, 'pay-1'));
      await ledger.record({
        type: 'meal_delivered',
        reference: 'mo-1',
        occurredAt: at,
        customerId: 'c1',
        cookId: 'k1',
        pricePaise: 4999,
      });
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(5001);
      expect(await queries.balance({ kind: 'cook_payable', ownerId: 'k1' })).toBe(4499);
      expect(await queries.balance({ kind: 'commission_revenue' })).toBe(500);
    });

    it('uses the commission rate in force, so a setting change applies to later meals', async () => {
      const settings = t.module.get(SettingsService);
      await ledger.record(advance('c1', 20_000, 'pay-1'));
      await settings.set(CommissionRateBps, 2000, { reason: 'Test rate', actor: 'ops-1' });
      await ledger.record({
        type: 'meal_delivered',
        reference: 'mo-1',
        occurredAt: at,
        customerId: 'c1',
        cookId: 'k1',
        pricePaise: 10_000,
      });
      expect(await queries.balance({ kind: 'commission_revenue' })).toBe(2000);
      expect(await queries.balance({ kind: 'cook_payable', ownerId: 'k1' })).toBe(8000);
    });

    it('rejects an unbalanced entry and stores nothing', async () => {
      await expect(
        ledger.post({
          eventType: 'test',
          idempotencyKey: 'k-1',
          occurredAt: at,
          actor: 'tester',
          lines: [
            { account: { kind: 'gateway_clearing' }, direction: 'debit', amountPaise: 100 },
            {
              account: { kind: 'customer_advance', ownerId: 'c1' },
              direction: 'credit',
              amountPaise: 90,
            },
          ],
        }),
      ).rejects.toMatchObject({ code: 'unbalanced_entry' });
      expect(await t.prisma.journalEntry.count()).toBe(0);
    });

    it('rejects single-line entries, zero or fractional amounts', async () => {
      const base = { eventType: 'test', idempotencyKey: 'k', occurredAt: at, actor: 'tester' };
      await expect(
        ledger.post({
          ...base,
          lines: [{ account: { kind: 'gateway_clearing' }, direction: 'debit', amountPaise: 5 }],
        }),
      ).rejects.toMatchObject({ code: 'invalid_entry' });
      await expect(
        ledger.post({
          ...base,
          lines: [
            { account: { kind: 'gateway_clearing' }, direction: 'debit', amountPaise: 0 },
            { account: { kind: 'penalty_income' }, direction: 'credit', amountPaise: 0 },
          ],
        }),
      ).rejects.toMatchObject({ code: 'invalid_amount' });
      await expect(
        ledger.post({
          ...base,
          lines: [
            { account: { kind: 'gateway_clearing' }, direction: 'debit', amountPaise: 1.5 },
            { account: { kind: 'penalty_income' }, direction: 'credit', amountPaise: 1.5 },
          ],
        }),
      ).rejects.toMatchObject({ code: 'invalid_amount' });
    });
  });

  describe('idempotency (LED-002)', () => {
    it('a retry with the same key and content has no effect', async () => {
      const first = await ledger.record(advance('c1', 5000, 'pay-1'));
      const second = await ledger.record(advance('c1', 5000, 'pay-1'));
      expect(second).toMatchObject({ entryId: first.entryId, replayed: true });
      expect(await t.prisma.journalEntry.count()).toBe(1);
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(5000);
    });

    it('the same key with a different amount is refused', async () => {
      await ledger.record(advance('c1', 5000, 'pay-1'));
      await expect(ledger.record(advance('c1', 6000, 'pay-1'))).rejects.toMatchObject({
        code: 'idempotency_key_reused',
      });
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(5000);
    });

    it('ten simultaneous identical requests create exactly one entry', async () => {
      const results = await Promise.all(
        Array.from({ length: 10 }, () => ledger.record(advance('c1', 5000, 'pay-race'))),
      );
      expect(new Set(results.map((r) => r.entryId)).size).toBe(1);
      expect(results.filter((r) => !r.replayed)).toHaveLength(1);
      expect(await t.prisma.journalEntry.count()).toBe(1);
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(5000);
    });
  });

  describe('database guarantees (LED-001)', () => {
    it('refuses entries, lines and accounts to be edited or deleted', async () => {
      const { entryId } = await ledger.record(advance('c1', 5000, 'pay-1'));
      await expect(
        t.prisma.journalEntry.update({ where: { id: entryId }, data: { actor: 'someone' } }),
      ).rejects.toThrow(/append-only/);
      await expect(t.prisma.journalEntry.delete({ where: { id: entryId } })).rejects.toThrow(
        /append-only/,
      );
      await expect(t.prisma.journalLine.updateMany({ data: { amountPaise: 1n } })).rejects.toThrow(
        /append-only/,
      );
      await expect(t.prisma.journalLine.deleteMany()).rejects.toThrow(/append-only/);
      await expect(t.prisma.ledgerAccount.updateMany({ data: { ownerId: 'x' } })).rejects.toThrow(
        /append-only/,
      );
      await expect(t.prisma.ledgerAccount.deleteMany()).rejects.toThrow(/append-only/);
      expect(await queries.balance({ kind: 'gateway_clearing' })).toBe(5000);
    });

    it('the database itself refuses an unbalanced entry written around the service', async () => {
      const [debit, credit] = await Promise.all([
        t.prisma.ledgerAccount.create({
          data: { code: 'gateway_clearing', kind: 'gateway_clearing', type: 'asset' },
        }),
        t.prisma.ledgerAccount.create({
          data: { code: 'penalty_income', kind: 'penalty_income', type: 'revenue' },
        }),
      ]);
      await expect(
        t.prisma.journalEntry.create({
          data: {
            eventType: 'raw',
            idempotencyKey: 'raw-1',
            requestHash: 'x',
            occurredAt: at,
            actor: 'attacker',
            lines: {
              create: [
                { accountId: debit.id, direction: 'debit', amountPaise: 100n, lineNo: 1 },
                { accountId: credit.id, direction: 'credit', amountPaise: 99n, lineNo: 2 },
              ],
            },
          },
        }),
      ).rejects.toThrow(/not balanced/i);
      expect(await t.prisma.journalEntry.count()).toBe(0);
    });

    it('the database refuses a line with a zero or negative amount', async () => {
      const account = await t.prisma.ledgerAccount.create({
        data: { code: 'penalty_income', kind: 'penalty_income', type: 'revenue' },
      });
      await expect(
        t.prisma.journalEntry.create({
          data: {
            eventType: 'raw',
            idempotencyKey: 'raw-2',
            requestHash: 'x',
            occurredAt: at,
            actor: 'attacker',
            lines: {
              create: [{ accountId: account.id, direction: 'debit', amountPaise: -5n, lineNo: 1 }],
            },
          },
        }),
      ).rejects.toThrow();
      expect(await t.prisma.journalLine.count()).toBe(0);
    });
  });

  describe('non-negative balances (design invariant)', () => {
    it('refuses to spend more than the wallet holds and persists nothing', async () => {
      await ledger.record(advance('c1', 1000, 'pay-1'));
      await ledger.record({
        type: 'skip_credit',
        reference: 'sk-1',
        occurredAt: at,
        customerId: 'c1',
        amountPaise: 500,
      });
      const before = await t.prisma.journalEntry.count();
      await expect(
        ledger.record({
          type: 'wallet_applied',
          reference: 'w-1',
          occurredAt: at,
          customerId: 'c1',
          amountPaise: 501,
        }),
      ).rejects.toMatchObject({ code: 'insufficient_balance', status: 409 });
      expect(await t.prisma.journalEntry.count()).toBe(before);
      expect(await queries.balance({ kind: 'customer_wallet', ownerId: 'c1' })).toBe(500);
    });

    it('refuses to deliver a meal the advance cannot cover', async () => {
      await ledger.record(advance('c1', 1000, 'pay-1'));
      await expect(
        ledger.record({
          type: 'meal_delivered',
          reference: 'mo-1',
          occurredAt: at,
          customerId: 'c1',
          cookId: 'k1',
          pricePaise: 1001,
        }),
      ).rejects.toMatchObject({ code: 'insufficient_balance' });
    });

    it('simultaneous spends can never overdraw: wallet 100, five spends of 30, exactly three succeed', async () => {
      await ledger.record(advance('c1', 100, 'pay-1'));
      await ledger.record({
        type: 'skip_credit',
        reference: 'sk-1',
        occurredAt: at,
        customerId: 'c1',
        amountPaise: 100,
      });
      const results = await Promise.allSettled(
        Array.from({ length: 5 }, (_, i) =>
          ledger.record({
            type: 'wallet_applied',
            reference: `w-${i}`,
            occurredAt: at,
            customerId: 'c1',
            amountPaise: 30,
          }),
        ),
      );
      expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(3);
      const failures = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
      expect(failures).toHaveLength(2);
      for (const failure of failures) {
        expect(failure.reason).toMatchObject({ code: 'insufficient_balance' });
      }
      expect(await queries.balance({ kind: 'customer_wallet', ownerId: 'c1' })).toBe(10);
    });

    it('opposite-order postings on shared accounts do not deadlock', async () => {
      await ledger.record(advance('c1', 100_000, 'pay-c1'));
      await ledger.record(advance('c2', 100_000, 'pay-c2'));
      const results = await Promise.all(
        Array.from({ length: 20 }, (_, i) =>
          ledger.record({
            type: 'meal_delivered',
            reference: `mo-${i}`,
            occurredAt: at,
            customerId: i % 2 === 0 ? 'c1' : 'c2',
            cookId: i % 3 === 0 ? 'k1' : 'k2',
            pricePaise: 1000,
          }),
        ),
      );
      expect(results).toHaveLength(20);
      const trial = await queries.trialBalance();
      expect(trial.balanced).toBe(true);
    });
  });

  describe('corrections (LED-007)', () => {
    it('reverses an entry with an opposite entry and leaves the original untouched', async () => {
      const original = await ledger.record(advance('c1', 5000, 'pay-1'));
      const reversal = await ledger.reverse(original.entryId, {
        reason: 'Duplicate charge',
        actor: 'finance-1',
      });
      expect(reversal.replayed).toBe(false);

      const view = await queries.entry(reversal.entryId);
      expect(view).toMatchObject({
        eventType: 'reversal',
        reversesEntryId: original.entryId,
        reason: 'Duplicate charge',
        actor: 'finance-1',
      });
      expect(await queries.balance({ kind: 'gateway_clearing' })).toBe(0);
      expect(await queries.balance({ kind: 'customer_advance', ownerId: 'c1' })).toBe(0);
      expect((await queries.entry(original.entryId)).lines).toHaveLength(2);

      const audit = await t.prisma.auditLog.findMany({
        where: { action: 'ledger.entry_reversed' },
      });
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({ actor: 'finance-1', reason: 'Duplicate charge' });
    });

    it('cannot be reversed twice, even with a different key', async () => {
      const original = await ledger.record(advance('c1', 5000, 'pay-1'));
      await ledger.reverse(original.entryId, { reason: 'Mistake', actor: 'f' });
      await expect(
        ledger.reverse(original.entryId, {
          reason: 'Again',
          actor: 'f',
          idempotencyKey: 'other-key',
        }),
      ).rejects.toMatchObject({ code: 'already_reversed', status: 409 });
      // Same call repeated is a harmless replay.
      const again = await ledger.reverse(original.entryId, { reason: 'Mistake', actor: 'f' });
      expect(again.replayed).toBe(true);
      expect(await t.prisma.journalEntry.count({ where: { eventType: 'reversal' } })).toBe(1);
    });

    it('needs a reason and an existing entry', async () => {
      const original = await ledger.record(advance('c1', 5000, 'pay-1'));
      await expect(
        ledger.reverse(original.entryId, { reason: '   ', actor: 'f' }),
      ).rejects.toMatchObject({ code: 'reason_required' });
      await expect(
        ledger.reverse('00000000-0000-4000-8000-000000000000', { reason: 'x', actor: 'f' }),
      ).rejects.toMatchObject({ code: 'entry_not_found', status: 404 });
    });

    it('cannot reverse an entry whose money has already moved on', async () => {
      const original = await ledger.record(advance('c1', 5000, 'pay-1'));
      await ledger.record({
        type: 'skip_credit',
        reference: 'sk-1',
        occurredAt: at,
        customerId: 'c1',
        amountPaise: 5000,
      });
      await expect(
        ledger.reverse(original.entryId, { reason: 'Mistake', actor: 'f' }),
      ).rejects.toMatchObject({ code: 'insufficient_balance' });
      expect(await t.prisma.journalEntry.count({ where: { eventType: 'reversal' } })).toBe(0);
    });

    it('a manual adjustment needs a reason and is audited', async () => {
      const lines = [
        {
          account: { kind: 'compensation_expense' as const },
          direction: 'debit' as const,
          amountPaise: 700,
        },
        {
          account: { kind: 'cook_payable' as const, ownerId: 'k1' },
          direction: 'credit' as const,
          amountPaise: 700,
        },
      ];
      const base = { idempotencyKey: 'adj-1', occurredAt: at, actor: 'finance-2', lines };
      await expect(ledger.adjust({ ...base, reason: ' ' })).rejects.toMatchObject({
        code: 'reason_required',
      });
      const posted = await ledger.adjust({ ...base, reason: 'Goodwill paid outside the app' });
      expect(posted.eventType).toBe('manual_adjustment');
      expect(await queries.balance({ kind: 'cook_payable', ownerId: 'k1' })).toBe(700);
      const audit = await t.prisma.auditLog.findMany({
        where: { action: 'ledger.manual_adjustment' },
      });
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({
        actor: 'finance-2',
        reason: 'Goodwill paid outside the app',
      });
    });
  });

  describe('statements and trial balance', () => {
    it('lists an account newest first with a running balance', async () => {
      await ledger.record(advance('c1', 10_000, 'pay-1'));
      await ledger.record({
        type: 'meal_delivered',
        reference: 'mo-1',
        occurredAt: new Date('2026-12-23T06:30:00.000Z'),
        customerId: 'c1',
        cookId: 'k1',
        pricePaise: 4000,
      });
      const statement = await queries.statement('customer_advance:c1');
      expect(
        statement.map((line) => [line.direction, line.amountPaise, line.balanceAfterPaise]),
      ).toEqual([
        ['debit', 4000, 6000],
        ['credit', 10_000, 10_000],
      ]);
    });

    it('rejects unknown account codes', async () => {
      await expect(queries.statement('nonsense:1')).rejects.toMatchObject({
        code: 'invalid_account',
      });
    });
  });
});
