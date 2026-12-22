import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  Authenticated,
  CurrentUser,
  Roles,
  type AuthenticatedUser,
} from '../../../shared/auth/auth';
import { AppError } from '../../../shared/errors/app-error';
import { AreaService, toAreaView } from '../application/area.service';
import { CookService, toCookView } from '../application/cook.service';
import { MenuService } from '../application/menu.service';
import { AreaViewDto, CookViewDto, MenuViewDto } from './catalog.dto';

const date = z.iso.date();
const reason = z.object({ reason: z.string().min(1).max(500) });
const areaBody = z.object({
  code: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lower case letters, digits and hyphens.')
    .max(60),
  name: z.string().trim().min(1).max(100),
});
const cookBody = z.object({
  userId: z.string().min(1),
  kitchenName: z.string().trim().min(1).max(100),
  areaIds: z.array(z.string().min(1)).max(50),
  dailyCapacity: z.number().int().optional(),
});
const areasBody = z.object({ areaIds: z.array(z.string().min(1)).max(50) });
const cookListQuery = z.object({
  areaId: z.string().optional(),
  date: date.optional(),
  status: z.enum(['pending', 'active', 'suspended']).optional(),
});
const areaListQuery = z.object({ includeInactive: z.stringbool().optional() });
const menuQuery = z.object({ weekStart: date });

/**
 * Finding cooks and reading menus (CAT-004), plus ops administration of areas and cooks.
 * Customers only ever see active cooks and published menus.
 */
@ApiTags('catalog')
@ApiBearerAuth()
@Controller('catalog')
export class CatalogController {
  constructor(
    private readonly areas: AreaService,
    private readonly cooks: CookService,
    private readonly menus: MenuService,
  ) {}

  @Authenticated()
  @Get('areas')
  @ApiOkResponse({ type: [AreaViewDto] })
  async listAreas(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: unknown,
  ): Promise<AreaViewDto[]> {
    const { includeInactive } = areaListQuery.parse(query);
    const rows = await this.areas.list({ includeInactive: user.role === 'ops' && includeInactive });
    return rows.map(toAreaView);
  }

  @Roles('ops')
  @Post('areas')
  @ApiOkResponse({ type: AreaViewDto })
  async createArea(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<AreaViewDto> {
    return toAreaView(await this.areas.create(areaBody.parse(body), actor.userId));
  }

  @Roles('ops')
  @Post('areas/:id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: AreaViewDto })
  async deactivateArea(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<AreaViewDto> {
    const { reason: why } = reason.parse(body);
    return toAreaView(await this.areas.setActive(id, false, { actor: actor.userId, reason: why }));
  }

  @Roles('ops')
  @Post('areas/:id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: AreaViewDto })
  async activateArea(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<AreaViewDto> {
    const { reason: why } = reason.parse(body);
    return toAreaView(await this.areas.setActive(id, true, { actor: actor.userId, reason: why }));
  }

  /** Cooks delivering to an area, with free places on a date. Only ops can ask for other statuses. */
  @Authenticated()
  @Get('cooks')
  @ApiOkResponse({ type: [CookViewDto] })
  async listCooks(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: unknown,
  ): Promise<CookViewDto[]> {
    const filter = cookListQuery.parse(query);
    return this.cooks.list({
      areaId: filter.areaId,
      date: filter.date,
      status: user.role === 'ops' ? filter.status : 'active',
    });
  }

  @Authenticated()
  @Get('cooks/:id')
  @ApiOkResponse({ type: CookViewDto })
  async getCook(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<CookViewDto> {
    const cook = await this.cooks.get(id);
    this.assertVisible(user, cook);
    return toCookView(cook);
  }

  /** The published menu for a week (Monday date). */
  @Authenticated()
  @Get('cooks/:id/menu')
  @ApiOkResponse({ type: MenuViewDto })
  async getMenu(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query() query: unknown,
  ): Promise<MenuViewDto> {
    const { weekStart } = menuQuery.parse(query);
    const cook = await this.cooks.get(id);
    this.assertVisible(user, cook);
    return this.menus.published(cook.id, weekStart);
  }

  @Roles('ops')
  @Post('cooks')
  @ApiOkResponse({ type: CookViewDto })
  async createCook(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<CookViewDto> {
    return toCookView(await this.cooks.create(cookBody.parse(body), actor.userId));
  }

  @Roles('ops')
  @Put('cooks/:id/areas')
  @ApiOkResponse({ type: CookViewDto })
  async setCookAreas(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<CookViewDto> {
    const { areaIds } = areasBody.parse(body);
    return toCookView(await this.cooks.setAreas(id, areaIds, actor.userId));
  }

  @Roles('ops')
  @Post('cooks/:id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: CookViewDto })
  async activateCook(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<CookViewDto> {
    const { reason: why } = reason.parse(body);
    return toCookView(
      await this.cooks.setStatus(id, 'active', { actor: actor.userId, reason: why }),
    );
  }

  @Roles('ops')
  @Post('cooks/:id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: CookViewDto })
  async suspendCook(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<CookViewDto> {
    const { reason: why } = reason.parse(body);
    return toCookView(
      await this.cooks.setStatus(id, 'suspended', { actor: actor.userId, reason: why }),
    );
  }

  /** Customers must not learn that a pending or suspended cook exists. */
  private assertVisible(user: AuthenticatedUser, cook: { status: string; userId: string }): void {
    if (cook.status === 'active' || user.role === 'ops' || cook.userId === user.userId) return;
    throw new AppError('cook_not_found', 'No such cook.', HttpStatus.NOT_FOUND);
  }
}
