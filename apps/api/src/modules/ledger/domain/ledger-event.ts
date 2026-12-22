import { type AccountRef } from './accounts';
import { type Paise, splitMealPrice } from './money';

export type Direction = 'debit' | 'credit';

export interface PostingLine {
  account: AccountRef;
  direction: Direction;
  amountPaise: Paise;
}

interface EventBase {
  /** The business object this event is about (payment id, meal order id, claim id ...). */
  reference: string;
  occurredAt: Date;
}

/** The business events that move money (see the posting table in data-model.md). */
export type LedgerEvent = EventBase &
  (
    | { type: 'advance_paid'; customerId: string; amountPaise: Paise }
    | { type: 'meal_delivered'; customerId: string; cookId: string; pricePaise: Paise }
    | { type: 'skip_credit'; customerId: string; amountPaise: Paise }
    | { type: 'wallet_applied'; customerId: string; amountPaise: Paise }
    | { type: 'compensation_to_customer'; customerId: string; amountPaise: Paise }
    | {
        type: 'compensation_charged';
        party: 'cook' | 'rider';
        partyId: string;
        amountPaise: Paise;
      }
    | { type: 'cook_penalty'; cookId: string; amountPaise: Paise }
    | { type: 'cook_payout'; cookId: string; amountPaise: Paise }
    | { type: 'refund_to_source'; customerId: string; amountPaise: Paise }
  );

export type LedgerEventType = LedgerEvent['type'];

export interface PostingContext {
  commissionRateBps: number;
}

const debit = (account: AccountRef, amountPaise: Paise): PostingLine => ({
  account,
  direction: 'debit',
  amountPaise,
});
const credit = (account: AccountRef, amountPaise: Paise): PostingLine => ({
  account,
  direction: 'credit',
  amountPaise,
});

/** The idempotency key for an event: the same event can only be recorded once. */
export function eventKey(event: Pick<LedgerEvent, 'type' | 'reference'>): string {
  return `${event.type}:${event.reference}`;
}

/** Turns a business event into balanced posting lines. Pure: no database, no clock. */
export function toPostingLines(event: LedgerEvent, context: PostingContext): PostingLine[] {
  switch (event.type) {
    case 'advance_paid':
      return [
        debit({ kind: 'gateway_clearing' }, event.amountPaise),
        credit({ kind: 'customer_advance', ownerId: event.customerId }, event.amountPaise),
      ];

    case 'meal_delivered': {
      // The advance becomes revenue only now (BR-029); commission is a share of the price.
      const { commissionPaise, cookSharePaise } = splitMealPrice(
        event.pricePaise,
        context.commissionRateBps,
      );
      const lines = [
        debit({ kind: 'customer_advance', ownerId: event.customerId }, event.pricePaise),
        credit({ kind: 'cook_payable', ownerId: event.cookId }, cookSharePaise),
        credit({ kind: 'commission_revenue' }, commissionPaise),
      ];
      // A zero commission or zero cook share produces no line (amounts must be positive).
      return lines.filter((line) => line.amountPaise > 0);
    }

    case 'skip_credit':
      return [
        debit({ kind: 'customer_advance', ownerId: event.customerId }, event.amountPaise),
        credit({ kind: 'customer_wallet', ownerId: event.customerId }, event.amountPaise),
      ];

    case 'wallet_applied':
      return [
        debit({ kind: 'customer_wallet', ownerId: event.customerId }, event.amountPaise),
        credit({ kind: 'customer_advance', ownerId: event.customerId }, event.amountPaise),
      ];

    case 'compensation_to_customer':
      return [
        debit({ kind: 'compensation_expense' }, event.amountPaise),
        credit({ kind: 'customer_wallet', ownerId: event.customerId }, event.amountPaise),
      ];

    case 'compensation_charged':
      return [
        debit(
          {
            kind: event.party === 'cook' ? 'cook_payable' : 'rider_payable',
            ownerId: event.partyId,
          },
          event.amountPaise,
        ),
        credit({ kind: 'compensation_expense' }, event.amountPaise),
      ];

    case 'cook_penalty':
      return [
        debit({ kind: 'cook_payable', ownerId: event.cookId }, event.amountPaise),
        credit({ kind: 'penalty_income' }, event.amountPaise),
      ];

    case 'cook_payout':
      return [
        debit({ kind: 'cook_payable', ownerId: event.cookId }, event.amountPaise),
        credit({ kind: 'gateway_clearing' }, event.amountPaise),
      ];

    case 'refund_to_source':
      return [
        debit({ kind: 'customer_wallet', ownerId: event.customerId }, event.amountPaise),
        credit({ kind: 'gateway_clearing' }, event.amountPaise),
      ];
  }
}
