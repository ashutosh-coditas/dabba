import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import {
  addDays,
  type BusinessDate,
  isBusinessDate,
  toDbDate,
  weekdayOf,
} from '../domain/business-time';
import { WorkingDays } from '../domain/platform-settings';
import { AuditService } from './audit.service';
import { SettingsService } from './settings.service';

/** Working-day rules: configured weekdays minus holidays (BR-002). */
@Injectable()
export class CalendarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly audit: AuditService,
  ) {}

  async isWorkingDay(date: BusinessDate): Promise<boolean> {
    const workingDays = await this.settings.get(WorkingDays);
    if (!workingDays.includes(weekdayOf(date))) return false;
    const holiday = await this.prisma.holiday.findUnique({ where: { date: toDbDate(date) } });
    return holiday === null;
  }

  /** The first working day strictly after `date`. */
  async nextWorkingDay(date: BusinessDate): Promise<BusinessDate> {
    let candidate = date;
    for (let step = 0; step < 366; step += 1) {
      candidate = addDays(candidate, 1);
      if (await this.isWorkingDay(candidate)) return candidate;
    }
    throw new AppError('no_working_day', 'No working day found in the next year.');
  }

  async addHoliday(date: BusinessDate, name: string, actor: string): Promise<void> {
    if (!isBusinessDate(date)) {
      throw new AppError('invalid_date', `Invalid date: ${date}`);
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.holiday.upsert({
        where: { date: toDbDate(date) },
        update: { name },
        create: { date: toDbDate(date), name },
      });
      await this.audit.record(
        {
          actor,
          action: 'holiday.added',
          entityType: 'holiday',
          entityId: date,
          after: { name },
        },
        tx,
      );
    });
  }
}
