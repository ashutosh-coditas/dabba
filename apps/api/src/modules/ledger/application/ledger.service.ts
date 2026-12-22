import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import {
  AuditService,
  Clock,
  hashPayload,
  SettingsService,
  type AuditEntry,
} from '@modules/platform';
import { ACCOUNT_KINDS, accountCode, parseAccountCode, type AccountRef } from '../domain/accounts';
import {
  eventKey,
  toPostingLines,
  type Direction,
  type LedgerEvent,
  type PostingLine,
} from '../domain/ledger-event';
import { CommissionRateBps } from '../domain/ledger-settings';
import { assertPositivePaise } from '../domain/money';

export interface PostRequest {
  eventType: string;
  /** A retry with the same key has no effect (LED-002). */
  idempotencyKey: string;
  occurredAt: Date;
  lines: PostingLine[];
  description?: string;
  reference?: { type: string; id: string };
  actor: string;
  /** Required for reversals and manual adjustments. */
  reason?: string;
}

export interface PostedEntry {
  entryId: string;
  eventType: string;
  idempotencyKey: string;
  /** True when this call found an existing entry instead of creating one. */
  replayed: boolean;
}

interface NormalisedLine {
  code: string;
  ref: AccountRef;
  direction: Direction;
  amountPaise: number;
}

interface InternalOptions {
  reversesEntryId?: string;
  audit?: AuditEntry;
}

/**
 * The only way money is written. Each call records one balanced, append-only entry.
 * Other modules call `record(event)`; they never touch the ledger tables.
 */
