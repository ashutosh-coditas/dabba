import { ApiProperty } from '@nestjs/swagger';
import { ALLERGENS, DIETS } from '../domain/diet';
import type { AreaView } from '../application/area.service';
import type { CapacityView } from '../application/capacity.service';
import type { CookView } from '../application/cook.service';
import type { DishView } from '../application/dish.service';
import type { MenuItemView, MenuView } from '../application/menu.service';

export class AreaViewDto implements AreaView {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'koregaon-park' }) code!: string;
  @ApiProperty({ example: 'Koregaon Park' }) name!: string;
  @ApiProperty() isActive!: boolean;
}

class CookAreaDto {
  @ApiProperty() id!: string;
  @ApiProperty() code!: string;
  @ApiProperty() name!: string;
}

export class CookViewDto implements CookView {
  @ApiProperty() id!: string;
  @ApiProperty() kitchenName!: string;
  @ApiProperty({ enum: ['pending', 'active', 'suspended'] }) status!: CookView['status'];
  @ApiProperty({ description: 'Meals per day when no day-specific capacity is set.' })
  dailyCapacity!: number;
  @ApiProperty({ type: [CookAreaDto] }) areas!: CookAreaDto[];
  @ApiProperty({ nullable: true, type: Number, description: 'Free places on the requested date.' })
  spotsLeft!: number | null;
}

export class DishViewDto implements DishView {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true, type: String }) description!: string | null;
  @ApiProperty({ enum: DIETS }) diet!: DishView['diet'];
  @ApiProperty() noOnionGarlic!: boolean;
  @ApiProperty({ enum: ALLERGENS, isArray: true }) allergens!: string[];
  @ApiProperty({ description: 'Integer paise.' }) pricePaise!: number;
  @ApiProperty() isActive!: boolean;
}

export class MenuItemViewDto implements MenuItemView {
  @ApiProperty({ example: '2026-12-23' }) serviceDate!: string;
  @ApiProperty() dishId!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: DIETS }) diet!: MenuItemView['diet'];
  @ApiProperty() noOnionGarlic!: boolean;
  @ApiProperty({ enum: ALLERGENS, isArray: true }) allergens!: string[];
  @ApiProperty({ description: 'Integer paise.' }) pricePaise!: number;
}

export class MenuViewDto implements MenuView {
  @ApiProperty({ example: '2026-12-21', description: 'The Monday the week starts.' })
  weekStart!: string;
  @ApiProperty({ enum: ['none', 'draft', 'published'] }) status!: MenuView['status'];
  @ApiProperty({ nullable: true, type: String }) publishedAt!: string | null;
  @ApiProperty({ type: [MenuItemViewDto] }) items!: MenuItemViewDto[];
}

export class CapacityViewDto implements CapacityView {
  @ApiProperty({ example: '2026-12-23' }) serviceDate!: string;
  @ApiProperty() capacity!: number;
  @ApiProperty() reserved!: number;
  @ApiProperty() spotsLeft!: number;
}
