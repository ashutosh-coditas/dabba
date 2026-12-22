import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer, signInAs, type TestUser } from '../../../../test/auth-helpers';
import { makeArea, makeCook, type TestCook } from '../../../../test/catalog-helpers';
import { CalendarService } from '@modules/platform';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';
import { ALLERGENS } from '../domain/diet';

const START = '2026-12-22T05:30:00.000Z'; // Tuesday 22 December 2026, 11:00 IST
const THIS_WEEK = '2026-12-21';
const NEXT_WEEK = '2026-12-28';

describe('Dishes and weekly menus (CAT-001, CAT-003)', () => {
  let t: TestApp;
  let http: Server;
  let cook: TestCook;
  let customer: TestUser;

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
  });
  afterAll(async () => {
    await t.app.close();
  });
  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.clock.set(START);
    const area = await makeArea(t);
    cook = await makeCook(t, { areaIds: [area.id] });
    customer = await signInAs(t, 'customer');
  });

  const newDish = (overrides: Record<string, unknown> = {}) =>
    request(http)
      .post('/v1/cook/dishes')
      .set(...bearer(cook))
      .send({
        name: 'Dal tadka thali',
        diet: 'veg',
        allergens: ['milk'],
        pricePaise: 9000,
        ...overrides,
      });

  describe('dishes', () => {
    it('a cook creates dishes with her own price, diet and allergens', async () => {
      const res = await newDish({ allergens: ['soy', 'peanut', 'soy'], noOnionGarlic: true });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        name: 'Dal tadka thali',
        diet: 'veg',
        noOnionGarlic: true,
        allergens: ['peanut', 'soy'], // sorted and de-duplicated
        pricePaise: 9000,
        isActive: true,
      });
    });

    it('validates price, diet and allergens', async () => {
      for (const price of [0, -100, 90.5, 100_001]) {
        const res = await newDish({ pricePaise: price });
        expect(res.status).toBe(400);
      }
      expect((await newDish({ pricePaise: 100_001 })).body.error.code).toBe('invalid_price');
      expect((await newDish({ diet: 'keto' })).status).toBe(400);
      expect((await newDish({ allergens: ['gold'] })).status).toBe(400);
      expect((await newDish({ name: '  ' })).status).toBe(400);
    });

    it('the database accepts every allergen in the domain list and refuses others', async () => {
      const res = await newDish({ allergens: [...ALLERGENS] });
      expect(res.status).toBe(201);
      await expect(
        t.prisma.dish.create({
          data: {
            cookId: cook.cookId,
            name: 'X',
            diet: 'veg',
            allergens: ['gold'],
            pricePaise: 100,
          },
        }),
      ).rejects.toThrow();
      await expect(
        t.prisma.dish.create({
          data: { cookId: cook.cookId, name: 'X', diet: 'veg', allergens: [], pricePaise: 0 },
        }),
      ).rejects.toThrow();
    });

    it('edits and archives; archived dishes drop out of the default list', async () => {
      const { body: dish } = await newDish();
      const edited = await request(http)
        .patch(`/v1/cook/dishes/${dish.id}`)
        .set(...bearer(cook))
        .send({ pricePaise: 9500, allergens: [] });
      expect(edited.body).toMatchObject({ pricePaise: 9500, allergens: [] });

      await request(http)
        .patch(`/v1/cook/dishes/${dish.id}`)
        .set(...bearer(cook))
        .send({ isActive: false });
      const active = await request(http)
        .get('/v1/cook/dishes')
        .set(...bearer(cook));
      expect(active.body).toEqual([]);
      const all = await request(http)
        .get('/v1/cook/dishes?includeInactive=true')
        .set(...bearer(cook));
      expect(all.body).toHaveLength(1);
    });

    it("a cook cannot see or edit another cook's dish", async () => {
      const area = await makeArea(t, 'Baner');
      const other = await makeCook(t, { areaIds: [area.id], name: 'Other' });
      const { body: dish } = await newDish();
      const res = await request(http)
        .patch(`/v1/cook/dishes/${dish.id}`)
        .set(...bearer(other))
        .send({ pricePaise: 1 });
      expect(res.status).toBe(404);
      const list = await request(http)
        .get('/v1/cook/dishes')
        .set(...bearer(other));
      expect(list.body).toEqual([]);
    });

    it('is closed to everyone but cooks', async () => {
      for (const user of [customer, await signInAs(t, 'ops')]) {
        const res = await request(http)
          .get('/v1/cook/dishes')
          .set(...bearer(user));
        expect(res.status).toBe(403);
      }
    });
  });

  describe('menus', () => {
    async function dishId(overrides: Record<string, unknown> = {}): Promise<string> {
      return (await newDish(overrides)).body.id;
    }
    const save = (week: string, items: { serviceDate: string; dishId: string }[], user = cook) =>
      request(http)
        .put(`/v1/cook/menus/${week}`)
        .set(...bearer(user))
        .send({ items });
    const publish = (week: string, user = cook) =>
      request(http)
        .post(`/v1/cook/menus/${week}/publish`)
        .set(...bearer(user));

    it('builds a draft, publishes it, and customers then see it with allergens and prices', async () => {
      const dal = await dishId();
      const paneer = await dishId({
        name: 'Paneer thali',
        allergens: ['milk', 'tree_nut'],
        pricePaise: 11000,
      });
      const draft = await save(THIS_WEEK, [
        { serviceDate: '2026-12-23', dishId: dal },
        { serviceDate: '2026-12-24', dishId: paneer },
      ]);
      expect(draft.status).toBe(200);
      expect(draft.body).toMatchObject({ weekStart: THIS_WEEK, status: 'draft' });
      expect(draft.body.items).toHaveLength(2);

      // Not visible to customers while a draft.
      const before = await request(http)
        .get(`/v1/catalog/cooks/${cook.cookId}/menu?weekStart=${THIS_WEEK}`)
        .set(...bearer(customer));
      expect(before.body).toMatchObject({ status: 'none', items: [] });

      const published = await publish(THIS_WEEK);
      expect(published.status).toBe(200);
      expect(published.body.status).toBe('published');
      expect(published.body.publishedAt).toBe(START);

      const seen = await request(http)
        .get(`/v1/catalog/cooks/${cook.cookId}/menu?weekStart=${THIS_WEEK}`)
        .set(...bearer(customer));
      expect(seen.status).toBe(200);
      expect(seen.body.items).toEqual([
        expect.objectContaining({
          serviceDate: '2026-12-23',
          name: 'Dal tadka thali',
          allergens: ['milk'],
          pricePaise: 9000,
        }),
        expect.objectContaining({
          serviceDate: '2026-12-24',
          name: 'Paneer thali',
          allergens: ['milk', 'tree_nut'],
          pricePaise: 11000,
        }),
      ]);
    });

    it('replacing the draft replaces the items', async () => {
      const dal = await dishId();
      await save(THIS_WEEK, [
        { serviceDate: '2026-12-23', dishId: dal },
        { serviceDate: '2026-12-24', dishId: dal },
      ]);
      const again = await save(THIS_WEEK, [{ serviceDate: '2026-12-25', dishId: dal }]);
      expect(again.body.items.map((i: { serviceDate: string }) => i.serviceDate)).toEqual([
        '2026-12-25',
      ]);
    });

    it('rejects bad weeks and dates', async () => {
      const dal = await dishId();
      const notMonday = await save('2026-12-22', [{ serviceDate: '2026-12-23', dishId: dal }]);
      expect(notMonday.body.error.code).toBe('invalid_week');

      const past = await save('2026-12-14', [{ serviceDate: '2026-12-15', dishId: dal }]);
      expect(past.body.error.code).toBe('week_in_past');

      const outside = await save(THIS_WEEK, [{ serviceDate: '2026-12-29', dishId: dal }]);
      expect(outside.body.error.code).toBe('date_outside_week');

      const yesterday = await save(THIS_WEEK, [{ serviceDate: '2026-12-21', dishId: dal }]);
      expect(yesterday.body.error.code).toBe('date_in_past');

      const saturday = await save(THIS_WEEK, [{ serviceDate: '2026-12-26', dishId: dal }]);
      expect(saturday.body.error.code).toBe('not_a_working_day');

      const twice = await save(THIS_WEEK, [
        { serviceDate: '2026-12-23', dishId: dal },
        { serviceDate: '2026-12-23', dishId: dal },
      ]);
      expect(twice.body.error.code).toBe('duplicate_date');
    });

    it('today is allowed, and the boundary moves with the clock', async () => {
      const dal = await dishId();
      const today = await save(THIS_WEEK, [{ serviceDate: '2026-12-22', dishId: dal }]);
      expect(today.status).toBe(200);
      // 11:30 pm IST on the 22nd is still the 22nd; 00:00 IST on the 23rd is not.
      t.clock.set('2026-12-22T18:29:00.000Z');
      expect((await save(THIS_WEEK, [{ serviceDate: '2026-12-22', dishId: dal }])).status).toBe(
        200,
      );
      t.clock.set('2026-12-22T18:30:00.000Z');
      expect(
        (await save(THIS_WEEK, [{ serviceDate: '2026-12-22', dishId: dal }])).body.error.code,
      ).toBe('date_in_past');
    });

    it('a holiday is not a delivery day', async () => {
      await t.module.get(CalendarService).addHoliday('2026-12-25', 'Christmas', 'test');
      const dal = await dishId();
      const res = await save(THIS_WEEK, [{ serviceDate: '2026-12-25', dishId: dal }]);
      expect(res.body.error.code).toBe('not_a_working_day');
    });

    it("only the cook's own, active dishes can be used", async () => {
      const area = await makeArea(t, 'Baner');
      const other = await makeCook(t, { areaIds: [area.id], name: 'Other' });
      const theirs = (
        await request(http)
          .post('/v1/cook/dishes')
          .set(...bearer(other))
          .send({ name: 'Theirs', diet: 'veg', allergens: [], pricePaise: 5000 })
      ).body.id;
      const res = await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: theirs }]);
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('dish_not_found');

      const mine = await dishId();
      await request(http)
        .patch(`/v1/cook/dishes/${mine}`)
        .set(...bearer(cook))
        .send({ isActive: false });
      const archived = await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: mine }]);
      expect(archived.body.error.code).toBe('dish_not_found');
    });

    it('publishes what the dish says now, so a price change before publishing is picked up', async () => {
      const dal = await dishId();
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: dal }]);
      await request(http)
        .patch(`/v1/cook/dishes/${dal}`)
        .set(...bearer(cook))
        .send({ pricePaise: 9900, allergens: ['milk', 'peanut'] });
      const published = await publish(THIS_WEEK);
      expect(published.body.items[0]).toMatchObject({
        pricePaise: 9900,
        allergens: ['milk', 'peanut'],
      });
    });

    it('after publishing, changing the dish never changes the menu customers saw (CAT-007)', async () => {
      const dal = await dishId();
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: dal }]);
      await publish(THIS_WEEK);
      await request(http)
        .patch(`/v1/cook/dishes/${dal}`)
        .set(...bearer(cook))
        .send({ pricePaise: 20_000, allergens: ['peanut'], name: 'Renamed' });
      const seen = await request(http)
        .get(`/v1/catalog/cooks/${cook.cookId}/menu?weekStart=${THIS_WEEK}`)
        .set(...bearer(customer));
      expect(seen.body.items[0]).toMatchObject({
        name: 'Dal tadka thali',
        pricePaise: 9000,
        allergens: ['milk'],
      });
    });

    it('a published menu is frozen, in the service and in the database', async () => {
      const dal = await dishId();
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: dal }]);
      await publish(THIS_WEEK);

      const again = await publish(THIS_WEEK);
      expect(again.status).toBe(409);
      expect(again.body.error.code).toBe('menu_already_published');
      const edit = await save(THIS_WEEK, [{ serviceDate: '2026-12-24', dishId: dal }]);
      expect(edit.status).toBe(409);
      expect(edit.body.error.code).toBe('menu_already_published');

      const item = await t.prisma.menuItem.findFirstOrThrow();
      await expect(
        t.prisma.menuItem.update({ where: { id: item.id }, data: { pricePaise: 1 } }),
      ).rejects.toThrow(/published menu cannot be changed/);
      await expect(t.prisma.menuItem.delete({ where: { id: item.id } })).rejects.toThrow(
        /published menu cannot be changed/,
      );
      await expect(t.prisma.menuWeek.updateMany({ data: { status: 'draft' } })).rejects.toThrow(
        /published menu cannot be changed/,
      );
      await expect(t.prisma.menuWeek.deleteMany()).rejects.toThrow(
        /published menu cannot be changed/,
      );
    });

    it('two simultaneous publishes: one wins, the other gets a clear conflict', async () => {
      const dal = await dishId();
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: dal }]);
      const [a, b] = await Promise.all([publish(THIS_WEEK), publish(THIS_WEEK)]);
      expect([a.status, b.status].sort()).toEqual([200, 409]);
    });

    it('needs at least one dish, an existing draft and an active cook', async () => {
      const none = await publish(NEXT_WEEK);
      expect(none.status).toBe(404);
      expect(none.body.error.code).toBe('menu_not_found');

      await save(NEXT_WEEK, []);
      const empty = await publish(NEXT_WEEK);
      expect(empty.body.error.code).toBe('menu_empty');

      const area = await makeArea(t, 'Wakad');
      const pending = await makeCook(t, { areaIds: [area.id], status: 'pending', name: 'Pending' });
      const dish = (
        await request(http)
          .post('/v1/cook/dishes')
          .set(...bearer(pending))
          .send({ name: 'Khichdi', diet: 'jain', allergens: [], pricePaise: 6000 })
      ).body.id;
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: dish }], pending);
      const res = await publish(THIS_WEEK, pending);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('cook_not_active');
    });

    it('menus of different weeks and different cooks are independent', async () => {
      const area = await makeArea(t, 'Baner');
      const other = await makeCook(t, { areaIds: [area.id], name: 'Other' });
      const mine = await dishId();
      await save(THIS_WEEK, [{ serviceDate: '2026-12-23', dishId: mine }]);
      await save(NEXT_WEEK, [{ serviceDate: '2026-12-29', dishId: mine }]);
      const theirs = await request(http)
        .get(`/v1/cook/menus/${THIS_WEEK}`)
        .set(...bearer(other));
      expect(theirs.body).toMatchObject({ status: 'none', items: [] });
      const next = await request(http)
        .get(`/v1/cook/menus/${NEXT_WEEK}`)
        .set(...bearer(cook));
      expect(next.body.items).toHaveLength(1);
    });

    it('the database keeps menu weeks on Mondays and items inside their week', async () => {
      await expect(
        t.prisma.menuWeek.create({
          data: { cookId: cook.cookId, weekStart: new Date('2026-12-22') },
        }),
      ).rejects.toThrow();
      const week = await t.prisma.menuWeek.create({
        data: { cookId: cook.cookId, weekStart: new Date(THIS_WEEK) },
      });
      const dish = await t.prisma.dish.create({
        data: { cookId: cook.cookId, name: 'X', diet: 'veg', allergens: [], pricePaise: 100 },
      });
      await expect(
        t.prisma.menuItem.create({
          data: {
            menuWeekId: week.id,
            serviceDate: new Date('2026-12-29'),
            dishId: dish.id,
            dishName: 'X',
            diet: 'veg',
            noOnionGarlic: false,
            allergens: [],
            pricePaise: 100,
          },
        }),
      ).rejects.toThrow(/outside the menu week/);
    });
  });
});
