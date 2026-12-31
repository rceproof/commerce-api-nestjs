import { Module } from '@nestjs/common';
import { PaymentRepository } from './payment.repository';

@Module({
  providers: [PaymentRepository],
  exports: [PaymentRepository], // 주문을 카드로 결제할 때 사용
})
export class PaymentsModule {}
