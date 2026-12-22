import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { APP_ENV, type AppEnv } from '../../../shared/config/env';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { Clock, SettingsService } from '@modules/platform';
import { OtpMaxAttempts, OtpRequestsPerHour, OtpTtlSeconds } from '../domain/identity-settings';
import { normalizePhone } from '../domain/phone';
import { generateOtpCode, hashOtp, newSalt, safeEqual } from '../domain/secrets';
import { OtpSender } from '../infrastructure/otp-sender';

const HOUR_MS = 3_600_000;

/** Issues and checks one-time codes (IDN-001). */
@Injectable()
export class OtpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly clock: Clock,
    private readonly sender: OtpSender,
    @Inject(APP_ENV) private readonly env: AppEnv,
  ) {}

  /** Sends a new code. An earlier unused code for the same phone stops working. */
  async request(rawPhone: string): Promise<{ phone: string; expiresInSeconds: number }> {
    const phone = this.requirePhone(rawPhone);
    const now = this.clock.now();
    const [ttlSeconds, perHour] = await Promise.all([
      this.settings.get(OtpTtlSeconds),
      this.settings.get(OtpRequestsPerHour),
    ]);

    const recent = await this.prisma.otpChallenge.count({
      where: { phone, createdAt: { gt: new Date(now.getTime() - HOUR_MS) } },
    });
    if (recent >= perHour) {
      throw new AppError(
        'otp_rate_limited',
        'Too many codes requested. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = this.env.FAKE_OTP_CODE ?? generateOtpCode();
    const salt = newSalt();
    const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);
    await this.prisma.$transaction([
      this.prisma.otpChallenge.updateMany({
        where: { phone, consumedAt: null },
        data: { consumedAt: now },
      }),
      this.prisma.otpChallenge.create({
        data: { phone, codeSalt: salt, codeHash: hashOtp(code, salt), expiresAt, createdAt: now },
      }),
    ]);
    await this.sender.send({ phone, code, expiresAt });
    return { phone, expiresInSeconds: ttlSeconds };
  }

  /**
   * Checks a code and uses it up. Every failure looks the same to the caller, and the number
   * of wrong guesses per code is limited, also under simultaneous requests.
   */
  async verify(rawPhone: string, code: string): Promise<string> {
    const phone = this.requirePhone(rawPhone);
    const now = this.clock.now();
    const maxAttempts = await this.settings.get(OtpMaxAttempts);

    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) throw this.invalidCode();

    // Reserve one attempt first, so parallel guesses cannot exceed the limit.
    const reserved = await this.prisma.otpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null, attempts: { lt: maxAttempts } },
      data: { attempts: { increment: 1 } },
    });
    if (reserved.count === 0) throw this.invalidCode();

    if (!safeEqual(hashOtp(code, challenge.codeSalt), challenge.codeHash)) throw this.invalidCode();

    const used = await this.prisma.otpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: now },
    });
    if (used.count === 0) throw this.invalidCode();
    return phone;
  }

  private requirePhone(raw: string): string {
    const phone = normalizePhone(raw);
    if (!phone) {
      throw new AppError('invalid_phone', 'Enter a valid 10 digit mobile number.');
    }
    return phone;
  }

  private invalidCode(): AppError {
    return new AppError(
      'invalid_code',
      'The code is wrong or has expired.',
      HttpStatus.UNAUTHORIZED,
    );
  }
}
