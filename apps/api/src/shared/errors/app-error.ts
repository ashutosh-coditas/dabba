import { HttpStatus } from '@nestjs/common';

/**
 * A domain or request error with a stable, machine-readable code.
 * Apps translate the code into user-facing text (i18n); the message is for developers.
 */
export class AppError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number = HttpStatus.BAD_REQUEST,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
