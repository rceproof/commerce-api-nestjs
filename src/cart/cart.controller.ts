import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type LoginRequest } from '../auth/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

// 장바구니는 전부 로그인이 필요함
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  addItem(@Req() req: LoginRequest, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(req.userId, dto.productId, dto.quantity);
  }

  @Get()
  getItems(@Req() req: LoginRequest) {
    return this.cartService.getItems(req.userId);
  }
}
