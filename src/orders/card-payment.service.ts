import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentRepository } from '../payments/payment.repository';
import { OrderRepository } from './order.repository';

@Injectable()
export class CardPaymentService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly paymentRepository: PaymentRepository,
  ) {}

  // 카드 결제 준비 — 결제창에 넘길 주문번호와 금액을 만듦
  async prepare(orderId: number, userId: number) {
    const order = await this.orderRepository.findById(orderId, userId);
    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없습니다');
    }
    if (order.status === 'cancelled' || order.payment_method !== null) {
      throw new ConflictException('이미 결제했거나 취소된 주문입니다');
    }
    return this.paymentRepository.create(orderId, order.total);
  }
}
