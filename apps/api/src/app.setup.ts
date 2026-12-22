import { type INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { APP_ENV, type AppEnv } from './shared/config/env';
import { AllExceptionsFilter } from './shared/errors/all-exceptions.filter';
import { ErrorResponse } from './shared/errors/error-response';
import { requestIdMiddleware } from './shared/http/request-id.middleware';

/** Configuration shared by the real server and the tests, so tests see the same behaviour. */
export function configureApp(app: INestApplication): void {
  const env = app.get<AppEnv>(APP_ENV);
  app.use(requestIdMiddleware);
  app.useGlobalFilters(new AllExceptionsFilter());
  app.setGlobalPrefix('v1', { exclude: ['health'] });
  app.enableCors({
    origin: env.WEB_ORIGINS,
    exposedHeaders: ['x-request-id'],
  });
  app.enableShutdownHooks();
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Dabba API')
    .setDescription('Home-cooked lunch subscription platform. Money is integer paise.')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config, { extraModels: [ErrorResponse] });
}

export function setupDocs(app: INestApplication): void {
  SwaggerModule.setup('docs', app, buildOpenApiDocument(app), {
    jsonDocumentUrl: 'openapi.json',
  });
}
