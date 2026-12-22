import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { AppError } from '../../../shared/errors/app-error';
import { CutoffHoursBeforeWindow, SettingsService } from '..';

describe('SettingsService (database)', () => {
  let t: TestApp;
  let settings: SettingsService;

  beforeAll(async () => {
    t = await createTestApp();
    settings = t.module.get(SettingsService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.clock.set('2026-12-22T05:30:00.000Z');
  });

  it('returns the default until a value is recorded', async () => {
    expect(await settings.get(CutoffHoursBeforeWindow)).toBe(12);
  });

  it('returns a recorded value and writes an audit entry', async () => {
    await settings.set(CutoffHoursBeforeWindow, 10, { reason: 'Client decision', actor: 'ops-1' });
    expect(await settings.get(CutoffHoursBeforeWindow)).toBe(10);

    const audit = await t.prisma.auditLog.findMany({
      where: { entityId: 'order.cutoff_hours_before_window' },
    });
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({
      actor: 'ops-1',
      action: 'setting.changed',
      reason: 'Client decision',
      before: 12,
      after: 10,
    });
  });

  it('applies the value in force at a given time (history and effective dates)', async () => {
    await settings.set(CutoffHoursBeforeWindow, 10, {
      reason: 'first',
      actor: 'ops-1',
      effectiveFrom: new Date('2026-12-01T00:00:00.000Z'),
    });
    await settings.set(CutoffHoursBeforeWindow, 8, {
      reason: 'second',
      actor: 'ops-1',
      effectiveFrom: new Date('2027-01-01T00:00:00.000Z'),
    });

    expect(await settings.get(CutoffHoursBeforeWindow, new Date('2026-11-30T00:00:00.000Z'))).toBe(
      12,
    );
    expect(await settings.get(CutoffHoursBeforeWindow, new Date('2026-12-15T00:00:00.000Z'))).toBe(
      10,
    );
    expect(await settings.get(CutoffHoursBeforeWindow, new Date('2027-01-01T00:00:00.000Z'))).toBe(
      8,
    );
    // "now" in the test is 2026-12-22: the first change applies, the future one does not yet.
    expect(await settings.get(CutoffHoursBeforeWindow)).toBe(10);

    const history = await settings.history('order.cutoff_hours_before_window');
    expect(history.map((item) => item.value)).toEqual([8, 10]);
  });

  it('rejects a value that fails validation', async () => {
    await expect(
      settings.set(CutoffHoursBeforeWindow, -3, { reason: 'bad', actor: 'ops-1' }),
    ).rejects.toThrow();
    expect(await t.prisma.setting.count()).toBe(0);
  });

  it('requires a reason', async () => {
    await expect(
      settings.set(CutoffHoursBeforeWindow, 9, { reason: '  ', actor: 'ops-1' }),
    ).rejects.toMatchObject({ code: 'reason_required' });
  });

  it('rejects a second value for the same effective time', async () => {
    const effectiveFrom = new Date('2026-12-30T00:00:00.000Z');
    await settings.set(CutoffHoursBeforeWindow, 9, { reason: 'a', actor: 'x', effectiveFrom });
    await expect(
      settings.set(CutoffHoursBeforeWindow, 7, { reason: 'b', actor: 'x', effectiveFrom }),
    ).rejects.toMatchObject({ code: 'setting_conflict' });
  });

  it('never lets history be edited or deleted', async () => {
    await settings.set(CutoffHoursBeforeWindow, 10, { reason: 'a', actor: 'x' });
    await expect(t.prisma.setting.deleteMany()).rejects.toThrow(/append-only/);
    await expect(t.prisma.setting.updateMany({ data: { reason: 'edited' } })).rejects.toThrow(
      /append-only/,
    );
  });

  it('reports unknown settings clearly', async () => {
    await expect(settings.history('nope.nothing')).rejects.toBeInstanceOf(AppError);
  });

  it('lists every registered setting with its source', async () => {
    await settings.set(CutoffHoursBeforeWindow, 10, { reason: 'a', actor: 'x' });
    const all = await settings.snapshot();
    const cutoff = all.find((item) => item.key === 'order.cutoff_hours_before_window');
    expect(cutoff).toMatchObject({ value: 10, source: 'recorded' });
    expect(all.find((item) => item.key === 'delivery.window_start')).toMatchObject({
      value: '12:00',
      source: 'default',
    });
  });
});
