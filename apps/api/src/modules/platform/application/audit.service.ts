import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';

export interface AuditEntry {
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  reason?: string;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
  requestId?: string;
}

type Db = PrismaService | Prisma.TransactionClient;

/** Writes the append-only audit log. Pass `tx` to record inside the caller's transaction. */
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: AuditEntry, tx?: Db): Promise<void> {
    const db = tx ?? this.prisma;
    await db.auditLog.create({
      data: {
        actor: entry.actor,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        reason: entry.reason ?? null,
        before: entry.before,
        after: entry.after,
        requestId: entry.requestId ?? null,
      },
    });
  }
}
