import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type LoginRequest } from '../auth/jwt-auth.guard';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { OrdersService } from './orders.service';
import { CardPaymentService } from './card-payment.service';
import { ConfirmCardDto } from '../payments/dto/confirm-card.dto';

// 주문은 전부 로그인이 필요함
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly cardPaymentService: CardPaymentService,
  ) {}

  @Post()
  createOrder(@Req() req: LoginRequest) {
    return this.ordersService.createOrder(req.userId);
  }

  @Get()
  listOrders(@Req() req: LoginRequest) {
    return this.ordersService.listOrders(req.userId);
  }

  @Get(':id')
  getOrder(@Req() req: LoginRequest, @Param('id', ParseIdPipe) id: number) {
    return this.ordersService.getOrder(id, req.userId);
  }

  @HttpCode(200)
  @Post(':id/pay/point')
  payWithPoints(
    @Req() req: LoginRequest,
    @Param('id', ParseIdPipe) id: number,
  ) {
    return this.ordersService.payWithPoints(id, req.userId);
  }

  @Post(':id/pay/card')
  prepareCardPayment(
    @Req() req: LoginRequest,
    @Param('id', ParseIdPipe) id: number,
  ) {
    return this.cardPaymentService.prepare(id, req.userId);
  }

  @HttpCode(200)
  @Post('pay/card/confirm')
  confirmCardPayment(@Req() req: LoginRequest, @Body() dto: ConfirmCardDto) {
    return this.cardPaymentService.confirm(
      req.userId,
      dto.paymentKey,
      dto.orderId,
      dto.amount,
    );
  }

  @HttpCode(200)
  @Post(':id/pay/card/check')
  checkCardPayment(
    @Req() req: LoginRequest,
    @Param('id', ParseIdPipe) id: number,
  ) {
    return this.cardPaymentService.check(id, req.userId);
  }

  @Patch(':id/cancel')
  cancelOrder(@Req() req: LoginRequest, @Param('id', ParseIdPipe) id: number) {
    return this.ordersService.cancelOrder(id, req.userId);
  }
}
