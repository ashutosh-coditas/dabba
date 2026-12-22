import { randomInt } from 'node:crypto';
import type { Role } from '../src/shared/auth/auth';
import { SessionService } from '@modules/identity';
import type { TestApp } from './create-test-app';

let counter = 0;

/** A valid, unique Indian mobile number for tests. */
export function testPhone(): string {
  counter += 1;
  return `+9198${String(randomInt(0, 100)).padStart(2, '0')}${String(counter).padStart(6, '0')}`;
}

export interface TestUser {
  userId: string;
  role: Role;
  token: string;
}

/**
 * Creates a user with the given role and a live session, skipping the sign-in steps.
 * (The sign-in flows themselves are covered by the identity tests.)
 */
export async function signInAs(t: TestApp, role: Role): Promise<TestUser> {
  const isStaff = role === 'ops' || role === 'finance';
  const user = await t.prisma.appUser.create({
    data: isStaff
      ? { role, email: `${role}-${testPhone().slice(3)}@example.test` }
      : { role, phone: testPhone() },
  });
  const session = await t.module.get(SessionService).issue(user.id, isStaff ? 'password' : 'otp');
  return { userId: user.id, role, token: session.accessToken };
}

export const bearer = (user: TestUser): [string, string] => [
  'Authorization',
  `Bearer ${user.token}`,
];
