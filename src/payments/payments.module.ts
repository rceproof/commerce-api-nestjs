import { Module } from '@nestjs/common';
import { PaymentRepository } from './payment.repository';
import { TossService } from './toss.service';

@Module({
  providers: [PaymentRepository, TossService],
  exports: [PaymentRepository, TossService], // 주문을 카드로 결제할 때 사용
})
export class PaymentsModule {}
