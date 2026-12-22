// Public interface of this module. Other modules import only from here (`@modules/identity`).
// Decorators for protecting endpoints live in `shared/auth/auth.ts` (they are needed by every module).
export { IdentityModule } from './identity.module';
export { UserService, toUserView, type UserView } from './application/user.service';
export { SessionService } from './application/session.service';
export { normalizePhone, maskPhone } from './domain/phone';
