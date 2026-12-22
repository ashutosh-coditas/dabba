import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { addDays, Clock, instantAt, isBusinessDate, type BusinessDate } from '@modules/platform';
import { accountCode, normalBalance, parseAccountCode, type AccountRef } from '../domain/accounts';
import { toPaise } from '../domain/money';

export interface AccountBalance {
  code: string;
  kind: string;
  type: 'asset' | 'liability' | 'revenue' | 'expense';
  balancePaise: number;
}

export interface TrialBalance {
  accounts: AccountBalance[];
  totalDebitsPaise: number;
  totalCreditsPaise: number;
  balanced: boolean;
}

export interface EntryView {
  id: string;
  eventType: string;
  idempotencyKey: string;
  occurredAt: string;
  postedAt: string;
  description: string | null;
  reference: { type: string; id: string } | null;
  actor: string;
  reason: string | null;
  reversesEntryId: string | null;
  lines: { lineNo: number; account: string; direction: 'debit' | 'credit'; amountPaise: number }[];
}

export interface StatementLine {
  entryId: string;
  occurredAt: string;
  eventType: string;
  direction: 'debit' | 'credit';
  amountPaise: number;
  /** Balance on the account's normal side after this line. */
  balanceAfterPaise: number;
}

export interface ReconciliationCheck {
  name: string;
  ok: boolean;
  detail: string;
}

export interface ReconciliationReport {
  period: { from: BusinessDate; to: BusinessDate };
  generatedAt: string;
  movements: { eventType: string; entries: number; totalPaise: number }[];
  totals: {
    advancesReceivedPaise: number;
    refundsToSourcePaise: number;
    cookPayoutsPaise: number;
    commissionEarnedPaise: number;
    mealsDelivered: number;
  };
  closingBalances: {
    gatewayClearingPaise: number;
    customerAdvancePaise: number;
    customerWalletPaise: number;
    cookPayablePaise: number;
    riderPayablePaise: number;
    commissionRevenuePaise: number;
  };
  checks: ReconciliationCheck[];
}

const MAX_REPORT_DAYS = 366;

