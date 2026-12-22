import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { FakeClock } from '@dabba/testing';
import { Clock } from '@modules/platform';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/shared/database/prisma.service';

export interface TestApp {
  app: INestApplication;
  module: TestingModule;
  clock: FakeClock;
  prisma: PrismaService;
}

/** Boots the whole application against the test database with a controllable clock. */
export async function createTestApp(): Promise<TestApp> {
  const clock = new FakeClock('2026-12-22T05:30:00.000Z');
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock)
    .useValue(clock)
    .compile();
  const app = module.createNestApplication();
  configureApp(app);
  await app.init();
  return { app, module, clock, prisma: module.get(PrismaService) };
}

const TABLES = [
  'cook_capacity_day',
  'menu_item',
  'menu_week',
  'dish',
  'cook_area',
  'cook',
  'kitchen_area',
  'session',
  'otp_challenge',
  'staff_credential',
  'app_user',
  'journal_line',
  'journal_entry',
  'ledger_account',
  'setting',
  'audit_log',
  'idempotency_record',
  'holiday',
] as const;

/** Empties the tables (TRUNCATE is not blocked by the append-only row triggers). */
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  const rows = await prisma.$queryRaw<{ current_database: string }[]>`SELECT current_database()`;
  const name = rows[0]?.current_database;
  if (!name?.endsWith('_test')) throw new Error(`Refusing to reset database ${name}`);
  await prisma.$executeRawUnsafe(`TRUNCATE ${TABLES.map((t) => `"${t}"`).join(', ')}`);
}
