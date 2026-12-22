import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { STAFF_ROLES } from '../shared/auth/auth';
import { UserService } from '@modules/identity';

/**
 * Creates an ops or finance user (staff are never created over HTTP).
 *
 *   STAFF_PASSWORD='at least 10 characters' pnpm --filter @dabba/api staff:create ops@example.test ops
 *
 * The password comes from the environment so it does not land in shell history or process lists.
 */
async function main(): Promise<void> {
  const [email, role] = process.argv.slice(2);
  const password = process.env.STAFF_PASSWORD;
  if (!email || !role || !password) {
    console.error('Usage: STAFF_PASSWORD=... staff:create <email> <ops|finance>');
    process.exit(1);
  }
  if (!(STAFF_ROLES as readonly string[]).includes(role)) {
    console.error(`Role must be one of: ${STAFF_ROLES.join(', ')}`);
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  try {
    const user = await app
      .get(UserService)
      .createStaff({ email, password, role: role as (typeof STAFF_ROLES)[number] }, 'script');
    console.log(`Created ${role} ${user.email} (${user.id})`);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
