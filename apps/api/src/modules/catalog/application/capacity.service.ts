import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import {
  addDays,
  businessDateOf,
  Clock,
  fromDbDate,
  isBusinessDate,
  SettingsService,
  toDbDate,
  type BusinessDate,
} from '@modules/platform';
import { CookCapacityMax } from '../domain/catalog-settings';

export interface CapacityView {
  serviceDate: BusinessDate;
  capacity: number;
  reserved: number;
  spotsLeft: number;
}

const MAX_RANGE_DAYS = 62;

/**
 * Daily meal capacity per cook (CAT-002, BR-011, BR-012).
 * Reserving is one atomic statement, so concurrent bookings can never exceed the capacity.
 */
@Injectable()
export class CapacityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly clock: Clock,
  ) {}

  /** Capacity, reserved and free spots on a date. Defaults to the cook's standard capacity. */
  async forDate(cookId: string, date: BusinessDate): Promise<CapacityView> {
    this.assertDate(date);
    const cook = await this.prisma.cook.findUnique({
      where: { id: cookId },
      select: { dailyCapacity: true },
    });
    if (!cook) throw this.cookNotFound();
    const row = await this.prisma.cookCapacityDay.findUnique({
      where: { cookId_serviceDate: { cookId, serviceDate: toDbDate(date) } },
    });
    return view(date, row?.capacity ?? cook.dailyCapacity, row?.reserved ?? 0);
  }

  async range(cookId: string, from: BusinessDate, to: BusinessDate): Promise<CapacityView[]> {
    this.assertDate(from);
    this.assertDate(to);
    const days = Math.round((toDbDate(to).getTime() - toDbDate(from).getTime()) / 86_400_000) + 1;
    if (days < 1 || days > MAX_RANGE_DAYS) {
      throw new AppError(
        'invalid_period',
        `Ask for 1 to ${MAX_RANGE_DAYS} days, from on or before to.`,
      );
    }
    const cook = await this.prisma.cook.findUnique({
      where: { id: cookId },
      select: { dailyCapacity: true },
    });
    if (!cook) throw this.cookNotFound();
    const rows = await this.prisma.cookCapacityDay.findMany({
      where: { cookId, serviceDate: { gte: toDbDate(from), lte: toDbDate(to) } },
    });
    const byDate = new Map(rows.map((row) => [fromDbDate(row.serviceDate), row]));
    return Array.from({ length: days }, (_, index) => {
      const date = addDays(from, index);
      const row = byDate.get(date);
      return view(date, row?.capacity ?? cook.dailyCapacity, row?.reserved ?? 0);
    });
  }

  /** Free spots for many cooks on one date, in one query (used by cook search). */
  async spotsLeft(
    cooks: { id: string; dailyCapacity: number }[],
    date: BusinessDate,
  ): Promise<Map<string, number>> {
    this.assertDate(date);
    const rows = await this.prisma.cookCapacityDay.findMany({
      where: { cookId: { in: cooks.map((cook) => cook.id) }, serviceDate: toDbDate(date) },
    });
    const byCook = new Map(rows.map((row) => [row.cookId, row]));
    return new Map(
      cooks.map((cook) => {
        const row = byCook.get(cook.id);
        return [cook.id, Math.max((row?.capacity ?? cook.dailyCapacity) - (row?.reserved ?? 0), 0)];
      }),
    );
  }

  /** A cook sets her capacity for one day (0 means none that day). It cannot go below meals already taken. */
  async setForDate(cookId: string, date: BusinessDate, capacity: number): Promise<CapacityView> {
    this.assertDate(date);
    if (date < businessDateOf(this.clock.now())) {
      throw new AppError('date_in_past', 'Capacity cannot be changed for a past day.');
    }
    const max = await this.settings.get(CookCapacityMax);
    if (!Number.isInteger(capacity) || capacity < 0 || capacity > max) {
      throw new AppError('invalid_capacity', `Capacity must be a whole number from 0 to ${max}.`);
    }
    await this.requireCook(cookId);
    const changed = await this.prisma.$executeRaw`
      INSERT INTO cook_capacity_day (cook_id, service_date, capacity, reserved, updated_at)
      VALUES (${cookId}::uuid, ${toDbDate(date)}::date, ${capacity}, 0, now())
      ON CONFLICT (cook_id, service_date) DO UPDATE
        SET capacity = EXCLUDED.capacity, updated_at = now()
        WHERE cook_capacity_day.reserved <= EXCLUDED.capacity`;
    if (changed === 0) {
      throw new AppError(
        'capacity_below_reserved',
        'Meals are already booked above that number.',
        HttpStatus.CONFLICT,
      );
    }
    return this.forDate(cookId, date);
  }

  /**
   * Takes `count` places on a date, or refuses with `cook_full`. Only active cooks can be booked.
   * Used by meal orders (D6.5); safe under any number of simultaneous callers.
   */
  async reserve(cookId: string, date: BusinessDate, count = 1): Promise<CapacityView> {
    this.assertDate(date);
    this.assertCount(count);
    const cook = await this.requireCook(cookId);
    if (cook.status !== 'active') {
      throw new AppError('cook_not_active', 'This cook is not taking orders.', HttpStatus.CONFLICT);
    }
    const day = toDbDate(date);
    await this.prisma.$executeRaw`
      INSERT INTO cook_capacity_day (cook_id, service_date, capacity, reserved, updated_at)
      SELECT id, ${day}::date, daily_capacity, 0, now() FROM cook WHERE id = ${cookId}::uuid
      ON CONFLICT (cook_id, service_date) DO NOTHING`;
    const taken = await this.prisma.$executeRaw`
      UPDATE cook_capacity_day
      SET reserved = reserved + ${count}, updated_at = now()
      WHERE cook_id = ${cookId}::uuid AND service_date = ${day}::date
        AND reserved + ${count} <= capacity`;
    if (taken === 0) {
      throw new AppError(
        'cook_full',
        'This cook has no free places that day.',
        HttpStatus.CONFLICT,
      );
    }
    return this.forDate(cookId, date);
  }

  /** Gives places back (a skipped or cancelled meal). Cannot release more than is reserved. */
  async release(cookId: string, date: BusinessDate, count = 1): Promise<CapacityView> {
    this.assertDate(date);
    this.assertCount(count);
    const released = await this.prisma.$executeRaw`
      UPDATE cook_capacity_day
      SET reserved = reserved - ${count}, updated_at = now()
      WHERE cook_id = ${cookId}::uuid AND service_date = ${toDbDate(date)}::date
        AND reserved >= ${count}`;
    if (released === 0) {
      throw new AppError(
        'release_exceeds_reserved',
        'There are not that many places reserved.',
        HttpStatus.CONFLICT,
      );
    }
    return this.forDate(cookId, date);
  }

  private async requireCook(cookId: string) {
    const cook = await this.prisma.cook.findUnique({ where: { id: cookId } });
    if (!cook) throw this.cookNotFound();
    return cook;
  }

  private assertDate(date: string): asserts date is BusinessDate {
    if (!isBusinessDate(date)) throw new AppError('invalid_date', 'Use a valid date (YYYY-MM-DD).');
  }

  private assertCount(count: number): void {
    if (!Number.isInteger(count) || count < 1) {
      throw new AppError('invalid_count', 'The number of places must be a positive whole number.');
    }
  }

  private cookNotFound(): AppError {
    return new AppError('cook_not_found', 'No such cook.', HttpStatus.NOT_FOUND);
  }
}

function view(serviceDate: BusinessDate, capacity: number, reserved: number): CapacityView {
  return { serviceDate, capacity, reserved, spotsLeft: Math.max(capacity - reserved, 0) };
}
