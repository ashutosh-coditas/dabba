import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import type { AuthenticatedUser, Role } from '../../../shared/auth/auth';
import { Clock, SettingsService } from '@modules/platform';
import { SessionTtlHours } from '../domain/identity-settings';
import { generateToken, hashToken } from '../domain/secrets';

export interface IssuedSession {
  accessToken: string;
  expiresAt: Date;
  sessionId: string;
}

/** Bearer sessions with a fixed expiry. Tokens are random; only hashes are stored. */
@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly clock: Clock,
  ) {}

  async issue(userId: string, method: 'otp' | 'password'): Promise<IssuedSession> {
    const now = this.clock.now();
    const ttlHours = await this.settings.get(SessionTtlHours);
    const accessToken = generateToken();
    const expiresAt = new Date(now.getTime() + ttlHours * 3_600_000);
    const session = await this.prisma.session.create({
      data: { userId, tokenHash: hashToken(accessToken), method, expiresAt, createdAt: now },
    });
    return { accessToken, expiresAt, sessionId: session.id };
  }

  /** The user behind a token, or null if it is unknown, expired, revoked or the user is suspended. */
  async authenticate(token: string): Promise<AuthenticatedUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!session || session.revokedAt || session.expiresAt <= this.clock.now()) return null;
    if (session.user.status !== 'active') return null;
    return {
      userId: session.user.id,
      role: session.user.role as Role,
      sessionId: session.id,
      locale: session.user.locale,
    };
  }

  async revoke(sessionId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: this.clock.now() },
    });
  }

  async revokeAllFor(userId: string): Promise<number> {
    const result = await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: this.clock.now() },
    });
    return result.count;
  }
}
