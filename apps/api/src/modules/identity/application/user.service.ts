import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import type { AppUser } from '../../../generated/prisma/client';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AppError } from '../../../shared/errors/app-error';
import { STAFF_ROLES, type Role } from '../../../shared/auth/auth';
import { AuditService } from '@modules/platform';
import { maskPhone, normalizeEmail, normalizePhone } from '../domain/phone';
import { hashPassword, MIN_PASSWORD_LENGTH } from '../domain/secrets';
import { SessionService } from './session.service';

export const SUPPORTED_LOCALES = ['en', 'hi'] as const;

export interface UserView {
  id: string;
  role: Role;
  status: 'active' | 'suspended';
  locale: string;
  phone: string | null;
  email: string | null;
  createdAt: string;
}

export function toUserView(user: AppUser, options: { maskContact?: boolean } = {}): UserView {
  return {
    id: user.id,
    role: user.role as Role,
    status: user.status,
    locale: user.locale,
    phone: user.phone && options.maskContact ? maskPhone(user.phone) : user.phone,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
    private readonly audit: AuditService,
  ) {}

  /** Ops creates cooks and riders (and can pre-create customers). They then sign in with OTP. */
  async createPhoneUser(
    input: { phone: string; role: 'customer' | 'cook' | 'rider' },
    actor: string,
  ): Promise<AppUser> {
    const phone = normalizePhone(input.phone);
    if (!phone) throw new AppError('invalid_phone', 'Enter a valid 10 digit mobile number.');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.appUser.create({ data: { phone, role: input.role } });
        await this.audit.record(
          {
            actor,
            action: 'user.created',
            entityType: 'app_user',
            entityId: user.id,
            after: { role: input.role },
          },
          tx,
        );
        return user;
      });
    } catch (error) {
      throw this.translateDuplicate(error, 'A user with this phone number already exists.');
    }
  }

  /** Staff are created by code or script only, never over HTTP, so nobody can grant themselves access. */
  async createStaff(
    input: { email: string; password: string; role: (typeof STAFF_ROLES)[number] },
    actor: string,
  ): Promise<AppUser> {
    const email = normalizeEmail(input.email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new AppError('invalid_email', 'Enter a valid email address.');
    }
    if (input.password.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(
        'weak_password',
        `The password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      );
    }
    const passwordHash = await hashPassword(input.password);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.appUser.create({
          data: { email, role: input.role, credential: { create: { passwordHash } } },
        });
        await this.audit.record(
          {
            actor,
            action: 'user.created',
            entityType: 'app_user',
            entityId: user.id,
            after: { role: input.role },
          },
          tx,
        );
        return user;
      });
    } catch (error) {
      throw this.translateDuplicate(error, 'A user with this email already exists.');
    }
  }

  async get(id: string): Promise<AppUser> {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw this.notFound();
    const user = await this.prisma.appUser.findUnique({ where: { id } });
    if (!user) throw this.notFound();
    return user;
  }

  async list(filter: {
    role?: Role;
    status?: 'active' | 'suspended';
    limit: number;
  }): Promise<AppUser[]> {
    return this.prisma.appUser.findMany({
      where: { role: filter.role, status: filter.status },
      orderBy: { createdAt: 'desc' },
      take: filter.limit,
    });
  }

  /** Suspending signs the person out everywhere at once. A reason is required. */
  async setStatus(
    userId: string,
    status: 'active' | 'suspended',
    options: { actor: string; reason: string },
  ): Promise<AppUser> {
    const reason = options.reason.trim();
    if (!reason) throw new AppError('reason_required', 'A reason is required.');
    const before = await this.get(userId);
    if (before.id === options.actor && status === 'suspended') {
      throw new AppError('cannot_suspend_self', 'You cannot suspend your own account.');
    }
    if (before.status === status) return before;
    const user = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.appUser.update({ where: { id: userId }, data: { status } });
      await this.audit.record(
        {
          actor: options.actor,
          action: status === 'suspended' ? 'user.suspended' : 'user.reactivated',
          entityType: 'app_user',
          entityId: userId,
          reason,
          before: { status: before.status },
          after: { status },
        },
        tx,
      );
      return updated;
    });
    if (status === 'suspended') await this.sessions.revokeAllFor(userId);
    return user;
  }

  async setLocale(userId: string, locale: string): Promise<AppUser> {
    if (!(SUPPORTED_LOCALES as readonly string[]).includes(locale)) {
      throw new AppError('invalid_locale', `Supported languages: ${SUPPORTED_LOCALES.join(', ')}.`);
    }
    return this.prisma.appUser.update({ where: { id: userId }, data: { locale } });
  }

  private translateDuplicate(error: unknown, message: string): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return new AppError('user_exists', message, HttpStatus.CONFLICT);
    }
    return error;
  }

  private notFound(): AppError {
    return new AppError('user_not_found', 'No such user.', HttpStatus.NOT_FOUND);
  }
}
