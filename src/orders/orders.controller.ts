import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type LoginRequest } from '../auth/jwt-auth.guard';
import { OrdersService } from './orders.service';

// 주문은 전부 로그인이 필요함
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  createOrder(@Req() req: LoginRequest) {
    return this.ordersService.createOrder(req.userId);
  }
}