@Injectable()
export class LedgerQueryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
  ) {}

  /** Balance on the account's normal side (zero if the account has no postings yet). */
  async balance(ref: AccountRef): Promise<number> {
    const code = accountCode(ref);
    const rows = await this.prisma.$queryRaw<{ type: AccountBalance['type']; net: bigint }[]>`
      SELECT a.type::text AS type,
             COALESCE(SUM(CASE WHEN l.direction = 'debit' THEN l.amount_paise ELSE -l.amount_paise END), 0)::bigint AS net
      FROM ledger_account a
      LEFT JOIN journal_line l ON l.account_id = a.id
      WHERE a.code = ${code}
      GROUP BY a.type`;
    const row = rows[0];
    if (!row) return 0;
    return normalBalance(row.type, toPaise(row.net));
  }

  async trialBalance(): Promise<TrialBalance> {
    const accounts = await this.prisma.$queryRaw<
      { code: string; kind: string; type: AccountBalance['type']; net: bigint }[]
    >`
      SELECT a.code, a.kind, a.type::text AS type,
             COALESCE(SUM(CASE WHEN l.direction = 'debit' THEN l.amount_paise ELSE -l.amount_paise END), 0)::bigint AS net
      FROM ledger_account a
      LEFT JOIN journal_line l ON l.account_id = a.id
      GROUP BY a.code, a.kind, a.type
      ORDER BY a.code`;
    const totals = await this.prisma.$queryRaw<{ debits: bigint; credits: bigint }[]>`
      SELECT COALESCE(SUM(amount_paise) FILTER (WHERE direction = 'debit'), 0)::bigint AS debits,
             COALESCE(SUM(amount_paise) FILTER (WHERE direction = 'credit'), 0)::bigint AS credits
      FROM journal_line`;
    const totalDebitsPaise = toPaise(totals[0]?.debits ?? 0n);
    const totalCreditsPaise = toPaise(totals[0]?.credits ?? 0n);
    return {
      accounts: accounts.map((row) => ({
        code: row.code,
        kind: row.kind,
        type: row.type,
        balancePaise: normalBalance(row.type, toPaise(row.net)),
      })),
      totalDebitsPaise,
      totalCreditsPaise,
      balanced: totalDebitsPaise === totalCreditsPaise,
    };
  }

  async entry(id: string): Promise<EntryView> {
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      throw new AppError('entry_not_found', 'No such ledger entry.', HttpStatus.NOT_FOUND);
    }
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id },
      include: { lines: { include: { account: true }, orderBy: { lineNo: 'asc' } } },
    });
    if (!entry) {
      throw new AppError('entry_not_found', 'No such ledger entry.', HttpStatus.NOT_FOUND);
    }
    return {
      id: entry.id,
      eventType: entry.eventType,
      idempotencyKey: entry.idempotencyKey,
      occurredAt: entry.occurredAt.toISOString(),
      postedAt: entry.postedAt.toISOString(),
      description: entry.description,
      reference:
        entry.referenceType && entry.referenceId
          ? { type: entry.referenceType, id: entry.referenceId }
          : null,
      actor: entry.actor,
      reason: entry.reason,
      reversesEntryId: entry.reversesEntryId,
      lines: entry.lines.map((line) => ({
        lineNo: line.lineNo,
        account: line.account.code,
        direction: line.direction,
        amountPaise: toPaise(line.amountPaise),
      })),
    };
  }

  /** The postings on one account, newest first, with the running balance. */
  async statement(code: string, limit = 50): Promise<StatementLine[]> {
    const ref = parseAccountCode(code);
    const account = await this.prisma.ledgerAccount.findUnique({
      where: { code: accountCode(ref) },
    });
    if (!account) {
      throw new AppError('account_not_found', 'No such account.', HttpStatus.NOT_FOUND);
    }
    const rows = await this.prisma.journalLine.findMany({
      where: { accountId: account.id },
      include: { entry: true },
      orderBy: [
        { entry: { occurredAt: 'asc' } },
        { entry: { postedAt: 'asc' } },
        { lineNo: 'asc' },
      ],
    });
    let running = 0;
    const lines: StatementLine[] = rows.map((row) => {
      const amount = toPaise(row.amountPaise);
      const net = row.direction === 'debit' ? amount : -amount;
      running += net;
      return {
        entryId: row.entryId,
        occurredAt: row.entry.occurredAt.toISOString(),
        eventType: row.entry.eventType,
        direction: row.direction,
        amountPaise: amount,
        balanceAfterPaise: normalBalance(account.type, running),
      };
    });
    return lines.reverse().slice(0, limit);
  }

  /**
   * Month-end style report for business dates `from` to `to` (inclusive, Asia/Kolkata).
   * The checks are internal-consistency checks; the payments module adds the external
   * tie-out to gateway records.
   */
  async reconciliation(from: BusinessDate, to: BusinessDate): Promise<ReconciliationReport> {
    if (!isBusinessDate(from) || !isBusinessDate(to) || from > to) {
      throw new AppError(
        'invalid_period',
        'Use valid dates with from on or before to (YYYY-MM-DD).',
      );
    }
    const start = instantAt(from, '00:00');
    const end = instantAt(addDays(to, 1), '00:00');
    if ((end.getTime() - start.getTime()) / 86_400_000 > MAX_REPORT_DAYS) {
      throw new AppError('invalid_period', `A report covers at most ${MAX_REPORT_DAYS} days.`);
    }

    const movementRows = await this.prisma.$queryRaw<
      { event_type: string; entries: number; total: bigint }[]
    >`
      SELECT e.event_type,
             COUNT(DISTINCT e.id)::int AS entries,
             COALESCE(SUM(l.amount_paise) FILTER (WHERE l.direction = 'debit'), 0)::bigint AS total
      FROM journal_entry e
      JOIN journal_line l ON l.entry_id = e.id
      WHERE e.occurred_at >= ${start} AND e.occurred_at < ${end}
      GROUP BY e.event_type
      ORDER BY e.event_type`;
    const movements = movementRows.map((row) => ({
      eventType: row.event_type,
      entries: row.entries,
      totalPaise: toPaise(row.total),
    }));
    const moved = (eventType: string) => movements.find((m) => m.eventType === eventType);

    const commissionRows = await this.prisma.$queryRaw<{ net: bigint }[]>`
      SELECT COALESCE(SUM(CASE WHEN l.direction = 'credit' THEN l.amount_paise ELSE -l.amount_paise END), 0)::bigint AS net
      FROM journal_line l
      JOIN ledger_account a ON a.id = l.account_id
      JOIN journal_entry e ON e.id = l.entry_id
      WHERE a.kind = 'commission_revenue' AND e.occurred_at >= ${start} AND e.occurred_at < ${end}`;

    // Cumulative balances as of the end of the period, per account kind.
    const kindRows = await this.prisma.$queryRaw<
      { kind: string; type: AccountBalance['type']; net: bigint }[]
    >`
      SELECT a.kind, a.type::text AS type,
             SUM(CASE WHEN l.direction = 'debit' THEN l.amount_paise ELSE -l.amount_paise END)::bigint AS net
      FROM journal_line l
      JOIN ledger_account a ON a.id = l.account_id
      JOIN journal_entry e ON e.id = l.entry_id
      WHERE e.occurred_at < ${end}
      GROUP BY a.kind, a.type`;
    const closing = (kind: string): number => {
      const row = kindRows.find((r) => r.kind === kind);
      return row ? normalBalance(row.type, toPaise(row.net)) : 0;
    };

    const sideTotals = await this.prisma.$queryRaw<{ debits: bigint; credits: bigint }[]>`
      SELECT COALESCE(SUM(l.amount_paise) FILTER (WHERE l.direction = 'debit'), 0)::bigint AS debits,
             COALESCE(SUM(l.amount_paise) FILTER (WHERE l.direction = 'credit'), 0)::bigint AS credits
      FROM journal_line l JOIN journal_entry e ON e.id = l.entry_id
      WHERE e.occurred_at < ${end}`;
    const debits = toPaise(sideTotals[0]?.debits ?? 0n);
    const credits = toPaise(sideTotals[0]?.credits ?? 0n);

    const sumOf = (types: AccountBalance['type'][]): number =>
      kindRows
        .filter((row) => types.includes(row.type))
        .reduce((sum, row) => sum + normalBalance(row.type, toPaise(row.net)), 0);
    const assets = sumOf(['asset']);
    const liabilities = sumOf(['liability']);
    const revenue = sumOf(['revenue']);
    const expenses = sumOf(['expense']);

    const negatives = await this.prisma.$queryRaw<{ code: string }[]>`
      SELECT a.code
      FROM journal_line l
      JOIN ledger_account a ON a.id = l.account_id
      JOIN journal_entry e ON e.id = l.entry_id
      WHERE a.non_negative AND e.occurred_at < ${end}
      GROUP BY a.code
      HAVING SUM(CASE WHEN l.direction = 'debit' THEN l.amount_paise ELSE -l.amount_paise END) > 0
      LIMIT 5`;

    const checks: ReconciliationCheck[] = [
      {
        name: 'debits_equal_credits',
        ok: debits === credits,
        detail: `Debits ${debits} paise, credits ${credits} paise.`,
      },
      {
        name: 'accounting_equation',
        ok: assets + expenses === liabilities + revenue,
        detail: `Assets ${assets} + expenses ${expenses} vs liabilities ${liabilities} + revenue ${revenue}.`,
      },
      {
        name: 'no_negative_customer_balances',
        ok: negatives.length === 0,
        detail:
          negatives.length === 0
            ? 'All wallets and advances are zero or positive.'
            : `Negative: ${negatives.map((n) => n.code).join(', ')}`,
      },
    ];

    return {
      period: { from, to },
      generatedAt: this.clock.now().toISOString(),
      movements,
      totals: {
        advancesReceivedPaise: moved('advance_paid')?.totalPaise ?? 0,
        refundsToSourcePaise: moved('refund_to_source')?.totalPaise ?? 0,
        cookPayoutsPaise: moved('cook_payout')?.totalPaise ?? 0,
        commissionEarnedPaise: toPaise(commissionRows[0]?.net ?? 0n),
        mealsDelivered: moved('meal_delivered')?.entries ?? 0,
      },
      closingBalances: {
        gatewayClearingPaise: closing('gateway_clearing'),
        customerAdvancePaise: closing('customer_advance'),
        customerWalletPaise: closing('customer_wallet'),
        cookPayablePaise: closing('cook_payable'),
        riderPayablePaise: closing('rider_payable'),
        commissionRevenuePaise: closing('commission_revenue'),
      },
      checks,
    };
  }
}
