import 'reflect-metadata';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { buildOpenApiDocument, configureApp } from '../app.setup';

/** Writes the OpenAPI document used to generate @dabba/contracts. Needs no database. */
async function main(): Promise<void> {
  process.env.DATABASE_URL ??= 'postgresql://unused:unused@localhost:5432/unused';
  process.env.REDIS_URL ??= 'redis://localhost:6379';
  const app = await NestFactory.create(AppModule, { logger: false });
  configureApp(app);
  const document = buildOpenApiDocument(app);
  const target = path.resolve(process.cwd(), '../../packages/contracts/openapi.json');
  writeFileSync(target, `${JSON.stringify(document, null, 2)}\n`);
  // Do not call app.init(): nothing connects to the database or Redis here.
  console.log(`Wrote ${target}`);
  process.exit(0);
}

void main();
