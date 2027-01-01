import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { PaymentRepository } from '../payments/payment.repository';
import { TossService } from '../payments/toss.service';
import { OrderRepository } from './order.repository';
import type { PoolClient } from 'pg';

const PENDING_MESSAGE =
  '결과를 확인하지 못한 카드 결제가 있습니다. 결제 결과를 먼저 확인해주세요';

@Injectable()
export class CardPaymentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly orderRepository: OrderRepository,
    private readonly paymentRepository: PaymentRepository,
    private readonly tossService: TossService,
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

  // 카드 결제 승인 — 금액을 확인하고 토스에 승인을 요청
  async confirm(
    userId: number,
    paymentKey: string,
    orderUid: string,
    amount: number,
  ) {
    const { payment, result } = await this.db.transaction(async (client) => {
      const payment = await this.paymentRepository.findToConfirm(
        client,
        orderUid,
        userId,
      );
      if (!payment) {
        throw new NotFoundException('결제 정보를 찾을 수 없습니다');
      }
      if (
        payment.order_status === 'cancelled' ||
        payment.payment_method !== null
      ) {
        throw new ConflictException('이미 결제했거나 취소된 주문입니다');
      }
      if (payment.amount !== amount) {
        throw new BadRequestException('결제 금액이 일치하지 않습니다');
      }
      const pending = await this.paymentRepository.findPending(
        client,
        payment.order_id,
      );
      if (pending && pending.payment_key !== paymentKey) {
        throw new ConflictException(PENDING_MESSAGE);
      }

      const result = await this.tossService.confirm(
        paymentKey,
        orderUid,
        payment.amount,
      );
      if (result.status === 'done') {
        await this.orderRepository.payWithCard(client, payment.order_id);
      }
      // 결과를 모르면 준비(ready)로 두고 결제 키만 저장 (같은 요청으로 다시 확인할 수 있음)
      const status = result.status === 'unknown' ? 'ready' : result.status;
      await this.paymentRepository.saveResult(
        client,
        payment.id,
        status,
        paymentKey,
      );
      return { payment, result };
    });

    // 결과를 저장(COMMIT)한 뒤에 던짐 — 트랜잭션 안에서 던지면 저장한 것까지 되돌아감
    if (result.status === 'failed') {
      throw new BadRequestException(result.message);
    }
    if (result.status === 'unknown') {
      throw new ServiceUnavailableException(
        '결제 결과를 확인하지 못했습니다. 잠시 후 다시 시도해주세요',
      );
    }
    return {
      order_id: payment.order_id,
      amount: payment.amount,
      payment_method: 'card',
    };
  }

  // 카드 환불 (주문을 취소할 때 트랜잭션 안에서 사용)
  async refund(client: PoolClient, orderId: number): Promise<void> {
    const payment = await this.paymentRepository.findDone(client, orderId);
    if (!payment) {
      throw new NotFoundException('결제 정보를 찾을 수 없습니다');
    }

    const result = await this.tossService.cancel(payment.payment_key);
    if (result.status === 'failed') {
      throw new BadRequestException(result.message);
    }
    if (result.status === 'unknown') {
      throw new ServiceUnavailableException(
        '환불 결과를 확인하지 못했습니다. 잠시 후 다시 취소해주세요',
      );
    }
    await this.paymentRepository.saveResult(
      client,
      payment.id,
      'cancelled',
      payment.payment_key,
    );
  }

  // 카드 결제 결과 확인 — 결과를 모르는 결제가 있으면 토스에 물어봐서 정리
  async check(orderId: number, userId: number) {
    return this.db.transaction(async (client) => {
      const order = await this.orderRepository.lock(client, orderId, userId);
      if (!order) {
        throw new NotFoundException('주문을 찾을 수 없습니다');
      }
      const payment = await this.paymentRepository.findPending(client, orderId);
      if (!payment) {
        return order; // 확인할 결제가 없으면 지금 주문 그대로
      }

      const result = await this.tossService.check(
        payment.payment_key,
        payment.order_uid,
      );
      if (result.status === 'unknown') {
        throw new ServiceUnavailableException(
          '아직 결제 결과를 확인하지 못했습니다. 잠시 후 다시 확인해주세요',
        );
      }
      await this.paymentRepository.saveResult(
        client,
        payment.id,
        result.status,
        payment.payment_key,
      );
      if (result.status === 'failed') {
        return order; // 돈이 안 나갔으니 주문은 아직 결제 전
      }
      await this.orderRepository.payWithCard(client, orderId);
      return { ...order, payment_method: 'card' };
    });
  }

  // 결과를 모르는 결제가 있으면 막기 (포인트 결제와 취소에서 사용)
  async blockIfPending(client: PoolClient, orderId: number): Promise<void> {
    const pending = await this.paymentRepository.findPending(client, orderId);
    if (pending) {
      throw new ConflictException(PENDING_MESSAGE);
    }
  }
}
