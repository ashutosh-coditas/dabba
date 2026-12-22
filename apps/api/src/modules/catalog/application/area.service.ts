import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import type { KitchenArea } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { AuditService } from '@modules/platform';

export interface AreaView {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

export function toAreaView(area: KitchenArea): AreaView {
  return { id: area.id, code: area.code, name: area.name, isActive: area.isActive };
}

/** Delivery areas that cooks serve and customers live in (CAT-004). Managed by ops. */
@Injectable()
export class AreaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async create(input: { code: string; name: string }, actor: string): Promise<KitchenArea> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const area = await tx.kitchenArea.create({ data: input });
        await this.audit.record(
          {
            actor,
            action: 'area.created',
            entityType: 'kitchen_area',
            entityId: area.id,
            after: input,
          },
          tx,
        );
        return area;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(
          'area_exists',
          'An area with this code already exists.',
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  async list(options: { includeInactive?: boolean } = {}): Promise<KitchenArea[]> {
    return this.prisma.kitchenArea.findMany({
      where: options.includeInactive ? {} : { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async setActive(
    id: string,
    isActive: boolean,
    options: { actor: string; reason: string },
  ): Promise<KitchenArea> {
    const reason = options.reason.trim();
    if (!reason) throw new AppError('reason_required', 'A reason is required.');
    const existing = await this.get(id);
    if (existing.isActive === isActive) return existing;
    return this.prisma.$transaction(async (tx) => {
      const area = await tx.kitchenArea.update({ where: { id }, data: { isActive } });
      await this.audit.record(
        {
          actor: options.actor,
          action: isActive ? 'area.activated' : 'area.deactivated',
          entityType: 'kitchen_area',
          entityId: id,
          reason,
        },
        tx,
      );
      return area;
    });
  }

  async get(id: string): Promise<KitchenArea> {
    const area = isUuid(id) ? await this.prisma.kitchenArea.findUnique({ where: { id } }) : null;
    if (!area) throw new AppError('area_not_found', 'No such area.', HttpStatus.NOT_FOUND);
    return area;
  }

  /** Every id must be an existing, active area. */
  async requireActive(ids: string[]): Promise<void> {
    const unique = [...new Set(ids)];
    if (unique.some((id) => !isUuid(id))) {
      throw new AppError('area_not_found', 'No such area.', HttpStatus.NOT_FOUND);
    }
    const found = await this.prisma.kitchenArea.count({
      where: { id: { in: unique }, isActive: true },
    });
    if (found !== unique.length) {
      throw new AppError(
        'area_not_found',
        'An area does not exist or is not active.',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
