import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// 토스 결제창에 넘길 값
export interface ReadyPayment {
  order_uid: string;
  amount: number;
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
}
