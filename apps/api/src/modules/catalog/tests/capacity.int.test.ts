import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer } from '../../../../test/auth-helpers';
import { makeArea, makeCook, type TestCook } from '../../../../test/catalog-helpers';
import { SettingsService } from '@modules/platform';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { CapacityService } from '../application/capacity.service';
import { CookService } from '../application/cook.service';
import { CookCapacityMax } from '../domain/catalog-settings';

const START = '2026-12-22T05:30:00.000Z';
const DAY = '2026-12-23';

describe('Cook capacity (CAT-002, BR-011)', () => {
  let t: TestApp;
  let http: Server;
  let capacity: CapacityService;
  let cook: TestCook;

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
    capacity = t.module.get(CapacityService);
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.clock.set(START);
    const area = await makeArea(t);
    cook = await makeCook(t, { areaIds: [area.id], dailyCapacity: 10 });
  });

  const put = (date: string, value: number) =>
    request(http)
      .put(`/v1/cook/capacity/${date}`)
      .set(...bearer(cook))
      .send({ capacity: value });

  it('a day without an override uses the standard capacity', async () => {
    const view = await capacity.forDate(cook.cookId, DAY);
    expect(view).toEqual({ serviceDate: DAY, capacity: 10, reserved: 0, spotsLeft: 10 });
  });

  it('the cook sets capacity for one day, from 0 up to the platform maximum', async () => {
    expect((await put(DAY, 4)).body).toMatchObject({ capacity: 4, spotsLeft: 4 });
    expect((await put(DAY, 40)).body.capacity).toBe(40);
    expect((await put(DAY, 0)).body).toMatchObject({ capacity: 0, spotsLeft: 0 }); // a day off

    const tooMany = await put(DAY, 41);
    expect(tooMany.status).toBe(400);
    expect(tooMany.body.error.code).toBe('invalid_capacity');
    expect((await put(DAY, -1)).status).toBe(400);
    expect((await put(DAY, 2.5)).status).toBe(400);

    // Other days keep the standard capacity.
    const other = await request(http)
      .get('/v1/cook/capacity?from=2026-12-23&to=2026-12-25')
      .set(...bearer(cook));
    expect(other.body.map((d: { capacity: number }) => d.capacity)).toEqual([0, 10, 10]);
  });

  it('the platform maximum is a setting, not code', async () => {
    await t.module.get(SettingsService).set(CookCapacityMax, 12, { actor: 'test', reason: 'Test' });
    expect((await put(DAY, 13)).status).toBe(400);
    expect((await put(DAY, 12)).status).toBe(200);
  });

  it('cannot set capacity for a past day', async () => {
    const res = await put('2026-12-21', 5);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('date_in_past');
  });

  it('places are taken and given back one at a time', async () => {
    await capacity.reserve(cook.cookId, DAY);
    await capacity.reserve(cook.cookId, DAY, 3);
    expect(await capacity.forDate(cook.cookId, DAY)).toMatchObject({ reserved: 4, spotsLeft: 6 });
    await capacity.release(cook.cookId, DAY, 2);
    expect(await capacity.forDate(cook.cookId, DAY)).toMatchObject({ reserved: 2, spotsLeft: 8 });
  });

  it('a full cook refuses another order; each day is separate', async () => {
    await put(DAY, 2);
    await capacity.reserve(cook.cookId, DAY, 2);
    await expect(capacity.reserve(cook.cookId, DAY)).rejects.toMatchObject({ code: 'cook_full' });
    await expect(capacity.reserve(cook.cookId, '2026-12-24')).resolves.toMatchObject({
      reserved: 1,
    });
  });

  it('cannot give back more than was taken', async () => {
    await capacity.reserve(cook.cookId, DAY);
    await expect(capacity.release(cook.cookId, DAY, 2)).rejects.toMatchObject({
      code: 'release_exceeds_reserved',
    });
    await expect(capacity.release(cook.cookId, '2026-12-30')).rejects.toMatchObject({
      code: 'release_exceeds_reserved',
    });
  });

  it('capacity cannot be cut below places already taken', async () => {
    await capacity.reserve(cook.cookId, DAY, 5);
    const res = await put(DAY, 4);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('capacity_below_reserved');
    expect((await put(DAY, 5)).status).toBe(200);
  });

  it('never oversells under heavy concurrency: 50 attempts on 10 places give exactly 10', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 50 }, () => capacity.reserve(cook.cookId, DAY)),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(10);
    const rejected = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    expect(rejected).toHaveLength(40);
    expect(rejected.every((r) => (r.reason as { code?: string }).code === 'cook_full')).toBe(true);
    expect(await capacity.forDate(cook.cookId, DAY)).toMatchObject({ reserved: 10, spotsLeft: 0 });
  });

  it('concurrent reserve and release keep the count consistent', async () => {
    await capacity.reserve(cook.cookId, DAY, 5);
    await Promise.all([
      ...Array.from({ length: 5 }, () => capacity.reserve(cook.cookId, DAY)),
      ...Array.from({ length: 5 }, () => capacity.release(cook.cookId, DAY)),
    ]);
    expect(await capacity.forDate(cook.cookId, DAY)).toMatchObject({ reserved: 5 });
  });

  it('pending and suspended cooks take no orders', async () => {
    const area = await makeArea(t, 'Baner');
    const pending = await makeCook(t, { areaIds: [area.id], status: 'pending', name: 'Pending' });
    await expect(capacity.reserve(pending.cookId, DAY)).rejects.toMatchObject({
      code: 'cook_not_active',
    });

    await t.module
      .get(CookService)
      .setStatus(cook.cookId, 'suspended', { actor: 'test', reason: 'test' });
    await expect(capacity.reserve(cook.cookId, DAY)).rejects.toMatchObject({
      code: 'cook_not_active',
    });
  });

  it('rejects bad input', async () => {
    await expect(capacity.reserve(cook.cookId, 'tomorrow')).rejects.toMatchObject({
      code: 'invalid_date',
    });
    await expect(capacity.reserve(cook.cookId, DAY, 0)).rejects.toMatchObject({
      code: 'invalid_count',
    });
    await expect(capacity.reserve(cook.cookId, DAY, 1.5)).rejects.toMatchObject({
      code: 'invalid_count',
    });
    await expect(
      capacity.reserve('00000000-0000-4000-8000-000000000000', DAY),
    ).rejects.toMatchObject({ code: 'cook_not_found' });
  });

  it('the range view is capped', async () => {
    const res = await request(http)
      .get('/v1/cook/capacity?from=2026-12-01&to=2027-03-01')
      .set(...bearer(cook));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('invalid_period');
  });

  it('the database itself refuses an oversold day', async () => {
    await expect(
      t.prisma.cookCapacityDay.create({
        data: { cookId: cook.cookId, serviceDate: new Date(DAY), capacity: 3, reserved: 4 },
      }),
    ).rejects.toThrow();
  });
});
