import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

// 가드를 통과한 요청 (userId가 붙어 있음)
export interface LoginRequest extends Request {
  userId: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  // 토큰이 맞으면 통과, 아니면 401
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<LoginRequest>();
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('로그인이 필요합니다');
    }

    try {
      const payload = this.jwtService.verify<{ userId: number }>(token);
      req.userId = payload.userId;
      return true;
    } catch {
      throw new UnauthorizedException('유효하지 않은 토큰입니다');
    }
  }
}
