import { HttpStatus, Injectable } from '@nestjs/common';
import type { MenuItem, MenuWeek } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import {
  businessDateOf,
  CalendarService,
  Clock,
  fromDbDate,
  isBusinessDate,
  toDbDate,
  type BusinessDate,
} from '@modules/platform';
import type { DietCategory } from '../domain/diet';
import { datesOfWeek, isMonday, weekStartOf } from '../domain/week';
import { isUuid } from './area.service';

export interface MenuItemView {
  serviceDate: BusinessDate;
  dishId: string;
  name: string;
  diet: DietCategory;
  noOnionGarlic: boolean;
  allergens: string[];
  pricePaise: number;
}

export interface MenuView {
  weekStart: BusinessDate;
  status: 'none' | 'draft' | 'published';
  publishedAt: string | null;
  items: MenuItemView[];
}

const PUBLISHED_ERROR = /published menu cannot be changed/i;

function toItemView(item: MenuItem): MenuItemView {
  return {
    serviceDate: fromDbDate(item.serviceDate),
    dishId: item.dishId,
    name: item.dishName,
    diet: item.diet,
    noOnionGarlic: item.noOnionGarlic,
    allergens: item.allergens,
    pricePaise: item.pricePaise,
  };
}

function toMenuView(week: MenuWeek & { items: MenuItem[] }): MenuView {
  return {
    weekStart: fromDbDate(week.weekStart),
    status: week.status,
    publishedAt: week.publishedAt?.toISOString() ?? null,
    items: week.items.map(toItemView).sort((a, b) => a.serviceDate.localeCompare(b.serviceDate)),
  };
}

/**
 * Weekly menus (CAT-001). A cook builds a draft, then publishes it. A published week is frozen
 * (by the service and by database triggers); its items keep their own copy of name, diet,
 * allergens and price. Rules for changing a published menu are an open question (Q-014).
 */
