import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { PoolClient } from 'pg';

// 토스 결제창에 넘길 값
export interface ReadyPayment {
  order_uid: string;
  amount: number;
}

// 승인할 결제와 그 주문의 상태
export interface PaymentToConfirm {
  id: number;
  order_id: number;
  amount: number;
  order_status: 'active' | 'cancelled';
  payment_method: 'point' | 'card' | null;
}

// 완료된 결제
export interface DonePayment {
  id: number;
  payment_key: string;
}

// 결과를 모르는 결제 (토스에 승인을 요청했는데 답을 못 받음)
export interface PendingPayment {
  id: number;
  order_uid: string;
  payment_key: string;
}

@Injectable()
export class PaymentRepository {
  constructor(private readonly db: DatabaseService) {}

  // 결제 준비 — 토스에 넘길 주문번호(order_uid)는 DB가 만들어줌
  async create(orderId: number, amount: number): Promise<ReadyPayment> {
    const result = await this.db.pool.query<ReadyPayment>(
      `INSERT INTO payments (order_id, amount)
       VALUES ($1, $2)
       RETURNING order_uid, amount`,
      [orderId, amount],
    );
    return result.rows[0];
  }

  // 승인할 결제 찾기 — 승인이 끝날 때까지 주문을 잠가서 동시에 결제·취소되지 않게 함
  async findToConfirm(
    client: PoolClient,
    orderUid: string,
    userId: number,
  ): Promise<PaymentToConfirm | undefined> {
    const result = await client.query<PaymentToConfirm>(
      `SELECT payments.id, payments.order_id, payments.amount,
              orders.status AS order_status, orders.payment_method
       FROM payments
       JOIN orders ON orders.id = payments.order_id
       WHERE payments.order_uid = $1 AND orders.user_id = $2
       FOR UPDATE OF orders`,
      [orderUid, userId],
    );
    return result.rows[0];
  }

  // 승인·취소 결과 저장
  async saveResult(
    client: PoolClient,
    id: number,
    status: 'ready' | 'done' | 'failed' | 'cancelled',
    paymentKey: string,
  ): Promise<void> {
    await client.query(
      `UPDATE payments
       SET status = $2, payment_key = $3
       WHERE id = $1`,
      [id, status, paymentKey],
    );
  }

  // 이 주문의 완료된 결제 (환불할 때 사용)
  async findDone(
    client: PoolClient,
    orderId: number,
  ): Promise<DonePayment | undefined> {
    const result = await client.query<DonePayment>(
      `SELECT id, payment_key
       FROM payments
       WHERE order_id = $1 AND status = 'done'`,
      [orderId],
    );
    return result.rows[0];
  }

  // 이 주문의 결과를 모르는 결제 — 결제 키는 있는데 아직 준비(ready) 상태
  async findPending(
    client: PoolClient,
    orderId: number,
  ): Promise<PendingPayment | undefined> {
    const result = await client.query<PendingPayment>(
      `SELECT id, order_uid, payment_key
       FROM payments
       WHERE order_id = $1 AND status = 'ready' AND payment_key IS NOT NULL`,
      [orderId],
    );
    return result.rows[0];
  }
}
