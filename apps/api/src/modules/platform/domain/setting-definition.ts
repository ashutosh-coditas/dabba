import type { z } from 'zod';

/**
 * A typed business setting. Values are validated on every read and write.
 * The default is used until someone records a value (placeholders are listed in
 * docs/requirements/business-rules.md until the client confirms them).
 */
export interface SettingDefinition<T = unknown> {
  readonly key: string;
  readonly schema: z.ZodType<T>;
  readonly defaultValue: T;
  readonly description: string;
}

export function defineSetting<T>(definition: SettingDefinition<T>): SettingDefinition<T> {
  return definition;
}
