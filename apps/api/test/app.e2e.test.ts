import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bearer, signInAs, type TestUser } from './auth-helpers';
import { createTestApp, type TestApp } from './create-test-app';

describe('API smoke', () => {
  let t: TestApp;
  let http: Server;
  let ops: TestUser;

  beforeAll(async () => {
    t = await createTestApp();
    http = t.app.getHttpServer() as Server;
    ops = await signInAs(t, 'ops');
  });
  afterAll(async () => {
    await t.app.close();
  });

  it('GET /health reports database and redis', async () => {
    const res = await request(http).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      checks: { database: { status: 'up' }, redis: { status: 'up' } },
    });
  });

  it('echoes a request id header and uses the caller-supplied one', async () => {
    const generated = await request(http).get('/health');
    expect(generated.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);

    const supplied = await request(http).get('/health').set('x-request-id', 'trace-abc12345');
    expect(supplied.headers['x-request-id']).toBe('trace-abc12345');
  });

  it('returns errors in the standard shape', async () => {
    const res = await request(http).get('/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: 'not_found',
        message: expect.any(String),
        requestId: expect.any(String),
      },
    });
    expect(res.body.error.requestId).toBe(res.headers['x-request-id']);
  });

  it('GET /v1/platform/clock shows the injected clock and the business date', async () => {
    const res = await request(http).get('/v1/platform/clock');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      now: '2026-12-22T05:30:00.000Z',
      businessDate: '2026-12-22',
      source: 'system',
    });
  });

  it('blocks clock changes unless the demo clock is enabled', async () => {
    const res = await request(http)
      .post('/v1/platform/clock/set')
      .set(...bearer(ops))
      .send({ at: '2026-12-23T00:00:00.000Z' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('demo_clock_disabled');
  });

  it('lists settings with their defaults', async () => {
    const res = await request(http)
      .get('/v1/platform/settings')
      .set(...bearer(ops));
    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'order.cutoff_hours_before_window',
          value: 12,
          source: 'default',
        }),
      ]),
    );
  });

  it('returns 404 for the history of an unknown setting', async () => {
    const res = await request(http)
      .get('/v1/platform/settings/unknown.key/history')
      .set(...bearer(ops));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('setting_unknown');
  });

  it('serves the OpenAPI document when docs are set up', async () => {
    // Docs are set up in main.ts only; the document builder itself must work on the test app.
    const { buildOpenApiDocument } = await import('../src/app.setup');
    const document = buildOpenApiDocument(t.app);
    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining(['/health', '/v1/platform/clock', '/v1/platform/settings']),
    );
  });
});
