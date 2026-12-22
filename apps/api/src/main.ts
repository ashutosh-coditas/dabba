import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp, setupDocs } from './app.setup';
import { APP_ENV, type AppEnv } from './shared/config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  setupDocs(app);

  const env = app.get<AppEnv>(APP_ENV);
  await app.listen(env.API_PORT);
  new Logger('Bootstrap').log(`API on http://localhost:${env.API_PORT} (docs at /docs)`);
}

void bootstrap();
