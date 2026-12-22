import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '../../../shared/auth/auth';
import {
  LedgerQueryService,
  type AccountBalance,
  type EntryView,
  type ReconciliationReport,
  type StatementLine,
  type TrialBalance,
} from '../application/ledger-query.service';

class AccountBalanceDto implements AccountBalance {
  @ApiProperty({ example: 'customer_wallet:7f3a' }) code!: string;
  @ApiProperty() kind!: string;
  @ApiProperty({ enum: ['asset', 'liability', 'revenue', 'expense'] })
  type!: AccountBalance['type'];
  @ApiProperty({ description: 'Integer paise on the account normal side.' }) balancePaise!: number;
}

class TrialBalanceDto implements TrialBalance {
  @ApiProperty({ type: [AccountBalanceDto] }) accounts!: AccountBalanceDto[];
  @ApiProperty() totalDebitsPaise!: number;
  @ApiProperty() totalCreditsPaise!: number;
  @ApiProperty({ description: 'True when total debits equal total credits.' }) balanced!: boolean;
}

class EntryLineDto {
  @ApiProperty() lineNo!: number;
  @ApiProperty() account!: string;
  @ApiProperty({ enum: ['debit', 'credit'] }) direction!: 'debit' | 'credit';
  @ApiProperty() amountPaise!: number;
}

class EntryReferenceDto {
  @ApiProperty() type!: string;
  @ApiProperty() id!: string;
}

class EntryViewDto implements EntryView {
  @ApiProperty() id!: string;
  @ApiProperty() eventType!: string;
  @ApiProperty() idempotencyKey!: string;
  @ApiProperty() occurredAt!: string;
  @ApiProperty() postedAt!: string;
  @ApiProperty({ nullable: true, type: String }) description!: string | null;
  @ApiProperty({ nullable: true, type: EntryReferenceDto }) reference!: EntryReferenceDto | null;
  @ApiProperty() actor!: string;
  @ApiProperty({ nullable: true, type: String }) reason!: string | null;
  @ApiProperty({ nullable: true, type: String }) reversesEntryId!: string | null;
  @ApiProperty({ type: [EntryLineDto] }) lines!: EntryLineDto[];
}

class StatementLineDto implements StatementLine {
  @ApiProperty() entryId!: string;
  @ApiProperty() occurredAt!: string;
  @ApiProperty() eventType!: string;
  @ApiProperty({ enum: ['debit', 'credit'] }) direction!: 'debit' | 'credit';
  @ApiProperty() amountPaise!: number;
  @ApiProperty() balanceAfterPaise!: number;
}

class PeriodDto {
  @ApiProperty({ example: '2026-12-01' }) from!: string;
  @ApiProperty({ example: '2026-12-31' }) to!: string;
}

class MovementDto {
  @ApiProperty() eventType!: string;
  @ApiProperty() entries!: number;
  @ApiProperty({ description: 'Sum of the debit side of the entries, in paise.' })
  totalPaise!: number;
}

class TotalsDto {
  @ApiProperty() advancesReceivedPaise!: number;
  @ApiProperty() refundsToSourcePaise!: number;
  @ApiProperty() cookPayoutsPaise!: number;
  @ApiProperty() commissionEarnedPaise!: number;
  @ApiProperty() mealsDelivered!: number;
}

class ClosingBalancesDto {
  @ApiProperty() gatewayClearingPaise!: number;
  @ApiProperty() customerAdvancePaise!: number;
  @ApiProperty() customerWalletPaise!: number;
  @ApiProperty() cookPayablePaise!: number;
  @ApiProperty() riderPayablePaise!: number;
  @ApiProperty() commissionRevenuePaise!: number;
}

class CheckDto {
  @ApiProperty() name!: string;
  @ApiProperty() ok!: boolean;
  @ApiProperty() detail!: string;
}

class ReconciliationDto implements ReconciliationReport {
  @ApiProperty({ type: PeriodDto }) period!: PeriodDto;
  @ApiProperty() generatedAt!: string;
  @ApiProperty({ type: [MovementDto] }) movements!: MovementDto[];
  @ApiProperty({ type: TotalsDto }) totals!: TotalsDto;
  @ApiProperty({ type: ClosingBalancesDto }) closingBalances!: ClosingBalancesDto;
  @ApiProperty({ type: [CheckDto] }) checks!: CheckDto[];
}

const periodQuery = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
});
const statementQuery = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(50),
});

/**
 * Read-only for now. Posting happens only through LedgerService (called by other modules).
 * Finance and ops only (IDN-002).
 */
@ApiTags('ledger')
@ApiBearerAuth()
@Roles('finance', 'ops')
@Controller('ledger')
export class LedgerController {
  constructor(private readonly queries: LedgerQueryService) {}

  @Get('trial-balance')
  @ApiOkResponse({ type: TrialBalanceDto })
  trialBalance(): Promise<TrialBalanceDto> {
    return this.queries.trialBalance();
  }

  @Get('entries/:id')
  @ApiOkResponse({ type: EntryViewDto })
  entry(@Param('id') id: string): Promise<EntryViewDto> {
    return this.queries.entry(id);
  }

  @Get('accounts/:code/statement')
  @ApiOkResponse({ type: [StatementLineDto] })
  statement(@Param('code') code: string, @Query() query: unknown): Promise<StatementLineDto[]> {
    const { limit } = statementQuery.parse(query);
    return this.queries.statement(code, limit);
  }

  @Get('reconciliation')
  @ApiOkResponse({ type: ReconciliationDto })
  reconciliation(@Query() query: unknown): Promise<ReconciliationDto> {
    const { from, to } = periodQuery.parse(query);
    return this.queries.reconciliation(from, to);
  }
}
