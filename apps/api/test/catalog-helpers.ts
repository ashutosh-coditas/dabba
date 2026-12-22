import { AreaService, CookService } from '@modules/catalog';
import { SessionService } from '@modules/identity';
import { testPhone, type TestUser } from './auth-helpers';
import type { TestApp } from './create-test-app';

let areaCounter = 0;

export async function makeArea(t: TestApp, name = 'Koregaon Park') {
  areaCounter += 1;
  return t.module.get(AreaService).create({ code: `area-${areaCounter}`, name }, 'test');
}

export interface TestCook extends TestUser {
  cookId: string;
}

/** A cook user with a profile. Active by default and serving the given areas. */
export async function makeCook(
  t: TestApp,
  options: {
    areaIds: string[];
    status?: 'pending' | 'active';
    dailyCapacity?: number;
    name?: string;
  },
): Promise<TestCook> {
  const user = await t.prisma.appUser.create({ data: { role: 'cook', phone: testPhone() } });
  const cooks = t.module.get(CookService);
  const cook = await cooks.create(
    {
      userId: user.id,
      kitchenName: options.name ?? 'Kamala Kitchen',
      areaIds: options.areaIds,
      dailyCapacity: options.dailyCapacity,
    },
    'test',
  );
  if ((options.status ?? 'active') === 'active') {
    await cooks.setStatus(cook.id, 'active', { actor: 'test', reason: 'test' });
  }
  const session = await t.module.get(SessionService).issue(user.id, 'otp');
  return { cookId: cook.id, userId: user.id, role: 'cook', token: session.accessToken };
}
