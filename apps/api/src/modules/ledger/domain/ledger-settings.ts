import { z } from 'zod';
import { defineSetting } from '@modules/platform';

/** BR-030. A placeholder until the client gives the real rate. */
export const CommissionRateBps = defineSetting({
  key: 'commission.rate_bps',
  schema: z.number().int().min(0).max(10_000),
  defaultValue: 1000,
  description: 'Platform commission on delivered meals, in basis points (1000 = 10%) (BR-030).',
});
