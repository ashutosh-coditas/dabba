import { Injectable } from '@nestjs/common';
import { Clock } from '@modules/platform';
import { OtpSender } from './otp-sender';

export interface InboxMessage {
  phone: string;
  code: string;
  expiresAt: string;
  sentAt: string;
}

const MAX_MESSAGES = 200;

/** Local OTP adapter: nothing is sent; the code is readable in the dev inbox (ADR 0005). */
@Injectable()
export class FakeOtpSender extends OtpSender {
  private readonly messages: InboxMessage[] = [];

  constructor(private readonly clock: Clock) {
    super();
  }

  send(message: { phone: string; code: string; expiresAt: Date }): Promise<void> {
    this.messages.push({
      phone: message.phone,
      code: message.code,
      expiresAt: message.expiresAt.toISOString(),
      sentAt: this.clock.now().toISOString(),
    });
    if (this.messages.length > MAX_MESSAGES) this.messages.shift();
    return Promise.resolve();
  }

  /** Newest first. */
  inbox(phone: string): InboxMessage[] {
    return this.messages.filter((m) => m.phone === phone).reverse();
  }

  clear(): void {
    this.messages.length = 0;
  }
}
