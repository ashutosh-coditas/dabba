/** Port for sending one-time codes. The local adapter keeps them in a visible dev inbox. */
export abstract class OtpSender {
  abstract send(message: { phone: string; code: string; expiresAt: Date }): Promise<void>;
}
