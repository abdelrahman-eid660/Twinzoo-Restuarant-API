import { AuthService } from './auth.service';
import {Body,Controller,Patch,Post,Req,Res,} from '@nestjs/common';
import {ConfirmOTPDTO,LoginDTO,ResendOTPDTO,ResetPasswordDTO,SignupDTO} from './dto/auth.dto';
import type { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { ResponseMessage } from 'src/common/decorator';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('signup')
  @ResponseMessage('تم إنشاء الحساب بنجاح')
  async signup(@Body()body: SignupDTO): Promise<string> {
    return await this.authService.signup(body);
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch('resend-Confirm-OTP')
  @ResponseMessage('تم إرسال رمز التحقق برجاء التحقق من بريدك الالكتروني')
  async resendConfirmEmail(@Body() body: ResendOTPDTO): Promise<string> {
    return await this.authService.resendConfirmEmail(body);
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch('Confirm-OTP')
  async confirmEmail(@Body() body: ConfirmOTPDTO): Promise<string> {
    return await this.authService.confirmEmail(body);
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('login')
  async login(@Body()body: LoginDTO,@Req()req: Request , @Res({passthrough : true}) res : Response) : Promise<{message : string}>{
    const tokens =await this.authService.login(body, `${req.protocol}://${req.host}`);
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true, sameSite: 'lax', secure: true,maxAge: 1000 * 60 * 15,
    });
    const refreshTokenMaxAge = body.rememberMe 
    ? 1000 * 60 * 60 * 24 * 30 
    : undefined;
    res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true, sameSite: 'lax',secure: true, maxAge: refreshTokenMaxAge,
    });
    return {
        message: 'Login Successfully',
    };
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('forget-password')
  async forgetPassword(@Body()body: ResendOTPDTO) : Promise<string> {
    return await this.authService.forgetPassword(body)
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch('confirm-forget-password')
  async confirmForgetPassword(@Body()body: ConfirmOTPDTO) : Promise<string> {
    return await this.authService.confirmForgetPassword(body)
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Patch('reset-password')
  async resetPassword(@Body()body: ResetPasswordDTO):Promise<string> {
    return await this.authService.resetPassword(body)
  }
}