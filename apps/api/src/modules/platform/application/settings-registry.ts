import { Injectable } from '@nestjs/common';
import { platformSettings } from '../domain/platform-settings';
import type { SettingDefinition } from '../domain/setting-definition';

/** Knows every setting that exists. Modules register theirs as they are built. */
@Injectable()
export class SettingsRegistry {
  private readonly definitions = new Map<string, SettingDefinition>();

  constructor() {
    this.registerAll(platformSettings as SettingDefinition[]);
  }

  register(definition: SettingDefinition): void {
    const existing = this.definitions.get(definition.key);
    if (existing && existing !== definition) {
      throw new Error(`Setting already registered: ${definition.key}`);
    }
    this.definitions.set(definition.key, definition);
  }

  registerAll(definitions: readonly SettingDefinition[]): void {
    for (const definition of definitions) this.register(definition);
  }

  find(key: string): SettingDefinition | undefined {
    return this.definitions.get(key);
  }

  all(): SettingDefinition[] {
    return [...this.definitions.values()].sort((a, b) => a.key.localeCompare(b.key));
  }
}
