import { z } from 'zod';
import { defineSetting } from '@modules/platform';

/** BR-011. A placeholder until the client gives the real maximum (Q-015). */
export const CookCapacityMax = defineSetting({
  key: 'cook.capacity_max',
  schema: z.number().int().min(1).max(1000),
  defaultValue: 40,
  description: 'Most meals a cook may offer per day (BR-011).',
});

export const MaxDishPricePaise = defineSetting({
  key: 'catalog.max_dish_price_paise',
  schema: z.number().int().min(100).max(10_000_000),
  defaultValue: 100_000,
  description:
    'Highest price a cook may set for one meal, in paise (guards against typing errors).',
});

export const catalogSettings = [CookCapacityMax, MaxDishPricePaise] as const;
