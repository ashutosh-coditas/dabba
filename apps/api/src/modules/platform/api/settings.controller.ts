import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { SettingsService } from '../application/settings.service';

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

/**
 * Read-only for now. Changing settings through the API arrives with identity and roles
 * (ops and finance only); until then settings change through SettingsService.
 */
@ApiTags('platform')
@Controller('platform/settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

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
