# Integrations (ports and adapters)

- Status: draft for review
- Owner: Vandith (FDE)
- Last updated: 2026-12-22

Every external service sits behind a **port** (an interface owned by a module). Business logic depends on the port, never on a provider. Each port has a **fake adapter** for local mode and room for a real adapter later (ADR-0005).

| Port | Owner module | Local adapter | Later adapter | Notes |
|---|---|---|---|---|
| `Clock` | platform | system clock or controllable demo clock | same | Never call `Date.now()` in domain code |
| `PaymentGateway` | payments | fake provider (succeed, fail, duplicate webhook, delayed webhook) | Razorpay-style gateway with UPI | Verify signature, dedupe by provider event id |
| `OtpSender` | identity | fake sender: codes shown in the dev inbox (`GET /v1/dev/otp-inbox`, local only) or a fixed `FAKE_OTP_CODE` | SMS provider | Rate-limited per phone per hour (built) |
| `NotificationChannel` | notifications | dev inbox (database table plus ops screen) | WhatsApp Business API, SMS, push | WhatsApp templates need approval, so start early |
| `Maps` | delivery | straight-line distance between coordinates | geocoding and routing provider | Cost per call is tracked (NFR-010) |
| `FileStorage` | delivery | local folder | S3-compatible storage | Delivery photos and documents |
| `PayoutTransfer` | payouts | fake bank transfer (always posts, can be set to fail) | bank or gateway payout API | Idempotent |

## Rules
- A port lives in the owning module's `application/` folder; adapters live in `infrastructure/`.
- Adapters are chosen by configuration (`*_PROVIDER=fake|real`). The default is `fake`.
- Every adapter call that moves money or sends a message carries an idempotency key.
- Fakes must be able to **misbehave on demand** (fail, delay, duplicate) so the demo and tests can exercise the bad paths.
- Secrets for real providers are environment variables, never committed.

## Webhooks (inbound)
`POST /webhooks/payments`:
1. Verify the signature; reject if invalid.
2. Insert the provider event id into `payment_event` (unique). If it already exists, return success and do nothing.
3. Apply the effect through the ledger with the event id as the idempotency key.
4. Return quickly; heavy work goes to a job.

## Real-provider lead times (start early)
| Provider | Why it matters |
|---|---|
| WhatsApp Business API | Number registration and template approval take days to weeks |
| Payment gateway | Business verification and UPI Autopay setup (RBI e-mandate rules) |
| Maps | Billing account and quota |