@Injectable()
export class LedgerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly audit: AuditService,
    private readonly clock: Clock,
  ) {}

  /** Records a known business event (advance paid, meal delivered, ...). Idempotent. */
  async record(event: LedgerEvent, actor = 'system'): Promise<PostedEntry> {
    const commissionRateBps = await this.settings.get(CommissionRateBps);
    return this.post({
      eventType: event.type,
      idempotencyKey: eventKey(event),
      occurredAt: event.occurredAt,
      lines: toPostingLines(event, { commissionRateBps }),
      reference: { type: event.type, id: event.reference },
      actor,
    });
  }

  /** Records a balanced entry of arbitrary lines. Prefer `record` for known events. */
  async post(request: PostRequest): Promise<PostedEntry> {
    return this.postInternal(request, {});
  }

  /** Corrects a mistake with an opposite entry. The original is never changed (LED-007). */
  async reverse(
    entryId: string,
    options: { reason: string; actor: string; idempotencyKey?: string },
  ): Promise<PostedEntry> {
    const reason = options.reason.trim();
    if (!reason) throw new AppError('reason_required', 'A reason is required to reverse an entry.');

    const original = await this.prisma.journalEntry.findUnique({
      where: { id: entryId },
      include: { lines: { include: { account: true }, orderBy: { lineNo: 'asc' } } },
    });
    if (!original) {
      throw new AppError('entry_not_found', 'No such ledger entry.', HttpStatus.NOT_FOUND);
    }

    const lines: PostingLine[] = original.lines.map((line) => ({
      account: parseAccountCode(line.account.code),
      direction: line.direction === 'debit' ? 'credit' : 'debit',
      amountPaise: Number(line.amountPaise),
    }));

    return this.postInternal(
      {
        eventType: 'reversal',
        idempotencyKey: options.idempotencyKey ?? `reversal:${entryId}`,
        occurredAt: this.clock.now(),
        lines,
        description: `Reversal of ${original.eventType} ${original.idempotencyKey}`,
        reference: { type: 'journal_entry', id: entryId },
        actor: options.actor,
        reason,
      },
      {
        reversesEntryId: entryId,
        audit: {
          actor: options.actor,
          action: 'ledger.entry_reversed',
          entityType: 'journal_entry',
          entityId: entryId,
          reason,
        },
      },
    );
  }

  /** A manual correction by finance. Needs a reason and is audited (LED-007). */
  async adjust(
    request: Omit<PostRequest, 'eventType' | 'reason'> & { reason: string },
  ): Promise<PostedEntry> {
    const reason = request.reason.trim();
    if (!reason) {
      throw new AppError('reason_required', 'A reason is required for a manual adjustment.');
    }
    return this.postInternal(
      { ...request, eventType: 'manual_adjustment', reason },
      {
        audit: {
          actor: request.actor,
          action: 'ledger.manual_adjustment',
          entityType: 'journal_entry',
          entityId: request.idempotencyKey,
          reason,
        },
      },
    );
  }

  private async postInternal(request: PostRequest, options: InternalOptions): Promise<PostedEntry> {
    if (!request.idempotencyKey.trim()) {
      throw new AppError('invalid_idempotency_key', 'An idempotency key is required.');
    }
    const lines = this.validate(request.lines);
    const requestHash = hashPayload({
      eventType: request.eventType,
      occurredAt: request.occurredAt.toISOString(),
      description: request.description ?? null,
      reference: request.reference ?? null,
      reason: request.reason ?? null,
      reverses: options.reversesEntryId ?? null,
      lines: lines.map((line) => [line.code, line.direction, line.amountPaise]),
    });

    const existing = await this.findByKey(request.idempotencyKey);
    if (existing) return this.replay(existing, requestHash);

    try {
      return await this.prisma.$transaction((tx) =>
        this.insert(tx, request, lines, requestHash, options),
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        // Either a concurrent call used the same key, or this entry was already reversed.
        const raced = await this.findByKey(request.idempotencyKey);
        if (raced) return this.replay(raced, requestHash);
        if (options.reversesEntryId) {
          throw new AppError(
            'already_reversed',
            'This entry has already been reversed.',
            HttpStatus.CONFLICT,
          );
        }
      }
      throw error;
    }
  }

  /** Checks a request is well formed and balanced before touching the database. */
  private validate(lines: PostingLine[]): NormalisedLine[] {
    if (lines.length < 2) {
      throw new AppError('invalid_entry', 'An entry needs at least two lines.');
    }
    const normalised = lines.map((line) => {
      assertPositivePaise(line.amountPaise, 'line amount');
      return {
        code: accountCode(line.account),
        ref: line.account,
        direction: line.direction,
        amountPaise: line.amountPaise,
      };
    });
    const total = (direction: Direction): number =>
      normalised
        .filter((line) => line.direction === direction)
        .reduce((sum, line) => sum + line.amountPaise, 0);
    const debits = total('debit');
    const credits = total('credit');
    if (debits !== credits) {
      throw new AppError(
        'unbalanced_entry',
        `Debits (${debits}) must equal credits (${credits}).`,
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    return normalised;
  }

  private async findByKey(key: string) {
    return this.prisma.journalEntry.findUnique({ where: { idempotencyKey: key } });
  }

  private replay(
    existing: { id: string; eventType: string; idempotencyKey: string; requestHash: string },
    requestHash: string,
  ): PostedEntry {
    if (existing.requestHash !== requestHash) {
      throw new AppError(
        'idempotency_key_reused',
        'This idempotency key was already used with a different entry.',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    return {
      entryId: existing.id,
      eventType: existing.eventType,
      idempotencyKey: existing.idempotencyKey,
      replayed: true,
    };
  }

  private async insert(
    tx: Prisma.TransactionClient,
    request: PostRequest,
    lines: NormalisedLine[],
    requestHash: string,
    options: InternalOptions,
  ): Promise<PostedEntry> {
    // Make sure every account exists, then lock them (in a fixed order, so two postings can
    // never deadlock) so balance checks and the insert are one atomic step per account.
    const uniqueRefs = new Map(lines.map((line) => [line.code, line.ref]));
    await tx.ledgerAccount.createMany({
      data: [...uniqueRefs.entries()].map(([code, ref]) => ({
        code,
        kind: ref.kind,
        type: ACCOUNT_KINDS[ref.kind].type,
        ownerId: ref.ownerId ?? null,
        nonNegative: ACCOUNT_KINDS[ref.kind].nonNegative,
      })),
      skipDuplicates: true,
    });
    const accounts = await tx.ledgerAccount.findMany({
      where: { code: { in: [...uniqueRefs.keys()] } },
    });
    const accountByCode = new Map(accounts.map((account) => [account.code, account]));
    const ids = accounts.map((account) => account.id);
    await tx.$queryRaw`SELECT id FROM ledger_account
      WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
      ORDER BY id FOR UPDATE`;

    const entry = await tx.journalEntry.create({
      data: {
        eventType: request.eventType,
        idempotencyKey: request.idempotencyKey,
        requestHash,
        occurredAt: request.occurredAt,
        description: request.description ?? null,
        referenceType: request.reference?.type ?? null,
        referenceId: request.reference?.id ?? null,
        actor: request.actor,
        reason: request.reason ?? null,
        reversesEntryId: options.reversesEntryId ?? null,
        lines: {
          create: lines.map((line, index) => {
            const account = accountByCode.get(line.code);
            if (!account) throw new Error(`Account missing after creation: ${line.code}`);
            return {
              accountId: account.id,
              direction: line.direction,
              amountPaise: BigInt(line.amountPaise),
              lineNo: index + 1,
            };
          }),
        },
      },
    });

    await this.assertNoNegativeBalances(
      tx,
      accounts.filter((account) => account.nonNegative),
    );

    if (options.audit) await this.audit.record(options.audit, tx);

    return {
      entryId: entry.id,
      eventType: entry.eventType,
      idempotencyKey: entry.idempotencyKey,
      replayed: false,
    };
  }

  /** Wallets and advances can never go below zero (invariant 5). */
  private async assertNoNegativeBalances(
    tx: Prisma.TransactionClient,
    accounts: { id: string; code: string; type: 'asset' | 'liability' | 'revenue' | 'expense' }[],
  ): Promise<void> {
    if (accounts.length === 0) return;
    const rows = await tx.$queryRaw<{ id: string; net_debit: bigint }[]>`
      SELECT account_id AS id,
             COALESCE(SUM(CASE WHEN direction = 'debit' THEN amount_paise ELSE -amount_paise END), 0)::bigint AS net_debit
      FROM journal_line
      WHERE account_id IN (${Prisma.join(accounts.map((account) => Prisma.sql`${account.id}::uuid`))})
      GROUP BY account_id`;
    const netById = new Map(rows.map((row) => [row.id, Number(row.net_debit)]));
    for (const account of accounts) {
      const netDebit = netById.get(account.id) ?? 0;
      const balance = account.type === 'asset' || account.type === 'expense' ? netDebit : -netDebit;
      if (balance < 0) {
        throw new AppError(
          'insufficient_balance',
          `Account ${account.code} cannot go below zero.`,
          HttpStatus.CONFLICT,
          { account: account.code },
        );
      }
    }
  }
}
