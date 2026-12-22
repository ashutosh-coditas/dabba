import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { AuditService } from '..';

describe('AuditService (database)', () => {
  let t: TestApp;
  let audit: AuditService;

  beforeAll(async () => {
    t = await createTestApp();
    audit = t.module.get(AuditService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  it('records who did what and why', async () => {
    await audit.record({
      actor: 'ops-7',
      action: 'order.reassigned',
      entityType: 'meal_order',
      entityId: 'mo-1',
      reason: 'Cook unwell',
      before: { cook: 'a' },
      after: { cook: 'b' },
    });
    const rows = await t.prisma.auditLog.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ actor: 'ops-7', reason: 'Cook unwell', after: { cook: 'b' } });
  });

  it('cannot be edited or deleted (append-only)', async () => {
    await audit.record({ actor: 'a', action: 'x', entityType: 'e', entityId: '1' });
    await expect(t.prisma.auditLog.updateMany({ data: { actor: 'someone-else' } })).rejects.toThrow(
      /append-only/,
    );
    await expect(t.prisma.auditLog.deleteMany()).rejects.toThrow(/append-only/);
    expect(await t.prisma.auditLog.count()).toBe(1);
  });

  it('rolls back with the surrounding transaction', async () => {
    await expect(
      t.prisma.$transaction(async (tx) => {
        await audit.record({ actor: 'a', action: 'x', entityType: 'e', entityId: '1' }, tx);
        throw new Error('abort');
      }),
    ).rejects.toThrow('abort');
    expect(await t.prisma.auditLog.count()).toBe(0);
  });
});
