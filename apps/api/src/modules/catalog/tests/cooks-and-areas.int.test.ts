import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bearer, signInAs, testPhone, type TestUser } from '../../../../test/auth-helpers';
import { makeArea, makeCook } from '../../../../test/catalog-helpers';
import { CapacityService } from '@modules/catalog';
import { createTestApp, resetDatabase, type TestApp } from '../../../../test/create-test-app';

const START = '2026-12-22T05:30:00.000Z';

describe('Areas and cooks (CAT-004)', () => {
  let t: TestApp;
  let http: Server;
  let ops: TestUser;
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
    ops = await signInAs(t, 'ops');
    customer = await signInAs(t, 'customer');
  });

  describe('areas', () => {
    it('ops creates areas; duplicates and bad codes are refused', async () => {
      const created = await request(http)
        .post('/v1/catalog/areas')
        .set(...bearer(ops))
        .send({ code: 'baner', name: 'Baner' });
      expect(created.status).toBe(201);
      expect(created.body).toMatchObject({ code: 'baner', name: 'Baner', isActive: true });

      const duplicate = await request(http)
        .post('/v1/catalog/areas')
        .set(...bearer(ops))
        .send({ code: 'baner', name: 'Baner again' });
      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error.code).toBe('area_exists');

      const bad = await request(http)
        .post('/v1/catalog/areas')
        .set(...bearer(ops))
        .send({ code: 'Not Valid!', name: 'X' });
      expect(bad.status).toBe(400);
      expect(bad.body.error.code).toBe('validation_failed');
    });

    it('only ops can create or deactivate; any signed-in user can list active areas', async () => {
      const denied = await request(http)
        .post('/v1/catalog/areas')
        .set(...bearer(customer))
        .send({ code: 'baner', name: 'Baner' });
      expect(denied.status).toBe(403);

      const anonymous = await request(http).get('/v1/catalog/areas');
      expect(anonymous.status).toBe(401);

      const area = await makeArea(t, 'Baner');
      await makeArea(t, 'Wakad');
      await request(http)
        .post(`/v1/catalog/areas/${area.id}/deactivate`)
        .set(...bearer(ops))
        .send({ reason: 'No cooks there yet' });

      const asCustomer = await request(http)
        .get('/v1/catalog/areas')
        .set(...bearer(customer));
      expect(asCustomer.body.map((a: { name: string }) => a.name)).toEqual(['Wakad']);

      // A customer cannot ask for inactive areas; ops can.
      const sneaky = await request(http)
        .get('/v1/catalog/areas?includeInactive=true')
        .set(...bearer(customer));
      expect(sneaky.body).toHaveLength(1);
      const asOps = await request(http)
        .get('/v1/catalog/areas?includeInactive=true')
        .set(...bearer(ops));
      expect(asOps.body).toHaveLength(2);

      const audit = await t.prisma.auditLog.count({ where: { action: 'area.deactivated' } });
      expect(audit).toBe(1);
    });

    it('deactivating needs a reason', async () => {
      const area = await makeArea(t);
      const res = await request(http)
        .post(`/v1/catalog/areas/${area.id}/deactivate`)
        .set(...bearer(ops))
        .send({});
      expect(res.status).toBe(400);
    });
  });

  describe('cook profiles', () => {
    it('ops sets up a cook for a cook user; she starts pending and needs an area to go active', async () => {
      const area = await makeArea(t);
      const user = await t.prisma.appUser.create({ data: { role: 'cook', phone: testPhone() } });

      const created = await request(http)
        .post('/v1/catalog/cooks')
        .set(...bearer(ops))
        .send({
          userId: user.id,
          kitchenName: 'Kamala Kitchen',
          areaIds: [area.id],
          dailyCapacity: 25,
        });
      expect(created.status).toBe(201);
      expect(created.body).toMatchObject({
        kitchenName: 'Kamala Kitchen',
        status: 'pending',
        dailyCapacity: 25,
        areas: [{ id: area.id }],
      });

      const activated = await request(http)
        .post(`/v1/catalog/cooks/${created.body.id}/activate`)
        .set(...bearer(ops))
        .send({ reason: 'Kitchen visit done' });
      expect(activated.body.status).toBe('active');

      const audit = await t.prisma.auditLog.findMany({ where: { action: 'cook.activated' } });
      expect(audit[0]).toMatchObject({ actor: ops.userId, reason: 'Kitchen visit done' });
    });

    it('rejects a user who is not a cook, a duplicate profile and bad capacity', async () => {
      const area = await makeArea(t);
      const rider = await t.prisma.appUser.create({ data: { role: 'rider', phone: testPhone() } });
      const notCook = await request(http)
        .post('/v1/catalog/cooks')
        .set(...bearer(ops))
        .send({ userId: rider.id, kitchenName: 'X', areaIds: [area.id] });
      expect(notCook.status).toBe(400);
      expect(notCook.body.error.code).toBe('user_not_cook');

      const cook = await makeCook(t, { areaIds: [area.id] });
      const duplicate = await request(http)
        .post('/v1/catalog/cooks')
        .set(...bearer(ops))
        .send({ userId: cook.userId, kitchenName: 'Again', areaIds: [area.id] });
      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error.code).toBe('cook_exists');

      const other = await t.prisma.appUser.create({ data: { role: 'cook', phone: testPhone() } });
      const tooMany = await request(http)
        .post('/v1/catalog/cooks')
        .set(...bearer(ops))
        .send({ userId: other.id, kitchenName: 'Big', areaIds: [area.id], dailyCapacity: 41 });
      expect(tooMany.status).toBe(400);
      expect(tooMany.body.error.code).toBe('invalid_capacity');

      const noArea = await request(http)
        .post('/v1/catalog/cooks')
        .set(...bearer(ops))
        .send({
          userId: other.id,
          kitchenName: 'Lost',
          areaIds: ['00000000-0000-4000-8000-000000000000'],
        });
      expect(noArea.status).toBe(404);
      expect(noArea.body.error.code).toBe('area_not_found');
    });

    it('a cook cannot go active without an area', async () => {
      const area = await makeArea(t);
      const cook = await makeCook(t, { areaIds: [area.id], status: 'pending' });
      await request(http)
        .put(`/v1/catalog/cooks/${cook.cookId}/areas`)
        .set(...bearer(ops))
        .send({ areaIds: [] });
      const res = await request(http)
        .post(`/v1/catalog/cooks/${cook.cookId}/activate`)
        .set(...bearer(ops))
        .send({ reason: 'Try' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('cook_needs_area');
    });

    it('only ops can administer cooks', async () => {
      const area = await makeArea(t);
      const cook = await makeCook(t, { areaIds: [area.id] });
      for (const user of [
        customer,
        cook,
        await signInAs(t, 'rider'),
        await signInAs(t, 'finance'),
      ]) {
        const res = await request(http)
          .post(`/v1/catalog/cooks/${cook.cookId}/suspend`)
          .set(...bearer(user))
          .send({ reason: 'x' });
        expect(res.status).toBe(403);
      }
    });
  });

  describe('finding cooks (CAT-004)', () => {
    it('customers find active cooks that serve their area, with free places on a date', async () => {
      const koregaon = await makeArea(t, 'Koregaon Park');
      const baner = await makeArea(t, 'Baner');
      await makeCook(t, { areaIds: [koregaon.id], name: 'Asha', dailyCapacity: 10 });
      await makeCook(t, { areaIds: [koregaon.id, baner.id], name: 'Bina', dailyCapacity: 5 });
      await makeCook(t, { areaIds: [baner.id], name: 'Chitra' });

      const inKoregaon = await request(http)
        .get('/v1/catalog/cooks')
        .query({ areaId: koregaon.id, date: '2026-12-23' })
        .set(...bearer(customer));
      expect(inKoregaon.status).toBe(200);
      expect(inKoregaon.body.map((c: { kitchenName: string }) => c.kitchenName)).toEqual([
        'Asha',
        'Bina',
      ]);
      expect(inKoregaon.body.map((c: { spotsLeft: number }) => c.spotsLeft)).toEqual([10, 5]);

      const everyone = await request(http)
        .get('/v1/catalog/cooks')
        .set(...bearer(customer));
      expect(everyone.body).toHaveLength(3);
      expect(everyone.body[0].spotsLeft).toBeNull();

      const unknownArea = await request(http)
        .get('/v1/catalog/cooks')
        .query({ areaId: 'nope' })
        .set(...bearer(customer));
      expect(unknownArea.body).toEqual([]);
    });

    it('free places drop as places are taken and a full cook shows zero', async () => {
      const area = await makeArea(t);
      const cook = await makeCook(t, { areaIds: [area.id], dailyCapacity: 2 });
      const capacity = t.module.get(CapacityService);
      await capacity.reserve(cook.cookId, '2026-12-23');
      await capacity.reserve(cook.cookId, '2026-12-23');
      const res = await request(http)
        .get('/v1/catalog/cooks')
        .query({ areaId: area.id, date: '2026-12-23' })
        .set(...bearer(customer));
      expect(res.body[0].spotsLeft).toBe(0);
      const other = await request(http)
        .get('/v1/catalog/cooks')
        .query({ areaId: area.id, date: '2026-12-24' })
        .set(...bearer(customer));
      expect(other.body[0].spotsLeft).toBe(2);
    });

    it('hides pending and suspended cooks from customers, but not from ops or the cook herself', async () => {
      const area = await makeArea(t);
      const pending = await makeCook(t, { areaIds: [area.id], status: 'pending', name: 'Pending' });
      const active = await makeCook(t, { areaIds: [area.id], name: 'Active' });
      const suspended = await makeCook(t, { areaIds: [area.id], name: 'Suspended' });
      await request(http)
        .post(`/v1/catalog/cooks/${suspended.cookId}/suspend`)
        .set(...bearer(ops))
        .send({ reason: 'Hygiene complaint' });

      const list = await request(http)
        .get('/v1/catalog/cooks')
        .set(...bearer(customer));
      expect(list.body.map((c: { kitchenName: string }) => c.kitchenName)).toEqual(['Active']);

      // A customer asking for another status still only gets active cooks.
      const sneaky = await request(http)
        .get('/v1/catalog/cooks?status=pending')
        .set(...bearer(customer));
      expect(sneaky.body.map((c: { kitchenName: string }) => c.kitchenName)).toEqual(['Active']);

      for (const hidden of [pending, suspended]) {
        const res = await request(http)
          .get(`/v1/catalog/cooks/${hidden.cookId}`)
          .set(...bearer(customer));
        expect(res.status).toBe(404);
        const menu = await request(http)
          .get(`/v1/catalog/cooks/${hidden.cookId}/menu?weekStart=2026-12-21`)
          .set(...bearer(customer));
        expect(menu.status).toBe(404);
        const asOps = await request(http)
          .get(`/v1/catalog/cooks/${hidden.cookId}`)
          .set(...bearer(ops));
        expect(asOps.status).toBe(200);
        const self = await request(http)
          .get(`/v1/catalog/cooks/${hidden.cookId}`)
          .set(...bearer(hidden));
        expect(self.status).toBe(200);
      }

      const opsPending = await request(http)
        .get('/v1/catalog/cooks?status=pending')
        .set(...bearer(ops));
      expect(opsPending.body.map((c: { kitchenName: string }) => c.kitchenName)).toEqual([
        'Pending',
      ]);

      const visible = await request(http)
        .get(`/v1/catalog/cooks/${active.cookId}`)
        .set(...bearer(customer));
      expect(visible.status).toBe(200);
    });
  });

  describe('a cook edits her own profile', () => {
    it('changes kitchen name and standard capacity within the platform maximum', async () => {
      const area = await makeArea(t);
      const cook = await makeCook(t, { areaIds: [area.id] });
      const ok = await request(http)
        .patch('/v1/cook/profile')
        .set(...bearer(cook))
        .send({ kitchenName: 'Kamala Home Kitchen', dailyCapacity: 30 });
      expect(ok.status).toBe(200);
      expect(ok.body).toMatchObject({ kitchenName: 'Kamala Home Kitchen', dailyCapacity: 30 });

      const tooMany = await request(http)
        .patch('/v1/cook/profile')
        .set(...bearer(cook))
        .send({ dailyCapacity: 41 });
      expect(tooMany.status).toBe(400);
      expect(tooMany.body.error.code).toBe('invalid_capacity');
    });

    it('a cook user without a profile is told to ask ops; other roles are refused', async () => {
      const lone = await signInAs(t, 'cook');
      const res = await request(http)
        .get('/v1/cook/profile')
        .set(...bearer(lone));
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('cook_profile_missing');

      const denied = await request(http)
        .get('/v1/cook/profile')
        .set(...bearer(customer));
      expect(denied.status).toBe(403);
    });
  });
});
