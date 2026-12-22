import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  Authenticated,
  CurrentUser,
  Public,
  ROLES,
  type AuthenticatedUser,
} from '../../../shared/auth/auth';
import { AuthService } from '../application/auth.service';
import { OtpService } from '../application/otp.service';
import { SessionService } from '../application/session.service';
import { toUserView, UserService, type UserView } from '../application/user.service';

export class UserViewDto implements UserView {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ROLES }) role!: UserView['role'];
  @ApiProperty({ enum: ['active', 'suspended'] }) status!: UserView['status'];
  @ApiProperty({ example: 'en' }) locale!: string;
  @ApiProperty({ nullable: true, type: String, example: '+919876543210' }) phone!: string | null;
  @ApiProperty({ nullable: true, type: String }) email!: string | null;
  @ApiProperty() createdAt!: string;
}

class OtpRequestedDto {
  @ApiProperty({ example: 300 }) expiresInSeconds!: number;
}

class LoginDto {
  @ApiProperty({ description: 'Send as `Authorization: Bearer <token>`.' }) accessToken!: string;
  @ApiProperty() expiresAt!: string;
  @ApiProperty({ type: UserViewDto }) user!: UserViewDto;
}

const otpRequestBody = z.object({ phone: z.string().min(1).max(20) });
const otpVerifyBody = z.object({
  phone: z.string().min(1).max(20),
  code: z.string().regex(/^\d{6}$/, 'The code is six digits.'),
});
const staffLoginBody = z.object({
  email: z.string().min(1).max(200),
  password: z.string().min(1).max(200),
});
const meBody = z.object({ locale: z.string().min(2).max(10) });

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly otp: OtpService,
    private readonly sessions: SessionService,
    private readonly users: UserService,
  ) {}

  /** Customers, cooks and riders: ask for a code (IDN-001). Locally the code shows in the dev inbox. */
  @Public()
  @Post('otp/request')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: OtpRequestedDto })
  async requestOtp(@Body() body: unknown): Promise<OtpRequestedDto> {
    const { phone } = otpRequestBody.parse(body);
    const { expiresInSeconds } = await this.otp.request(phone);
    return { expiresInSeconds };
  }

  @Public()
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: LoginDto })
  async verifyOtp(@Body() body: unknown): Promise<LoginDto> {
    const { phone, code } = otpVerifyBody.parse(body);
    return this.present(await this.auth.loginWithOtp(phone, code));
  }

  /** Ops and finance staff (IDN-003). */
  @Public()
  @Post('staff/login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: LoginDto })
  async staffLogin(@Body() body: unknown): Promise<LoginDto> {
    const { email, password } = staffLoginBody.parse(body);
    return this.present(await this.auth.loginStaff(email, password));
  }

  @Authenticated()
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.sessions.revoke(user.sessionId);
  }

  @Authenticated()
  @ApiBearerAuth()
  @Get('me')
  @ApiOkResponse({ type: UserViewDto })
  async me(@CurrentUser() user: AuthenticatedUser): Promise<UserViewDto> {
    return toUserView(await this.users.get(user.userId));
  }

  /** Language preference (IDN-004). */
  @Authenticated()
  @ApiBearerAuth()
  @Patch('me')
  @ApiOkResponse({ type: UserViewDto })
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: unknown,
  ): Promise<UserViewDto> {
    const { locale } = meBody.parse(body);
    return toUserView(await this.users.setLocale(user.userId, locale));
  }

  private present(result: Awaited<ReturnType<AuthService['loginWithOtp']>>): LoginDto {
    return {
      accessToken: result.accessToken,
      expiresAt: result.expiresAt.toISOString(),
      user: toUserView(result.user),
    };
  }
}