@Injectable()
export class MenuService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly calendar: CalendarService,
    private readonly clock: Clock,
  ) {}

  /** Replaces the draft for a week with these dishes (one dish per service date). */
  async saveDraft(
    cookId: string,
    weekStart: BusinessDate,
    items: { serviceDate: BusinessDate; dishId: string }[],
  ): Promise<MenuView> {
    await this.assertWeek(weekStart);
    const today = businessDateOf(this.clock.now());
    const days = new Set(datesOfWeek(weekStart));
    const seen = new Set<string>();
    for (const item of items) {
      if (!isBusinessDate(item.serviceDate) || !days.has(item.serviceDate)) {
        throw new AppError(
          'date_outside_week',
          `${item.serviceDate} is not in the week of ${weekStart}.`,
        );
      }
      if (seen.has(item.serviceDate)) {
        throw new AppError('duplicate_date', `There are two dishes for ${item.serviceDate}.`);
      }
      seen.add(item.serviceDate);
      if (item.serviceDate < today) {
        throw new AppError('date_in_past', `${item.serviceDate} has already passed.`);
      }
      if (!(await this.calendar.isWorkingDay(item.serviceDate))) {
        throw new AppError('not_a_working_day', `${item.serviceDate} is not a delivery day.`);
      }
    }

    const dishes = await this.loadDishes(
      cookId,
      items.map((item) => item.dishId),
    );
    try {
      return await this.prisma.$transaction(async (tx) => {
        const week = await tx.menuWeek.upsert({
          where: { cookId_weekStart: { cookId, weekStart: toDbDate(weekStart) } },
          create: { cookId, weekStart: toDbDate(weekStart) },
          update: {},
        });
        if (week.status === 'published') this.throwPublished();
        await tx.menuItem.deleteMany({ where: { menuWeekId: week.id } });
        await tx.menuItem.createMany({
          data: items.map((item) => {
            const dish = dishes.get(item.dishId)!;
            return {
              menuWeekId: week.id,
              serviceDate: toDbDate(item.serviceDate),
              dishId: dish.id,
              dishName: dish.name,
              diet: dish.diet,
              noOnionGarlic: dish.noOnionGarlic,
              allergens: dish.allergens,
              pricePaise: dish.pricePaise,
            };
          }),
        });
        return toMenuView(
          await tx.menuWeek.findUniqueOrThrow({ where: { id: week.id }, include: { items: true } }),
        );
      });
    } catch (error) {
      throw this.translate(error);
    }
  }

  /**
   * Makes the draft visible to customers. Names, diets, allergens and prices are copied
   * again from the dishes as they are now, so what is published is exactly what was checked.
   */
  async publish(cookId: string, weekStart: BusinessDate): Promise<MenuView> {
    await this.assertWeek(weekStart);
    const week = await this.prisma.menuWeek.findUnique({
      where: { cookId_weekStart: { cookId, weekStart: toDbDate(weekStart) } },
      include: { items: true },
    });
    if (!week)
      throw new AppError(
        'menu_not_found',
        'There is no draft for this week.',
        HttpStatus.NOT_FOUND,
      );
    const cook = await this.prisma.cook.findUnique({ where: { id: cookId } });
    if (cook?.status !== 'active') {
      throw new AppError(
        'cook_not_active',
        'Only an active cook can publish a menu.',
        HttpStatus.CONFLICT,
      );
    }
    if (week.status === 'published') this.throwPublished();
    if (week.items.length === 0) {
      throw new AppError('menu_empty', 'Add at least one dish before publishing.');
    }
    const today = businessDateOf(this.clock.now());
    if (week.items.some((item) => fromDbDate(item.serviceDate) < today)) {
      throw new AppError(
        'date_in_past',
        'The menu has days that have already passed. Remove them first.',
      );
    }
    const dishes = await this.loadDishes(
      cookId,
      week.items.map((item) => item.dishId),
    );

    try {
      return await this.prisma.$transaction(async (tx) => {
        for (const item of week.items) {
          const dish = dishes.get(item.dishId)!;
          await tx.menuItem.update({
            where: { id: item.id },
            data: {
              dishName: dish.name,
              diet: dish.diet,
              noOnionGarlic: dish.noOnionGarlic,
              allergens: dish.allergens,
              pricePaise: dish.pricePaise,
            },
          });
        }
        const flipped = await tx.menuWeek.updateMany({
          where: { id: week.id, status: 'draft' },
          data: { status: 'published', publishedAt: this.clock.now() },
        });
        if (flipped.count === 0) this.throwPublished();
        return toMenuView(
          await tx.menuWeek.findUniqueOrThrow({ where: { id: week.id }, include: { items: true } }),
        );
      });
    } catch (error) {
      throw this.translate(error);
    }
  }

  /** The cook's own menu for a week, draft or published (status `none` if she has not started). */
  async forCook(cookId: string, weekStart: BusinessDate): Promise<MenuView> {
    await this.assertWeek(weekStart);
    const week = await this.prisma.menuWeek.findUnique({
      where: { cookId_weekStart: { cookId, weekStart: toDbDate(weekStart) } },
      include: { items: true },
    });
    return week ? toMenuView(week) : { weekStart, status: 'none', publishedAt: null, items: [] };
  }

  /** What customers see: only a published menu. */
  async published(cookId: string, weekStart: BusinessDate): Promise<MenuView> {
    const menu = await this.forCook(cookId, weekStart);
    return menu.status === 'published' ? menu : { ...menu, status: 'none', items: [] };
  }

  /** The published item for one date (used when orders are generated), or null. */
  async publishedItem(cookId: string, serviceDate: BusinessDate): Promise<MenuItemView | null> {
    const menu = await this.published(cookId, weekStartOf(serviceDate));
    return menu.items.find((item) => item.serviceDate === serviceDate) ?? null;
  }

  private async loadDishes(cookId: string, ids: string[]) {
    const unique = [...new Set(ids)];
    if (unique.some((id) => !isUuid(id))) {
      throw new AppError('dish_not_found', 'A dish does not exist.', HttpStatus.NOT_FOUND);
    }
    const dishes = await this.prisma.dish.findMany({
      where: { id: { in: unique }, cookId, isActive: true },
    });
    if (dishes.length !== unique.length) {
      throw new AppError(
        'dish_not_found',
        'A dish does not exist, belongs to another cook, or is archived.',
        HttpStatus.NOT_FOUND,
      );
    }
    return new Map(dishes.map((dish) => [dish.id, dish]));
  }

  private async assertWeek(weekStart: string): Promise<void> {
    if (!isBusinessDate(weekStart) || !isMonday(weekStart)) {
      throw new AppError('invalid_week', 'A menu week starts on a Monday (YYYY-MM-DD).');
    }
    const thisWeek = weekStartOf(businessDateOf(this.clock.now()));
    if (weekStart < thisWeek) {
      throw new AppError('week_in_past', 'That week has already passed.');
    }
  }

  private throwPublished(): never {
    throw new AppError(
      'menu_already_published',
      'This menu is published and cannot be changed.',
      HttpStatus.CONFLICT,
    );
  }

  private translate(error: unknown): unknown {
    if (error instanceof Error && PUBLISHED_ERROR.test(error.message)) {
      return new AppError(
        'menu_already_published',
        'This menu is published and cannot be changed.',
        HttpStatus.CONFLICT,
      );
    }
    return error;
  }
}
