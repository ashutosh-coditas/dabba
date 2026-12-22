import { RequestMethod } from '@nestjs/common';
import { DiscoveryService, MetadataScanner, ModulesContainer, Reflector } from '@nestjs/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCESS_KEY, type Access } from '../src/shared/auth/auth';
import { createTestApp, type TestApp } from './create-test-app';

/**
 * Every endpoint must say who may call it (IDN-002). The auth guard refuses endpoints with no
 * rule, and this test fails the build when a developer forgets one.
 */
describe('Route access rules', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(async () => {
    await t.app.close();
  });

  function routes() {
    const discovery = new DiscoveryService(t.app.get(ModulesContainer));
    const scanner = new MetadataScanner();
    const reflector = t.app.get(Reflector);
    const found: { route: string; access: Access | undefined }[] = [];
    for (const wrapper of discovery.getControllers()) {
      const instance = wrapper.instance as object | undefined;
      if (!instance || !wrapper.metatype) continue;
      const prototype = Object.getPrototypeOf(instance) as Record<string, unknown>;
      const base = String(Reflect.getMetadata('path', wrapper.metatype) ?? '');
      for (const name of scanner.getAllMethodNames(prototype)) {
        const handler = prototype[name] as (...args: unknown[]) => unknown;
        const method = Reflect.getMetadata('method', handler) as RequestMethod | undefined;
        if (method === undefined) continue;
        const path = String(Reflect.getMetadata('path', handler) ?? '');
        found.push({
          route: `${RequestMethod[method]} /${base}/${path}`
            .replace(/\/+/g, '/')
            .replace(/(.)\/$/, '$1'),
          access: reflector.getAllAndOverride<Access | undefined>(ACCESS_KEY, [
            handler,
            wrapper.metatype,
          ]),
        });
      }
    }
    return found;
  }

  it('finds the routes (sanity check for this test)', () => {
    const found = routes().map((r) => r.route);
    expect(found.length).toBeGreaterThan(15);
    expect(found).toEqual(
      expect.arrayContaining(['GET /health', 'POST /auth/otp/verify', 'GET /ledger/trial-balance']),
    );
  });

  it('gives every endpoint an access rule', () => {
    const missing = routes().filter((r) => !r.access);
    expect(missing.map((r) => r.route)).toEqual([]);
  });

  it('keeps the list of public endpoints small and deliberate', () => {
    const publicRoutes = routes()
      .filter((r) => r.access?.kind === 'public')
      .map((r) => r.route)
      .sort();
    expect(publicRoutes).toEqual([
      'GET /dev/otp-inbox',
      'GET /health',
      'GET /platform/clock',
      'POST /auth/otp/request',
      'POST /auth/otp/verify',
      'POST /auth/staff/login',
    ]);
  });
});
