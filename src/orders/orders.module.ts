import { Module } from '@nestjs/common';
import { CartModule } from '../cart/cart.module';
import { ProductsModule } from '../products/products.module';
import { OrderRepository } from './order.repository';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { AuthModule } from '../auth/auth.module';
import { PaymentsModule } from '../payments/payments.module';
import { CardPaymentService } from './card-payment.service';

@Module({
  imports: [AuthModule, CartModule, PaymentsModule, ProductsModule],
  controllers: [OrdersController],
  providers: [OrdersService, CardPaymentService, OrderRepository],
})
export class OrdersModule {}
