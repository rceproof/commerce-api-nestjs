import { Module } from '@nestjs/common';
import { CartController } from './cart.controller';
import { CartRepository } from './cart.repository';
import { CartService } from './cart.service';

@Module({
  controllers: [CartController],
  providers: [CartService, CartRepository],
  exports: [CartRepository], // 주문에서 장바구니를 꺼낼 때 사용
})
export class CartModule {}
