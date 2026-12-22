import { createHash } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { Clock } from '../domain/clock';

const STALE_AFTER_MS = 60_000;

/** A stable hash of a request payload (key order does not matter). */
export function hashPayload(payload: unknown): string {
  return createHash('sha256').update(stableStringify(payload)).digest('hex');
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`);
  return `{${entries.join(',')}}`;
}

/**
 * Runs an operation at most once per (scope, key). A retry with the same key and payload
 * returns the stored result; the same key with a different payload is an error.
 * Results must be JSON-serialisable (they are stored as JSON).
 */
@Injectable()
export class IdempotencyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
  ) {}

  async execute<T>(
    scope: string,
    key: string,
    requestHash: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    const claimed = await this.claim(scope, key, requestHash);
    if (!claimed.owner) return claimed.result as T;

    try {
      const result = await operation();
      await this.prisma.idempotencyRecord.update({
        where: { scope_key: { scope, key } },
        data: {
          status: 'completed',
          response: result === undefined ? Prisma.JsonNull : (result as Prisma.InputJsonValue),
          completedAt: this.clock.now(),
        },
      });
      return result;
    } catch (error) {
      // Let a retry run the operation again.
      await this.prisma.idempotencyRecord
        .delete({ where: { scope_key: { scope, key } } })
        .catch(() => undefined);
      throw error;
    }
  }

  private async claim(
    scope: string,
    key: string,
    requestHash: string,
    retried = false,
  ): Promise<{ owner: true } | { owner: false; result: unknown }> {
    try {
      await this.prisma.idempotencyRecord.create({
        data: { scope, key, requestHash, status: 'in_progress' },
      });
      return { owner: true };
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
        throw error;
      }
    }

    const existing = await this.prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope, key } },
    });
    if (!existing) return this.claim(scope, key, requestHash, retried);

    if (existing.requestHash !== requestHash) {
      throw new AppError(
        'idempotency_key_reused',
        'This idempotency key was already used with a different request.',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    if (existing.status === 'completed') return { owner: false, result: existing.response };

    const age = this.clock.now().getTime() - existing.createdAt.getTime();
    if (age > STALE_AFTER_MS && !retried) {
      await this.prisma.idempotencyRecord.deleteMany({
        where: { id: existing.id, status: 'in_progress' },
      });
      return this.claim(scope, key, requestHash, true);
    }
    throw new AppError(
      'idempotency_in_progress',
      'The same request is still being processed. Retry shortly.',
      HttpStatus.CONFLICT,
    );
  }
}
