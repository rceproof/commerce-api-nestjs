import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type LoginRequest } from '../auth/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { ParseIdPipe } from '../common/parse-id.pipe';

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

  @Patch(':productId')
  updateQuantity(
    @Req() req: LoginRequest,
    @Param('productId', ParseIdPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateQuantity(req.userId, productId, dto.quantity);
  }

  @HttpCode(204)
  @Delete(':productId')
  removeItem(
    @Req() req: LoginRequest,
    @Param('productId', ParseIdPipe) productId: number,
  ) {
    return this.cartService.removeItem(req.userId, productId);
  }
}
