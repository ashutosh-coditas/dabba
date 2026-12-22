import { AppError } from '../../../shared/errors/app-error';

export type AccountType = 'asset' | 'liability' | 'revenue' | 'expense';

/** The chart of accounts (docs/architecture/data-model.md). */
export const ACCOUNT_KINDS = {
  /** Money held at the payment gateway or bank. */
  gateway_clearing: { type: 'asset', owned: false, nonNegative: false },
  /** Prepaid money not yet earned (a liability until the meal is delivered, BR-029). */
  customer_advance: { type: 'liability', owned: true, nonNegative: true },
  /** Credits owed to the customer. */
  customer_wallet: { type: 'liability', owned: true, nonNegative: true },
  cook_payable: { type: 'liability', owned: true, nonNegative: false },
  rider_payable: { type: 'liability', owned: true, nonNegative: false },
  commission_revenue: { type: 'revenue', owned: false, nonNegative: false },
  penalty_income: { type: 'revenue', owned: false, nonNegative: false },
  compensation_expense: { type: 'expense', owned: false, nonNegative: false },
  rounding_adjustment: { type: 'expense', owned: false, nonNegative: false },
} as const satisfies Record<string, { type: AccountType; owned: boolean; nonNegative: boolean }>;

export type AccountKind = keyof typeof ACCOUNT_KINDS;

export interface AccountRef {
  kind: AccountKind;
  /** Required for owned accounts (customer, cook, rider); forbidden otherwise. */
  ownerId?: string;
}

export function isAccountKind(value: string): value is AccountKind {
  return Object.prototype.hasOwnProperty.call(ACCOUNT_KINDS, value);
}

/** `kind` or `kind:ownerId`. */
export function accountCode(ref: AccountRef): string {
  const definition = ACCOUNT_KINDS[ref.kind];
  if (definition.owned && !ref.ownerId) {
    throw new AppError('invalid_account', `Account ${ref.kind} needs an owner id.`);
  }
  if (!definition.owned && ref.ownerId) {
    throw new AppError('invalid_account', `Account ${ref.kind} has no owner.`);
  }
  return ref.ownerId ? `${ref.kind}:${ref.ownerId}` : ref.kind;
}

export function parseAccountCode(code: string): AccountRef {
  const separator = code.indexOf(':');
  const kind = separator === -1 ? code : code.slice(0, separator);
  const ownerId = separator === -1 ? undefined : code.slice(separator + 1);
  if (!isAccountKind(kind)) {
    throw new AppError('invalid_account', `Unknown account kind: ${kind}`);
  }
  const ref: AccountRef = ownerId ? { kind, ownerId } : { kind };
  accountCode(ref); // validates owner rules
  return ref;
}

/** Balance on the account's normal side: debits minus credits for assets and expenses. */
export function normalBalance(type: AccountType, netDebitPaise: number): number {
  if (netDebitPaise === 0) return 0; // avoid -0
  return type === 'asset' || type === 'expense' ? netDebitPaise : -netDebitPaise;
}
