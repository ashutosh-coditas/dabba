import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { CalendarService, SettingsService, WorkingDays } from '..';

describe('CalendarService (database)', () => {
  let t: TestApp;
  let calendar: CalendarService;
  let settings: SettingsService;

  beforeAll(async () => {
    t = await createTestApp();
    calendar = t.module.get(CalendarService);
    settings = t.module.get(SettingsService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  it('treats Monday to Friday as working days by default', async () => {
    expect(await calendar.isWorkingDay('2026-12-21')).toBe(true); // Monday
    expect(await calendar.isWorkingDay('2026-12-25')).toBe(true); // Friday
    expect(await calendar.isWorkingDay('2026-12-26')).toBe(false); // Saturday
    expect(await calendar.isWorkingDay('2026-12-27')).toBe(false); // Sunday
  });

  it('excludes holidays', async () => {
    await calendar.addHoliday('2026-12-24', 'Test holiday', 'ops-1');
    expect(await calendar.isWorkingDay('2026-12-24')).toBe(false);
    expect(await calendar.isWorkingDay('2026-12-23')).toBe(true);
  });

  it('finds the next working day, skipping weekends and holidays', async () => {
    await calendar.addHoliday('2026-12-28', 'Test holiday', 'ops-1'); // the Monday
    expect(await calendar.nextWorkingDay('2026-12-25')).toBe('2026-12-29'); // Fri -> Tue
    expect(await calendar.nextWorkingDay('2026-12-22')).toBe('2026-12-23');
  });

  it('follows the working-days setting', async () => {
    await settings.set(WorkingDays, ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], {
      reason: 'Saturday service',
      actor: 'ops-1',
    });
    expect(await calendar.isWorkingDay('2026-12-26')).toBe(true);
    expect(await calendar.isWorkingDay('2026-12-27')).toBe(false);
  });

  it('audits holiday changes and rejects bad dates', async () => {
    await calendar.addHoliday('2026-12-24', 'Test holiday', 'ops-1');
    expect(await t.prisma.auditLog.count({ where: { action: 'holiday.added' } })).toBe(1);
    await expect(calendar.addHoliday('2026-02-30', 'Nope', 'ops-1')).rejects.toMatchObject({
      code: 'invalid_date',
    });
  });
});
