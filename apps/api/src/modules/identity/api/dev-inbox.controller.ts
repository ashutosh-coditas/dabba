import { Controller, Get, HttpStatus, Inject, Query } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Public } from '../../../shared/auth/auth';
import { APP_ENV, type AppEnv } from '../../../shared/config/env';
import { AppError } from '../../../shared/errors/app-error';
import { normalizePhone } from '../domain/phone';
import { FakeOtpSender, type InboxMessage } from '../infrastructure/fake-otp-sender';

class InboxMessageDto implements InboxMessage {
  @ApiProperty() phone!: string;
  @ApiProperty({ example: '123456' }) code!: string;
  @ApiProperty() expiresAt!: string;
  @ApiProperty() sentAt!: string;
}

const query = z.object({ phone: z.string().min(1).max(20) });

/** The codes the fake OTP sender "sent". Exists only when DEV_INBOX_ENABLED=true (never in production). */
@ApiTags('dev')
@Controller('dev/otp-inbox')
export class DevInboxController {
  constructor(
    private readonly sender: FakeOtpSender,
    @Inject(APP_ENV) private readonly env: AppEnv,
  ) {}

  @Public()
  @Get()
  @ApiOkResponse({ type: [InboxMessageDto] })
  inbox(@Query() raw: unknown): InboxMessageDto[] {
    if (!this.env.DEV_INBOX_ENABLED) {
      throw new AppError('not_found', 'Not found.', HttpStatus.NOT_FOUND);
    }
    const phone = normalizePhone(query.parse(raw).phone);
    if (!phone) throw new AppError('invalid_phone', 'Enter a valid 10 digit mobile number.');
    return this.sender.inbox(phone);
  }
}
