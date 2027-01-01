import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { ReadyPayment } from '../payments/payment.repository';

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
}
