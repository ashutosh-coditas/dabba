import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { AuditService, SettingsService, type BusinessDate } from '@modules/platform';
import { UserService } from '@modules/identity';
import { CookCapacityMax } from '../domain/catalog-settings';
import { AreaService, isUuid } from './area.service';
import { CapacityService } from './capacity.service';

type CookWithAreas = Prisma.CookGetPayload<{ include: { areas: { include: { area: true } } } }>;

export interface CookView {
  id: string;
  kitchenName: string;
  status: 'pending' | 'active' | 'suspended';
  dailyCapacity: number;
  areas: { id: string; code: string; name: string }[];
  /** Free places on the requested date, when a date was given. */
  spotsLeft: number | null;
}

export function toCookView(cook: CookWithAreas, spotsLeft: number | null = null): CookView {
  return {
    id: cook.id,
    kitchenName: cook.kitchenName,
    status: cook.status,
    dailyCapacity: cook.dailyCapacity,
    areas: cook.areas
      .map((entry) => ({ id: entry.area.id, code: entry.area.code, name: entry.area.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    spotsLeft,
  };
}

const include = { areas: { include: { area: true } } } as const;

/** Cook profiles: who a cook is, where she delivers, and whether she is taking orders. */
@Injectable()
export class CookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UserService,
    private readonly areas: AreaService,
    private readonly capacity: CapacityService,
    private readonly settings: SettingsService,
    private readonly audit: AuditService,
  ) {}

  /** Ops sets up a cook for a user who has the cook role. She starts as `pending`. */
  async create(
    input: { userId: string; kitchenName: string; areaIds: string[]; dailyCapacity?: number },
    actor: string,
  ): Promise<CookWithAreas> {
    const user = await this.users.get(input.userId);
    if (user.role !== 'cook') {
      throw new AppError('user_not_cook', 'This user does not have the cook role.');
    }
    const dailyCapacity = input.dailyCapacity ?? 20;
    await this.assertCapacity(dailyCapacity);
    await this.areas.requireActive(input.areaIds);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const cook = await tx.cook.create({
          data: {
            userId: user.id,
            kitchenName: input.kitchenName,
            dailyCapacity,
            areas: { create: [...new Set(input.areaIds)].map((areaId) => ({ areaId })) },
          },
          include,
        });
        await this.audit.record(
          {
            actor,
            action: 'cook.created',
            entityType: 'cook',
            entityId: cook.id,
            after: { kitchenName: cook.kitchenName, areaIds: input.areaIds },
          },
          tx,
        );
        return cook;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(
          'cook_exists',
          'This user already has a cook profile.',
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  async get(id: string): Promise<CookWithAreas> {
    const cook = isUuid(id) ? await this.prisma.cook.findUnique({ where: { id }, include }) : null;
    if (!cook) throw new AppError('cook_not_found', 'No such cook.', HttpStatus.NOT_FOUND);
    return cook;
  }

  /** The profile of the signed-in cook. */
  async forUser(userId: string): Promise<CookWithAreas> {
    const cook = await this.prisma.cook.findUnique({ where: { userId }, include });
    if (!cook) {
      throw new AppError(
        'cook_profile_missing',
        'No cook profile has been set up for you yet. Ask ops.',
        HttpStatus.NOT_FOUND,
      );
    }
    return cook;
  }

  /**
   * Cooks, optionally only those delivering to an area, with free places on a date.
   * Customers pass `status: 'active'`; ops may see every status.
   */
  async list(filter: {
    areaId?: string;
    status?: 'pending' | 'active' | 'suspended';
    date?: BusinessDate;
  }): Promise<CookView[]> {
    if (filter.areaId && !isUuid(filter.areaId)) return [];
    const cooks = await this.prisma.cook.findMany({
      where: {
        status: filter.status,
        areas: filter.areaId ? { some: { areaId: filter.areaId } } : undefined,
      },
      include,
      orderBy: { kitchenName: 'asc' },
    });
    const spots = filter.date ? await this.capacity.spotsLeft(cooks, filter.date) : null;
    return cooks.map((cook) => toCookView(cook, spots?.get(cook.id) ?? null));
  }

  async setStatus(
    id: string,
    status: 'active' | 'suspended',
    options: { actor: string; reason: string },
  ): Promise<CookWithAreas> {
    const reason = options.reason.trim();
    if (!reason) throw new AppError('reason_required', 'A reason is required.');
    const before = await this.get(id);
    if (before.status === status) return before;
    if (status === 'active' && before.areas.length === 0) {
      throw new AppError('cook_needs_area', 'Add at least one delivery area before activating.');
    }
    return this.prisma.$transaction(async (tx) => {
      const cook = await tx.cook.update({ where: { id }, data: { status }, include });
      await this.audit.record(
        {
          actor: options.actor,
          action: status === 'active' ? 'cook.activated' : 'cook.suspended',
          entityType: 'cook',
          entityId: id,
          reason,
          before: { status: before.status },
          after: { status },
        },
        tx,
      );
      return cook;
    });
  }

  /** Replaces the set of areas a cook delivers to. */
  async setAreas(id: string, areaIds: string[], actor: string): Promise<CookWithAreas> {
    const before = await this.get(id);
    await this.areas.requireActive(areaIds);
    const unique = [...new Set(areaIds)];
    if (before.status === 'active' && unique.length === 0) {
      throw new AppError('cook_needs_area', 'An active cook needs at least one delivery area.');
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.cookArea.deleteMany({ where: { cookId: id } });
      await tx.cookArea.createMany({ data: unique.map((areaId) => ({ cookId: id, areaId })) });
      await this.audit.record(
        {
          actor,
          action: 'cook.areas_changed',
          entityType: 'cook',
          entityId: id,
          before: { areaIds: before.areas.map((entry) => entry.areaId) },
          after: { areaIds: unique },
        },
        tx,
      );
      return tx.cook.findUniqueOrThrow({ where: { id }, include });
    });
  }

  /** A cook edits her own kitchen name and standard daily capacity. */
  async updateOwn(
    userId: string,
    patch: { kitchenName?: string; dailyCapacity?: number },
  ): Promise<CookWithAreas> {
    const cook = await this.forUser(userId);
    if (patch.dailyCapacity !== undefined) await this.assertCapacity(patch.dailyCapacity);
    return this.prisma.cook.update({
      where: { id: cook.id },
      data: { kitchenName: patch.kitchenName, dailyCapacity: patch.dailyCapacity },
      include,
    });
  }

  private async assertCapacity(value: number): Promise<void> {
    const max = await this.settings.get(CookCapacityMax);
    if (!Number.isInteger(value) || value < 1 || value > max) {
      throw new AppError('invalid_capacity', `Capacity must be a whole number from 1 to ${max}.`);
    }
  }
}
