import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { SettingsRegistry } from '@modules/platform';
import { AuthController } from './api/auth.controller';
import { AuthGuard } from './api/auth.guard';
import { DevInboxController } from './api/dev-inbox.controller';
import { UsersController } from './api/users.controller';
import { AuthService } from './application/auth.service';
import { OtpService } from './application/otp.service';
import { SessionService } from './application/session.service';
import { UserService } from './application/user.service';
import { identitySettings } from './domain/identity-settings';
import { FakeOtpSender } from './infrastructure/fake-otp-sender';
import { OtpSender } from './infrastructure/otp-sender';

@Module({
  controllers: [AuthController, UsersController, DevInboxController],
  providers: [
    AuthService,
    OtpService,
    SessionService,
    UserService,
    FakeOtpSender,
    { provide: OtpSender, useExisting: FakeOtpSender },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [UserService, SessionService],
})
export class IdentityModule {
  constructor(registry: SettingsRegistry) {
    registry.registerAll(identitySettings);
  }
}
