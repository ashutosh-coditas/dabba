import { Body, Controller, Get, HttpStatus, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentUser, Roles, type AuthenticatedUser } from '../../../shared/auth/auth';
import { AppError } from '../../../shared/errors/app-error';
import { SettingsRegistry } from '../application/settings-registry';
import { SettingsService } from '../application/settings.service';
import { Clock } from '../domain/clock';

export class SettingViewDto {
  @ApiProperty({ example: 'order.cutoff_hours_before_window' })
  key!: string;

  @ApiProperty({ description: 'Value in force now (any JSON value).' })
  value!: unknown;

  @ApiProperty({ enum: ['default', 'recorded'] })
  source!: 'default' | 'recorded';

  @ApiProperty()
  description!: string;
}

export class SettingHistoryItemDto {
  @ApiProperty()
  value!: unknown;

  @ApiProperty()
  effectiveFrom!: string;

  @ApiProperty()
  reason!: string;

  @ApiProperty()
  changedBy!: string;

  @ApiProperty()
  createdAt!: string;
}

const changeBody = z.object({
  value: z.unknown(),
  reason: z.string().min(1).max(500),
  effectiveFrom: z.iso.datetime().optional(),
});

/** Business values (BR rules). Ops and finance may read and change them; every change is audited. */
@ApiTags('platform')
@ApiBearerAuth()
@Roles('ops', 'finance')
@Controller('platform/settings')
export class SettingsController {
  constructor(
    private readonly settings: SettingsService,
    private readonly registry: SettingsRegistry,
    private readonly clock: Clock,
  ) {}

  /** Records a new value. It applies from now (or a later time), never retroactively. */
  @Put(':key')
  @ApiOkResponse({ type: SettingViewDto })
  async change(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('key') key: string,
    @Body() body: unknown,
  ): Promise<SettingViewDto> {
    const definition = this.registry.find(key);
    if (!definition) {
      throw new AppError('setting_unknown', `Unknown setting: ${key}`, HttpStatus.NOT_FOUND);
    }
    const { value, reason, effectiveFrom } = changeBody.parse(body);
    const now = this.clock.now();
    const at = effectiveFrom ? new Date(effectiveFrom) : now;
    if (at < now) {
      throw new AppError(
        'invalid_effective_time',
        'A setting cannot change retroactively. Use now or a later time.',
      );
    }
    await this.settings.set(definition, value, { reason, actor: actor.userId, effectiveFrom: at });
    const view = (await this.settings.snapshot(now)).find((item) => item.key === key);
    if (!view) throw new Error(`Setting missing after change: ${key}`);
    return view;
  }

  @Get()
  @ApiOkResponse({ type: [SettingViewDto] })
  list(): Promise<SettingViewDto[]> {
    return this.settings.snapshot();
  }

  @Get(':key/history')
  @ApiOkResponse({ type: [SettingHistoryItemDto] })
  async history(@Param('key') key: string): Promise<SettingHistoryItemDto[]> {
    const items = await this.settings.history(key);
    return items.map((item) => ({
      value: item.value,
      effectiveFrom: item.effectiveFrom.toISOString(),
      reason: item.reason,
      changedBy: item.changedBy,
      createdAt: item.createdAt.toISOString(),
    }));
  }
}
