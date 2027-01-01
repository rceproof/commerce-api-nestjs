import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type LoginRequest } from '../auth/jwt-auth.guard';
import { ChargePointsDto } from './dto/charge-points.dto';
import { PointsService } from './points.service';
import { ConfirmCardDto } from '../payments/dto/confirm-card.dto';

// 포인트 충전은 전부 로그인이 필요함
@UseGuards(JwtAuthGuard)
@Controller('points/charges')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Post()
  prepareCharge(@Req() req: LoginRequest, @Body() dto: ChargePointsDto) {
    return this.pointsService.prepare(req.userId, dto.amount);
  }

  @HttpCode(200)
  @Post('confirm')
  confirmCharge(@Req() req: LoginRequest, @Body() dto: ConfirmCardDto) {
    return this.pointsService.confirm(
      req.userId,
      dto.paymentKey,
      dto.orderId,
      dto.amount,
    );
  }
}
