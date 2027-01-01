import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { ReadyPayment } from '../payments/payment.repository';
import type { PoolClient } from 'pg';

// 승인할 충전
export interface PointCharge {
  id: number;
  amount: number;
  status: 'ready' | 'done' | 'failed';
}

@Injectable()
export class PointChargeRepository {
  constructor(private readonly db: DatabaseService) {}

  // 충전 준비 — 토스에 넘길 주문번호(order_uid)는 DB가 만들어줌
  async create(userId: number, amount: number): Promise<ReadyPayment> {
    const result = await this.db.pool.query<ReadyPayment>(
      `INSERT INTO point_charges (user_id, amount)
       VALUES ($1, $2)
       RETURNING order_uid, amount`,
      [userId, amount],
    );
    return result.rows[0];
  }

  // 내 충전을 잠그면서 조회 — 같은 충전을 동시에 승인하지 않게 함
  async lock(
    client: PoolClient,
    orderUid: string,
    userId: number,
  ): Promise<PointCharge | undefined> {
    const result = await client.query<PointCharge>(
      `SELECT id, amount, status
       FROM point_charges
       WHERE order_uid = $1 AND user_id = $2
       FOR UPDATE`,
      [orderUid, userId],
    );
    return result.rows[0];
  }

  // 승인 결과 저장
  async saveResult(
    client: PoolClient,
    id: number,
    status: 'ready' | 'done' | 'failed',
    paymentKey: string,
  ): Promise<void> {
    await client.query(
      `UPDATE point_charges
       SET status = $2, payment_key = $3
       WHERE id = $1`,
      [id, status, paymentKey],
    );
  }
}
