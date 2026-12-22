import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentUser, Roles, type AuthenticatedUser } from '../../../shared/auth/auth';
import { CapacityService } from '../application/capacity.service';
import { CookService, toCookView } from '../application/cook.service';
import { DishService, toDishView } from '../application/dish.service';
import { MenuService } from '../application/menu.service';
import { ALLERGENS, DIETS } from '../domain/diet';
import { CapacityViewDto, CookViewDto, DishViewDto, MenuViewDto } from './catalog.dto';

const date = z.iso.date();
const dishBody = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
  diet: z.enum(DIETS),
  noOnionGarlic: z.boolean().optional(),
  allergens: z.array(z.enum(ALLERGENS)).max(ALLERGENS.length),
  pricePaise: z.number().int(),
});
const dishPatch = dishBody.partial().extend({ isActive: z.boolean().optional() });
const dishListQuery = z.object({ includeInactive: z.stringbool().optional() });
const profileBody = z.object({
  kitchenName: z.string().trim().min(1).max(100).optional(),
  dailyCapacity: z.number().int().optional(),
});
const menuBody = z.object({
  items: z.array(z.object({ serviceDate: date, dishId: z.string().min(1) })).max(7),
});
const rangeQuery = z.object({ from: date, to: date });
const capacityBody = z.object({ capacity: z.number().int() });

/** A cook's own workspace: profile, dishes, weekly menus and capacity. Every call is about the signed-in cook. */
@ApiTags('cook')
@ApiBearerAuth()
@Roles('cook')
@Controller('cook')
export class CookStudioController {
  constructor(
    private readonly cooks: CookService,
    private readonly dishes: DishService,
    private readonly menus: MenuService,
    private readonly capacity: CapacityService,
  ) {}

  @Get('profile')
  @ApiOkResponse({ type: CookViewDto })
  async profile(@CurrentUser() user: AuthenticatedUser): Promise<CookViewDto> {
    return toCookView(await this.cooks.forUser(user.userId));
  }

  @Patch('profile')
  @ApiOkResponse({ type: CookViewDto })
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<CookViewDto> {
    return toCookView(await this.cooks.updateOwn(user.userId, profileBody.parse(body)));
  }

  @Get('dishes')
  @ApiOkResponse({ type: [DishViewDto] })
  async listDishes(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: unknown,
  ): Promise<DishViewDto[]> {
    const cook = await this.cooks.forUser(user.userId);
    const rows = await this.dishes.list(cook.id, dishListQuery.parse(query));
    return rows.map(toDishView);
  }

  @Post('dishes')
  @ApiOkResponse({ type: DishViewDto })
  async createDish(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<DishViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return toDishView(await this.dishes.create(cook.id, dishBody.parse(body)));
  }

  @Patch('dishes/:id')
  @ApiOkResponse({ type: DishViewDto })
  async updateDish(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<DishViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return toDishView(await this.dishes.update(cook.id, id, dishPatch.parse(body)));
  }

  @Get('menus/:weekStart')
  @ApiOkResponse({ type: MenuViewDto })
  async getMenu(
    @CurrentUser() user: AuthenticatedUser,
    @Param('weekStart') weekStart: string,
  ): Promise<MenuViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return this.menus.forCook(cook.id, date.parse(weekStart));
  }

  /** Saves the draft for a week: one dish per delivery day. */
  @Put('menus/:weekStart')
  @ApiOkResponse({ type: MenuViewDto })
  async saveMenu(
    @CurrentUser() user: AuthenticatedUser,
    @Param('weekStart') weekStart: string,
    @Body() body: unknown,
  ): Promise<MenuViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return this.menus.saveDraft(cook.id, date.parse(weekStart), menuBody.parse(body).items);
  }

  @Post('menus/:weekStart/publish')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: MenuViewDto })
  async publishMenu(
    @CurrentUser() user: AuthenticatedUser,
    @Param('weekStart') weekStart: string,
  ): Promise<MenuViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return this.menus.publish(cook.id, date.parse(weekStart));
  }

  @Get('capacity')
  @ApiOkResponse({ type: [CapacityViewDto] })
  async capacityRange(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: unknown,
  ): Promise<CapacityViewDto[]> {
    const { from, to } = rangeQuery.parse(query);
    const cook = await this.cooks.forUser(user.userId);
    return this.capacity.range(cook.id, from, to);
  }

  @Put('capacity/:date')
  @ApiOkResponse({ type: CapacityViewDto })
  async setCapacity(
    @CurrentUser() user: AuthenticatedUser,
    @Param('date') day: string,
    @Body() body: unknown,
  ): Promise<CapacityViewDto> {
    const cook = await this.cooks.forUser(user.userId);
    return this.capacity.setForDate(cook.id, date.parse(day), capacityBody.parse(body).capacity);
  }
}
