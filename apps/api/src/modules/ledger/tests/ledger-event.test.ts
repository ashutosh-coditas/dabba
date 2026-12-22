import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { accountCode, parseAccountCode } from '../domain/accounts';
import { eventKey, toPostingLines, type LedgerEvent } from '../domain/ledger-event';

const at = new Date('2026-12-22T06:30:00.000Z');
const context = { commissionRateBps: 1000 };

function totals(lines: ReturnType<typeof toPostingLines>) {
  const sum = (direction: 'debit' | 'credit') =>
    lines.filter((l) => l.direction === direction).reduce((s, l) => s + l.amountPaise, 0);
  return { debits: sum('debit'), credits: sum('credit') };
}

describe('posting templates', () => {
  it('advance paid: gateway debit, customer advance credit', () => {
    const lines = toPostingLines(
      {
        type: 'advance_paid',
        reference: 'pay-1',
        occurredAt: at,
        customerId: 'c1',
        amountPaise: 99900,
      },
      context,
    );
    expect(lines).toEqual([
      { account: { kind: 'gateway_clearing' }, direction: 'debit', amountPaise: 99900 },
      {
        account: { kind: 'customer_advance', ownerId: 'c1' },
        direction: 'credit',
        amountPaise: 99900,
      },
    ]);
  });

  it('meal delivered: the advance becomes cook payable plus commission', () => {
    const lines = toPostingLines(
      {
        type: 'meal_delivered',
        reference: 'mo-1',
        occurredAt: at,
        customerId: 'c1',
        cookId: 'k1',
        pricePaise: 4999,
      },
      context,
    );
    expect(lines).toEqual([
      {
        account: { kind: 'customer_advance', ownerId: 'c1' },
        direction: 'debit',
        amountPaise: 4999,
      },
      { account: { kind: 'cook_payable', ownerId: 'k1' }, direction: 'credit', amountPaise: 4499 },
      { account: { kind: 'commission_revenue' }, direction: 'credit', amountPaise: 500 },
    ]);
  });

  it('meal delivered with zero commission posts no commission line', () => {
    const lines = toPostingLines(
      {
        type: 'meal_delivered',
        reference: 'mo-2',
        occurredAt: at,
        customerId: 'c1',
        cookId: 'k1',
        pricePaise: 5000,
      },
      { commissionRateBps: 0 },
    );
    expect(lines).toHaveLength(2);
    expect(totals(lines)).toEqual({ debits: 5000, credits: 5000 });
  });

  it('builds an idempotency key from the event type and reference', () => {
    expect(eventKey({ type: 'meal_delivered', reference: 'mo-9' })).toBe('meal_delivered:mo-9');
  });

  it('every event type balances for any amount (property)', () => {
    const amount = fc.integer({ min: 1, max: 5_000_000 });
    const id = fc.constantFrom('a', 'b', 'c');
    const events: fc.Arbitrary<LedgerEvent> = fc
      .oneof(
        fc.record({
          type: fc.constant('advance_paid' as const),
          customerId: id,
          amountPaise: amount,
        }),
        fc.record({
          type: fc.constant('meal_delivered' as const),
          customerId: id,
          cookId: id,
          pricePaise: amount,
        }),
        fc.record({
          type: fc.constant('skip_credit' as const),
          customerId: id,
          amountPaise: amount,
        }),
        fc.record({
          type: fc.constant('wallet_applied' as const),
          customerId: id,
          amountPaise: amount,
        }),
        fc.record({
          type: fc.constant('compensation_to_customer' as const),
          customerId: id,
          amountPaise: amount,
        }),
        fc.record({
          type: fc.constant('compensation_charged' as const),
          party: fc.constantFrom('cook' as const, 'rider' as const),
          partyId: id,
          amountPaise: amount,
        }),
        fc.record({ type: fc.constant('cook_penalty' as const), cookId: id, amountPaise: amount }),
        fc.record({ type: fc.constant('cook_payout' as const), cookId: id, amountPaise: amount }),
        fc.record({
          type: fc.constant('refund_to_source' as const),
          customerId: id,
          amountPaise: amount,
        }),
      )
      .map((partial) => ({ ...partial, reference: 'r', occurredAt: at }) as LedgerEvent);

    fc.assert(
      fc.property(events, fc.integer({ min: 0, max: 10_000 }), (event, rate) => {
        const lines = toPostingLines(event, { commissionRateBps: rate });
        const { debits, credits } = totals(lines);
        expect(lines.length).toBeGreaterThanOrEqual(2);
        expect(debits).toBe(credits);
        expect(lines.every((l) => Number.isSafeInteger(l.amountPaise) && l.amountPaise > 0)).toBe(
          true,
        );
      }),
    );
  });
});

describe('chart of accounts', () => {
  it('builds and parses account codes', () => {
    expect(accountCode({ kind: 'gateway_clearing' })).toBe('gateway_clearing');
    expect(accountCode({ kind: 'customer_wallet', ownerId: 'c1' })).toBe('customer_wallet:c1');
    expect(parseAccountCode('cook_payable:k1')).toEqual({ kind: 'cook_payable', ownerId: 'k1' });
  });

  it('rejects owned accounts without an owner, unowned with one, and unknown kinds', () => {
    expect(() => accountCode({ kind: 'customer_wallet' })).toThrow(/owner/);
    expect(() => accountCode({ kind: 'gateway_clearing', ownerId: 'x' })).toThrow(/no owner/);
    expect(() => parseAccountCode('made_up:1')).toThrow(/Unknown account kind/);
  });
});
