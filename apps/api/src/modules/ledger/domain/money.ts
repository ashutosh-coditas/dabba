import { AppError } from '../../../shared/errors/app-error';

/**
 * Money is always an integer number of paise (1 rupee = 100 paise). Never use floats.
 * A JavaScript number is exact up to 2^53 paise (about 9 x 10^13 rupees), far beyond our needs;
 * values are checked at the edges.
 */
export type Paise = number;

export function isPaise(value: unknown): value is Paise {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

export function assertPositivePaise(value: unknown, label = 'amount'): asserts value is Paise {
  if (!isPaise(value) || value <= 0) {
    throw new AppError('invalid_amount', `${label} must be a positive whole number of paise.`);
  }
}

/** Converts a database BigInt to paise, refusing values that would lose precision. */
export function toPaise(value: bigint): Paise {
  const asNumber = Number(value);
  if (!Number.isSafeInteger(asNumber)) {
    throw new RangeError(`Amount out of safe range: ${value}`);
  }
  return asNumber;
}

/**
 * `rateBps` percent of `amount`, rounded half up to whole paise (BR-028).
 * Basis points: 1000 = 10.00%. Uses BigInt so large amounts never lose precision.
 */
export function percentageOf(amount: Paise, rateBps: number): Paise {
  if (!isPaise(amount) || amount < 0) {
    throw new AppError('invalid_amount', 'amount must be a non-negative whole number of paise.');
  }
  if (!Number.isInteger(rateBps) || rateBps < 0 || rateBps > 10_000) {
    throw new AppError('invalid_rate', 'rate must be whole basis points between 0 and 10000.');
  }
  return Number((BigInt(amount) * BigInt(rateBps) + 5000n) / 10_000n);
}

export interface MealPriceSplit {
  commissionPaise: Paise;
  cookSharePaise: Paise;
}

/**
 * Splits a delivered meal's price. The commission is rounded half up and the cook receives
 * exactly the rest, so the two parts always add up to the price and no remainder is left over.
 */
export function splitMealPrice(pricePaise: Paise, commissionRateBps: number): MealPriceSplit {
  const commissionPaise = percentageOf(pricePaise, commissionRateBps);
  return { commissionPaise, cookSharePaise: pricePaise - commissionPaise };
}
