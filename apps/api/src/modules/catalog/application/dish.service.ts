import { HttpStatus, Injectable } from '@nestjs/common';
import type { Dish } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { SettingsService } from '@modules/platform';
import { MaxDishPricePaise } from '../domain/catalog-settings';
import { normaliseAllergens, type DietCategory } from '../domain/diet';
import { isUuid } from './area.service';

export interface DishView {
  id: string;
  name: string;
  description: string | null;
  diet: DietCategory;
  noOnionGarlic: boolean;
  allergens: string[];
  pricePaise: number;
  isActive: boolean;
}

export function toDishView(dish: Dish): DishView {
  return {
    id: dish.id,
    name: dish.name,
    description: dish.description,
    diet: dish.diet,
    noOnionGarlic: dish.noOnionGarlic,
    allergens: dish.allergens,
    pricePaise: dish.pricePaise,
    isActive: dish.isActive,
  };
}

export interface DishInput {
  name: string;
  description?: string | null;
  diet: DietCategory;
  noOnionGarlic?: boolean;
  allergens: string[];
  pricePaise: number;
}

/** A cook's dishes, with her own prices (CAT-003) and diet and allergen tags (CAT-001). */
@Injectable()
export class DishService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
  ) {}

  async create(cookId: string, input: DishInput): Promise<Dish> {
    await this.assertPrice(input.pricePaise);
    return this.prisma.dish.create({
      data: {
        cookId,
        name: input.name,
        description: input.description ?? null,
        diet: input.diet,
        noOnionGarlic: input.noOnionGarlic ?? false,
        allergens: normaliseAllergens(input.allergens),
        pricePaise: input.pricePaise,
      },
    });
  }

  /**
   * Edits a dish. Menus that are already published keep the values they had, because
   * published items hold their own copy (a later price change starts with the next menu).
   */
  async update(
    cookId: string,
    dishId: string,
    patch: Partial<DishInput> & { isActive?: boolean },
  ): Promise<Dish> {
    await this.get(cookId, dishId);
    if (patch.pricePaise !== undefined) await this.assertPrice(patch.pricePaise);
    return this.prisma.dish.update({
      where: { id: dishId },
      data: {
        name: patch.name,
        description: patch.description,
        diet: patch.diet,
        noOnionGarlic: patch.noOnionGarlic,
        allergens: patch.allergens ? normaliseAllergens(patch.allergens) : undefined,
        pricePaise: patch.pricePaise,
        isActive: patch.isActive,
      },
    });
  }

  async list(cookId: string, options: { includeInactive?: boolean } = {}): Promise<Dish[]> {
    return this.prisma.dish.findMany({
      where: { cookId, isActive: options.includeInactive ? undefined : true },
      orderBy: { name: 'asc' },
    });
  }

  async get(cookId: string, dishId: string): Promise<Dish> {
    const dish = isUuid(dishId)
      ? await this.prisma.dish.findFirst({ where: { id: dishId, cookId } })
      : null;
    if (!dish) throw new AppError('dish_not_found', 'No such dish.', HttpStatus.NOT_FOUND);
    return dish;
  }

  private async assertPrice(pricePaise: number): Promise<void> {
    const max = await this.settings.get(MaxDishPricePaise);
    if (!Number.isInteger(pricePaise) || pricePaise < 1 || pricePaise > max) {
      throw new AppError(
        'invalid_price',
        `The price must be a whole number of paise from 1 to ${max}.`,
      );
    }
  }
}
