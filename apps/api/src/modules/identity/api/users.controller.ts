import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentUser, Roles, ROLES, type AuthenticatedUser } from '../../../shared/auth/auth';
import { toUserView, UserService } from '../application/user.service';
import { UserViewDto } from './auth.controller';

const listQuery = z.object({
  role: z.enum(ROLES).optional(),
  status: z.enum(['active', 'suspended']).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
const createBody = z.object({
  phone: z.string().min(1).max(20),
  role: z.enum(['customer', 'cook', 'rider']),
});
const reasonBody = z.object({ reason: z.string().min(1).max(500) });

/** User administration for ops. Phone numbers are masked in lists (BR-050). */
@ApiTags('users')
@ApiBearerAuth()
@Roles('ops')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UserService) {}

  @Get()
  @ApiOkResponse({ type: [UserViewDto] })
  async list(@Query() query: unknown): Promise<UserViewDto[]> {
    const rows = await this.users.list(listQuery.parse(query));
    return rows.map((user) => toUserView(user, { maskContact: true }));
  }

  /** Creates a cook, rider or customer who then signs in with a code. */
  @Post()
  @ApiOkResponse({ type: UserViewDto })
  async create(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<UserViewDto> {
    const input = createBody.parse(body);
    return toUserView(await this.users.createPhoneUser(input, actor.userId), { maskContact: true });
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: UserViewDto })
  async suspend(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<UserViewDto> {
    const { reason } = reasonBody.parse(body);
    const user = await this.users.setStatus(id, 'suspended', { actor: actor.userId, reason });
    return toUserView(user, { maskContact: true });
  }

  @Post(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: UserViewDto })
  async reactivate(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<UserViewDto> {
    const { reason } = reasonBody.parse(body);
    const user = await this.users.setStatus(id, 'active', { actor: actor.userId, reason });
    return toUserView(user, { maskContact: true });
  }
}
