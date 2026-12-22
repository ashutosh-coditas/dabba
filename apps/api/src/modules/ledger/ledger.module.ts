import { Module } from '@nestjs/common';
import { SettingsRegistry } from '@modules/platform';
import { LedgerController } from './api/ledger.controller';
import { LedgerQueryService } from './application/ledger-query.service';
import { LedgerService } from './application/ledger.service';
import { CommissionRateBps } from './domain/ledger-settings';

@Module({
  controllers: [LedgerController],
  providers: [LedgerService, LedgerQueryService],
  exports: [LedgerService, LedgerQueryService],
})
export class LedgerModule {
  constructor(registry: SettingsRegistry) {
    registry.register(CommissionRateBps);
  }
}
