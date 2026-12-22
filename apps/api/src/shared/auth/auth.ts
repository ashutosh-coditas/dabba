import {
  createParamDecorator,
  SetMetadata,
  type CustomDecorator,
  type ExecutionContext,
} from '@nestjs/common';

/** The five roles (IDN-002). */
export const ROLES = ['customer', 'cook', 'rider', 'ops', 'finance'] as const;
export type Role = (typeof ROLES)[number];

/** Roles that sign in with a phone number and OTP. */
export const PHONE_ROLES = ['customer', 'cook', 'rider'] as const satisfies readonly Role[];
/** Roles that sign in with an email and password. */
export const STAFF_ROLES = ['ops', 'finance'] as const satisfies readonly Role[];

/** The signed-in person, as attached to the request by the auth guard. */
export interface AuthenticatedUser {
  userId: string;
  role: Role;
  sessionId: string;
  locale: string;
}

export const ACCESS_KEY = 'dabba:access';

export type Access =
  { kind: 'public' } | { kind: 'authenticated' } | { kind: 'roles'; roles: readonly Role[] };

/** Anyone may call this endpoint, signed in or not. Use sparingly. */
export const Public = (): CustomDecorator => SetMetadata(ACCESS_KEY, { kind: 'public' } as Access);

/** Any signed-in user may call this endpoint. */
export const Authenticated = (): CustomDecorator =>
  SetMetadata(ACCESS_KEY, { kind: 'authenticated' } as Access);

/** Only signed-in users with one of these roles may call this endpoint (IDN-002). */
export const Roles = (...roles: Role[]): CustomDecorator =>
  SetMetadata(ACCESS_KEY, { kind: 'roles', roles } as Access);

/** The signed-in user. Only valid on endpoints that are not `@Public()`. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (!request.user) throw new Error('CurrentUser used on an endpoint without authentication');
    return request.user;
  },
);
