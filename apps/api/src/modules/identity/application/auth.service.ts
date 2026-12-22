import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import type { AppUser } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { Clock, SettingsService } from '@modules/platform';
import { StaffLockoutMinutes, StaffMaxFailedLogins } from '../domain/identity-settings';
import { normalizeEmail } from '../domain/phone';
import { hashPassword, verifyPassword } from '../domain/secrets';
import { OtpService } from './otp.service';
import { SessionService } from './session.service';

export interface LoginResult {
  accessToken: string;
  expiresAt: Date;
  user: AppUser;
}

/** Turns proof of identity (OTP or password) into a session. */
@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly sessions: SessionService,
    private readonly settings: SettingsService,
    private readonly clock: Clock,
  ) {}

  /**
   * Signs in with a phone and code (IDN-001). A phone number with no account becomes a new
   * customer; cooks and riders must be created by ops first.
   */
  async loginWithOtp(rawPhone: string, code: string): Promise<LoginResult> {
    const phone = await this.otp.verify(rawPhone, code);
    let user = await this.prisma.appUser.findUnique({ where: { phone } });
    if (!user) {
      try {
        user = await this.prisma.appUser.create({ data: { phone, role: 'customer' } });
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
          throw error;
        }
        user = await this.prisma.appUser.findUniqueOrThrow({ where: { phone } });
      }
    }
    this.assertActive(user);
    const session = await this.sessions.issue(user.id, 'otp');
    return { accessToken: session.accessToken, expiresAt: session.expiresAt, user };
  }

  /** Staff sign-in (IDN-003). Repeated wrong passwords lock the account for a while. */
  async loginStaff(rawEmail: string, password: string): Promise<LoginResult> {
    const email = normalizeEmail(rawEmail);
    const user = await this.prisma.appUser.findUnique({
      where: { email },
      include: { credential: true },
    });
    const credential = user?.credential;
    const now = this.clock.now();

    if (credential?.lockedUntil && credential.lockedUntil > now) {
      throw new AppError(
        'account_locked',
        'Too many wrong passwords. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Always do the same amount of work, so timing does not reveal which emails exist.
    const hash = credential?.passwordHash ?? (await this.getDummyHash());
    const matches = await verifyPassword(password, hash);
    if (!user || !credential || !matches) {
      if (user && credential) await this.recordFailure(user.id);
      throw new AppError(
        'invalid_credentials',
        'Wrong email or password.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    this.assertActive(user);
    if (credential.failedAttempts > 0 || credential.lockedUntil) {
      await this.prisma.staffCredential.update({
        where: { userId: user.id },
        data: { failedAttempts: 0, lockedUntil: null },
      });
    }
    const session = await this.sessions.issue(user.id, 'password');
    return { accessToken: session.accessToken, expiresAt: session.expiresAt, user };
  }

  private async recordFailure(userId: string): Promise<void> {
    const [maxFailed, lockoutMinutes] = await Promise.all([
      this.settings.get(StaffMaxFailedLogins),
      this.settings.get(StaffLockoutMinutes),
    ]);
    const updated = await this.prisma.staffCredential.update({
      where: { userId },
      data: { failedAttempts: { increment: 1 } },
    });
    if (updated.failedAttempts >= maxFailed) {
      await this.prisma.staffCredential.update({
        where: { userId },
        data: {
          failedAttempts: 0,
          lockedUntil: new Date(this.clock.now().getTime() + lockoutMinutes * 60_000),
        },
      });
    }
  }

  private assertActive(user: AppUser): void {
    if (user.status !== 'active') {
      throw new AppError('account_suspended', 'This account is suspended.', HttpStatus.FORBIDDEN);
    }
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= hashPassword('not-a-real-password');
    return this.dummyHash;
  }
}
