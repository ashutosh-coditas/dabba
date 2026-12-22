import { Module } from '@nestjs/common';
import { ConfigModule } from './shared/config/config.module';
import { DatabaseModule } from './shared/database/database.module';
import { RedisModule } from './shared/redis/redis.module';
import { HealthModule } from './health/health.module';
import { IdentityModule } from '@modules/identity';
import { LedgerModule } from '@modules/ledger';
import { PlatformModule } from '@modules/platform';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
    PlatformModule,
    IdentityModule,
    LedgerModule,
    HealthModule,
  ],
})
export class AppModule {}
