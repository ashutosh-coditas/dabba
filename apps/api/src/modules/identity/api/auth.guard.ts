import { type CanActivate, type ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ACCESS_KEY, type Access, type AuthenticatedUser } from '../../../shared/auth/auth';
import { AppError } from '../../../shared/errors/app-error';
import { SessionService } from '../application/session.service';

type AuthedRequest = Request & { user?: AuthenticatedUser };

/**
 * Applies to every endpoint (IDN-002). An endpoint must say who may call it with
 * `@Public()`, `@Authenticated()` or `@Roles(...)`. One that says nothing is refused,
 * so a forgotten decorator can never expose data.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const access = this.reflector.getAllAndOverride<Access | undefined>(ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!access) {
      throw new AppError(
        'forbidden',
        'This endpoint has no access rule and is closed.',
        HttpStatus.FORBIDDEN,
      );
    }
    if (access.kind === 'public') return true;

    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const token = bearerToken(request.headers.authorization);
    const user = token ? await this.sessions.authenticate(token) : null;
    if (!user) {
      throw new AppError('unauthenticated', 'Sign in to continue.', HttpStatus.UNAUTHORIZED);
    }
    if (access.kind === 'roles' && !access.roles.includes(user.role)) {
      throw new AppError('forbidden', 'Your role cannot do this.', HttpStatus.FORBIDDEN);
    }
    request.user = user;
    return true;
  }
}

function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}
