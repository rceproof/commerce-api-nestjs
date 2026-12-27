import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { JwtAuthGuard, type LoginRequest } from './jwt-auth.guard';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto.email, dto.password);
  }

  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    return { token: await this.authService.login(dto.email, dto.password) };
  }

  // 내 정보 (로그인 필요)
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Req() req: LoginRequest) {
    return this.authService.getMe(req.userId);
  }
}
