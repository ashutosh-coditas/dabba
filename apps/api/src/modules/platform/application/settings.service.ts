import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { Clock } from '../domain/clock';
import type { SettingDefinition } from '../domain/setting-definition';
import { AuditService } from './audit.service';
import { SettingsRegistry } from './settings-registry';

export interface SettingChange {
  reason: string;
  actor: string;
  /** When the new value takes effect. Defaults to now. */
  effectiveFrom?: Date;
}

export interface SettingView {
  key: string;
  value: unknown;
  source: 'default' | 'recorded';
  description: string;
}

export interface SettingHistoryItem {
  value: unknown;
  effectiveFrom: Date;
  reason: string;
  changedBy: string;
  createdAt: Date;
}

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
    private readonly registry: SettingsRegistry,
    private readonly audit: AuditService,
  ) {}

  /** The value in force at `at` (default: now), or the definition's default. */
  async get<T>(definition: SettingDefinition<T>, at: Date = this.clock.now()): Promise<T> {
    const row = await this.prisma.setting.findFirst({
      where: { key: definition.key, effectiveFrom: { lte: at } },
      orderBy: { effectiveFrom: 'desc' },
    });
    return row ? definition.schema.parse(row.value) : definition.defaultValue;
  }

  /** Records a new value (history is kept). Validates against the definition. */
  async set<T>(definition: SettingDefinition<T>, value: T, change: SettingChange): Promise<void> {
    const parsed = definition.schema.parse(value);
    if (!change.reason.trim()) {
      throw new AppError('reason_required', 'A reason is required to change a setting.');
    }
    const effectiveFrom = change.effectiveFrom ?? this.clock.now();
    const before = await this.get(definition, effectiveFrom);

    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.setting.create({
          data: {
            key: definition.key,
            value: parsed as Prisma.InputJsonValue,
            effectiveFrom,
            reason: change.reason,
            changedBy: change.actor,
          },
        });
        await this.audit.record(
          {
            actor: change.actor,
            action: 'setting.changed',
            entityType: 'setting',
            entityId: definition.key,
            reason: change.reason,
            before: before as Prisma.InputJsonValue,
            after: parsed as Prisma.InputJsonValue,
          },
          tx,
        );
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(
          'setting_conflict',
          `A value for ${definition.key} already exists for that effective time.`,
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  /** Every registered setting with the value in force at `at`. */
  async snapshot(at: Date = this.clock.now()): Promise<SettingView[]> {
    const views: SettingView[] = [];
    for (const definition of this.registry.all()) {
      const row = await this.prisma.setting.findFirst({
        where: { key: definition.key, effectiveFrom: { lte: at } },
        orderBy: { effectiveFrom: 'desc' },
      });
      views.push({
        key: definition.key,
        value: row ? definition.schema.parse(row.value) : definition.defaultValue,
        source: row ? 'recorded' : 'default',
        description: definition.description,
      });
    }
    return views;
  }

  async history(key: string): Promise<SettingHistoryItem[]> {
    if (!this.registry.find(key)) {
      throw new AppError('setting_unknown', `Unknown setting: ${key}`, HttpStatus.NOT_FOUND);
    }
    const rows = await this.prisma.setting.findMany({
      where: { key },
      orderBy: { effectiveFrom: 'desc' },
    });
    return rows.map((row) => ({
      value: row.value,
      effectiveFrom: row.effectiveFrom,
      reason: row.reason,
      changedBy: row.changedBy,
      createdAt: row.createdAt,
    }));
  }
}
