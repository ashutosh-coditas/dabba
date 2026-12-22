import { Global, Module } from '@nestjs/common';
import { APP_ENV, loadEnvFile, parseEnv } from './env';

@Global()
@Module({
  providers: [
    {
      provide: APP_ENV,
      useFactory: () => {
        loadEnvFile();
        return parseEnv();
      },
    },
  ],
  exports: [APP_ENV],
})
export class ConfigModule {}
