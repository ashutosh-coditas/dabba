/**
 * API contract types shared by all apps. Generated from apps/api (see `pnpm run contracts`);
 * never edit `api.d.ts` by hand.
 */
export type { components, operations, paths } from './api';

import type { components } from './api';

export type ErrorResponse = components['schemas']['ErrorResponse'];
export type HealthResponse = components['schemas']['HealthResponse'];
export type ClockView = components['schemas']['ClockView'];
